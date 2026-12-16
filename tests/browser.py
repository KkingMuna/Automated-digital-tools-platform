import shutil
import sys
from playwright.sync_api import sync_playwright

from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from threading import Thread
server = ThreadingHTTPServer(('127.0.0.1', 0), partial(SimpleHTTPRequestHandler, directory=sys.argv[1]))
Thread(target=server.serve_forever, daemon=True).start()
root = f'http://127.0.0.1:{server.server_port}/'
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('chromium') or shutil.which('google-chrome'))
    for width in (360, 1280):
        page = browser.new_page(viewport={'width': width, 'height': 800})
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.goto(root)
        for key, expected in [('split','16,667원'), ('loan','50,000원'), ('text','0바이트'),
                              ('work','480분'), ('budget','3,500,000원'), ('guest','0건')]:
            page.click(f'[data-tool="{key}"]')
            assert expected in page.inner_text('#result')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            assert page.evaluate("Array.from(document.querySelectorAll('input, textarea')).every(e => e.labels.length)")
            assert page.get_attribute('#result','role') == 'status'
            if key == 'split':
                page.fill('#people','0')
                assert page.locator('#result.error').count()
            if key == 'work':
                page.fill('#start','22:00')
                page.fill('#end','02:00')
                assert '180분' in page.inner_text('#result')
            if key == 'text':
                page.fill('#content','가 🙂')
                assert '8바이트' in page.inner_text('#result')
        page.fill('#guestname','=1+1')
        page.click('#guestform button')
        with page.expect_download() as download:
            page.click('#export')
        assert "'=1+1" in download.value.path().read_text()
        page.click('#guestrows button')
        assert '0건' in page.inner_text('#result')
        assert not errors, errors
        print(width, 'OK')
        page.keyboard.press('Tab')
        assert page.evaluate('document.activeElement !== document.body')
        links = page.locator('nav[aria-label="개별 도구"] a')
        assert links.count() == 6
        urls = links.evaluate_all('items => items.map(a => a.href)')
        for url in urls:
            assert page.goto(url).ok
            title = page.inner_text('h1')
            assert title in page.title() and title == page.inner_text('#tool-title')
            assert title in page.get_attribute('meta[name=description]', 'content')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            if url.endswith(('guest.html', 'work.html')):
                with page.expect_download() as sample:
                    page.click('a[download]')
                assert len(sample.value.path().read_text(encoding='utf-8-sig').splitlines()) == 3
        assert not errors, errors
    browser.close()
