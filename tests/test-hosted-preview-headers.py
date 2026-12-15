import hashlib
import base64
import importlib.util
from pathlib import Path
import re
import tempfile
import unittest

SPEC = importlib.util.spec_from_file_location("headers", Path(__file__).with_name("prepare-hosted-preview-headers.py"))
headers = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(headers)
RELEASE = "2026-12-15.portfolio.6-private.test"
ENDPOINT = "https://staging.example.invalid/ask"
ROOT = Path(__file__).resolve().parent.parent

class PreflightTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        for name in headers.PAGES:
            source = (ROOT / name).read_text(encoding="utf-8")
            source = re.sub(r'(<meta name="pwa-release" content=")[^"]+', lambda m: m[1]+RELEASE, source)
            source = source.replace("</head>", '<meta name="robots" content="noindex,nofollow"></head>', 1)
            (self.root / name).write_text(source, encoding="utf-8")

    def configure_endpoint(self, endpoint=ENDPOINT):
        path = self.root / "index.html"
        source = path.read_text(encoding="utf-8")
        source = source.replace('id="portfolio-assistant"', 'id="portfolio-assistant" data-endpoint="'+endpoint+'" data-turnstile-sitekey="fixture"', 1)
        path.write_text(source, encoding="utf-8")

    def test_real_review_pages_and_script_hashes(self):
        policy = headers.render(self.root, RELEASE)
        for name in headers.PAGES:
            source = (self.root / name).read_text(encoding="utf-8")
            for attrs, body in re.findall(r"<script\b([^>]*)>([\s\S]*?)</script\s*>", source, re.I):
                if not re.search(r"\bsrc\s*=", attrs, re.I):
                    digest = base64.b64encode(hashlib.sha256(body.encode()).digest()).decode()
                    self.assertIn("'sha256-"+digest+"'", policy)
        self.assertIn("X-Robots-Tag: noindex, nofollow", policy)
        self.assertNotIn("Strict-Transport-Security:", policy)
        self.assertNotIn("challenges.cloudflare.com", policy)
        self.assertTrue(all(len(line)<=2000 for line in policy.splitlines()))

    def test_approved_turnstile_and_exact_endpoint(self):
        self.configure_endpoint()
        policy = headers.render(self.root, RELEASE, ENDPOINT)
        self.assertIn("frame-src https://challenges.cloudflare.com", policy)
        self.assertIn("connect-src 'self' https://staging.example.invalid https://challenges.cloudflare.com", policy)
        script = next(part for part in policy.split("; ") if "script-src" in part)
        self.assertNotIn("'unsafe-inline'", script)
        self.assertNotIn("*", script)

    def test_missing_approval_rejected(self):
        self.configure_endpoint()
        with self.assertRaises(ValueError):
            headers.render(self.root, RELEASE)

    def test_http_endpoint_rejected(self):
        bad = "http://staging.example.invalid/ask"
        self.configure_endpoint(bad)
        with self.assertRaises(ValueError):
            headers.render(self.root, RELEASE, bad)

    def test_unprotected_or_wrong_release_rejected(self):
        with self.assertRaises(ValueError):
            headers.render(ROOT, "2026-12-15.portfolio.6")
        path = self.root / "privacy.html"
        text = path.read_text(encoding="utf-8").replace('content="noindex,nofollow"', 'content="index"')
        path.write_text(text, encoding="utf-8")
        with self.assertRaises(ValueError):
            headers.render(self.root, RELEASE)

if __name__ == "__main__":
    unittest.main(verbosity=2)
