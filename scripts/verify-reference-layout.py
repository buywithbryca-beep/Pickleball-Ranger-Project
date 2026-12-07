"""Optional browser check for the reported reference-layout mismatch; not a production build dependency."""
import argparse
import json
import shutil
from pathlib import Path
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--base-url', default='http://127.0.0.1:3000')
parser.add_argument('--output-dir', type=Path, default=Path('artifacts/reference-layout'))
parser.add_argument('--chromium-path', default=shutil.which('chromium') or shutil.which('google-chrome'))
args = parser.parse_args()
args.output_dir.mkdir(parents=True, exist_ok=True)
results = []
with sync_playwright() as p:
    browser = p.chromium.launch(**({'executable_path': args.chromium_path} if args.chromium_path else {}), args=['--no-sandbox'])
    for width, height in [(1440, 1000), (390, 844), (320, 700)]:
        context = browser.new_context(viewport={'width': width, 'height': height}, device_scale_factor=1, reduced_motion='reduce')
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.goto(args.base_url.rstrip('/') + '/')
        page.evaluate('document.fonts.ready')
        page.wait_for_load_state('networkidle')
        assert page.locator('.reference-portrait, .reference-header').count() == 0
        assert page.locator('.supplied-hero-video source').get_attribute('src') == '/media/sam-wolves-hero.mp4'
        assert page.locator('.reference-listings').evaluate('el=>getComputedStyle(el).backgroundColor') == 'rgb(32, 52, 65)'
        assert ' '.join(page.locator('#notes-heading').inner_text().split()).lower() == 'get to know the city with me'
        assert page.locator('#notes-heading .reference-heading-script').evaluate('el=>getComputedStyle(el).fontFamily').startswith('"Reference Script"')
        assert page.evaluate("document.fonts.status") == "loaded"
        frame = page.locator('.supplied-hero-frame').bounding_box()
        assert abs(frame['width']/frame['height']-16/9) < .01
        if width > 900:
            assert page.get_by_role('link', name='View Listings', exact=True).is_visible()
        else:
            assert page.get_by_role('link', name='Explore Properties', exact=True).is_visible()
            page.locator('.hero-mobile-menu summary').click()
            assert page.get_by_role('navigation', name='Mobile navigation').get_by_role('link', name='About', exact=True).is_visible()
            page.locator('.hero-mobile-menu summary').click()
        assert page.locator('.reference-service').count() == 4
        assert page.locator('.reference-property').count() == 3
        assert page.locator('#sam, #rentals, #contact, .connect-banner, .meet-section, .rental-strip').count() == 0
        assert page.locator('a[href="#sam"], a[href="#rentals"], a[href="#contact"]').count() == 0
        assert page.locator('.typography-options').count() == 0
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.screenshot(path=str(args.output_dir / f'Sam-Wolves-Website-{width}.png'), full_page=True)
        page.locator('#listings').screenshot(path=str(args.output_dir / f'Sam-Wolves-Properties-{width}.png'))
        if width == 390:
            page.screenshot(path=str(args.output_dir / 'Sam-Wolves-Mobile-Top.png'))
        page.get_by_role('button', name='Book a Consultation', exact=True).first.click()
        page.get_by_role('dialog').wait_for()
        assert page.get_by_role('dialog').get_by_role('link', name='+1 (587) 889-5723').count() == 1
        page.get_by_role('button', name='Close dialog').click()
        page.locator('.reference-property').filter(has_text='City condos').click()
        page.get_by_role('dialog').wait_for()
        assert 'city condos' in page.get_by_role('dialog').inner_text().lower()
        page.get_by_role('button', name='Close dialog').click()
        assert not errors, errors
        results.append({'viewport': f'{width}x{height}', 'serviceColumns': 4, 'propertySearches': 3, 'removedSectionsAbsent': True, 'documentOverflow': False, 'errors': errors})
        context.close()
    browser.close()
print(json.dumps(results, indent=2))
