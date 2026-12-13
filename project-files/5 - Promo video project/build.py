"""Generates index.html and compositions/*.html for the Ordexa promo (one order's journey)."""
from pathlib import Path

P = Path(__file__).parent
SCENES = [("hook", 0, 4.5), ("pain", 4.5, 5.5), ("reveal", 10, 3), ("read", 13, 8), ("ask", 21, 5),
          ("approve", 26, 5), ("back", 31, 4), ("map", 35, 6), ("endc", 41, 5)]
TOTAL = 46
XF = 0.55  # crossfade: each scene stays on screen this long under the next one
MSG = "bhai 10 dabbe Augmentin 625 aur 5 patte Risek 20mg bhej do, 3 botal Gaviscon bhi"
ARROW_PATH = "M3 2 L3 32 L11 25 L16 37 L22 34 L17 23 L28 23 Z"
OX = '''<clipPath id="{p}cut" clipPathUnits="userSpaceOnUse"><polygon points="0,0 858,0 294,848 0,848" /></clipPath>'''
OX_BODY = '''<path class="o" clip-path="url(#{p}cut)" fill-rule="evenodd" fill="currentColor" d="M577,193 a114,140 0 1,0 0.01,0 Z M578,230 a70,104 0 1,1 -0.01,0 Z" />
      <path class="bl" fill="currentColor" d="M772,155 Q659,346 527,523 Q640,332 772,155 Z" />
      <polygon class="x1" fill="currentColor" points="777,200 817,200 636,473 593,473" />
      <polygon class="x2" fill="currentColor" points="714.6,310 815,473 768,473 689,340" />'''


def mark(p, cls="", style=""):
    return f'<svg class="mk {cls}" style="{style}" viewBox="455 145 375 390"><defs>{OX.format(p=p)}</defs>{OX_BODY.format(p=p)}</svg>'


BASE = '''@font-face { font-family: "IT"; src: url("assets/fonts/it-500.woff2") format("woff2"); font-weight: 500; }
@font-face { font-family: "IT"; src: url("assets/fonts/it-600.woff2") format("woff2"); font-weight: 600; }
@font-face { font-family: "IT"; src: url("assets/fonts/it-800.woff2") format("woff2"); font-weight: 800; }
@font-face { font-family: "JBM"; src: url("assets/fonts/jbmono-500.woff2") format("woff2"); font-weight: 500; }
@font-face { font-family: "NQ"; src: url("assets/fonts/noto-nastaliq-urdu.woff2") format("woff2"); font-weight: 500; }
#root { position: absolute; inset: 0; overflow: hidden; font-family: "IT", sans-serif; color: #141414; background: transparent; }
#root > .fx { position: absolute; inset: 0; overflow: hidden; background: #f5f3ee; will-change: opacity; }
#root .bgb { position: absolute; inset: 0; background: radial-gradient(900px 640px at 82% 12%, rgba(207,233,218,.75), transparent 70%), radial-gradient(800px 600px at 6% 96%, rgba(239,224,195,.7), transparent 70%); }
#root .mono { font-family: "JBM", monospace; letter-spacing: .12em; text-transform: uppercase; }
#root .g { background: linear-gradient(100deg, #0e7a4f 0%, #23b373 45%, #b08d57 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
#root .cap { position: absolute; font-weight: 800; letter-spacing: -.04em; line-height: 1.02; }
#root .kick { position: absolute; font-size: 22px; color: #0e7a4f; }
#root .ln { display: block; overflow: hidden; padding-bottom: .12em; margin-bottom: -.12em; }
#root .ln > span { display: inline-block; }
/* phone */
#root .phone { position: absolute; width: 400px; height: 820px; border-radius: 66px; background: linear-gradient(145deg, #2b2b2b, #0b0b0b 40%, #1d1d1d); padding: 13px; box-shadow: 0 0 0 2px #3a3a3a inset, 0 80px 120px -50px rgba(0,0,0,.45), 0 30px 50px -30px rgba(0,0,0,.35); }
#root .scr { position: relative; width: 100%; height: 100%; border-radius: 54px; overflow: hidden; background: #efeae2; }
#root .isl { position: absolute; left: 50%; top: 12px; width: 118px; height: 34px; margin-left: -59px; border-radius: 20px; background: #000; z-index: 9; }
#root .sb { height: 54px; display: flex; justify-content: space-between; align-items: center; padding: 8px 34px 0; font-weight: 600; font-size: 16px; background: #f7f6f3; }
#root .hd { height: 66px; background: #f7f6f3; display: flex; align-items: center; gap: 12px; padding: 0 16px; border-bottom: 1px solid #e4e1da; }
#root .av { width: 42px; height: 42px; border-radius: 50%; background: #c48b3a; color: #fff; display: grid; place-items: center; font-weight: 800; font-size: 15px; }
#root .hd b { display: block; font-size: 21px; font-weight: 600; }
#root .hd small { font-size: 13px; color: #8b8a85; }
#root .msgs { position: absolute; left: 12px; right: 12px; bottom: 78px; display: flex; flex-direction: column; gap: 9px; }
#root .bb { max-width: 88%; padding: 11px 14px 8px; border-radius: 14px; font-size: 23px; line-height: 1.35; background: #fff; box-shadow: 0 1px 0 rgba(0,0,0,.08); align-self: flex-start; border-top-left-radius: 4px; }
#root .bb.me { align-self: flex-end; background: #d9fdd3; border-top-left-radius: 14px; border-top-right-radius: 4px; }
#root .bb small { display: block; text-align: right; font-size: 14px; color: #8b8a85; margin-top: 2px; }
#root .inp { position: absolute; left: 0; right: 0; bottom: 0; height: 74px; background: #f7f6f3; display: flex; align-items: center; gap: 10px; padding: 0 14px 12px; }
#root .inp div { flex: 1; height: 42px; border-radius: 21px; background: #fff; color: #a3a19b; font-size: 16px; display: flex; align-items: center; padding: 0 16px; }
#root .inp i { width: 42px; height: 42px; border-radius: 50%; background: #25d366; }
#root .pdf { display: flex; gap: 12px; align-items: center; width: 260px; }
#root .pdf i { width: 38px; height: 46px; border-radius: 6px; background: #d9462b; color: #fff; font-style: normal; font-size: 11px; font-weight: 800; display: grid; place-items: center; }
#root .pdf b { font-size: 20px; display: block; } #root .pdf span { font-size: 17px; color: #6f6d67; }
/* real app frame */
#root .app { position: absolute; left: 0; top: 0; width: 1584px; height: 961px; transform-origin: 0 0; }
#root .app img { position: absolute; left: 0; top: 0; width: 1584px; height: 961px; }
#root .hl { position: absolute; border-radius: 16px; border: 4px solid #23b373; box-shadow: 0 0 0 10px rgba(35,179,115,.18); opacity: 0; }
#root .capcard { position: absolute; left: 90px; bottom: 80px; padding: 30px 40px; border-radius: 30px; background: rgba(20,20,20,.9); color: #f5f3ee; box-shadow: 0 40px 80px -30px rgba(0,0,0,.6); }
#root .capcard b { display: block; font-size: 58px; font-weight: 800; letter-spacing: -.04em; line-height: 1.04; }
#root .capcard span { display: block; font-size: 32px; font-weight: 600; color: #8ee6b8; margin-top: 10px; letter-spacing: -.02em; }
'''


def phone(p, head="Madina Medical Store", time="9:41", msgs=""):
    return f'''<div id="{p}ph" class="phone"><div class="scr"><div class="isl"></div><div class="sb"><span>{time}</span><span>▮▮▮</span></div>
      <div class="hd"><span class="av">MM</span><div><b>{head}</b><small>chemist shop · Karachi</small></div></div>
      <div class="msgs">{msgs}</div><div class="inp"><div>Message</div><i></i></div></div></div>'''


def scene(cid, css, body, js, dur):
    css = css.replace("#root {", "#root > .fx {")
    first = cid == SCENES[0][0]
    fade = "" if first else f'''      tl.fromTo("#{cid}-fx", {{ opacity: 0 }}, {{ opacity: 1, duration: .55, ease: "power1.inOut" }}, 0);\n'''
    return f'''<template>
  <style>
{BASE}
{css}
  </style>
  <div id="root" data-composition-id="{cid}" data-width="1920" data-height="1080">
    <div id="{cid}-fx" class="fx">
    <div class="bgb"></div>
{body}
    </div>
  </div>
  <script>
    (function () {{
      const tl = gsap.timeline({{ paused: true, defaults: {{ ease: "power3.out" }} }});
{fade}{js}
      tl.set({{}}, {{}}, {dur + XF});
      window.__timelines["{cid}"] = tl;
    }})();
  </script>
</template>
'''


S = {}

# 1 · hook: the order arrives
S["hook"] = scene("hook", '''
#hk-ph { left: 1250px; top: 120px; }
#hk-k { left: 130px; top: 330px; }
#hk-c { left: 124px; top: 380px; width: 980px; font-size: 92px; }
''', f'''
    <div id="hk-k" class="kick mono">9:41 PM · Karachi</div>
    <h1 id="hk-c" class="cap"><span class="ln"><span>A chemist shop</span></span><span class="ln"><span>sends its order</span></span><span class="ln"><span class="g">on WhatsApp.</span></span></h1>
    {phone("hk-", msgs=f'<div id="hk-m" class="bb">{MSG}<small>9:41</small></div>')}
''', '''
      tl.fromTo("#hk-ph", { y: 900, rotation: 6, scale: 1.15 }, { y: 0, rotation: 0, scale: 1.15, duration: 1.3, ease: "expo.out" }, 0.05);
      tl.fromTo("#hk-k", { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: .6, ease: "expo.out" }, 0.5);
      tl.fromTo("#hk-c .ln > span", { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: .12, ease: "expo.out" }, 0.6);
      tl.fromTo("#hk-m", { opacity: 0, y: 30, scale: .9 }, { opacity: 1, y: 0, scale: 1, duration: .5, ease: "back.out(1.3)" }, 1.6);
      tl.to("#hk-ph", { x: 12, duration: .06, yoyo: true, repeat: 3 }, 1.6);
      tl.to(["#hk-c", "#hk-k"], { opacity: 0, y: -20, duration: .4, ease: "power2.in" }, 3.7);
      tl.to("#hk-ph", { x: -1110, y: 60, scale: .82, duration: .8, ease: "power3.inOut" }, 3.7);
''', 4.5)

# 2 · pain: retyped by hand, the wrong box
S["pain"] = scene("pain", '''
#pn-ph { left: 140px; top: 180px; transform: scale(.82); transform-origin: 50% 50%; }
#pn-c { left: 120px; top: 70px; font-size: 66px; white-space: nowrap; }
#pn-w { position: absolute; left: 700px; top: 250px; width: 1100px; height: 520px; border-radius: 26px; background: #fff; overflow: hidden; box-shadow: 0 40px 80px -40px rgba(30,25,15,.3); }
#pn-w .tb { height: 54px; background: #ecebe6; display: flex; align-items: center; gap: 9px; padding: 0 22px; font-size: 18px; color: #8a877f; }
#pn-w .tb i { width: 14px; height: 14px; border-radius: 50%; background: #dcd8cf; }
#pn-w .fd { margin: 30px 40px 20px; font-size: 22px; color: #8a877f; display: flex; gap: 16px; align-items: center; }
#pn-w .fd b { width: 420px; height: 52px; border: 2px solid #dedbd3; border-radius: 12px; display: flex; align-items: center; padding: 0 16px; color: #141414; font-weight: 600; font-size: 24px; }
#pn-w .tr { display: grid; grid-template-columns: 1fr 120px 150px; height: 74px; align-items: center; margin: 0 40px; border-top: 1px solid #eeebe5; font-size: 28px; padding: 0 16px; }
#pn-w .tr span:nth-child(n+2) { text-align: right; font-family: "JBM", monospace; font-size: 25px; }
#pn-w .tr.bad { background: #fff1ed; color: #d9462b; font-weight: 600; }
#pn-f { position: absolute; left: 1010px; top: 640px; padding: 12px 18px; border-radius: 12px; background: #d9462b; color: #fff; font-size: 24px; font-weight: 600; opacity: 0; }
#pn-b { position: absolute; left: 1180px; top: 820px; font-size: 44px; font-weight: 800; letter-spacing: -.035em; color: #d9462b; opacity: 0; width: 640px; text-align: right; line-height: 1.05; }
''', f'''
    <h1 id="pn-c" class="cap"><span class="ln"><span>Today, every order is typed again. <span class="g">By hand.</span></span></span></h1>
    {phone("pn-", msgs=f'<div class="bb">{MSG}<small>9:41</small></div>')}
    <div id="pn-w"><div class="tb"><i></i><i></i><i></i>&nbsp; Billing · new invoice</div>
      <div class="fd">Customer <b id="pn-cu"></b></div>
      <div class="tr" id="pn-r1"><span></span><span></span><span></span></div>
      <div class="tr" id="pn-r2"><span></span><span></span><span></span></div>
      <div class="tr" id="pn-r3"><span></span><span></span><span></span></div></div>
    <div id="pn-f">The shop asked for Risek, not Rovista</div>
    <div id="pn-b">One wrong name. The wrong medicine ships.</div>
''', '''
      const type = (sel, text, at, dur) => { const o = { k: 0 }; tl.fromTo(o, { k: 0 }, { k: text.length, duration: dur, ease: "none", onUpdate: () => { document.querySelector(sel).textContent = text.slice(0, Math.round(o.k)); } }, at); };
      tl.fromTo("#pn-c .ln > span", { yPercent: 110 }, { yPercent: 0, duration: .9, ease: "expo.out" }, 0.1);
      tl.fromTo("#pn-w", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: .7, ease: "expo.out" }, 0.2);
      type("#pn-cu", "Madina Medical", .7, .5);
      const rows = [["#pn-r1", ["Augmentin 625mg Tab", "10", "7,800"]], ["#pn-r2", ["ROVISTA 20MG CAP", "5", "1,500"]], ["#pn-r3", ["Gaviscon Liquid", "3", "600"]]];
      let t = 1.3; rows.forEach(([id, c]) => c.forEach((v, k) => { type(`${id} span:nth-child(${k + 1})`, v, t, k ? .12 : .45); t += k ? .14 : .5; }));
      tl.set("#pn-r2", { className: "tr bad" }, 3.3);
      tl.fromTo("#pn-r2", { x: 0 }, { x: 10, duration: .05, yoyo: true, repeat: 5 }, 3.3);
      tl.fromTo("#pn-f", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .4, ease: "back.out(1.4)" }, 3.3);
      tl.fromTo("#pn-b", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .6, ease: "expo.out" }, 3.45);
''', 5.5)

# 3 · reveal: meet Ordexa
S["reveal"] = scene("reveal", '''
#root { background: #fff; }
#rv-w { position: absolute; inset: 0; background: #141414; transform-origin: 50% 50%; }
#rv-m { position: absolute; left: 820px; top: 230px; width: 280px; height: 292px; color: #141414; overflow: visible; }
#rv-t { position: absolute; left: 0; right: 0; top: 560px; text-align: center; font-size: 140px; font-weight: 800; letter-spacing: -.055em; }
#rv-s { position: absolute; left: 0; right: 0; top: 740px; text-align: center; font-size: 40px; font-weight: 600; color: #3a3a38; letter-spacing: -.02em; }
''', f'''
    <div id="rv-w"></div>
    {mark("rv-", style="", cls="").replace('class="mk "', 'id="rv-m" class="mk"')}
    <div id="rv-t"><span class="ln"><span>Meet <span class="g">Ordexa.</span></span></span></div>
    <div id="rv-s">The order desk that reads WhatsApp for you.</div>
''', '''
      tl.fromTo("#rv-w", { clipPath: "circle(150% at 50% 50%)" }, { clipPath: "circle(0% at 50% 50%)", duration: .7, ease: "power3.inOut" }, 0);
      tl.fromTo("#rv-m .bl", { x: 900, y: -1400 }, { x: 0, y: 0, duration: .55, ease: "expo.out" }, .35);
      tl.fromTo("#rv-m .o", { scale: 0, transformOrigin: "577px 333px" }, { scale: 1, duration: .7, ease: "back.out(1.6)" }, .5);
      tl.fromTo("#rv-m .x1", { y: -300, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: "expo.out" }, .65);
      tl.fromTo("#rv-m .x2", { y: 260, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: "expo.out" }, .72);
      tl.fromTo("#rv-t .ln > span", { yPercent: 110 }, { yPercent: 0, duration: .9, ease: "expo.out" }, 1.0);
      tl.fromTo("#rv-s", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .6, ease: "expo.out" }, 1.0);
''', 3)

# 4 · read: the real app reads Madina's order
S["read"] = scene("read", '''
#root { background: #eef0fb; }
#rd-msg { position: absolute; left: 120px; top: 700px; width: 640px; padding: 16px 22px; border-radius: 18px 18px 18px 6px; background: #d9fdd3; font-size: 30px; line-height: 1.4; box-shadow: 0 30px 50px -24px rgba(0,0,0,.35); opacity: 0; z-index: 5; }
''', f'''
    <div id="rd-app" class="app"><img src="assets/img/app-ready.png" alt="Ordexa app: Madina Medical Store order" />
      <div id="rd-h0" class="hl" style="left:752px;top:584px;width:774px;height:60px"></div>
      <div id="rd-h1" class="hl" style="left:752px;top:720px;width:774px;height:96px"></div>
      <div id="rd-h2" class="hl" style="left:752px;top:817px;width:774px;height:96px"></div></div>
    <div id="rd-msg">{MSG}</div>
    <div id="rd-cap" class="capcard"><b>Ordexa reads the order.</b><span id="rd-c2">Every item matched to your own stock.</span></div>
''', '''
      tl.fromTo("#rd-app", { x: 70, y: 40, scale: 1.1238, opacity: 0 }, { x: 70, y: 0, scale: 1.1238, opacity: 1, duration: .6, ease: "expo.out" }, 0);
      tl.fromTo("#rd-msg", { opacity: 0, x: -60, scale: .9 }, { opacity: 1, x: 0, scale: 1, duration: .45, ease: "back.out(1.3)" }, .3);
      tl.to("#rd-msg", { x: 780, y: -102, scale: .62, opacity: 0, duration: .85, ease: "power3.inOut" }, 1.0);
      tl.fromTo("#rd-h0", { opacity: 0 }, { opacity: 1, duration: .3 }, 1.75);
      tl.to("#rd-app", { x: -1090, y: -656, scale: 1.798, duration: 1.1, ease: "power3.inOut" }, 2.0);
      tl.fromTo("#rd-cap", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .6, ease: "expo.out" }, 2.6);
      tl.fromTo("#rd-c2", { opacity: 0 }, { opacity: 1, duration: .5 }, 3.8);
      tl.to("#rd-h0", { opacity: 0, duration: .3 }, 3.2);
      tl.fromTo("#rd-h1", { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: .4, ease: "back.out(1.4)" }, 3.4);
      tl.fromTo("#rd-h2", { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: .4, ease: "back.out(1.4)" }, 4.1);
''', 8)

# 5 · ask: it never guesses
S["ask"] = scene("ask", '''
#ak-ph { left: 1260px; top: 130px; }
#ak-c { left: 124px; top: 340px; width: 1000px; font-size: 96px; }
''', f'''
    <h1 id="ak-c" class="cap"><span class="ln"><span>Not sure?</span></span><span class="ln"><span>It asks the shop.</span></span><span class="ln"><span class="g">It never guesses.</span></span></h1>
    {phone("ak-", time="9:42", msgs=f'<div class="bb">{MSG}<small>9:41</small></div><div id="ak-q" class="bb me">‘Risek 20mg’ konsa chahiye?<br/><b>1)</b> Sachet &nbsp;<b>2)</b> Capsules<small>9:42</small></div><div id="ak-a" class="bb">1<small>9:42</small></div>')}
''', '''
      tl.fromTo("#ak-ph", { x: 300, opacity: 0, scale: 1.15 }, { x: 0, opacity: 1, scale: 1.15, duration: .8, ease: "expo.out" }, 0);
      tl.fromTo("#ak-c .ln > span", { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: .45, ease: "expo.out" }, .3);
      tl.fromTo("#ak-q", { opacity: 0, y: 30, scale: .9 }, { opacity: 1, y: 0, scale: 1, duration: .5, ease: "back.out(1.3)" }, 1.0);
      tl.fromTo("#ak-a", { opacity: 0, y: 30, scale: .9 }, { opacity: 1, y: 0, scale: 1, duration: .5, ease: "back.out(1.3)" }, 2.6);
''', 5)

# 6 · approve: a person clicks Approve in the real app
S["approve"] = scene("approve", f'''
#root {{ background: #eef0fb; }}
#ap-cur {{ position: absolute; left: 0; top: 0; width: 64px; height: 76px; z-index: 6; }}
#ap-rip {{ position: absolute; left: 1330px; top: 305px; width: 20px; height: 20px; margin: -10px; border-radius: 50%; border: 4px solid #23b373; opacity: 0; }}
#ap-st {{ position: absolute; right: 120px; top: 560px; padding: 14px 34px; border: 8px solid #0e7a4f; color: #0e7a4f; border-radius: 22px; font-weight: 800; font-size: 76px; letter-spacing: .05em; background: rgba(255,255,255,.92); opacity: 0; z-index: 7; }}
''', f'''
    <div id="ap-app" class="app"><img src="assets/img/app-ready.png" alt="Ordexa app: Approve and bill" /><div id="ap-rip"></div></div>
    <svg id="ap-cur" viewBox="0 0 34 40"><path d="{ARROW_PATH}" fill="#141414" stroke="#fff" stroke-width="2.4" stroke-linejoin="round" /></svg>
    <div id="ap-st">APPROVED</div>
    <div id="ap-cap" class="capcard"><b>A person approves every bill.</b><span>One click. The AI never bills on its own.</span></div>
''', '''
      tl.fromTo("#ap-app", { x: 70, y: 0, scale: 1.1238 }, { x: 70, y: 0, scale: 1.1238, duration: .01 }, 0);
      tl.to("#ap-app", { x: -979, y: -16, scale: 1.686, duration: 1, ease: "power3.inOut" }, .5);
      tl.fromTo("#ap-cap", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .6, ease: "expo.out" }, .9);
      tl.fromTo("#ap-cur", { x: 1900, y: 1100 }, { x: 1263 - 3, y: 498 - 2, duration: .9, ease: "power3.out" }, 1.3);
      tl.to("#ap-cur", { scale: .82, transformOrigin: "10% 5%", duration: .08, yoyo: true, repeat: 1 }, 2.25);
      tl.fromTo("#ap-rip", { opacity: 1, scale: 0 }, { opacity: 0, scale: 9, duration: .7, ease: "power2.out" }, 2.3);
      tl.fromTo("#ap-st", { opacity: 0, scale: 2.4, rotation: -26 }, { opacity: 1, scale: 1, rotation: -10, duration: .35, ease: "power4.in" }, 2.6);
      tl.to("#ap-app", { x: -985, duration: .05, yoyo: true, repeat: 3 }, 2.95);
''', 5)

# 7 · back: the bill goes back on WhatsApp
S["back"] = scene("back", '''
#bk-ph { left: 1260px; top: 130px; }
#bk-c { left: 124px; top: 360px; width: 1000px; font-size: 96px; }
''', f'''
    <h1 id="bk-c" class="cap"><span class="ln"><span>The bill goes</span></span><span class="ln"><span>straight back</span></span><span class="ln"><span class="g">on WhatsApp.</span></span></h1>
    {phone("bk-", time="9:43", msgs='<div class="bb me">‘Risek 20mg’ konsa chahiye? <b>1)</b> Sachet <b>2)</b> Capsules<small>9:42</small></div><div class="bb">1<small>9:42</small></div><div id="bk-p" class="bb me"><div class="pdf"><i>PDF</i><div><b>Bill · Madina Medical</b><span>Rs 9,900 · approved</span></div></div><small>9:43 ✓✓</small></div><div id="bk-t" class="bb">shukriya bhai<small>9:43</small></div>')}
''', '''
      tl.fromTo("#bk-c .ln > span", { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: .12, ease: "expo.out" }, .1);
      tl.fromTo("#bk-ph", { y: 60, opacity: 0, scale: 1.15 }, { y: 0, opacity: 1, scale: 1.15, duration: .7, ease: "expo.out" }, 0);
      tl.fromTo("#bk-p", { opacity: 0, x: 120, scale: 1.3 }, { opacity: 1, x: 0, scale: 1, duration: .6, ease: "back.out(1.5)" }, .9);
      tl.fromTo("#bk-t", { opacity: 0, y: 30, scale: .9 }, { opacity: 1, y: 0, scale: 1, duration: .5, ease: "back.out(1.3)" }, 2.2);
''', 4)

# 8 · map: Pakistan lights up (a pure function of time)
S["map"] = scene("map", '''
#root { background: radial-gradient(1100px 820px at 70% 50%, #16271e 0%, #0d1411 55%, #080a09 100%); color: #efe8d8; }
#root .bgb { display: none; }
#mp-cv { position: absolute; left: 0; top: 0; width: 1920px; height: 1080px; }
#mp-c { left: 120px; top: 330px; width: 900px; font-size: 96px; color: #efe8d8; }
#mp-c em { font-style: normal; color: #34c486; }
#mp-s { position: absolute; left: 124px; top: 640px; font-size: 34px; font-weight: 600; color: rgba(239,232,216,.7); letter-spacing: -.02em; }
''', '''
    <canvas id="mp-cv" width="1920" height="1080"></canvas>
    <h1 id="mp-c" class="cap"><span class="ln"><span>Every order read.</span></span><span class="ln"><span><em>Every bill approved.</em></span></span></h1>
    <div id="mp-s">For Pakistan’s medicine distributors.</div>
''', '''
      const cv = document.getElementById("mp-cv"), c = cv.getContext("2d");
      const POLY = [[61.6,25.2],[64.5,25.25],[66.6,25.4],[67.2,24.8],[68.2,23.7],[69.6,24.2],[71.1,24.5],[70.6,25.7],[70.1,27.2],[71.0,28.0],[72.3,28.9],[73.4,29.9],[74.6,31.0],[74.6,31.9],[75.4,32.3],[74.6,33.0],[74.1,34.0],[75.3,34.6],[77.0,35.4],[76.0,36.2],[75.0,36.9],[74.0,36.8],[72.5,36.9],[71.3,36.3],[71.2,35.8],[71.6,35.2],[71.1,34.4],[70.0,33.9],[69.9,33.2],[69.3,32.7],[69.5,31.8],[68.7,31.6],[67.8,31.5],[66.6,31.0],[66.2,29.9],[64.1,29.4],[62.4,29.4],[60.9,29.8],[61.8,28.6],[62.8,28.0],[62.6,27.2],[63.3,26.7],[61.9,26.3],[61.7,25.7]];
      const X0 = 1020, Y0 = 170, K = 50, pr = ([lo, la]) => [X0 + (lo - 60.6) * K, Y0 + (37.2 - la) * K], poly = POLY.map(pr);
      const HUBS = [["Karachi",67.0,24.86],["Sukkur",68.86,27.7],["Quetta",66.99,30.18],["Multan",71.47,30.2],["Faisalabad",73.08,31.42],["Lahore",74.34,31.55],["Islamabad",73.05,33.68],["Peshawar",71.58,34.0]].map(([n, lo, la]) => { const [x, y] = pr([lo, la]); return { n, x, y }; });
      const inside = (x, y) => { let o = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) o = !o; } return o; };
      let sd = 11; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
      const dots = [];
      for (let y = Y0; y < Y0 + 700; y += 10) for (let x = X0; x < X0 + 880; x += 10) { const jx = x + (rnd() - .5) * 3, jy = y + (rnd() - .5) * 3; if (!inside(jx, jy)) continue; dots.push({ x: jx, y: jy, d: Math.hypot(jx - HUBS[0].x, jy - HUBS[0].y), shop: rnd() < .13, ph: rnd() * 6.28 }); }
      const shops = dots.filter((d) => d.shop);
      shops.forEach((s, i) => { let b = 1e9; HUBS.forEach((h) => { const q = Math.hypot(h.x - s.x, h.y - s.y); if (q < b) { b = q; s.hub = h; } }); s.t0 = .9 + Math.pow(rnd(), 1.6) * 3.6; });
      const bez = (a, m, b, u) => [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * m[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * m[1] + u * u * b[1]];
      function draw(t) {
        c.clearRect(0, 0, 1920, 1080);
        const R = t * 760 - 60;
        c.globalAlpha = .22; c.setLineDash([3, 7]); c.strokeStyle = "#efe8d8"; c.lineWidth = 1.2; c.beginPath(); poly.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); c.stroke(); c.setLineDash([]);
        for (const d of dots) { const r = Math.max(0, Math.min(1, (R - d.d) / 140)); if (!r) continue;
          if (!d.shop) { c.globalAlpha = r * (.1 + .06 * Math.sin(t * 1.4 + d.ph)); c.fillStyle = "#efe8d8"; c.fillRect(d.x - 1.2, d.y - 1.2, 2.4, 2.4); continue; }
          const lit = t >= d.t0 + 1.2;
          if (lit) { const g = Math.max(0, 1 - (t - d.t0 - 1.2) * 1.5); c.globalAlpha = .16 + g * .5; c.fillStyle = "#34c486"; c.beginPath(); c.arc(d.x, d.y, 5 + g * 7, 0, 7); c.fill(); c.globalAlpha = .95; c.fillStyle = "#7ff0b8"; c.fillRect(d.x - 1.7, d.y - 1.7, 3.4, 3.4); }
          else { c.globalAlpha = r * .75; c.fillStyle = "#e0b066"; c.fillRect(d.x - 1.6, d.y - 1.6, 3.2, 3.2); } }
        for (const s of shops) { const u = t - s.t0; if (u < 0 || u > 1.2) continue; const h = s.hub, m = [(s.x + h.x) / 2, (s.y + h.y) / 2 - Math.max(30, Math.hypot(h.x - s.x, h.y - s.y) * .45)];
          const back = u > .7, k = back ? (u - .7) / .5 : u / .7, a = back ? [h.x, h.y] : [s.x, s.y], b = back ? [s.x, s.y] : [h.x, h.y];
          c.lineWidth = 1.6; c.strokeStyle = back ? "#34c486" : "#e0b066";
          for (let i = 1; i <= 8; i++) { const p0 = bez(a, m, b, Math.max(0, k - i * .04)), p1 = bez(a, m, b, Math.max(0, k - (i - 1) * .04)); c.globalAlpha = (1 - i / 8) * .7; c.beginPath(); c.moveTo(p0[0], p0[1]); c.lineTo(p1[0], p1[1]); c.stroke(); }
          const p = bez(a, m, b, k); c.globalAlpha = 1; c.fillStyle = back ? "#9ff5c8" : "#ffd98a"; c.beginPath(); c.arc(p[0], p[1], 2.8, 0, 7); c.fill(); }
        for (const h of HUBS) { const r = Math.max(0, Math.min(1, (R - Math.hypot(h.x - HUBS[0].x, h.y - HUBS[0].y)) / 140)); if (!r) continue;
          const fr = (t * .8 + h.x * .01) % 1; c.globalAlpha = r * (1 - fr) * .8; c.strokeStyle = "#34c486"; c.lineWidth = 1.5; c.beginPath(); c.arc(h.x, h.y, 8 + fr * 30, 0, 7); c.stroke();
          c.globalAlpha = r; c.fillStyle = "#eafff3"; c.beginPath(); c.arc(h.x, h.y, 5, 0, 7); c.fill();
          c.font = "600 17px IT, sans-serif"; c.textBaseline = "middle"; c.fillStyle = "rgba(239,232,216,.85)"; const lb = h.n === "Lahore" ? [10, 22] : h.n === "Islamabad" ? [12, -14] : h.n === "Peshawar" ? [-12, 0] : [12, 0]; c.textAlign = lb[0] < 0 ? "right" : "left"; c.fillText(h.n, h.x + lb[0], h.y + lb[1]); c.textAlign = "left"; }
        c.globalAlpha = 1;
      }
      const P = { t: 0 }; draw(0);
      tl.fromTo(P, { t: 0 }, { t: 6, duration: 6, ease: "none", onUpdate: () => draw(P.t) }, 0);
      tl.fromTo("#mp-c .ln > span", { yPercent: 110 }, { yPercent: 0, duration: 1, stagger: .5, ease: "expo.out" }, .5);
      tl.fromTo("#mp-s", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: .8, ease: "expo.out" }, 1.8);
''', 6)

# 9 · end card
S["endc"] = scene("endc", '''
#root { background: #f5f3ee; }
#ec-m { position: absolute; left: 870px; top: 190px; width: 180px; height: 188px; color: #141414; overflow: visible; }
#ec-w { position: absolute; left: 0; right: 0; top: 400px; text-align: center; font-size: 160px; font-weight: 800; letter-spacing: -.06em; clip-path: inset(0 100% 0 0); }
#ec-t { position: absolute; left: 0; right: 0; top: 610px; text-align: center; font-size: 56px; font-weight: 800; letter-spacing: -.04em; }
#ec-b { position: absolute; left: 0; right: 0; top: 760px; display: flex; justify-content: center; }
#ec-b div { padding: 0 0 0 0; font-size: 34px; font-weight: 600; color: #5c5a54; letter-spacing: -.01em; }
#ec-b div::before, #ec-b div::after { content: ""; display: inline-block; width: 70px; height: 2px; background: #b08d57; vertical-align: middle; margin: 0 26px; opacity: .7; }
#ec-b span { font-family: "JBM", monospace; font-size: 30px; font-weight: 500; color: #c8f2dc; }
''', f'''
    {mark("ec-", style="").replace('class="mk "', 'id="ec-m" class="mk"')}
    <div id="ec-w">Ordexa</div>
    <div id="ec-t"><span class="ln"><span>WhatsApp orders in. <span class="g">Approved bills out.</span></span></span></div>
    <div id="ec-b"><div>The AI order desk for medicine distributors</div></div>
''', '''
      tl.fromTo("#ec-m .bl", { x: 900, y: -1400 }, { x: 0, y: 0, duration: .55, ease: "expo.out" }, .1);
      tl.fromTo("#ec-m .o", { scale: 0, transformOrigin: "577px 333px" }, { scale: 1, duration: .7, ease: "back.out(1.6)" }, .3);
      tl.fromTo("#ec-m .x1", { y: -300, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: "expo.out" }, .45);
      tl.fromTo("#ec-m .x2", { y: 260, opacity: 0 }, { y: 0, opacity: 1, duration: .6, ease: "expo.out" }, .52);
      tl.fromTo("#ec-w", { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: .8, ease: "power2.inOut" }, .8);
      tl.fromTo("#ec-t .ln > span", { yPercent: 110 }, { yPercent: 0, duration: .9, ease: "expo.out" }, 1.4);
      tl.fromTo("#ec-b div", { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: .9, ease: "power2.out" }, 2.0);
''', 5)

for cid, txt in S.items():
    (P / "compositions" / f"{cid}.html").write_text(txt, encoding="utf-8")

hosts = "\n".join(f'      <div id="{c}" data-composition-id="{c}" data-composition-src="compositions/{c}.html" data-start="{a}" data-duration="{round(d + (XF if i < len(SCENES) - 1 else 0), 3)}" data-track-index="{1 + i % 2}" data-track-kind="graphics" data-width="1920" data-height="1080" data-layout-allow-overlap style="z-index:{i + 1}"></div>' for i, (c, a, d) in enumerate(SCENES))
(P / "index.html").write_text(f'''<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1920, height=1080" />
    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script>
    <style>
      * {{ margin: 0; padding: 0; box-sizing: border-box; }}
      html, body {{ margin: 0; width: 1920px; height: 1080px; overflow: hidden; background: #f5f3ee; }}
      #root {{ position: relative; width: 100%; height: 100%; overflow: hidden; background: #f5f3ee; }}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="{TOTAL}" data-width="1920" data-height="1080">
{hosts}
      <audio id="mix" class="clip" src="assets/audio/mix.wav" data-start="0" data-duration="{TOTAL}" data-track-index="5" data-volume="1"></audio>
    </div>
    <script>
      window.__timelines = window.__timelines || {{}};
      window.__timelines["main"] = gsap.timeline({{ paused: true }});
    </script>
  </body>
</html>
''', encoding="utf-8")
print("built", len(S), "scenes")
