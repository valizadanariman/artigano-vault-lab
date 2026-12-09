"""Real WebGL startup smoke test. Requires prepared web assets and Chromium."""
import sys, threading
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from launcher import Handler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
with ThreadingHTTPServer(('127.0.0.1',0),Handler) as server:
    threading.Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        browser=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport={'width':1280,'height':900}); errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto(f'http://127.0.0.1:{server.server_port}/');page.wait_for_function("document.querySelector('#cap').textContent.startsWith('Ready.')",timeout=30000)
        page.locator('[data-m=robot]').click();page.locator('[data-m=film]').click();page.locator('[data-t=gl]').click()
        assert page.locator('#p-gl').is_visible();assert not errors,errors
        browser.close()
    server.shutdown()
print('Browser smoke passed.')
