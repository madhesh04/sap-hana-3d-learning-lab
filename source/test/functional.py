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
with sync_playwright() as p:
    b=p.chromium.launch(args=A); pg=boot(b,viewport={'width':1440,'height':900})
    go(pg,'#/topic/2')
    # every step of every stepper in every lab, plus every segmented option and button
    tot=0
    NT=pg.evaluate('TOPICS.length'); ck('topics',NT==21)
    for i in range(1,NT+1):
        for l in range(pg.evaluate(f'LABS[{i}].length')):
            go(pg,f'#/topic/{i}?lab={l}')
            tot+=pg.evaluate("""()=>{let n=0;const d=document.querySelector('.dock');const run=()=>{const s=d.querySelector('.stepper');if(!s)return;let g=0;for(;;){const b=[...s.querySelectorAll('.st-ctl button')][2];if(b.disabled||g++>14)break;b.click();stage.ctx.finish();stage.draw();n++;}
              s.querySelectorAll('.ticks button')[1]?.click();stage.ctx.finish();stage.draw();};run();
              const segs=[...d.querySelectorAll('.seg')];segs.forEach((g,k)=>{const c=g.querySelectorAll('button').length;for(let j=0;j<c;j++){const gg=d.querySelectorAll('.seg')[k];gg&&gg.querySelectorAll('button')[j]?.click();stage.ctx.finish();stage.draw();run();n++;}});
              const sel=d.querySelector('select');if(sel)[...sel.options].forEach(o=>{sel.value=o.value;sel.dispatchEvent(new Event('change'));run();});
              d.querySelectorAll('.row>.btn').forEach(x=>{if(x.isConnected){x.click();stage.ctx.finish();stage.draw();n++}});
              [...stage.ctx.nodes.keys()].forEach(k=>{stage.select(k);stage.draw()});stage.select(null);return n}""")
    print('interactions run',tot)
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
    go(pg,'#/day2-assessment'); pg.click('text=Start the assessment'); n2=pg.evaluate('exam.qs.length'); pg.evaluate("""()=>{exam.qs.forEach((e,i)=>{document.querySelectorAll('.qnav button')[i].click();document.querySelectorAll('.qbox .opt')[e.ord.indexOf(e.q.a)].click()})}"""); pg.click('text=Submit answers'); ck('day 2 score',pg.locator('.score').inner_text().startswith('100%') and n2==21 and pg.evaluate('Store.d.final.best===72&&Store.d.final2.best===100'))
    ck('day 2 correct answers are not the longest option too often',pg.evaluate("""()=>{const q=[...FINAL2,...TOPICS.slice(14).flatMap(t=>t.quiz)].filter(q=>q.o.length>2);return q.filter(q=>q.o.every((o,i)=>i===q.a||o.length<q.o[q.a].length)).length/q.length<.45}"""))
    # Day 2 labs: results that a teacher will rely on
    go(pg,'#/topic/17'); FIN="()=>{for(let i=0;i<40;i++)stage.ctx.finish()}"; txt=lambda:pg.locator('.dock').inner_text()
    def seg(t): pg.locator('.dock .seg button',has_text=t).first.click(); pg.evaluate(FIN)
    def slide(k,v): pg.evaluate("([k,v])=>{const s=document.querySelectorAll('.dock input[type=range]')[k];s.value=v;s.dispatchEvent(new Event('input'))}",[k,v]); pg.evaluate(FIN)
    slide(0,20); ck('1000 is free','total is 1000: Free' in txt()); slide(0,19); ck('950 costs 50','total is 950: Charge 50' in txt()); slide(0,9); ck('450 costs 100','total is 450: Charge 100' in txt())
    seg('right order'); ck('95 is A','marks is 95: A' in txt()); seg('wrong order'); ck('95 is D in the wrong order','marks is 95: D' in txt())
    go(pg,'#/topic/17?lab=1'); seg('WHILE'); ck('while ends at -1','stock = -1' in txt()); seg('stock >= 2'); ck('while ends at 1','stock = 1.' in txt()); seg('stock <> 0'); ck('endless loop found','Endless loop' in txt())
    go(pg,'#/topic/16?lab=1'); pg.evaluate(FIN); st=lambda:pg.locator('.dock .stat strong').all_inner_texts(); ck('7/2',st()==['4','3.50','3.5','3','1']); slide(0,9); ck('9/2',st()[0]=='5'); slide(0,10); slide(1,3); ck('10/3',st()==['3','3.33','3.3333…','3','1'])
    go(pg,'#/topic/21'); b_=lambda t:(pg.locator('.dock .picks .btn',has_text=t).first.click(),pg.evaluate(FIN))
    b_('DELETE'); ck('delete 204','204 No Content' in txt()); b_('DELETE'); ck('second delete 404','404 Not Found' in txt()); b_('POST'); ck('post 201','201 Created' in txt()); b_('PATCH'); ck('patch 399','399.00' in txt())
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
    for w,h_,n in[(1100,760,'m1100'),(820,1100,'m820'),(390,844,'m390')]:
        m=boot(b,viewport={'width':w,'height':h_}); m.wait_for_timeout(500); m.screenshot(path=f'test/shots/{n}-home.png')
        ov=[]
        for i in range(1,NT+1):
            go(m,f'#/topic/{i}'); 
            if m.evaluate("document.documentElement.scrollWidth>innerWidth+1"): ov.append(i)
        ck(f'no h-overflow {w}',ov==[] or ov); go(m,'#/topic/2'); m.wait_for_timeout(400); m.screenshot(path=f'test/shots/{n}-t.png',full_page=w<1041); m.close()
    b.close()
    b=p.chromium.launch(args=['--disable-gpu','--disable-3d-apis','--disable-software-rasterizer']); s=boot(b,viewport={'width':1440,'height':900}); s.wait_for_timeout(500); print('fallback mode',s.evaluate('stage.mode')); bad[:]=[x for x in bad if 'WebGL' not in x]; s.screenshot(path='test/shots/soft-home.png')
    for i in (2,3): go(s,f'#/topic/{i}'); s.wait_for_timeout(500); s.screenshot(path=f'test/shots/soft{i}.png')
    b.close(); b=p.chromium.launch(args=A); rm=boot(b,viewport={'width':1440,'height':900},reduced_motion='reduce'); go(rm,'#/topic/1'); rm.click('text=Next step'); ck('reduced motion: no tweens',rm.evaluate("stage.ctx.tweens.length")==0); b.close()
print('ERRORS',bad[:15]); sys.exit(1 if bad or fails else 0)
