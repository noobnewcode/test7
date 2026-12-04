"""Offline responsive/navigation DOM fixture. Not a deployed-site integration test."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':1440,'height':900})
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content('''<header><div class="brand">Hori</div><div class="navlabel">Navigation</div><nav id="nav"></nav><div class="sidefoot">Footer</div></header><main><div class="topbar"><span id="crumb">Hôm nay</span><button>◐</button><div class="studio-actions"><button onclick="window.installed=true">Cài ứng dụng</button><button>Chia sẻ</button></div><button id="accountTop">Đăng nhập / Đăng ký</button><button id="releaseAvatar">H</button></div><div id="overview"><div class="dashgrid"><div class="tile"><b>3.64</b>GPA</div><div class="tile"><b>28/135</b>Tín chỉ</div><div class="tile">Học tập</div><div class="tile">Nhiệm vụ</div></div></div><div id="view"><section class="gpa8"><h2>GPA</h2><form><label>Môn học<input value="Toán"></label><label>Tín chỉ<input type="number" value="3"></label><button>Lưu</button></form><div class="gpa8-table"><table><tr><td>Học phần</td><td>Điểm</td></tr></table></div></section><section class="academic7"><div class="calendar7">'''+''.join('<button class="calday"><b>'+str(i)+'</b><small class="exam7">Lịch thi môn học</small></button>' for i in range(1,32))+'''</div></section></div></main>''')
    for f in ['design.css','premium.css','studio.css','workspace.css','brand.css','mobile11.css']:
        page.add_style_tag(content=(root/f).read_text())
    page.add_script_tag(content='''let tab='Hôm nay';const nav=document.querySelector('#nav');const names=['Không gian','Hôm nay','Lộ trình','Học tập','Tài chính','Thống kê','AI','Cài đặt','Lịch','Năng lực','Gia đình','Tập trung','Kế hoạch','Nhắc nhở','Mục tiêu','Hồ sơ','Ngoại ngữ','Trung tâm học','Tìm kiếm','Báo cáo','Dữ liệu','Công cụ nâng cao','Flashcard','Thông báo'];nav.innerHTML=names.map(t=>`<button data-tab="${t}">${t}</button>`).join('');function render(){for(const b of nav.querySelectorAll('button')){b.classList.toggle('active',b.dataset.tab===tab);if(b.dataset.tab===tab)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}document.querySelector('#crumb').textContent=tab;}nav.onclick=e=>{const b=e.target.closest('[data-tab]');if(b){tab=b.dataset.tab;render()}};render();''')
    for f in ['brand-icons.js','mobile11.js']:page.add_script_tag(content=(root/f).read_text())
    for width in [320,390,430,768,900,1024,1440]:
        page.set_viewport_size({'width':width,'height':844});page.wait_for_timeout(50)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),f'page overflow {width}'
        if width<=900:
            assert page.locator('.mobile-more').is_visible()
            assert page.locator('#nav button:visible').count()==4
            page.locator('.mobile-more').click();assert page.locator('#mobileMenu').is_visible()
            assert page.locator('[data-destination]').count()==20
            assert page.locator('#nav button:visible').count()==4
            page.locator('.mobile-search').fill('ngoai ngu');assert page.locator('[data-destination]').count()==1
            page.locator('[data-destination="Ngoại ngữ"]').click();assert page.locator('#crumb').inner_text()=='Ngoại ngữ'
            assert page.locator('.mobile-more').get_attribute('aria-current')=='page'
            page.locator('#nav [data-tab="Học tập"]').click();assert page.locator('#crumb').inner_text()=='Học tập'
            page.locator('.mobile-more').click();page.keyboard.press('Escape');assert not page.locator('#mobileMenu').is_visible()
            page.locator('.mobile-more').click();page.locator('[data-action="install"]').click();assert page.evaluate('window.installed')
        else:
            assert not page.locator('.mobile-more').is_visible()
            assert page.locator('#nav button:visible').count()==24
            page.locator('#nav [data-tab="AI"]').click();assert page.locator('#crumb').inner_text()=='AI'
    assert not errors,errors
    print('PASS: 7 viewport widths (320, 390, 430, 768, 900, 1024, 1440); navigation, menu search, active state, Escape, install action, no page overflow; isolated DOM fixture.')
    browser.close()
