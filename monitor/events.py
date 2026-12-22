import json
import queue
import threading
import urllib.request

MONITOR_URL = "http://localhost:5000/api/emit"

MAX_QUEUED_EVENTS = 1000

_events = queue.Queue()


def _relay_via_http(payload):
    try:
        request = urllib.request.Request(
            MONITOR_URL,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json"},
            method="POST",
        )

        urllib.request.urlopen(
            request,
            timeout=1,
        )

    except Exception:
        # Monitor server not running: never crash
        # the protocol for a missing dashboard.
        pass


def _relay_worker():
    # One worker sends events in order, so a slow or missing
    # monitor never blocks the protocol's event loop.
    while True:
        payload = _events.get()
        _relay_via_http(payload)
        _events.task_done()


threading.Thread(
    target=_relay_worker,
    daemon=True,
).start()


def protocol_event(
    event_type,
    source,
    message,
    **extra,
):
    payload = {
        "type": event_type,
        "source": source,
        "message": message,
        **extra,
    }

    # Events are emitted from agent processes while the
    # Socket.IO server lives inside the monitor process.
    # They are relayed over HTTP by a background worker.

    if _events.qsize() < MAX_QUEUED_EVENTS:
        _events.put(payload)
