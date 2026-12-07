"""Focused optional Chromium QA. Run after pnpm build with the static server on 4175.
Browser emulation is not a physical iOS/Android acceptance test.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = 'http://127.0.0.1:4175'
FULL = 'Enter your name and phone number'
OUT = Path('/tmp/sam-card-motion-review')
OUT.mkdir(exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    context = browser.new_context(viewport={'width':390, 'height':844}, is_mobile=True, has_touch=True)
    page = context.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.add_init_script('''window.motionEvents=[]; window.typingSamples=[];
      document.addEventListener('DOMContentLoaded',()=>{
        const v=document.querySelector('video');
        for(const name of ['play','ended']) v.addEventListener(name,()=>window.motionEvents.push({name,time:performance.now(),media:v.currentTime}));
        window.sampleTimer=setInterval(()=>window.typingSamples.push({time:performance.now(),text:document.querySelector('textarea').placeholder}),250);
      });''')
    page.goto(BASE+'/card', wait_until='domcontentloaded')
    page.wait_for_function('document.querySelector("video").currentTime > .3')
    assert page.locator('video').evaluate('v=>v.muted && v.playsInline && v.playbackRate===1 && !v.loop')
    page.wait_for_function('window.motionEvents.filter(e=>e.name==="ended").length===2 && !document.querySelector(".approved-card-skip")', timeout=28000)
    events = page.evaluate('window.motionEvents')
    ended = [e for e in events if e['name']=='ended']
    assert 9 < (ended[1]['time']-ended[0]['time'])/1000 < 12, events
    assert page.locator('video').evaluate('v=>v.ended && v.paused')
    samples = page.evaluate('window.typingSamples')
    later = [s['text'] for s in samples if 13000 < s['time'] < 19000]
    assert len(set(later)) > 3, later
    page.wait_for_timeout(500)
    assert page.locator('textarea').get_attribute('placeholder') == FULL
    page.wait_for_timeout(1500)
    assert page.locator('textarea').get_attribute('placeholder') == FULL
    page.locator('textarea').focus()
    assert page.locator('textarea').evaluate('e=>getComputedStyle(e).fontSize') == '16px'
    page.locator('textarea').blur()
    page.wait_for_timeout(500)
    assert page.locator('textarea').get_attribute('placeholder') == FULL
    assert not errors, errors
    print('Two natural 1x passes, typing through 13–19s, final static hold and no budget restart PASS', events, flush=True)
    context.close()

    for width,height in [(390,844),(320,568)]:
        context = browser.new_context(viewport={'width':width,'height':height}, reduced_motion='reduce')
        page = context.new_page()
        page.goto(BASE+'/card', wait_until='networkidle')
        page.evaluate('document.fonts.ready')
        assert page.locator('textarea').get_attribute('placeholder') == FULL
        assert page.locator('video').evaluate('v=>v.paused')
        assert page.locator('textarea').evaluate('e=>getComputedStyle(e,"::placeholder").fontSize') == '10px'
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight')
        page.screenshot(path=str(OUT/f'card-{width}.png'))
        # Inspect Chromium's real native placeholder box, including its UA shadow tree.
        cdp = context.new_cdp_session(page)
        document = cdp.send('DOM.getDocument',{'depth':-1,'pierce':True})['root']
        def find(node):
            attrs=node.get('attributes',[])
            if node.get('nodeName')=='DIV' and 'placeholder' in attrs:
                return node
            for child in node.get('children',[])+node.get('shadowRoots',[]):
                found=find(child)
                if found: return found
        node = find(document)
        assert node, 'native placeholder not found'
        obj = cdp.send('DOM.resolveNode',{'nodeId':node['nodeId']})['object']['objectId']
        box = cdp.send('Runtime.callFunctionOn',{'objectId':obj,'functionDeclaration':'function(){const s=getComputedStyle(this);return {height:this.getBoundingClientRect().height,scroll:this.scrollHeight,width:this.clientWidth,font:s.fontSize,line:s.lineHeight,text:this.textContent};}','returnByValue':True})['result']['value']
        assert box['scroll'] <= box['height'] + 1, box
        print(width,'smaller complete wrapping placeholder + reduced motion PASS',box,flush=True)
        page.locator('textarea').focus()
        assert page.locator('textarea').evaluate('e=>getComputedStyle(e).fontSize') == '16px'
        context.close()

    context=browser.new_context(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
    page=context.new_page();page.goto(BASE+'/card',wait_until='domcontentloaded')
    page.get_by_role('button',name='Skip opening animation').wait_for()
    box=page.locator('.approved-card').bounding_box()
    page.touchscreen.tap(box['x']+25,box['y']+25)
    assert page.locator('.approved-card-animation.playing').count()==0
    page.locator('textarea').focus();page.locator('textarea').fill('Michael 403 555 0123')
    page.wait_for_timeout(500)
    assert page.locator('textarea').get_attribute('placeholder')==FULL
    assert page.locator('textarea').input_value()=='Michael 403 555 0123'
    print('Tap skip and stop typewriting during input PASS',flush=True)
    context.close();browser.close()
