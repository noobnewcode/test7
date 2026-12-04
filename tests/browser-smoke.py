from pathlib import Path
from playwright.sync_api import sync_playwright
import mimetypes
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(service_workers='block',viewport={'width':1280,'height':800})
    errors=[];page.on('pageerror',lambda error:errors.append(str(error)))
    def route(r):
        from urllib.parse import urlparse
        path=urlparse(r.request.url).path
        if path=='/api/config':return r.fulfill(status=200,content_type='application/json',body='{}')
        f=root/(path.lstrip('/') or 'index.html')
        if f.is_file():return r.fulfill(status=200,content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream',body=f.read_bytes())
        return r.fulfill(status=404,body='not found')
    page.route('https://futurepath.test/**',route)
    page.goto('https://futurepath.test/');page.locator('#nav [data-tab="Dữ liệu"]').wait_for(timeout=10000);
    if page.locator('#fpGuest').is_visible(): page.locator('#fpGuest').click()
    tabs=page.locator('#nav [data-tab]').evaluate_all('(els)=>els.map(e=>e.dataset.tab)')
    for t in tabs:
        page.locator('#nav [data-tab]').filter(has_text=t).first # exact selector below
        page.locator(f'#nav [data-tab="{t}"]').first.click()
        assert page.locator('#crumb').inner_text()==t,t
    page.locator('#nav [data-tab="Trung tâm học"]').click()
    page.locator('#wsLang [name=lang]').select_option('zh');page.locator('#wsLang [name=target]').fill('HSK 4');page.locator('#wsLang button').click()
    assert 'HSK 4' in page.locator('#view').inner_text()
    page.locator('#wsStudy [name=title]').fill('Ngữ pháp thử');page.locator('#wsStudy [name=note]').fill('Ghi chú thử');page.locator('#wsStudy button').click();assert 'Ghi chú thử' in page.locator('#view').inner_text()
    page.locator('#nav [data-tab="Hôm nay"]').click()
    if page.locator("#start8").count():
        page.locator("#start8 [name=name]").fill("Test user");page.locator("#start8 [name=goal]").fill("Study");page.locator("#start8 button").click()
    page.locator('.workspace-panel summary').click();page.locator('[data-visible="week"]').uncheck();assert page.locator('[data-card="week"]').count()==0
    page.reload();page.locator('#nav [data-tab="Dữ liệu"]').wait_for(timeout=10000);assert page.locator('[data-card="week"]').count()==0
    page.set_viewport_size({'width':390,'height':844});page.locator('.mobile-more').click();page.locator('[data-destination="Trung tâm học"]').click();assert 'HSK 4' in page.locator('#view').inner_text()
    assert not errors,errors
    print(f'PASS: {len(tabs)} navigation tabs, language setup, journal, dashboard persistence, mobile viewport; no page errors')
    browser.close()
