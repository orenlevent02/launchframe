import io
import json
import os
import sys
import unittest

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT_DIR)
from server import LaunchFrameHandler


class FakeSocket:
    def __init__(self, request_bytes: bytes):
        self._rfile = io.BytesIO(request_bytes)
        self._wfile = io.BytesIO()

    def makefile(self, mode, *args, **kwargs):
        if "r" in mode:
            return self._rfile
        return self._wfile

    def sendall(self, data):
        self._wfile.write(data)

    def close(self):
        pass


def dispatch_request(method: str, path: str, body: bytes = b"", headers: dict = None):
    headers = headers or {}
    if body:
        headers.setdefault("Content-Length", str(len(body)))
    header_lines = "".join(f"{k}: {v}\r\n" for k, v in headers.items())
    raw_req = f"{method} {path} HTTP/1.1\r\nHost: localhost\r\n{header_lines}\r\n".encode("utf-8") + body

    sock = FakeSocket(raw_req)
    LaunchFrameHandler(sock, ("127.0.0.1", 0), None)
    raw_resp = sock._wfile.getvalue()
    head, _, resp_body = raw_resp.partition(b"\r\n\r\n")
    head_lines = head.decode("utf-8", errors="replace").splitlines()
    status_code = int(head_lines[0].split()[1])
    resp_headers = {}
    for line in head_lines[1:]:
        if ":" in line:
            k, v = line.split(":", 1)
            resp_headers[k.strip().lower()] = v.strip()
    return status_code, resp_headers, resp_body


class TestLaunchFrameApp(unittest.TestCase):
    def test_landing_page_loads_with_security_headers(self):
        status, headers, body = dispatch_request("GET", "/")
        html = body.decode("utf-8")
        self.assertEqual(status, 200)
        self.assertEqual(headers.get("x-content-type-options"), "nosniff")
        self.assertEqual(headers.get("x-frame-options"), "DENY")
        self.assertIn("LaunchFrame", html)
        self.assertIn("og:title", html)
        self.assertIn("heroPreviewCanvas", html)

    def test_studio_page_loads_with_new_controls(self):
        status, _, body = dispatch_request("GET", "/app.html")
        html = body.decode("utf-8")
        self.assertEqual(status, 200)
        self.assertIn("studioCanvas", html)
        self.assertIn("exportFormatSelect", html)
        self.assertIn("textColorModeSelect", html)
        self.assertIn("tiltRange", html)
        self.assertIn("uploadLogoBtn", html)
        self.assertIn("export2xBtn", html)

    def test_static_assets_load(self):
        for path in [
            "/js/config.js",
            "/js/presets.js",
            "/js/i18n.js",
            "/js/license.js",
            "/js/renderer.js",
            "/js/studio.js",
            "/styles/main.css",
            "/styles/studio.css",
        ]:
            status, _, body = dispatch_request("GET", path)
            self.assertEqual(status, 200, f"Failed to load {path}")
            self.assertGreater(len(body), 100)

    def test_directory_listing_disabled(self):
        status, _, _ = dispatch_request("GET", "/js/")
        self.assertEqual(status, 403)

    def test_verify_license_demo_key(self):
        payload = json.dumps({"license_key": "PRO-DEMO-2026"}).encode("utf-8")
        status, _, body = dispatch_request(
            "POST",
            "/api/verify-license",
            body=payload,
            headers={"Content-Type": "application/json"},
        )
        self.assertEqual(status, 200)
        data = json.loads(body.decode("utf-8"))
        self.assertTrue(data["valid"])

    def test_verify_license_invalid_key(self):
        payload = json.dumps({"license_key": "INVALID-KEY"}).encode("utf-8")
        status, _, body = dispatch_request(
            "POST",
            "/api/verify-license",
            body=payload,
            headers={"Content-Type": "application/json"},
        )
        self.assertEqual(status, 400)
        data = json.loads(body.decode("utf-8"))
        self.assertFalse(data["valid"])

    def test_verify_license_rejects_oversized_payload(self):
        payload = b"x" * 5000
        status, _, _ = dispatch_request(
            "POST",
            "/api/verify-license",
            body=payload,
            headers={"Content-Type": "application/json"},
        )
        self.assertEqual(status, 413)

    def test_vercel_config_valid(self):
        with open(os.path.join(ROOT_DIR, "vercel.json"), "r", encoding="utf-8") as f:
            cfg = json.load(f)
        self.assertEqual(cfg.get("outputDirectory"), "public")
        self.assertTrue(isinstance(cfg.get("headers"), list) and len(cfg["headers"]) > 0)

    def test_all_studio_dom_ids_exist_in_app_html(self):
        import re
        with open(os.path.join(ROOT_DIR, "public", "app.html"), "r", encoding="utf-8") as f:
            html = f.read()
        with open(os.path.join(ROOT_DIR, "public", "js", "studio.js"), "r", encoding="utf-8") as f:
            js = f.read()
        referenced_ids = set(re.findall(r'getElementById\("([^"]+)"\)', js))
        self.assertGreater(len(referenced_ids), 10)
        for dom_id in referenced_ids:
            self.assertIn(f'id="{dom_id}"', html, f"Missing id={dom_id} in app.html")

    def test_iphone_frames_and_3d_tilt_present(self):
        _, _, presets_body = dispatch_request("GET", "/js/presets.js")
        presets_js = presets_body.decode("utf-8")
        self.assertIn("iphone-dark", presets_js)
        self.assertIn("iphone-light", presets_js)
        _, _, renderer_body = dispatch_request("GET", "/js/renderer.js")
        self.assertIn("drawWith3DTilt", renderer_body.decode("utf-8"))

    def test_i18n_keys_complete_for_en_and_tr(self):
        import re
        with open(os.path.join(ROOT_DIR, "public", "index.html"), "r", encoding="utf-8") as f:
            index_html = f.read()
        with open(os.path.join(ROOT_DIR, "public", "app.html"), "r", encoding="utf-8") as f:
            app_html = f.read()
        with open(os.path.join(ROOT_DIR, "public", "js", "i18n.js"), "r", encoding="utf-8") as f:
            i18n_js = f.read()

        used_keys = set(re.findall(r'data-i18n="([^"]+)"', index_html + app_html))
        self.assertGreater(len(used_keys), 30)

        en_block = i18n_js.split("tr: {")[0]
        tr_block = i18n_js.split("tr: {")[1]
        for key in used_keys:
            self.assertIn(f"{key}:", en_block, f"Missing EN translation for {key}")
            self.assertIn(f"{key}:", tr_block, f"Missing TR translation for {key}")

    def test_2000_bot_stress_simulation(self):
        """Simulates 2,000 rapid requests across all pages, assets, and license API."""
        routes = [
            ("GET", "/", 200),
            ("GET", "/app.html", 200),
            ("GET", "/js/renderer.js", 200),
            ("GET", "/js/studio.js", 200),
            ("GET", "/js/i18n.js", 200),
            ("GET", "/sitemap.xml", 200),
            ("GET", "/robots.txt", 200),
            ("GET", "/js/", 403),
        ]
        demo_payload = json.dumps({"license_key": "PRO-DEMO-2026"}).encode("utf-8")
        bad_payload = json.dumps({"license_key": "WRONG-KEY"}).encode("utf-8")

        for i in range(2000):
            mod = i % 10
            if mod < 8:
                method, path, expected = routes[mod]
                status, _, _ = dispatch_request(method, path)
                self.assertEqual(status, expected)
            elif mod == 8:
                status, _, body = dispatch_request(
                    "POST", "/api/verify-license", body=demo_payload, headers={"Content-Type": "application/json"}
                )
                self.assertEqual(status, 200)
                self.assertTrue(json.loads(body.decode("utf-8"))["valid"])
            else:
                status, _, _ = dispatch_request(
                    "POST", "/api/verify-license", body=bad_payload, headers={"Content-Type": "application/json"}
                )
                self.assertEqual(status, 400)


if __name__ == "__main__":
    unittest.main()
