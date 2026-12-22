import asyncio
import contextlib
import ssl

from aioquic.asyncio import connect
from aioquic.quic.configuration import QuicConfiguration

from agent.crypto.engine import CryptoEngine
from agent.peer.peer import Peer
from agent.protocol.engine import ProtocolEngine
from agent.protocol.messages import MessageType
from agent.protocol.packet import Packet
from agent.protocol.payloads.hello import HelloMessage
from agent.protocol.payloads.ping import PingMessage
from agent.protocol.payloads.resume import ResumeMessage
from agent.protocol.state import SessionState
from agent.session.cache import SessionCache
from agent.session.manager import SessionManager
from agent.transport.framing import receive_packet, send_packet
from agent.transport.protocol import AgentProtocol

manager = SessionManager()


async def heartbeat(session, writer):
    """Sends periodic PING packets to maintain the active session."""
    while session.is_established():
        await asyncio.sleep(5)

        ping = PingMessage()
        packet = Packet(
            packet_type=MessageType.PING,
            session_id=session.session_id,
            sequence=session.next_send_sequence(),
            payload=ping.encode(),
        )

        await send_packet(writer, packet)
        print("[CLIENT] PING Sent")


async def main():
    configuration = QuicConfiguration(is_client=True)
    configuration.verify_mode = ssl.CERT_NONE

    async with connect(
        "127.0.0.1",
        4433,
        configuration=configuration,
        create_protocol=AgentProtocol,
    ) as protocol:
        print("[CLIENT] Connected")

        reader, writer = await protocol.create_stream()

        # Create Session & Check Cache
        session = manager.create()
        cache = SessionCache.load()
        resume_mode = cache is not None

        if resume_mode:
            print("[CLIENT] Cached session found")
        else:
            print("[CLIENT] No cached session")

        session.set_state(SessionState.HELLO_SENT)
        peer = Peer.create("Agent-A")

        if resume_mode:
            resume = ResumeMessage(session_id=cache["session_id"])
            packet = Packet(
                packet_type=MessageType.RESUME,
                session_id=session.session_id,
                sequence=session.next_send_sequence(),
                payload=resume.encode(),
            )
            print("[CLIENT] Sending RESUME")
        else:
            hello = HelloMessage(
                peer.peer_id,
                peer.name,
                peer.version,
            )
            packet = Packet(
                packet_type=MessageType.HELLO,
                session_id=session.session_id,
                sequence=session.next_send_sequence(),
                payload=hello.encode(),
            )
            print("[CLIENT] Sending HELLO")

        await send_packet(writer, packet)

        data_sent = False
        heartbeat_task = None

        while True:
            try:
                data = await receive_packet(reader)
            except asyncio.IncompleteReadError:
                break

            packet = Packet.decode(data)
            print("Packet Payload Length:", len(packet.payload))
            print(packet.payload)
            print(f"[CLIENT] Received Packet : {packet.packet_type}")

            # -----------------------------
            # Session Resume
            # -----------------------------
            if packet.packet_type == MessageType.RESUME:
                resume = ResumeMessage.decode(packet.payload)

                if not resume.success:
                    print()
                    print("========== RESUME ==========")
                    print("Resume rejected; starting full handshake")
                    print("============================")

                    SessionCache.clear()

                    hello = HelloMessage(
                        peer.peer_id,
                        peer.name,
                        peer.version,
                    )

                    hello_packet = Packet(
                        packet_type=MessageType.HELLO,
                        session_id=session.session_id,
                        sequence=session.next_send_sequence(),
                        payload=hello.encode(),
                    )

                    await send_packet(
                        writer,
                        hello_packet,
                    )

                    print("[CLIENT] HELLO Sent")
                    continue

                print()
                print("========== RESUME ==========")
                print("Secure session resumed.")
                print("============================")

                session.crypto.key_version = cache["key_version"]

                session.crypto.load_shared_secret(
                    cache["shared_secret"],
                    is_client=True,
                )

                session.major_established_at = cache.get(
                    "created_at",
                    session.major_established_at,
                )

                # Re-initialize AES key/cipher objects after cache restoration
                session.crypto.establish()

                session.set_state(SessionState.ESTABLISHED)

            # -----------------------------
            # Encrypted DATA from server
            # -----------------------------
            elif packet.packet_type == MessageType.DATA:
                plaintext = CryptoEngine.decrypt(
                    session,
                    packet.payload,
                    sender="Agent B",
                    receiver="Agent A",
                )

                print()
                print("========== SERVER REPLY ==========")
                print(plaintext.decode())
                print("==================================")

                break

            else:
                # Let protocol process handshake packets
                response = ProtocolEngine.process(
                    session,
                    packet,
                )
                if getattr(session, "forward_secrecy_complete", False):

                    print("[CLIENT] Sending DATA with fresh keys")

                    encrypted = CryptoEngine.encrypt(
                        session,
                        b"Forward Secrecy Verified",
                        sender="Agent A",
                        receiver="Agent B",
                    )

                    secure_packet = Packet(
                        packet_type=MessageType.DATA,
                        session_id=session.session_id,
                        sequence=session.next_send_sequence(),
                        payload=encrypted,
                    )

                    await send_packet(
                        writer,
                        secure_packet,
                    )

                    session.forward_secrecy_complete = False
                if response:
                    await send_packet(writer, response)

            # Send encrypted DATA and launch heartbeat background task once session is established
            if session.is_established() and not data_sent:
                print("[CLIENT] Secure Session Established")

                heartbeat_task = asyncio.create_task(
                    heartbeat(session, writer)
                )

                encrypted = CryptoEngine.encrypt(
                    session,
                    b"Hello Secure World",
                    sender="Agent A",
                    receiver="Agent B",
                )

                secure_packet = Packet(
                    packet_type=MessageType.DATA,
                    session_id=session.session_id,
                    sequence=session.next_send_sequence(),
                    payload=encrypted,
                )

                print("[CLIENT] Sending DATA...")
                await send_packet(writer, secure_packet)
                print("[CLIENT] DATA flushed")

                await asyncio.sleep(5)

                print("[CLIENT] Encrypted DATA Sent")
                data_sent = True

                # Keep connection alive so server can process DATA
                await asyncio.sleep(2)

        # Clean up background heartbeat task
        if heartbeat_task and not heartbeat_task.done():
            heartbeat_task.cancel()
            with contextlib.suppress(asyncio.CancelledError):
                await heartbeat_task

        writer.close()

        # Guard stream closure against unhandled Cancellation errors
        try:
            await writer.wait_closed()
        except asyncio.CancelledError:
            pass

        print("[CLIENT] Connection Closed")
        await asyncio.sleep(1)


if __name__ == "__main__":
    asyncio.run(main())