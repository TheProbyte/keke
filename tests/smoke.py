import os
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('shutil').which('chromium'),args=['--no-sandbox'])
 t=b.new_page(viewport={'width':360,'height':740})
 t.set_default_timeout(2500)
 errors=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.goto(os.getenv('GAME_URL','http://localhost:4173'))
 def tap(s):
  if s in ("Settings","Home"): t.get_by_role("button",name="Menu",exact=True).click()
  t.get_by_role('button',name=s,exact=True).first.click()
 def js(s): return t.evaluate(s)
 def snap(s):
  t.wait_for_timeout(330);t.screenshot(path='/tmp/keke-'+s+'.png')
 tap('Play')
 t.wait_for_function('pendingCents()>=100',timeout=7000)
 assert js('save.cash===0 && leaving.length && document.querySelector(".pop")!==null')
 tap('Collect all')
 assert js('save.cash>=1 && !pendingCents()')
 tap('Upgrade');assert 'Unlock Full' in t.inner_text('article');tap('Close')
 tap('Settings');tap('Sound on');tap('Secret Dev Settings')
 for i in range(19):tap('+100 Cash')
 tap('Close');tap('Upgrade');snap('upgrade')
 for cost in [25,100,50,150,250,500]:tap('$'+str(cost))
 tap('Unlock');tap('Unlock');tap('Close')
 tap('Upgrade');tap('$750');tap('Close');snap('full')
 assert js('active()')==[6,2,4,7]
 tap('Home');tap('Furnish')
 for i in range(3):tap('Buy')
 tap('Close');snap('room')
 assert js('save.dp')==0
 t.add_init_script('Date.now=(()=>{const original=Date.now;return ()=>original()+600000})()')
 earned=js('save.cash')
 t.reload()
 tap('Play')
 assert js('save.cash')==earned and js('pendingCents()')>240000
 tap('Collect all')
 assert js('save.cash')>earned+2400
 assert js('save.items.length===3&&!save.sound')
 assert 'while you were away' in t.inner_text('aside')
 tap('Settings');tap('Reset progress');tap('Erase all progress')
 assert js('save.cash===0&&save.count===0&&active().length===1&&!save.items.length&&save.sound&&save.dp===0')
 assert not errors,errors
 print('passed')
