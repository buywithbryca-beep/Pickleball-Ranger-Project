"""Capture and verify the actual standalone card; run with the built static server on :4175.
Requires Python Playwright and Chromium. This is an optional development check, not a build dependency.
"""
import argparse
import json
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', default='http://127.0.0.1:4175')
parser.add_argument('--output-dir', type=Path, default=Path(__file__).resolve().parents[1] / 'artifacts/card-review')
parser.add_argument('--chromium-path', default=shutil.which('chromium') or shutil.which('google-chrome'))
args = parser.parse_args()
OUT = args.output_dir
OUT.mkdir(parents=True, exist_ok=True)
BASE = args.base_url.rstrip('/')
results = []
with sync_playwright() as p:
    browser = p.chromium.launch(**({'executable_path': args.chromium_path} if args.chromium_path else {}), args=['--no-sandbox'])
    for width, height in [(390, 844), (320, 568)]:
        context = browser.new_context(viewport={'width': width, 'height': height}, device_scale_factor=2, is_mobile=True, has_touch=True, accept_downloads=True)
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        response = page.goto(BASE + '/card')
        assert response.status == 200
        page.wait_for_timeout(3300)
        page.evaluate('document.fonts.ready')
        dimensions = page.evaluate('({width:innerWidth,height:innerHeight,scrollWidth:document.documentElement.scrollWidth,scrollHeight:document.documentElement.scrollHeight})')
        assert dimensions['scrollWidth'] <= width, dimensions
        assert dimensions['scrollHeight'] <= height, dimensions
        assert page.locator('.mobile-card-apps > *').count() == 8
        assert page.locator('nav, header, footer').count() == 0
        assert page.locator('input, textarea').count() == 1
        assert page.locator('.mobile-card-apps').inner_text().strip() == ''
        assert page.get_by_role('link', name='My website', exact=True).get_attribute('href') == '/'
        assert page.get_by_role('link', name='KDABRA', exact=True).get_attribute('href') == '/intelligence'
        assert page.locator('input').get_attribute('placeholder') == 'Enter your name and phone number...'
        screenshot = OUT / (f'Sam-Wolves-Mobile-Card-{width}x{height}.png')
        page.screenshot(path=str(screenshot), full_page=False)
        if width == 390:
            page.screenshot(path=str(OUT / 'Sam-Wolves-Mobile-Card.png'), full_page=False)
            page.get_by_role('button', name='Show my full-screen QR code').click()
            page.locator('.qr-code svg').wait_for()
            assert page.locator('.qr-code svg').count() == 1
            page.screenshot(path=str(OUT / 'Sam-Wolves-Mobile-QR.png'))
            page.get_by_role('button', name='Close dialog').click()
            page.locator('input').fill('Michael +1 403 555 0123')
            page.get_by_role('button', name='Expand and review contact details').click()
            assert page.get_by_role('textbox', name='Your name', exact=True).input_value() == 'Michael'
            assert '4035550123' in page.get_by_role('textbox', name='Phone number', exact=True).input_value().replace(' ', '').replace('-', '').replace('(', '').replace(')', '')
            page.screenshot(path=str(OUT / 'Sam-Wolves-Mobile-Exchange.png'))
            page.get_by_role('button', name='Close dialog').click()
            page.get_by_role('button', name='Scan or import their business card').click()
            assert page.get_by_role('button', name='Scan a business card').count() == 1
            assert page.get_by_role('button', name='Import a vCard').count() == 1
            page.get_by_role('button', name='Close dialog').click()
            with page.expect_download() as download_info:
                page.get_by_role('button', name='Share my contact (.vcf)').click()
            download = download_info.value
            vcf = Path(download.path()).read_text()
            for required in ['PHOTO;ENCODING=b;TYPE=JPEG:', 'Sam Wolves', '+15878895723', 'Samuelwall99@outlook.com']:
                assert required in vcf, required
            manifest = page.evaluate("fetch('/card.webmanifest').then(r=>r.json())")
            assert manifest['start_url'] == '/card' and manifest['scope'] == '/card'
            page.wait_for_function("navigator.serviceWorker.controller !== null")
            cached = page.evaluate("caches.keys().then(async keys => Promise.all(keys.map(async key => ({key, urls: (await (await caches.open(key)).keys()).map(r=>r.url)}))))")
            assert all('/api/' not in url and '/intelligence' not in url and '/connect' not in url for cache in cached for url in cache['urls'])
            assert any('/assets/' in url and '.js' in url for cache in cached for url in cache['urls'])
            assert any('/assets/' in url and '.css' in url for cache in cached for url in cache['urls'])
            context.set_offline(True)
            page.goto(BASE + '/card/?review=offline')
            page.wait_for_timeout(1200)
            assert page.locator('.mobile-card-apps > *').count() == 8
            assert page.locator('.mobile-card').evaluate('(el) => getComputedStyle(el).position') == 'relative'
            page.get_by_role('button', name='Show my full-screen QR code').click()
            page.locator('.qr-code svg').wait_for()
            page.get_by_role('button', name='Close dialog').click()
            context.set_offline(False)
            page.goto(BASE + '/connect')
            assert page.get_by_role('button', name='Save Contact', exact=True).count() == 1
            assert page.locator('a[href="/card"], a[href="/workspace"], a[href="/intelligence"]').count() == 0
        assert not errors, errors
        results.append({'viewport': f'{width}x{height}', 'dimensions': dimensions, 'icons': 8, 'websiteChrome': False, 'screenshot': str(screenshot), 'errors': errors})
        context.close()
    browser.close()
(Path(__file__).resolve().parents[1] / 'docs/mobile-card-checks.json').write_text(json.dumps(results, indent=2) + '\n')
print(json.dumps(results, indent=2))
