"""Optional approved-card QA; requires Python Playwright + Chromium/WebKit, not app runtime.
Run after pnpm build, with scripts/serve.mjs serving dist on the given base URL.
Emulation does NOT establish physical iOS/Android keyboard, camera, sharing or installation.
"""
import argparse
import base64
import json
import re
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', default='http://127.0.0.1:4175')
parser.add_argument('--output-dir', type=Path, default=Path(__file__).resolve().parents[1] / 'artifacts/card-review')
parser.add_argument('--engines', nargs='+', choices=['chromium', 'webkit'], default=['chromium', 'webkit'])
parser.add_argument('--chromium-path', default=shutil.which('chromium') or shutil.which('google-chrome'))
args = parser.parse_args()
OUT = args.output_dir
OUT.mkdir(parents=True, exist_ok=True)
BASE = args.base_url.rstrip('/')
ROOT = Path(__file__).resolve().parents[1]
results = []


def close(page):
    page.get_by_role('button', name='Close dialog', exact=True).click()


def check_vcf(text):
    unfolded = re.sub(r'\r?\n[ \t]', '', text)
    for value in ['BEGIN:VCARD', 'VERSION:3.0', 'FN:Sam Wolves', '+15878895723', 'Samuelwall99@outlook.com', 'TITLE:REALTOR', f'URL:{BASE}']:
        assert value in unfolded, value
    photo = re.search(r'PHOTO;ENCODING=b;TYPE=JPEG:([^\r\n]+)', unfolded)
    assert photo and base64.b64decode(photo[1]) == (ROOT / 'public/media/sam-vcard.jpg').read_bytes()
    assert 'ORG:' not in unfolded


with sync_playwright() as p:
    for engine in args.engines:
        browser = p.chromium.launch(**({'executable_path': args.chromium_path} if args.chromium_path else {}), args=['--no-sandbox']) if engine == 'chromium' else p.webkit.launch()
        for width, height in [(390, 844), (320, 568), (412, 915), (844, 390)]:
            context = browser.new_context(viewport={'width': width, 'height': height}, device_scale_factor=2, is_mobile=True, has_touch=True, accept_downloads=True)
            page = context.new_page()
            errors = []
            page.on('pageerror', lambda error: errors.append(str(error)))
            assert page.goto(BASE + '/card', wait_until='domcontentloaded').status == 200
            page.wait_for_function('document.querySelector("video").currentTime > 0')
            playing = page.locator('video').evaluate('(v)=>({current:v.currentTime,rate:v.playbackRate,muted:v.muted,inline:v.playsInline,loop:v.loop})')
            assert playing['muted'] and playing['inline'] and not playing['loop'] and playing['rate'] == 1, playing
            if width == 390:
                # A real hotspot works while the approved animation is still playing.
                page.get_by_role('button', name='Book a Showing', exact=True).click()
                assert page.get_by_role('dialog').get_by_role('link', name='Call Sam', exact=True).get_attribute('href') == 'tel:+15878895723'
                assert page.locator('video').evaluate('v=>v.paused')
                close(page)
                page.reload(wait_until='domcontentloaded')
                page.get_by_role('button', name='Skip opening animation').wait_for()
                skip_box = page.locator('.approved-card').bounding_box()
                page.touchscreen.tap(skip_box['x'] + 30, skip_box['y'] + 30)
                page.wait_for_function('!document.querySelector(".approved-card-skip")')
                assert page.locator('.approved-card-animation.playing').count() == 0
                page.reload(wait_until='domcontentloaded')
            # The first ended event starts the requested second normal-speed pass.
            page.wait_for_function('document.querySelector("video").ended && !document.querySelector(".approved-card-skip")', timeout=35000)
            assert page.locator('.approved-card-animation.playing').count() == 0
            assert page.locator('video').evaluate('v=>v.paused')
            art = page.locator('.approved-card').bounding_box()
            assert abs(art['width'] / art['height'] - 9 / 16) < .002
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth && document.documentElement.scrollHeight <= innerHeight')
            assert page.locator('nav,header,footer').count() == 0
            assert page.locator('.approved-card-footer > *').count() == 4
            assert page.locator('.approved-card-live-controls').inner_text().strip() == ''
            assert page.locator('textarea').get_attribute('placeholder') == 'Enter your name and phone number'
            for locator in ['a[href^="tel:"]', 'a[href^="mailto:"]']:
                if height > width:
                    assert page.locator(locator).bounding_box()['height'] >= 24
            screenshot = OUT / f'Sam-Wolves-Approved-Card-{engine}-{width}.png'
            page.screenshot(path=str(screenshot))
            if width == 390:
                page.get_by_role('button', name='Scan My Card', exact=True).click()
                svg = page.locator('.approved-card-qr svg')
                svg.wait_for()
                assert page.locator('.dialog-backdrop.full').evaluate('el=>getComputedStyle(el).backgroundColor') == 'rgb(255, 255, 255)'
                assert page.locator('.dialog').inner_text().strip() == 'Sam Wolves contact QR code'
                qr_path = OUT / f'Sam-Wolves-Approved-QR-{engine}.png'
                page.screenshot(path=str(qr_path))
                # Decode the actual rendered QR when the optional OpenCV QA package exists.
                import cv2
                decoded, _, _ = cv2.QRCodeDetector().detectAndDecode(cv2.imread(str(qr_path)))
                assert decoded == BASE + '/connect', decoded
                close(page)
                entry = page.locator('#mobile-card-introduction')
                entry.focus()
                assert page.locator('.approved-card-entry.expanded').count() == 1
                # Simulate visualViewport keyboard shrink; this is not an OS keyboard test.
                page.evaluate('Object.defineProperty(visualViewport,"height",{configurable:true,value:420}); visualViewport.dispatchEvent(new Event("resize"))')
                page.wait_for_timeout(100)
                box = page.locator('.approved-card-entry').bounding_box()
                assert box['y'] >= 0 and box['y'] + box['height'] <= 420
                entry.fill('Michael 12345')
                page.get_by_role('button', name='Review contact details').click()
                assert page.get_by_role('alert').inner_text() == 'Enter one name and a valid phone number.'
                entry.fill('Michael +1 403 555 0123 — interested in a condo')
                page.get_by_role('button', name='Review contact details').click()
                name = page.get_by_role('textbox', name='Your name', exact=True)
                assert name.input_value() == 'Michael'
                assert '4035550123' in re.sub(r'\D', '', page.get_by_role('textbox', name='Phone number', exact=True).input_value())
                name.focus()
                page.evaluate('visualViewport.dispatchEvent(new Event("resize")); visualViewport.dispatchEvent(new Event("scroll"))')
                page.wait_for_timeout(100)
                assert name.evaluate('el=>el===document.activeElement')
                page.get_by_text('Your introduction', exact=True).click()
                assert page.locator('.card-introduction-review p').inner_text().endswith('interested in a condo')
                page.get_by_role('button', name='Back', exact=True).click()
                page.locator('#exchange-text').fill('Michael +1 403 555 0123 — changed optional notes')
                page.get_by_role('button', name='Review your details', exact=True).click()
                page.get_by_text('Your introduction', exact=True).click()
                assert page.locator('.card-introduction-review p').inner_text().endswith('changed optional notes')
                page.get_by_role('checkbox').nth(0).check()
                page.get_by_role('checkbox').nth(1).check()
                page.get_by_role('button', name='Confirm & connect').click()
                assert 'Your details have not been saved and no automatic message has been sent.' in page.locator('.exchange-result').inner_text()
                page.screenshot(path=str(OUT / f'Sam-Wolves-Approved-Exchange-{engine}.png'))
                close(page)
                page.reload(wait_until='networkidle')
                page.get_by_role('button', name='Save Contact', exact=True).click()
                with page.expect_download() as download_info:
                    page.get_by_role('button', name='Download Sam’s contact', exact=True).click()
                download = download_info.value
                check_vcf(Path(download.path()).read_text())
                close(page)
                page.get_by_role('button', name='Save Contact', exact=True).click()
                page.get_by_role('button', name='Import their .vcf', exact=True).click()
                page.locator('input[type=file]').set_input_files({'name':'Michael.vcf','mimeType':'text/vcard','buffer':b'BEGIN:VCARD\r\nVERSION:3.0\r\nFN:Michael\r\nTEL;TYPE=CELL:+14035550123\r\nEND:VCARD\r\n'})
                assert page.get_by_role('textbox', name='Your name', exact=True).input_value() == 'Michael'
                close(page)
                page.get_by_role('link', name='My website', exact=True).click()
                assert page.url == BASE + '/'
                page.goto(BASE + '/card', wait_until='networkidle')
                page.get_by_role('link', name='Listings', exact=True).click()
                assert page.url == BASE + '/'
                page.goto(BASE + '/connect')
                assert page.get_by_role('button', name='Save Contact', exact=True).count() == 1
                assert page.locator('a[href="/card"],a[href="/workspace"],a[href="/intelligence"]').count() == 0
                page.goto(BASE + '/card', wait_until='networkidle')
                manifest = page.evaluate('fetch("/card.webmanifest").then(r=>r.json())')
                assert manifest['start_url'] == '/card' and manifest['scope'] == '/card' and manifest['display'] == 'standalone'
                assert page.locator('meta[name=viewport]').get_attribute('content').endswith('viewport-fit=cover')
                page.wait_for_function('navigator.serviceWorker.controller !== null')
                cached = page.evaluate('caches.keys().then(async keys=>Promise.all(keys.map(async key=>({key,urls:(await (await caches.open(key)).keys()).map(r=>r.url)}))))')
                urls = [url for cache in cached for url in cache['urls']]
                assert any('/assets/' in url and '.js' in url for url in urls)
                assert any('digital-card-final.jpg' in url for url in urls)
                assert all(not any(value in url for value in ['/api/', '/intelligence', '/connect', 'digital-card-animated.mp4']) for url in urls)
                context.set_offline(True)
                page.goto(BASE + '/card/?review=offline', wait_until='domcontentloaded')
                page.wait_for_timeout(2800)
                assert page.locator('.approved-card-art').evaluate('el=>el.complete && el.naturalWidth === 720')
                assert page.locator('.approved-card-animation.playing').count() == 0
                page.get_by_role('button', name='Scan My Card', exact=True).click()
                page.locator('.approved-card-qr svg').wait_for()
                assert page.locator('.approved-card-qr svg').count() == 1
                close(page)
                page.get_by_role('button', name='Save Contact', exact=True).click()
                with page.expect_download() as offline_download:
                    page.get_by_role('button', name='Download Sam’s contact', exact=True).click()
                check_vcf(Path(offline_download.value.path()).read_text())
                context.set_offline(False)
            assert not errors, errors
            results.append({'engine':engine, 'viewport':f'{width}x{height}', 'art':art, 'footerControls':4, 'screenshot':str(screenshot), 'runtimeErrors':errors})
            print(f'{engine} {width}x{height}: PASS', flush=True)
            context.close()
        # Reduced-motion and network-failure use the unaltered static final frame.
        for reduced in [True, False]:
            context = browser.new_context(viewport={'width':390,'height':844}, reduced_motion='reduce' if reduced else 'no-preference')
            if not reduced:
                context.route('**/digital-card-animated.mp4', lambda route: route.abort())
            page = context.new_page()
            page.goto(BASE + '/card', wait_until='networkidle')
            page.wait_for_timeout(2800)
            assert page.locator('.approved-card-animation.playing').count() == 0
            assert page.locator('.approved-card-art').evaluate('el=>el.complete && el.naturalWidth===720')
            context.close()
        # Native file share/rejection are controlled API stubs, not OS share-sheet tests.
        for reject in [False, True]:
            context = browser.new_context(viewport={'width':390,'height':844}, accept_downloads=True)
            context.add_init_script('window.__shareCalls=[]; Object.defineProperty(navigator,"canShare",{value:()=>true}); Object.defineProperty(navigator,"share",{value:async data=>{window.__shareCalls.push({name:data.files[0].name,text:await data.files[0].text()}); '+('throw new DOMException("Unavailable","NotAllowedError");' if reject else '')+'}});')
            page = context.new_page()
            page.goto(BASE + '/card', wait_until='networkidle')
            page.get_by_role('button', name='Save Contact', exact=True).click()
            if reject:
                with page.expect_download() as fallback:
                    page.get_by_role('button', name='Share Sam’s contact', exact=True).click()
                check_vcf(Path(fallback.value.path()).read_text())
            else:
                page.get_by_role('button', name='Share Sam’s contact', exact=True).click()
                page.get_by_role('status').wait_for()
                assert page.get_by_role('status').inner_text() == 'Contact file shared.'
            assert page.evaluate('window.__shareCalls.length') == 1
            check_vcf(page.evaluate('window.__shareCalls[0].text'))
            context.close()
        browser.close()
(OUT / 'approved-card-checks.json').write_text(json.dumps(results, indent=2) + '\n')
print('Approved card engine checks passed. Real handset/production-domain tests remain outstanding.', flush=True)
