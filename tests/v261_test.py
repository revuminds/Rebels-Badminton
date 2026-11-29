"""v26.1 checks (synthetic, no device data): python3 tests/v261_test.py  – runs v261_check.js and the v26 women's-games check"""
import pathlib
from playwright.sync_api import sync_playwright
ROOT=pathlib.Path(__file__).resolve().parent.parent
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    c=b.new_context(timezone_id='Asia/Dubai',viewport={'width':1194,'height':834})
    c.route('**/*',lambda r:r.continue_() if r.request.url.startswith(('file:','data:','blob:')) else r.abort())
    pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('file://'+str(ROOT/'dist/RebelsBadminton.html'));pg.wait_for_timeout(500)
    bad=0
    import sys
    for f in (sys.argv[1:] or ['v261_check.js','v26_check.js']):
        pg.add_script_tag(path=str(ROOT/'tests'/f))
        for r in pg.evaluate('window.__SCHED'):
            bad+=not r['ok'];print('PASS' if r['ok'] else 'FAIL',f,'|',r['name'],'|',r['msg'],'|',r.get('info','')[:200])
    print('page errors:',errs[:5]);print('FAILS',bad)
    b.close()
