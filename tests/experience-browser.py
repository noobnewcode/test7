"""Isolated presentation fixture, not production backend/browser integration."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
 page=b.new_page(viewport={'width':1440,'height':900}); errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.set_content('''<header><div class="brand"><img alt=""><b>Hori</b></div><div class="navlabel">Nav</div><nav id="nav"></nav><div class="sidefoot">Footer</div></header><main><div class="topbar"><span>Không gian / <b id="crumb">Hôm nay</b></span><button id="theme">◐</button><div class="studio-actions"><button>Cài ứng dụng</button><button>Chia sẻ</button></div><button id="accountTop">Tài khoản</button><button id="releaseAvatar">H</button></div><div id="overview"></div><div id="view" class="studio-home"></div></main>''')
 for f in ['design.css','premium.css','studio.css','workspace.css','brand.css','mobile11.css','experience.css']:page.add_style_tag(content=(root/f).read_text())
 page.add_script_tag(content='''const $=id=>document.getElementById(id),esc=x=>String(x??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');let tab='Hôm nay';const date=()=> '2026-12-05';let s={universal:{name:'Người dùng',goals:[{name:'Mục tiêu thử',deadline:'2026-12-07'}],events:[]},exams:[{name:'Thi thử',date:'2026-12-06',time:'08:00'}]};const a=[{name:'Việc thường',priority:'normal'},{name:'Việc ưu tiên',priority:'high'},{name:'Việc đã xong',done:true}];const tasks=()=>a;const names=['Không gian','Hôm nay','Lộ trình','Học tập','Tài chính','Thống kê','AI','Cài đặt','Lịch','Năng lực','Gia đình','Tập trung','Kế hoạch','Nhắc nhở','Mục tiêu','Hồ sơ','Ngoại ngữ','Trung tâm học','Tìm kiếm','Báo cáo','Dữ liệu','Công cụ nâng cao','Sổ ngoại ngữ','Thông báo'];$('nav').innerHTML=names.map(t=>`<button data-tab="${t}">${t}</button>`).join('');function render(){$('crumb').textContent=tab;$('view').classList.toggle('studio-home',tab==='Hôm nay');for(const b of $('nav').querySelectorAll('[data-tab]'))b.classList.toggle('active',b.dataset.tab===tab);if(tab==='Hôm nay'){$('overview').innerHTML='<div class="hero"><div><small>Date</small><h1>Title</h1><p>Subtitle</p></div><div class="ring" style="--pct:33%"><div><b>33%</b><small>Hôm nay</small></div></div></div><div class="dashgrid">'+['tasks','goals','study','languages','week'].map(k=>`<div class="tile ws-tile" data-card="${k}"><small>${k}</small><b>3</b><button>Mở</button></div>`).join('')+'</div>';$('view').innerHTML='<section class="quick8"><div><h3>Không gian</h3></div><button data-go8="Không gian">Mục tiêu</button></section><section><h2>Việc hôm nay</h2><progress value="1" max="3"></progress>'+a.map((t,i)=>`<div class="line"><input data-task="${i}" type="checkbox" ${t.done?'checked':''}><span>${t.name}</span><button data-delete="${i}">Xóa</button></div>`).join('')+'<form id="add"><input name="name"><button>Thêm</button></form></section><section><h3>Tiến độ</h3></section>';$('view').querySelectorAll('[data-task]').forEach(e=>e.onchange=()=>{a[e.dataset.task].done=e.checked;render()})}else{$('overview').innerHTML='';$('view').innerHTML='<section><h2>Bảng điểm</h2><div class="gpa-sim"><h3>Mô phỏng GPA</h3></div></section><section><h2>Tiến độ</h2></section><section><h2>Lịch thi</h2></section>'}}$('nav').onclick=e=>{const x=e.target.closest('[data-tab]');if(x){tab=x.dataset.tab;render()}};render();''')
 for f in ['brand-icons.js','mobile11.js']:page.add_script_tag(content=(root/f).read_text())
 page.add_script_tag(content=(root/'experience.js').read_text().replace('export ','')+'\ninstallExperience();')
 for width in [320,390,430,768,900,1024,1440]:
  page.set_viewport_size({'width':width,'height':900});page.wait_for_timeout(60)
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),width
  assert page.locator('.hori-task-list .line').first.inner_text().startswith('Việc ưu tiên')
  assert page.locator('.hori-event').count()==2
  assert page.locator('.hori-event').first.inner_text().find('Thi thử')>=0
  if width<=900:
   assert page.locator('#nav button:visible').count()==4
   page.locator('.mobile-more').click();page.locator('.mobile-search').fill('ngoai ngu');assert page.locator('[data-destination="Ngoại ngữ"]').is_visible();page.locator('[data-destination="Ngoại ngữ"]').click()
   page.locator('#nav [data-tab="Học tập"]').click()
  else:
   assert page.locator('.hori-nav-heading:visible').count()==5
   page.locator('#nav [data-tab="Học tập"]').click()
  assert page.locator('.hori-page-intro h1').inner_text()=='Học tập'
  assert page.locator('.hori-section-jump button').filter(has_text='Mô phỏng GPA').count()==1
  page.locator('.hori-section-jump button').filter(has_text='Mô phỏng GPA').click()
  page.locator('.hori-search').click();assert page.locator('#crumb').inner_text()=='Tìm kiếm'
  page.locator('#nav [data-tab="Hôm nay"]').click()
  assert page.locator('.hori-upcoming').count()==1
  assert page.locator('.hori-tile-icon').count()==5
 # actual event binding after node reorder
 page.locator('[data-task="1"]').click();assert page.evaluate('a[1].done')
 assert not errors,errors
 print('PASS: 7 widths; grouped nav, task sorting, event ordering, direct GPA jump, search, original task handler, no horizontal overflow; isolated DOM fixture.')
 b.close()
