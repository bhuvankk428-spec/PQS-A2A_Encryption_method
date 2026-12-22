from agent.crypto.cipher import Cipher
from agent.security.rotation import KeyRotation
from agent.metrics import metrics


def _preview(data: bytes) -> str:
    head = data[:24].hex()
    suffix = "..." if len(data) > 24 else ""
    return f"{head}{suffix} ({len(data)} bytes)"


class CryptoEngine:

    @staticmethod
    def encrypt(session, plaintext: bytes, *, sender: str, receiver: str):

        if session.crypto.send_key is None:
            raise RuntimeError(
                "Encryption key not established"
            )

        # Rotation is now handled by the protocol layer.
# CryptoEngine only encrypts/decrypts.
        
        nonce = session.crypto.next_nonce()

        cipher = Cipher(
            session.crypto.send_key
        )

        ciphertext = cipher.encrypt(
            nonce,
            plaintext,
        )

        session.crypto.sent()
        metrics.encrypted_messages += 1

        encrypted = nonce + ciphertext

        print("\n========== ENCRYPT ==========")
        print(f"{sender} -> {receiver}")
        print(f"Plaintext  : {plaintext.decode(errors='replace')}")
        print(f"Ciphertext : {_preview(encrypted)}")
        print("=============================")

        return encrypted

    @staticmethod
    def decrypt(session, payload: bytes, *, sender: str, receiver: str):

        if session.crypto.receive_key is None:
            raise RuntimeError(
                "Decryption key not established"
            )

        nonce = payload[:12]
        ciphertext = payload[12:]

        cipher = Cipher(
            session.crypto.receive_key
        )

        try:
            plaintext = cipher.decrypt(
                nonce,
                ciphertext,
            )

        except Exception as e:

            print("\n========== DECRYPT FAILED ==========")
            print(f"{sender} -> {receiver}")
            print(f"Ciphertext : {_preview(payload)}")
            print(f"Reason     : {type(e).__name__}")
            print("====================================")

            raise

        session.crypto.received()
        metrics.decrypted_messages += 1

        print("\n========== DECRYPT ==========")
        print(f"{sender} -> {receiver}")
        print(f"Ciphertext : {_preview(payload)}")
        print(f"Plaintext  : {plaintext.decode(errors='replace')}")
        print("=============================")

        return plaintext
