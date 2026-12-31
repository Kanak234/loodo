# icon: khel wali hi goti, do teer (peeche/aage)
from playwright.sync_api import sync_playwright
J="""([s,k,bg])=>{const c=document.createElement('canvas');c.width=c.height=s;const x=c.getContext('2d');if(bg){x.fillStyle='#4a1326';x.beginPath();x.roundRect(0,0,s,s,s*.22);x.fill()}
x.translate(s/2,s/2);x.scale(s*k,s*k);x.fillStyle='#f6c64a';x.beginPath();x.arc(0,0,.5,0,7);x.fill();
for(const d of[-1,1]){x.fillStyle=d<0?'#de5a16':'#1b9550';x.beginPath();x.moveTo(d*.45,.02);x.lineTo(d*.27,-.13);x.lineTo(d*.27,.17);x.closePath();x.fill()}pawn(x,0,.07,.36,'#e23a32',false);return c.toDataURL().split(',')[1]}"""
import base64
from pathlib import Path
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']);g=b.new_page();g.goto((Path(__file__).resolve().parent/'web/index.html').as_uri())
    for f,a in(('icon',[192,.84,1]),('fg',[432,.58,0])):open(f'app/res/mipmap-xxxhdpi/{f}.png','wb').write(base64.b64decode(g.evaluate(J,a)))
    b.close()
