#!/usr/bin/env python3
"""Local development server for LaunchFrame."""

import http.server
import json
import os
import socketserver
import sys

PORT = int(os.environ.get("PORT", "8080"))
PUBLIC_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "public")


class LaunchFrameHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=PUBLIC_DIR, **kwargs)

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("X-Frame-Options", "DENY")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        super().end_headers()

    def list_directory(self, path):
        self.send_error(403, "Directory listing disabled")
        return None

    def do_POST(self):
        if self.path == "/api/verify-license":
            length = int(self.headers.get("Content-Length", "0"))
            if length > 4096:
                self._send_json(413, {"valid": False, "error": "Payload too large"})
                return

            raw = self.rfile.read(length).decode("utf-8") if length > 0 else "{}"
            try:
                payload = json.loads(raw)
            except json.JSONDecodeError:
                payload = {}

            key = str(payload.get("license_key", "")).strip().upper()
            if key == "PRO-DEMO-2026":
                self._send_json(200, {"valid": True, "provider": "local-demo"})
            else:
                self._send_json(
                    400,
                    {"valid": False, "error": "Local server only accepts PRO-DEMO-2026. Deploy /api/verify-license for live keys."},
                )
            return

        self._send_json(404, {"error": "Not found"})

    def _send_json(self, status, data):
        body = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)


def run_server(port=PORT):
    with socketserver.TCPServer(("127.0.0.1", port), LaunchFrameHandler) as httpd:
        print(f"LaunchFrame running at http://127.0.0.1:{port}")
        httpd.serve_forever()


if __name__ == "__main__":
    p = int(sys.argv[1]) if len(sys.argv) > 1 else PORT
    run_server(p)
