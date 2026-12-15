"""Serve the prebuilt workspace with the same public assets as the source build."""
import sys
import webbrowser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
READY = ROOT / "ready"
PUBLIC = ROOT / "public"


class StudyHandler(SimpleHTTPRequestHandler):
    extensions_map = {**SimpleHTTPRequestHandler.extensions_map,
                      ".js": "text/javascript", ".css": "text/css",
                      ".wasm": "application/wasm", ".glb": "model/gltf-binary"}

    def translate_path(self, path):
        url = urlsplit(path).path
        self.directory = str(READY if url in ("/", "/index.html") or url.startswith("/assets/") else PUBLIC)
        return super().translate_path(path)

    def list_directory(self, path):
        self.send_error(404)


if __name__ == "__main__":
    if not all((ROOT / p).is_file() for p in ("ready/index.html", "public/field-study/study.json")):
        raise SystemExit("Extract the complete project folder before launching FIELD MASTER.")
    url = "http://127.0.0.1:5198/#/library"
    with ThreadingHTTPServer(("127.0.0.1", 5198), StudyHandler) as server:
        print("FIELD MASTER |", url, "| Ctrl+C to stop.", flush=True)
        if "--no-browser" not in sys.argv:
            webbrowser.open(url)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
