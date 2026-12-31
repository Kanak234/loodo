from playwright.sync_api import sync_playwright
from PIL import Image
from pathlib import Path
# Asli screen ki jaanch: phone jitne browser mein button aur goti dabakar khelta hai (pip install playwright pillow, Chrome chahiye)
ST="()=>document.querySelector('#end').classList.contains('show')?'end':phase"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    c=b.new_context(viewport={'width':360,'height':740},device_scale_factor=2,has_touch=True,is_mobile=True);g=c.new_page();er=[]
    g.on('pageerror',lambda e:er.append(str(e)));g.goto((Path(__file__).resolve().parent/'web/index.html').as_uri());g.wait_for_timeout(400);g.screenshot(path='s0.png')
    # classic board, asli ungli se: paasa button, aage goti, peeche goti
    g.tap('#play');g.wait_for_timeout(300)
    def setup(js):g.evaluate("()=>{run++;moving={};"+js+";geo();size();begin()}")
    setup("rnd=()=>3;G=Rules.newGame(['me','ai','ai','ai'],false);seats=NAME.map(n=>({name:n}));G.tok[0]=[20,5,-1,52];G.tok[1]=[4,30,-1,56];G.tok[2]=[9,-1,-1,-1]")
    g.tap('#roll');g.wait_for_function("phase==='move'");g.wait_for_timeout(100);g.screenshot(path='s1.png')
    g.tap('#back');g.wait_for_timeout(100);g.screenshot(path='s2.png')
    xy=lambda q,pp,i:g.evaluate(f"()=>{{var t=at({q},{pp},{i}),r=cv.getBoundingClientRect();return [r.left+W/2+t.x*S,r.top+W/2+t.y*S]}}")
    x,y=xy(0,20,0);g.touchscreen.tap(x+8,y+6);g.wait_for_function("phase==='roll'",timeout=6000)
    r=g.evaluate("()=>[G.tok[0][0],G.tok[1][0],G.turn]");print('peeche se kaata',r);assert r==[17,-1,0]
    x,y=xy(0,17,0);g.touchscreen.tap(180,g.evaluate("cv.getBoundingClientRect().top+W/2"));g.wait_for_function("phase==='move'");g.touchscreen.tap(x,y);g.wait_for_function("phase!=='move'&&phase!=='moving'",timeout=6000);print('aage',g.evaluate("G.tok[0][0]"))
    # 10 khiladi
    setup("G=Rules.newGame(Array(10).fill('me'),true);G.tok.forEach((t,q)=>{t[0]=(q*17+9)%G.last;if(q%3==0)t[1]=G.home});rnd=()=>4");g.tap('#roll');g.wait_for_function("phase==='move'");g.wait_for_timeout(100);g.screenshot(path='s3.png')
    setup("G=Rules.newGame(Array(6).fill('me'),false);G.tok.forEach((t,q)=>{t[0]=(q*9+8)%G.last;t[1]=G.last+1+q%4});rnd=()=>2");g.tap('#roll');g.wait_for_function("phase==='move'");g.wait_for_timeout(100);g.screenshot(path='s4.png')
    # band karke wapas
    g.tap('#menuB');g.wait_for_timeout(150);g.tap('#resume');g.wait_for_timeout(200);assert g.evaluate("G.arms")==6
    # screen fit
    for w,h in((320,560),(360,740),(412,915),(800,1280)):
        g.set_viewport_size({'width':w,'height':h});g.wait_for_timeout(120);f=g.evaluate("()=>[$('dock').getBoundingClientRect().bottom<=innerHeight,cv.getBoundingClientRect().bottom<=$('say').getBoundingClientRect().top+1,document.documentElement.scrollWidth<=innerWidth,W]");print(w,h,f);assert all(f[:3])
    g.set_viewport_size({'width':360,'height':740})
    # poore khel, tez raftaar, menu se shuru; insaan ki jagah bhi wahi button/tap ke function
    g.evaluate("()=>{rnd=()=>1+Math.floor(Math.random()*6);var st=window.setTimeout;window.setTimeout=(f,m)=>st(f,0);var fake=0;performance.now=()=>fake;window.requestAnimationFrame=f=>st(()=>{fake+=300;f(fake)},0);draw=()=>{}}")
    for n in (2,3,4,5,7,10):
        g.evaluate(f"()=>{{pause();cfg.n={n};cfg.quick=true;cfg.ai=cfg.ai.map((_,i)=>i%2);menu();fresh()}}")
        res=g.evaluate("""()=>new Promise(ok=>{var k=0;(function f(){if(document.querySelector('#end').classList.contains('show'))return ok('end '+k);
          if(++k>200000)return ok('stuck '+phase);if(human()){if(phase==='roll')$('roll').click();else if(phase==='move'){var m=Rules.choose(G,list);(m.dir>0?$('fwd'):$('back')).click();if(dir!==m.dir)return ok('dir');go(m)}}setTimeout(f,0)})()})""")
        print(n,res,g.evaluate("G.rank.length"));assert res.startswith('end')
    g.wait_for_timeout(300);g.screenshot(path='s5.png');print('errors',er);assert not er
    b.close()
o=Image.new('RGB',(726*6,1480))
for i in range(6):o.paste(Image.open(f's{i}.png').convert('RGB'),(i*726,0))
o.crop((0,0,726*3,1480)).resize((1530,1040)).save('a.png');o.crop((726*3,0,726*6,1480)).resize((1530,1040)).save('b.png')
