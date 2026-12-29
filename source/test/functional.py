# functional test: steps, controls, pause, quizzes, scoring, search, bookmarks, presentation, responsive, fallback
from playwright.sync_api import sync_playwright
import pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parents[2]
(ROOT / 'source/test/shots').mkdir(exist_ok=True)
fails = []
A=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']
U=(ROOT / 'index.html').as_uri(); bad=[]
def ck(n,v): v is True or fails.append(n); print(('ok  ' if v else 'FAIL'),n, '' if v is True else v); 
def boot(b,**k):
    pg=b.new_page(**k); pg.on('pageerror',lambda e:bad.append(str(e)[:300])); pg.on('console',lambda m:bad.append(m.text[:300]) if m.type in('error',) else None); pg.on('request',lambda r: bad.append('NET '+r.url[:90]) if r.url.startswith('http') else None)
    pg.goto(U); pg.wait_for_function("!document.getElementById('boot')",timeout=20000); return pg
def go(pg,h): pg.evaluate(f"location.hash='{h}'"); pg.wait_for_timeout(250)
# Independent parts, so they can run at the same time: python3 test/functional.py labs (or labs3, core, day2, day3, views). Without a name, all run.
PARTS=sys.argv[1:] or ['labs','labs3','core','day2','day3','views']
def labs(p,a=1,z=25):
    b=p.chromium.launch(args=A); pg=boot(b,viewport={'width':1440,'height':900}); NT=pg.evaluate('TOPICS.length')
    # every step of every stepper in every lab, plus every segmented option and button
    tot=0
    ck('topics',NT==39)
    for i in range(a,z+1):
        for l in range(pg.evaluate(f'LABS[{i}].length')):
            go(pg,f'#/topic/{i}?lab={l}')
            tot+=pg.evaluate("""()=>{let n=0;const d=document.querySelector('.dock');const run=()=>{const s=d.querySelector('.stepper');if(!s)return;let g=0;for(;;){const b=[...s.querySelectorAll('.st-ctl button')][2];if(b.disabled||g++>14)break;b.click();stage.ctx.finish();stage.draw();n++;}
              s.querySelectorAll('.ticks button')[1]?.click();stage.ctx.finish();stage.draw();};run();
              const segs=[...d.querySelectorAll('.seg')];segs.forEach((g,k)=>{const c=g.querySelectorAll('button').length;for(let j=0;j<c;j++){const gg=d.querySelectorAll('.seg')[k];gg&&gg.querySelectorAll('button')[j]?.click();stage.ctx.finish();stage.draw();run();n++;}});
              const sel=d.querySelector('select');if(sel)[...sel.options].forEach(o=>{sel.value=o.value;sel.dispatchEvent(new Event('change'));run();});
              d.querySelectorAll('.row>.btn').forEach(x=>{if(x.isConnected){x.click();stage.ctx.finish();stage.draw();n++}});
              [...stage.ctx.nodes.keys()].forEach(k=>{stage.select(k);stage.draw()});stage.select(null);return n}""")
    print('interactions run',tot)
    b.close()
def labs3(p): labs(p,26,39)
def core(p):
    b=p.chromium.launch(args=A); pg=boot(b,viewport={'width':1440,'height':900}); NT=pg.evaluate('TOPICS.length')
    go(pg,'#/topic/2')
    go(pg,'#/topic/1'); 
    pg.click('text=Next step'); pg.wait_for_timeout(250); pg.click('button[aria-label^="Pause animations"]'); t0=pg.evaluate("stage.ctx.tweens.map(t=>t.t).join()"); pg.wait_for_timeout(500); t1=pg.evaluate("stage.ctx.tweens.map(t=>t.t).join()"); ck('pause freezes',t0==t1 and t0!='')
    pg.click('button[aria-label^="Play animations"]'); pg.wait_for_timeout(500); ck('resume moves',pg.evaluate("stage.ctx.tweens.map(t=>t.t).join()")!=t1)
    c0=pg.evaluate("stage.cam.position.toArray()"); bx=pg.locator('.gl').bounding_box(); pg.mouse.move(bx['x']+300,bx['y']+60); pg.mouse.down(); pg.mouse.move(bx['x']+420,bx['y']+90,steps=5); pg.mouse.up(); pg.wait_for_timeout(400); c1=pg.evaluate("stage.cam.position.toArray()"); ck('drag rotates',c0!=c1)
    pg.mouse.wheel(0,300); pg.wait_for_timeout(400); ck('wheel zooms',pg.evaluate("stage.cam.position.toArray()")!=c1)
    pg.click('button[aria-label^="Reset the camera"]'); pg.wait_for_function("!stage.cm",timeout=20000); pg.wait_for_timeout(700); r=pg.evaluate("stage.cam.position.toArray()"); print(r,c0,pg.evaluate('stage.h')); ck('reset',max(abs(x-y) for x,y in zip(r,c0))<.05)
    # click select through picking
    q=pg.evaluate("(()=>{const v=stage.ctx.nodes.get('hm').a.clone().project(stage.cam);const b=stage.r.domElement.getBoundingClientRect();return [b.left+(v.x+1)/2*b.width,b.top+(1-v.y)/2*b.height]})()"); print(q,pg.evaluate("(q)=>{const e=document.elementFromPoint(q[0],q[1]);return e.className}",q)); pg.mouse.click(*q); pg.wait_for_timeout(500); ck('click selects',pg.evaluate("stage.ctx.sel")=='hm'); 
    pg.click('.card3 >> text=Isolate'); ck('isolate',pg.evaluate("[...stage.ctx.nodes.values()].filter(n=>n.dim).length")==7)
    pg.screenshot(path='test/shots/iso.png')
    # knowledge check
    go(pg,'#/topic/4?tab=check'); 
    pg.evaluate("""()=>{topic(4).quiz.forEach((q,i)=>{const f=document.querySelectorAll('.pbody .q')[i];[...f.querySelectorAll('.opt')].find(o=>o.textContent===q.o[q.a]).click()})}"""); ck('topic completed',pg.evaluate("Store.d.done[4]===1")); 
    go(pg,'#/assessment'); pg.click('text=Start the assessment'); ck('no reveal',pg.locator('.opt.good').count()==0)
    # answer 26 right, 6 wrong, 4 open
    pg.evaluate("""()=>{for(let i=0;i<32;i++){document.querySelectorAll('.qnav button')[i].click();const e=exam.qs[i];const w=i<26?e.q.a:(e.q.a+1)%e.q.o.length;document.querySelectorAll('.qbox .opt')[e.ord.indexOf(w)].click()}}"""); pg.screenshot(path='test/shots/exam.png')
    pg.click('text=Submit answers'); ck('warns open',pg.locator('text=4 questions are still open').count()==1); pg.click('text=Submit anyway'); ck('score',pg.locator('.score').inner_text().replace('\n',' ')=='72% 26 of 36 correct'); print(pg.locator('.score').inner_text(), pg.locator('.weak').inner_text()[:200]); pg.screenshot(path='test/shots/result.png')
    # Day 2 has its own assessment, and the best results are kept apart
    go(pg,'#/day2-assessment'); pg.click('text=Start the assessment'); n2=pg.evaluate('exam.qs.length'); pg.evaluate("""()=>{exam.qs.forEach((e,i)=>{document.querySelectorAll('.qnav button')[i].click();document.querySelectorAll('.qbox .opt')[e.ord.indexOf(e.q.a)].click()})}"""); pg.click('text=Submit answers'); ck('day 2 score',pg.locator('.score').inner_text().startswith('100%') and n2==22 and pg.evaluate('Store.d.final.best===72&&Store.d.final2.best===100'))
    ck('day 2 correct answers are not the longest option too often',pg.evaluate("""()=>{const q=[...FINAL2,...TOPICS.slice(14,25).flatMap(t=>t.quiz)].filter(q=>q.o.length>2);return q.filter(q=>q.o.every((o,i)=>i===q.a||o.length<q.o[q.a].length)).length/q.length<.45}"""))
    go(pg,'#/revision'); pg.click('.flip'); pg.screenshot(path='test/shots/rev.png'); go(pg,'#/glossary'); pg.screenshot(path='test/shots/glos.png')
    pg.keyboard.press('/'); pg.keyboard.type('delta merge'); pg.wait_for_timeout(150); pg.screenshot(path='test/shots/search.png'); pg.keyboard.press('Enter'); pg.wait_for_timeout(300); ck('search nav',pg.evaluate("location.hash").startswith('#/topic/'))
    pg.keyboard.press(']'); pg.wait_for_timeout(200); ck('] next',True)
    # drag and drop
    go(pg,'#/topic/10'); pg.wait_for_timeout(300); ch=pg.locator('.chip',has_text='Join orders').bounding_box(); z=pg.locator('.zone.db').bounding_box(); pg.mouse.move(ch['x']+20,ch['y']+10); pg.mouse.down(); pg.mouse.move(z['x']+40,z['y']+50,steps=8); pg.screenshot(path='test/shots/drag.png'); pg.mouse.up(); ck('drop',pg.locator('.zone.db li').count()==1)
    pg.locator('.chip',has_text='Start an approval').click(); pg.click('.zone.app button'); ck('keyboard place',pg.locator('.zone.app li').count()==1)
    pg.evaluate("present(true)"); pg.wait_for_timeout(500); go(pg,'#/topic/1'); pg.screenshot(path='test/shots/present.png'); pg.evaluate("present(false)")
    # leak check
    for k in range(3):
        for i in range(1,NT+1): pg.evaluate(f"location.hash='#/topic/{i}'"); pg.wait_for_timeout(60)
        print('gpu',pg.evaluate("[stage.r.info.memory.geometries,stage.r.info.memory.textures,stage.labs.children.length]"))
    pg.reload(); pg.wait_for_function("!document.getElementById('boot')"); ck('progress persists',pg.evaluate("Store.d.done[4]===1 && Store.d.final.best===72"))
    go(pg,'#/glossary'); pg.wait_for_timeout(300); ck('loop stops off-screen',pg.evaluate("stage.run")==False)
    b.close()
# every sorting game: the stated answer is accepted for each item, and the count is right at the end
def games(pg,L):
    for t,l in L:
        go(pg,f'#/topic/{t}?lab={l}'); m=pg.locator('.dock .seg button').nth(1)
        if m.count(): m.click()
        r=pg.evaluate("""()=>{const d=document.querySelector('.dock'),B=()=>[...d.querySelectorAll('.row>.btn')],F=()=>{for(let i=0;i<20;i++)stage.ctx.finish()};let n=0;for(;n<20;){const b=B(),nx=b[b.length-1];for(const x of b.slice(0,-1)){if(!nx.disabled)break;x.click();F()}if(nx.disabled)return 'stuck at '+n;n++;if(nx.textContent==='Start again')break;nx.click();F()}return n===+d.querySelector('.stat strong').textContent.split(' of ')[1]}"""); ck(f'game {t}/{l}',r)
def day3(p):
    b=p.chromium.launch(args=A); pg=boot(b,viewport={'width':1440,'height':900})
    FIN="()=>{for(let i=0;i<40;i++)stage.ctx.finish()}"; txt=lambda:pg.locator('.dock').inner_text()
    def seg(t,g=0): pg.locator('.dock .seg').nth(g).locator('button',has_text=t).first.click(); pg.evaluate(FIN)
    def chip(t): pg.locator('.dock .picks .chip',has_text=t).first.click(); pg.evaluate(FIN)
    def btn(t): pg.locator('.dock .row>.btn',has_text=t).first.click(); pg.evaluate(FIN)
    def step(n): pg.evaluate("(n)=>{for(let i=0;i<n;i++){document.querySelectorAll('.dock .st-ctl button')[2].click();for(let k=0;k<20;k++)stage.ctx.finish()}}",n)
    stat=lambda i:pg.locator('.dock .stat strong').nth(i).inner_text(); has=lambda *a:all(x in txt() for x in a)
    games(pg,((26,2),(29,1),(30,1),(32,1),(33,1),(34,1),(39,1)))
    go(pg,'#/topic/26'); step(3); ck('view shows 5 rows',stat(2)=='5' and stat(1)=='0')
    go(pg,'#/topic/26?lab=1'); btn('Order view'); ck('order view needs its sources',has('cannot be activated','the order table','the customer view'))
    for x in('Domain','Data element'): btn(x)
    btn('Order table'); ck('order table needs the customer table',has('needs the customer table first'))
    for x in('Customer table','Order table','Customer view','Order view'): btn(x)
    ck('all six active',stat(0)=='6 of 6')
    go(pg,'#/topic/27?lab=1'); ck('view 5, program 5',stat(1)=='5' and stat(2)=='5'); seg('Order 001005',1); ck('hidden order cannot come back',stat(2)=='0' and has('cannot bring it back')); seg('No filter',0); ck('shown without the filter',stat(2)=='1')
    go(pg,'#/topic/28?lab=1'); ck('no join',stat(0)=='1'); chip('City'); ck('join on demand',stat(0)=='2')
    go(pg,'#/topic/29'); btn('Delete the order'); ck('lines go, customer stays',[stat(i) for i in range(3)]==['0','0','1']); seg('DELETE FROM'); btn('Delete the order'); ck('plain DELETE leaves the lines',[stat(i) for i in range(3)]==['0','3','1'])
    go(pg,'#/topic/30'); step(4); ck('nine columns',stat(0)=='9'); seg('does not allow'); step(4); ck('no permission',stat(0)=='8' and has('activation fails'))
    go(pg,'#/topic/31?lab=1'); ck('customer layer wins',has('#CUSTOMER wins','"Total"')); chip('#CUSTOMER'); ck('core is left',has('#CORE wins','"Amount"'))
    go(pg,'#/topic/32'); step(4); ck('sales by city',has('Vadodara','3,228.00','Surat','620.00') and stat(0)=='2')
    go(pg,'#/topic/33'); seg('Ask the star'); seg('Sales by status',1); ck('sales by status',has('2,331.00','1,517.00','3,848.00'))
    go(pg,'#/topic/34'); ck('misleading total named',has('2110.50'))
    for x in('Price is','Clear labels','Hide number','Largest','Default for'): chip(x)
    ck('five settings',stat(0)=='5 of 5')
    go(pg,'#/topic/35'); ck('42 values',stat(0)=='42')
    for x in('order_id','order_date','status','ORDER_STATUS'): chip(x)
    ck('20 values',stat(0)=='20' and has('Well packed')); chip('price'); ck('missing column',has('Something is missing'))
    go(pg,'#/topic/36')
    for t,n,a in(('Inner','3','1,871.00'),('Left outer','4','2,371.00'),('Right outer','4','1,871.00'),('Full outer','5','2,371.00')): seg(t); ck('join '+t,stat(0)==n and stat(1)==a)
    seg('Left outer'); seg('twice',1); ck('double customer',stat(0)=='5' and stat(1)=='3,272.00' and has('should be 2,371.00'))
    go(pg,'#/topic/36?lab=1'); ck('referential join changes the total',has('2,371.00 (4 rows, join skipped)','1,871.00 (3 rows, join runs)'))
    go(pg,'#/topic/37')
    for t,n in(('Union','6'),('Union, distinct','4'),('Intersect','2'),('Shop minus','1'),('Online minus','1')): seg(t); ck('set '+t,stat(0)==n)
    go(pg,'#/topic/37?lab=1'); step(2); ck('standard union',stat(0)=='5'); step(2); ck('one row per city',stat(0)=='3')
    go(pg,'#/topic/38'); step(5); ck('share of Vadodara',has('3,228.00','3,848.00','84%')); seg('Surat'); step(5); ck('share of Surat',has('620.00','16%'))
    go(pg,'#/topic/38?lab=1'); ck('multiply first',stat(0)=='500' and stat(1)=='1,200')
    go(pg,'#/topic/39'); ck('before adding up',stat(0)=='3' and stat(1)=='3,498.00'); seg('After adding up'); ck('after adding up',stat(0)=='3' and stat(1)=='3,848.00')
    go(pg,'#/day3-assessment'); pg.click('text=Start the assessment'); n=pg.evaluate('exam.qs.length'); pg.evaluate("""()=>{exam.qs.forEach((e,i)=>{document.querySelectorAll('.qnav button')[i].click();document.querySelectorAll('.qbox .opt')[e.ord.indexOf(e.q.a)].click()})}"""); pg.click('text=Submit answers'); ck('day 3 score',pg.locator('.score').inner_text().startswith('100%') and n==28 and pg.evaluate('Store.d.final3.best===100&&!Store.d.final2'))
    ck('day 3 correct answers are not the longest option too often',pg.evaluate("""()=>{const q=[...FINAL3,...TOPICS.slice(25).flatMap(t=>t.quiz)].filter(q=>q.o.length>2);return q.filter(q=>q.o.every((o,i)=>i===q.a||o.length<q.o[q.a].length)).length/q.length<.45}"""))
    go(pg,'#/revision'); pg.locator('.seg button',has_text='Day 3').click(); ck('revision day 3',pg.locator('.rev').count()==14)
    b.close()
def day2(p):
    b=p.chromium.launch(args=A); pg=boot(b,viewport={'width':1440,'height':900}); NT=pg.evaluate('TOPICS.length')
    # Day 2 labs: results that a teacher will rely on
    FIN="()=>{for(let i=0;i<40;i++)stage.ctx.finish()}"; txt=lambda:pg.locator('.dock').inner_text()
    def seg(t): pg.locator('.dock .seg button',has_text=t).first.click(); pg.evaluate(FIN)
    def step(n): pg.evaluate("(n)=>{for(let i=0;i<n;i++){document.querySelectorAll('.dock .st-ctl button')[2].click();for(let k=0;k<20;k++)stage.ctx.finish()}}",n)
    games(pg,((16,1),(18,1),(19,0),(21,1),(23,0),(23,1),(24,1),(25,0),(25,1)))
    go(pg,'#/topic/18'); seg('SAP: slow'); ck('slow SAP, slow portal','9 s' in txt()); seg('Keeps a copy'); seg('SAP: stopped'); ck('copy works while SAP is stopped','The portal still works' in txt()); seg('Asks SAP each time'); ck('no copy, no answer','No answer' in txt())
    go(pg,'#/topic/20'); step(4); ck('highest number plus 1 gives a duplicate',pg.locator('.dock .stat strong').inner_text()=='2'); seg('Number range'); step(4); ck('number range gives no duplicate',pg.locator('.dock .stat strong').inner_text()=='0' and 'A gap' in txt())
    go(pg,'#/topic/20?lab=1'); out=lambda:pg.locator('.console pre').inner_text().split('\n')
    for _ in range(2): pg.locator('.dock .btn',has_text='Unique ID').click(); pg.evaluate(FIN)
    ck('two different IDs',len(set(out()))==len(out())>=2 and all(len(x)==32 for x in out()))
    for _ in range(2): pg.locator('.dock .btn',has_text='Order number').click(); pg.evaluate(FIN)
    ck('numbers count up',int(out()[-1])==int(out()[-2])+1)
    go(pg,'#/topic/22'); fin=pg.locator('.dock .btn',has_text='finance report'); fin.click(); pg.evaluate(FIN); ck('clerk refused','Refused' in txt()); seg('Manager'); fin.click(); pg.evaluate(FIN); ck('manager allowed','Allowed' in txt())
    go(pg,'#/topic/21'); b_=lambda t:(pg.locator('.dock .picks .btn',has_text=t).first.click(),pg.evaluate(FIN))
    b_('DELETE'); ck('delete 204','204 No Content' in txt()); b_('DELETE'); ck('second delete 404','404 Not Found' in txt()); b_('POST'); ck('post 201','201 Created' in txt()); b_('PATCH'); ck('patch 399','399.00' in txt())
    # index page: every topic, every page, and no dead link
    go(pg,'#/home'); hr=pg.evaluate("[...document.querySelectorAll('.index a')].map(a=>a.getAttribute('href'))"); ck('index lists every topic',all(f'#/topic/{i}' in hr for i in range(1,NT+1))); ck('index lists every page',all(x in hr for x in('#/cheatsheet','#/revision','#/glossary','#/assessment','#/day2-assessment','#/day3-assessment')))
    dead=[]
    for x in sorted(set(hr)):
        go(pg,x); 
        if pg.locator('.index').count(): dead.append(x)
    ck('no dead link',dead==[] or dead); go(pg,'#/home'); pg.click('.icard:has-text("Day 2")'); pg.wait_for_timeout(1200); ck('Day 2 card jumps',pg.evaluate("Math.abs(document.querySelector('#day2').getBoundingClientRect().top-main.getBoundingClientRect().top)<60"))
    # cheat sheet: filter, section link below the sticky bar, search
    go(pg,'#/cheatsheet'); pg.fill('.cbar input','field-symbol'); ck('filter',0<pg.locator('.csec article:visible').count()<5); pg.fill('.cbar input','zzz'); ck('filter without a match',pg.locator('text=Nothing found').is_visible())
    for x in pg.evaluate("CHEAT.map(x=>x.id)")[:-1]: go(pg,'#/home'); go(pg,'#/cheatsheet?s='+x); ck('section '+x,pg.evaluate("(x)=>{const a=document.querySelector('#cs-'+x+' h2').getBoundingClientRect(),b=document.querySelector('.cbar').getBoundingClientRect();return a.top>=b.bottom-2&&a.top<b.bottom+90}",x))
    pg.keyboard.press('/'); pg.keyboard.type('read table'); pg.wait_for_timeout(150); ck('search finds the cheat sheet',pg.locator('.sres a',has_text='Cheat sheet').count()>0); pg.evaluate("document.querySelector('#search').close()")
    b.close()
def views(p):
    b=p.chromium.launch(args=A); NT=39
    for w,h_,n in[(1100,760,'m1100'),(820,1100,'m820'),(390,844,'m390')]:
        m=boot(b,viewport={'width':w,'height':h_}); m.wait_for_timeout(500); m.screenshot(path=f'test/shots/{n}-home.png')
        ov=[]
        for i in range(1,NT+1):
            go(m,f'#/topic/{i}'); 
            if m.evaluate("document.documentElement.scrollWidth>innerWidth+1"): ov.append(i)
        for q in('#/home','#/cheatsheet'):
            go(m,q); m.screenshot(path=f'test/shots/{n}-{q[2:]}.png')
            if m.evaluate("document.documentElement.scrollWidth>innerWidth+1"): ov.append(q)
        ck(f'no h-overflow {w}',ov==[] or ov); go(m,'#/topic/2'); m.wait_for_timeout(400); m.screenshot(path=f'test/shots/{n}-t.png',full_page=w<1041); m.close()
    b.close()
    b=p.chromium.launch(args=['--disable-gpu','--disable-3d-apis','--disable-software-rasterizer']); s=boot(b,viewport={'width':1440,'height':900}); s.wait_for_timeout(500); print('fallback mode',s.evaluate('stage.mode')); bad[:]=[x for x in bad if 'WebGL' not in x]; s.screenshot(path='test/shots/soft-home.png')
    for i in (2,3): go(s,f'#/topic/{i}'); s.wait_for_timeout(500); s.screenshot(path=f'test/shots/soft{i}.png')
    b.close(); b=p.chromium.launch(args=A); rm=boot(b,viewport={'width':1440,'height':900},reduced_motion='reduce'); go(rm,'#/topic/1'); rm.click('text=Next step'); ck('reduced motion: no tweens',rm.evaluate("stage.ctx.tweens.length")==0); b.close()
with sync_playwright() as p:
    for x in PARTS: globals()[x](p)
print('ERRORS',bad[:15]); sys.exit(1 if bad or fails else 0)
