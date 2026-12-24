EC_CSS="""
#ec{left:140px;right:140px;display:flex;flex-direction:column;align-items:center;text-align:center;padding:30px 36px 32px;border-radius:46px;box-sizing:border-box}
#ec .lg{display:block;object-fit:contain;filter:drop-shadow(0 4px 12px rgba(0,0,0,.35))}
#ec .ln{width:260px;height:3px;border-radius:2px;background:linear-gradient(90deg,rgba(232,205,138,0),#E8CD8A,rgba(232,205,138,0));margin:18px 0 16px}
#ec .lab{font-size:24px;letter-spacing:6px;color:#fff;text-transform:uppercase;line-height:1.2}
#ec .t{font-family:Giorgio;font-size:78px;color:var(--yel);line-height:1;margin-top:10px;text-transform:uppercase;white-space:nowrap}
#ec .ad{display:flex;gap:12px;margin-top:20px;flex-wrap:nowrap;justify-content:center}
#ec .ad span{display:inline-flex;align-items:center;gap:10px;padding:7px 20px 7px 7px;border-radius:30px;background:rgba(0,0,0,.30);border:1.5px solid rgba(232,205,138,.5);font-size:24px;color:#fff;white-space:nowrap}
#ec .ad i{width:36px;height:36px;border-radius:50%;background:var(--yel);display:flex;align-items:center;justify-content:center}
#ec .ad i svg{width:22px;height:22px;fill:none;stroke:#0f3324;stroke-width:7;stroke-linecap:round;stroke-linejoin:round}
body.mask #ec *{visibility:hidden}
"""
def ec(top,logo,lw,lh,lab,t,addrs=()):
    ad=''.join(f'<span><i data-ic="pin"></i>{a}</span>' for a in addrs)
    return f'''<div id="ec" class="abs g" style="top:{top}px"><img class="lg" src="assets/{logo}" style="width:{lw}px;height:{lh}px"><div class="ln"></div><div class="lab">{lab}</div><div class="t">{t}</div>{('<div class="ad">'+ad+'</div>') if ad else ''}</div>\n'''
EC_JS="""
function endcard(t,a){const el=$('ec');if(t<a){setT(el,0);return}const p=(t-a)/.55;setT(el,cl(p*2),(1-eb(p))*60,.9+.1*eb(p));
  const lg=el.querySelector('.lg'),q0=(t-a-.1)/.5;lg.style.opacity=cl(q0*2);lg.style.transform=`scale(${.6+.4*eb(q0)})`;
  const ln=el.querySelector('.ln');ln.style.transform=`scaleX(${eo((t-a-.35)/.5)})`;
  [...el.querySelectorAll('.lab,.t,.ad span')].forEach((k,i)=>{const q=(t-a-.45-i*.12)/.4;k.style.opacity=cl(q*1.5);k.style.transform=`translateY(${(1-eo(q))*18}px)`})}
"""
