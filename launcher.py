"""Start the bundled 3D lab on loopback and open the default browser."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
import sys
import webbrowser

ROOT = Path(getattr(sys, '_MEIPASS', Path(__file__).resolve().parent)) / 'web'

class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)
    def end_headers(self):
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Referrer-Policy', 'no-referrer')
        self.send_header('Content-Security-Policy', "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'")
        super().end_headers()
    def list_directory(self, path):
        self.send_error(403)
        return None

def main():
    if not (ROOT/'vendor/three.min.js').is_file():
        sys.exit('Missing Three.js. Run npm install and npm run prepare:web first.')
    with ThreadingHTTPServer(('127.0.0.1', 0), Handler) as server:
        url = f'http://127.0.0.1:{server.server_port}/'
        print(f'Artigano Vault Lab v1.0.0\nOpen {url}\nKeep this window open. Press Ctrl+C to stop.', flush=True)
        try: webbrowser.open(url)
        except Exception: pass
        try: server.serve_forever()
        except KeyboardInterrupt: pass

if __name__=='__main__': main()
