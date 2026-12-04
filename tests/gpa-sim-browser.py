"""Isolated simulator DOM smoke test, no network or backend. Requires Playwright/Chromium."""
from pathlib import Path
import re
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
# Load ES modules in a single script, preserving their lexical scope for this isolated fixture.
core=(root/'gpa-core.js').read_text()
simcore=(root/'gpa-sim-core.js').read_text()
ui=(root/'gpa-sim.js').read_text()
def strip(s):
    return re.sub(r'^import .*?;\s*$', '', s, flags=re.M).replace('export ', '')
script='const esc=x=>String(x??"").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll(\'"\',"&quot;");\n'+strip(core)+'\n'+strip(simcore)+'\n'+strip(ui)+'''\nmountGpaSim(document.querySelector('section'), [{name:'Môn đã thi',year:'2026-2027',term:'1',status:'graded',grade:3,credits:10},{name:'Môn 3 TC',year:'2026-2027',term:'2',status:'pending',credits:3},{name:'Môn 2 TC',year:'2026-2027',term:'2',status:'pending',credits:2}],scales.haui.table,'test');'''
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',headless=True,args=['--no-sandbox','--disable-dev-shm-usage'])
    page=browser.new_page(viewport={'width':390,'height':844})
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content('<section><h3>Dự báo</h3><form id="g8forecast"></form></section>')
    page.add_script_tag(content=script)
    assert '1 / 2 môn' in page.locator('#simUpgrades').inner_text()
    assert '3.333' in page.locator('#simScenarios').inner_text()
    page.locator('[data-grade="0"]').select_option('4')
    assert '3.200' in page.locator('#simMixed').inner_text()
    page.locator('#simName').fill('Môn mới');page.locator('#simAdd').click()
    assert page.locator('[data-grade="0"]').input_value()=='4'
    page.locator('#simScope').select_option('term');page.locator('#simTerm').select_option('2')
    assert '0 TC tính GPA' in page.locator('#simBase').inner_text()
    page.locator('#simMode').select_option('manual');page.locator('#simGpa').fill('3');page.locator('#simCredits').fill('10')
    assert '1 / 2 môn' in page.locator('#simUpgrades').inner_text()
    page.locator('#simScope').select_option('year')
    page.locator('#simYear').select_option('2026-2027')
    assert '10 TC tính GPA' in page.locator('#simBase').inner_text()
    page.locator('#simBudget').fill('5')
    page.locator('[data-grade="0"]').select_option('4')
    assert '3.200' in page.locator('#simMixed').inner_text()
    assert 'HK 2' in page.locator('#simPeriods').inner_text()
    page.locator('#simSave').click()
    page.locator('#simScope').select_option('graduation')
    page.locator('#simBudget').fill('20')
    assert '12 TC chưa phân môn' in page.locator('#simBudgetNote').inner_text()
    assert '3.667' in page.locator('#simScenarios').inner_text()
    page.locator('#simBudget').fill('4')
    assert 'không hợp lệ' in page.locator('#simBudgetNote').inner_text()
    page.locator('#simScope').select_option('year')
    assert page.locator('#simBudget').input_value()=='5'
    assert page.locator('[data-grade="0"]').input_value()=='4'
    assert not errors,errors
    print('PASS: isolated simulator DOM, score selection, add course, scope, manual base, annual and graduation credit budget, scope persistence, mobile viewport')
    browser.close()
