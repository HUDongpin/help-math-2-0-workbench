import math,os
d=os.path.dirname(os.path.abspath(__file__))
def star(cx,cy,R,r,rot=-90,n=5):
    p=[]
    for i in range(2*n):
        a=math.radians(rot+i*180/n); q=R if i%2==0 else r
        p.append((cx+q*math.cos(a),cy+q*math.sin(a)))
    # crisp inner corners (the shape Peter picked); the stroke rounds the outer points
    f=lambda u,v,t:f"{u[0]+(v[0]-u[0])*t:.2f} {u[1]+(v[1]-u[1])*t:.2f}"
    o=[]
    for i in range(0,2*n,2):
        P,I,N=p[i],p[i+1],p[(i+2)%(2*n)]
        o.append(f"{f(P,P,0)}L{f(I,I,0)}")
    return "M"+"L".join(o)+"Z"
# four-point nova with curved-in sides
def nova(cx,cy,R,k=.16):
    a=R*k
    return (f"M{cx} {cy-R}Q{cx+a} {cy-a} {cx+R} {cy}Q{cx+a} {cy+a} {cx} {cy+R}"
            f"Q{cx-a} {cy+a} {cx-R} {cy}Q{cx-a} {cy-a} {cx} {cy-R}Z")
def A(line="#fff",st="#f8cb4b",tile="#12386b",dot=None):
    t=f'<rect width="64" height="64" rx="18" fill="{tile}"/>' if tile else ''
    dot=dot or line
    return f'''{t}<path d="M15.500 50V23L42.500 50V39" fill="none" stroke="{line}" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>
<path d="{nova(42.5,20,12.5,.24)}" fill="{st}" stroke="{st}" stroke-width="1.6" stroke-linejoin="round"/>'''
def B(body="#f8cb4b",face="#14213d",cheek="#ef6a5b",tile="#1768d4"):
    t=f'<circle cx="32" cy="32" r="32" fill="{tile}"/>' if tile else ''
    c=f'<ellipse cx="21.6" cy="38.2" rx="2.7" ry="1.9" fill="{cheek}"/><ellipse cx="42.4" cy="38.2" rx="2.7" ry="1.9" fill="{cheek}"/>' if cheek else ''
    return f'''{t}<g transform="rotate(-8 32 33)"><path d="{star(32,34,20,12.2)}" fill="{body}" stroke="{body}" stroke-width="9" stroke-linejoin="round"/>
<ellipse cx="26" cy="32" rx="2.7" ry="3.7" fill="{face}"/><ellipse cx="38" cy="32" rx="2.7" ry="3.7" fill="{face}"/>{c}
<path d="M26.800 38.600Q32 44 37.200 38.600" fill="none" stroke="{face}" stroke-width="2.6" stroke-linecap="round"/></g>'''
# Same gradient as the Nova Tutor button in apps/web/app/globals.css
GRAD='<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2=".8"><stop stop-color="#184999"/><stop offset=".53" stop-color="#2459cf"/><stop offset="1" stop-color="#5340ae"/></linearGradient></defs>'
def svg(inner,size=None,box="0 0 64 64"):
    s=f' width="{size}" height="{size}"' if size else ''
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{box}"{s}>{inner}</svg>'
designs={
 'a':dict(name='Design A: Pathway N',tile=GRAD+A(tile="url(#g)"),bare=A(tile=None),mono=A("#14213d","#14213d",None),box="9.5 6 48.5 48.5",
   note='The N is a learning path. It climbs to a nova star.'),
 'b':dict(name='Design B: Nova the Star',tile=B(),bare=B(tile=None),mono=B("#14213d","#fff",None,None),box="7.500 9 48 48",
   note='A friendly star that students can talk to.'),
}
CSS="""*{box-sizing:border-box;margin:0}body{width:1600px;height:1000px;font-family:"Avenir Next";color:#14213d;background:#fff;display:grid;grid-template:640px 360px/1fr}
.top{display:grid;grid-template-columns:640px 1fr}.c{display:flex;align-items:center;justify-content:center}
.g,.btn{background:linear-gradient(126deg,#184999,#2459cf 53%,#5340ae)}
.r{display:flex;flex-direction:column;justify-content:center;padding:0 80px}
h1{font-size:34px;font-weight:600}.note{font-size:24px;color:#43506a;margin-top:10px}.cap{font-size:20px;color:#43506a;margin-top:16px}
.btns{display:flex;align-items:center;gap:48px;margin-top:48px}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;padding:6px 14px;min-width:138px;min-height:50px;border:1px solid #2a59c7;border-radius:15px;color:#fff;font-size:14.72px;font-weight:700;letter-spacing:-.018em;white-space:nowrap}
.btn svg{display:block}.x{zoom:2.6}
.lock{display:flex;align-items:center;gap:20px;font-size:60px;line-height:1;font-weight:700;letter-spacing:-.02em;white-space:nowrap}
.bot{display:grid;grid-template-columns:1fr 1fr 1fr 1fr;border-top:1px solid #dbe4ee}.bot>div{display:flex;flex-direction:column;align-items:center;justify-content:center;border-left:1px solid #dbe4ee}
.row{display:flex;align-items:center;gap:24px;height:120px}.bot .lock{font-size:42px;gap:14px}.dk{background:#0b172c;color:#fff}.dk .cap{color:#b1c5e4}"""
for k,v in designs.items():
    open(f'{d}/nova-logo-{k}.svg','w').write(svg(v['tile']))
    open(f'{d}/nova-logo-{k}-button.svg','w').write(svg(v['bare'],box=v['box']))
    open(f'{d}/nova-logo-{k}-one-color.svg','w').write(svg(v['mono'],box=v['box']))
    bare=lambda n:svg(v['bare'],n,v['box'])
    btn=f'{bare(29)}<span>Nova Tutor</span>'
    lock=f'<div class="row lock">{svg(v["tile"],66)}<span>Nova Tutor</span></div>'
    open(f'{d}/board-{k}.html','w').write(f"""<!doctype html><meta charset=utf-8><style>{CSS}</style>
<div class=top><div class="c g">{bare(400)}</div><div class=r><h1>{v['name']}</h1><p class=note>{v['note']}</p>
<div class=btns><div class="btn x">{btn}</div><div class=btn>{btn}</div></div><p class=cap>On the Nova Tutor button: enlarged, and at real size</p></div></div>
<div class=bot><div>{lock}<p class=cap>Light background</p></div><div class=dk>{lock}<p class=cap>Dark background</p></div>
<div><div class=row>{svg(v['tile'],96)}{svg(v['tile'],64)}{svg(v['tile'],38)}{svg(v['tile'],29)}</div><p class=cap>Small sizes</p></div>
<div><div class=row>{svg(v['mono'],96,v['box'])}</div><p class=cap>One color, for print</p></div></div>""")
