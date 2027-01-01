"""HELP Math 2.0 logo options, 2027-01-01. Each hand is ONE closed path:
tapered fingers and a palm are blended in a distance field, then traced."""
import math, re, pathlib
import numpy as np
HERE = pathlib.Path(__file__).parent
N = 2.5  # samples per unit
X, Y = np.meshgrid(np.arange(-150, 360, 1/N), np.arange(-130, 370, 1/N))

def taper(a, b, ra, rb):
    """Distance to a rounded cone from a (radius ra) to b (radius rb)."""
    ax, ay = a; bx, by = b
    dx, dy = bx-ax, by-ay; L = math.hypot(dx, dy); ux, uy = dx/L, dy/L
    px = (X-ax)*ux + (Y-ay)*uy; py = np.abs(-(X-ax)*uy + (Y-ay)*ux)
    s = (ra-rb)/L; c = math.sqrt(1-s*s)
    k = px*c - py*s
    k = -py*s + px*c
    return np.where(k < 0, np.hypot(px, py)-ra,
           np.where(k > c*L, np.hypot(px-L, py)-rb, px*s + py*c - ra))

def smin(a, b, k):
    h = np.clip(0.5+0.5*(b-a)/k, 0, 1)
    return b*(1-h)+a*h-k*h*(1-h)

def trace(F, level=0.0):
    """Longest closed contour by marching squares."""
    G = F-level; segs = {}
    H, W = G.shape
    ins = G < 0
    cells = ins[:-1,:-1].astype(int)+ins[:-1,1:]*2+ins[1:,1:]*4+ins[1:,:-1]*8
    for j, i in zip(*np.where((cells > 0) & (cells < 15))):
        v = [G[j,i], G[j,i+1], G[j+1,i+1], G[j+1,i]]
        keys = [('h',j,i),('v',j,i+1),('h',j+1,i),('v',j,i)]
        cut = [e for e in range(4) if (v[e] < 0) != (v[(e+1)%4] < 0)]
        for p in range(0, len(cut), 2):
            a, b = keys[cut[p]], keys[cut[p+1]]
            segs.setdefault(a, []).append(b); segs.setdefault(b, []).append(a)
    def pt(k):
        t, j, i = k
        if t == 'h': f = G[j,i]/(G[j,i]-G[j,i+1]); return (X[j,i]+f/N, Y[j,i])
        f = G[j,i]/(G[j,i]-G[j+1,i]); return (X[j,i], Y[j,i]+f/N)
    best, seen = [], set()
    for s in segs:
        if s in seen: continue
        loop, prev, cur = [], None, s
        while cur not in seen:
            seen.add(cur); loop.append(cur)
            nx = [q for q in segs[cur] if q != prev and q not in seen]
            if not nx: break
            prev, cur = cur, nx[0]
        if len(loop) > len(best): best = loop
    return np.array([pt(k) for k in best])

def path(F, level=0.0, step=5.0):
    P = trace(F, level); Q = np.vstack([P, P[:1]])
    s = np.r_[0, np.cumsum(np.hypot(*np.diff(Q, axis=0).T))]
    n = round(s[-1]/step); t = np.linspace(0, s[-1], n, endpoint=False)
    R = np.c_[np.interp(t, s, Q[:,0]), np.interp(t, s, Q[:,1])]
    d = f"M{R[0][0]:.1f} {R[0][1]:.1f}"
    for i in range(n):   # Catmull-Rom to cubic
        p0, p1, p2, p3 = R[i-1], R[i], R[(i+1)%n], R[(i+2)%n]
        a, b = p1+(p2-p0)/6, p2-(p3-p1)/6
        d += f"C{a[0]:.1f} {a[1]:.1f} {b[0]:.1f} {b[1]:.1f} {p2[0]:.1f} {p2[1]:.1f}"
    return d+"Z"

def edt(mask):
    """Distance from each sample to the nearest True sample, in units (exact, two passes)."""
    H, W = mask.shape; i = np.arange(W)
    g = np.full((H, W), 1e6); run = np.full(W, 1e6)
    for j in range(H): run = np.where(mask[j], 0, run+1); g[j] = run
    run = np.full(W, 1e6)
    for j in range(H-1, -1, -1): run = np.where(mask[j], 0, run+1); g[j] = np.minimum(g[j], run)
    d2 = (i[:, None]-i[None, :])**2
    return np.sqrt(np.array([(d2+g[j][None, :]**2).min(1) for j in range(H)]))/N

def closing(f, r):
    """Fill every concave corner of shape f with a round arc of radius r."""
    return r - edt(edt(f < 0) - r > 0)

def side(a, b):
    """Positive to the right of the axis a->b as seen on screen (clockwise side)."""
    return (b[0]-a[0])*(Y-a[1]) - (b[1]-a[1])*(X-a[0])

def hand(fingers, thumb, palm, web, crotch, wrist):
    body = taper(*palm); T = taper(*thumb); P = taper(*fingers[-1]); I = taper(*fingers[0])
    f = np.minimum(body, T)
    for x in fingers: f = np.minimum(f, taper(*x))
    f = closing(f, web)
    # Long soft curves on the outside of the hand; a round crotch beside the thumb.
    for shape, r, where in (
        (np.minimum(body, P), wrist, side(*fingers[-1][:2]) > 0),
        (np.minimum(body, T), wrist, side(*thumb[:2]) < 0),
        (np.minimum(np.minimum(body, T), I), crotch, (side(*thumb[:2]) > 0) & (side(*fingers[0][:2]) < 0))):
        f = np.minimum(f, np.where(where, closing(shape, r), 1e3))
    k = np.exp(-.5*(np.arange(-15, 16)/5.0)**2); k /= k.sum()
    f = np.clip(f, -12, 12)
    for ax in (0, 1): f = np.apply_along_axis(lambda v: np.convolve(np.pad(v, 15, 'edge'), k, 'valid'), ax, f)
    return f

# A: an open, natural hand. Fingers taper gently and grow out of the palm.
HA = dict(
  fingers=[((80,138),(46,42),19,14.5), ((104,132),(98,20),19,15),
           ((127,136),(149,36),19,14.5), ((142,152),(190,78),19,13)],
  thumb=((88,168),(4,126),27,15.5), palm=((99,163),(126,163),51,50), web=5, crotch=15, wrist=90)
# B: a rounder, shorter, friendlier hand with fuller fingers.
HB = dict(
  fingers=[((78,138),(46,52),21,18), ((103,130),(97,30),21,18.5),
           ((129,134),(149,44),21,18), ((142,152),(190,88),22,16.5)],
  thumb=((88,168),(0,128),30,19), palm=((99,164),(125,164),54,54), web=4.5, crotch=14, wrist=90)
TIPS = lambda h: [f[1] for f in h['fingers']]+[h['thumb'][1]]

src = (HERE.parent/'helpmath2-logo-primary.svg').read_text()
letters = src[src.index('<g fill="#f7941e"'):src.rindex('</svg>')]

def logo(k, title, h, left, right, plus, w):
    F = hand(**h); solid = path(F)
    nodes = ''.join(f'<circle cx="{x}" cy="{y}" r="{w-.5}"/>' for x, y in TIPS(h))
    px, py, pr, pw = plus
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512" role="img" aria-labelledby="{k}-t">
  <title id="{k}-t">{title}</title>
  <defs>
    <linearGradient id="{k}-field" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1768d4"/><stop offset="1" stop-color="#12386b"/></linearGradient>
    <radialGradient id="{k}-glow" cx=".28" cy=".2" r=".85"><stop offset="0" stop-color="#fff" stop-opacity=".2"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
    <linearGradient id="{k}-gold" gradientUnits="userSpaceOnUse" x1="60" y1="20" x2="140" y2="215"><stop offset="0" stop-color="#ffdb7a"/><stop offset="1" stop-color="#f8bd42"/></linearGradient>
    <linearGradient id="{k}-mint" gradientUnits="userSpaceOnUse" x1="40" y1="215" x2="150" y2="20"><stop offset="0" stop-color="#7fe3c8"/><stop offset="1" stop-color="#d9fbf1"/></linearGradient>
  </defs>
  <rect width="512" height="512" rx="96" fill="url(#{k}-field)"/>
  <rect width="512" height="512" rx="96" fill="url(#{k}-glow)"/>
  <g transform="{left}"><path fill="none" stroke="url(#{k}-mint)" stroke-width="{w}" stroke-linejoin="round" d="{solid}"/><g fill="#fff">{nodes}</g></g>
  <path transform="{right}" fill="url(#{k}-gold)" d="{solid}"/>
  <path d="M{px} {py-pr}V{py+pr}M{px-pr} {py}H{px+pr}" fill="none" stroke="#fff" stroke-width="{pw}" stroke-linecap="round"/>
  {letters}</svg>
'''
JOBS = [('a','HELP Math 2.0 logo, option A',HA,
  'translate(151 260) rotate(10) scale(.66) translate(-100 -118)',
  'translate(357 256) rotate(-4) scale(.76) translate(-100 -118)', (251,216,23,14), 7),
  ('b','HELP Math 2.0 logo, option B',HB,
  'translate(150 259) rotate(-7) scale(-.74 .74) translate(-100 -122)',
  'translate(362 259) rotate(7) scale(.74) translate(-100 -122)', (256,207,21,14), 8)]

def build(job): (HERE/f'help-math-logo-{job[0]}.svg').write_text(logo(*job))
if __name__ == '__main__':   # the two options are independent, so build them together
    from concurrent.futures import ProcessPoolExecutor
    with ProcessPoolExecutor(2) as pool: list(pool.map(build, JOBS))
