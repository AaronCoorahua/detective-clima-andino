"""Servidor local del juego sin caché: el navegador siempre recibe la última versión.

    python serve.py          ->  http://127.0.0.1:8765
"""
import functools
import http.server
from pathlib import Path

PORT = 8765
WEB = Path(__file__).parent / "web"


class NoCache(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0")
        super().end_headers()


if __name__ == "__main__":
    handler = functools.partial(NoCache, directory=str(WEB))
    with http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler) as srv:
        print(f"Juego en http://127.0.0.1:{PORT}  (Ctrl+C para detener)")
        srv.serve_forever()
