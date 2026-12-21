#!/usr/bin/env python3
# Local preview with caching off, so a refresh always shows the newest lessons.
import http.server, functools
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
http.server.ThreadingHTTPServer(('', 8765), functools.partial(H, directory='site')).serve_forever()
