"""Medición y capturas reproducibles del dibujo (etapa G.1). Necesita Python con Playwright y Chromium.

Uso, con un servidor del juego en marcha (npm start o cualquier otro puerto):
  python graficos.py fotos <url> <carpeta> [calidad] [escena,escena]
  python graficos.py medir <url> <salida.json> [calidad,calidad] [ancho x alto]
  python graficos.py costos <url> [calidad] [ancho x alto] [efecto,efecto]   cuánto cuesta cada efecto, apagándolo (solo desde G.1); 'nada' es el error de la medida
  python graficos.py fugas <url>

Cada corrida usa un perfil de navegador nuevo y vacío: nunca toca partidas personales. El azar, el mapa, la hora y la
cámara son fijos, así dos versiones del juego dan la misma escena. Calidad: 1 alta, 2 media, 3 baja, 4 ultra.
"""
import json, sys, time, os
from playwright.sync_api import sync_playwright

# lugar: id de LUGAR o corrimiento en baldosas desde el centro; dia: hora de 0 a 1; cam: distancia de cámara
ESC = {
    'aldea': dict(en=[0, 3], dia=.3, cam=1), 'aldea_atardecer': dict(en=[0, 3], dia=.62, cam=1), 'aldea_noche': dict(en=[0, 3], dia=.8, cam=1),
    'casas': dict(en=[-3, -1.5], dia=.3, cam=.75), 'vegetacion': dict(lugar='bosque', mas=[-9, 3], dia=.3, cam=1),
    'combate': dict(lugar='huerta', dia=.3, cam=1, pelea=80, hud=1), 'combate_bosque': dict(lugar='bosque', dia=.3, cam=1, pelea=80, hud=1),
    'detras': dict(en=[-2.3, 3.9], dia=.3, cam=1), 'jefe': dict(lugar='cementerio', dia=.3, cam=1, pelea=150, hud=1, viva=1100), 'hechizos': dict(lugar='bosque', dia=.8, cam=1, pelea=80, hud=1, viva=700), 'personaje': dict(en=[1.5, 3], dia=.3, cam=.3), 'zoom_cerca': dict(en=[0, 3], dia=.3, cam=.6), 'zoom_lejos': dict(en=[0, 3], dia=.3, cam=1.3),
    'agua': dict(lugar='orilla', dia=.3, cam=1), 'pantano': dict(bioma=2, dia=.3, cam=1), 'nieve': dict(bioma=3, dia=.3, cam=1), 'desierto': dict(bioma=4, dia=.3, cam=1), 'ceniza': dict(bioma=5, dia=.3, cam=1), 'selva': dict(bioma=6, dia=.3, cam=1), 'cristal': dict(bioma=7, dia=.3, cam=1), 'maldita': dict(bioma=8, dia=.3, cam=1),
    'mazmorra': dict(cueva=1, cam=1),
}
SEMILLA = """(()=>{let s=20261229;window.__semilla=n=>{s=n};Math.random=()=>{s=(s+0x6D2B79F5)|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}})()"""
ENTRA = """(q)=>{const n=claseNueva('asesina','Prueba');n.lvl=30;n.cal=q;n.mute=true;n.music=false;n.pra.s=777;writeSave(localStorage,n);}"""
PONE = """(e)=>{__semilla(5);hideBox();toast('');$('toast').hidden=true;$('cuaviso').hidden=true;cuPause=true;
 if(e.cueva){if(CU&&CU.campo){CU=null;cuBov=null;__semilla(9);cuevaAbre()}cuPause=true;CV3.lejania(e.cam);return}
 const C=CU;C.dia=e.dia;let x,z;if(e.en){x=(PC+.5+e.en[0])*CQ;z=(PC+.5+e.en[1])*CQ}else if(e.lugar){const r=C.R.find(r=>r.id===e.lugar);x=r.x+(e.mas?e.mas[0]*CQ:0);z=r.z+(e.mas?e.mas[1]*CQ:0)}else{let m=1e9;for(const r of C.R)if(r.b===e.bioma&&(r.k==='pelea')){const d=Math.hypot(r.cx-PC,r.cy-PC);if(d<m){m=d;x=r.x;z=r.z+4}}}
 C.h.x=x;C.h.z=z;C.h.dir=.5;if(C.h.pet){C.h.pet.x=x-1.2;C.h.pet.z=z}
 C.mon=[];C.ev=[];C.shots=[];C.zon=[];C.room=0;for(const r of C.R)r.pob=r.live=false;
 if(e.pelea){C.h.hp=C.h.max=1e9;for(let i=0;i<e.pelea;i++){praderaPaso(S,C,{x:0,z:0,golpe:i%20<10,hab:null},PASO);C.h.x=x;C.h.z=z;C.h.dir=.5}C.ev=[];C.dia=e.dia;hideBox()}
 CV3.lejania(e.cam);cuTxt=[];cuFoto=[];}"""


def abre(p, url, q, w, h):
    b = p.chromium.launch(channel='chromium', headless=True, args=['--ignore-gpu-blocklist', '--disable-frame-rate-limit', '--disable-gpu-vsync', '--enable-precise-memory-info', '--js-flags=--expose-gc'])
    g = b.new_context(viewport=dict(width=w, height=h), device_scale_factor=1).new_page()
    g.err = []
    g.on('pageerror', lambda e: g.err.append('ERROR ' + str(e)[:400]))
    g.on('console', lambda m: g.err.append(m.type + ' ' + m.text[:600]) if m.type in ('error', 'warning') else None)
    g.on('request', lambda r: g.err.append('AFUERA ' + r.url) if not r.url.startswith((url.rstrip('/'), 'data:', 'blob:')) else None)
    g.add_init_script(SEMILLA)
    g.goto(url); g.evaluate(ENTRA, q)
    t = time.time(); g.reload(); g.wait_for_function('typeof CU!=="undefined"&&CU&&CV3&&CV3.info().llamadas>0', timeout=60000)
    g.carga = time.time() - t
    return b, g


def escena(g, e, espera=2500):
    if not e.get('cueva') and g.evaluate('!CU||!CU.campo'):
        g.evaluate('()=>{CU=null;praderaAbre()}')
    g.evaluate(PONE, e); g.wait_for_timeout(espera); g.evaluate("()=>{$('toast').hidden=true;$('cuaviso').hidden=true}")


MIDE = """(ms)=>new Promise(ok=>{const l=[],t0=performance.now();let a=t0;CV3.mide(true);const f=t=>{const n=performance.now();l.push(n-a);a=n;if(n-t0<ms)return requestAnimationFrame(f);
 l.shift();const s=[...l].sort((x,y)=>x-y),m=l.reduce((x,y)=>x+y,0)/l.length,i=CV3.info(),R=CV3.R,p1=s.slice(Math.floor(s.length*.99)),r=o=>Math.round(o*100)/100;
 let vis=0,tot=0,som=0;CV3.scene.traverse(o=>{if(o.isMesh||o.isPoints||o.isSprite)tot++;if(o.castShadow)som++});CV3.scene.traverseVisible(o=>{if(o.isMesh||o.isPoints||o.isSprite)vis++});
 ok({fps:Math.round(1000/m),ms:r(m),p50:r(s[s.length>>1]),p95:r(s[Math.floor(s.length*.95)]),p99:r(s[Math.floor(s.length*.99)]),fps1:Math.round(1000/(p1.reduce((x,y)=>x+y,0)/p1.length)),peor:r(s[s.length-1]),gpu:r(CV3.mide(false)||0),cuadros:l.length,llamadas:i.llamadas,triangulos:i.triangulos,geometrias:R.info.memory.geometries,texturas:R.info.memory.textures,programas:R.info.programs.length,objetos:tot,visibles:vis,proyectan:som,heapMB:r(performance.memory.usedJSHeapSize/1048576)})};requestAnimationFrame(f)})"""


def main():
    que, url = sys.argv[1], sys.argv[2]
    with sync_playwright() as p:
        if que == 'fotos':
            out = sys.argv[3]; q = int(sys.argv[4]) if len(sys.argv) > 4 else 1; cu = sys.argv[5].split(',') if len(sys.argv) > 5 else list(ESC); os.makedirs(out, exist_ok=True)
            b, g = abre(p, url, q, 1600, 900)
            for k in cu:
                e = ESC[k]; escena(g, e)
                g.evaluate("(v)=>{$('cue').style.visibility=v?'':'hidden'}", e.get('hud', 0))
                if e.get('viva'):  # un momento de pelea real, con golpes y hechizos, para revisar avisos y efectos
                    g.evaluate("()=>{cuPause=false;cuTap.hab=CU.h.f.eq[2];cuTap.gol=true;setTimeout(()=>{cuTap.hab=CU.h.f.eq[0]},450)}"); g.wait_for_timeout(e['viva'])
                g.screenshot(path=f'{out}/{k}.jpg', type='jpeg', quality=90)
            print('carga', round(g.carga, 2), 's; avisos:', len(g.err)); [print(' ', x) for x in dict.fromkeys(g.err)]
            b.close()
        if que == 'medir':
            qs = [int(x) for x in (sys.argv[4] if len(sys.argv) > 4 else '1,2,3').split(',')]; w, h = [int(x) for x in (sys.argv[5] if len(sys.argv) > 5 else '1920x1080').split('x')]; R = {}
            for q in qs:
                b, g = abre(p, url, q, w, h); R[q] = dict(carga=round(g.carga, 2), placa=g.evaluate('CV3.placa()'), lienzo=g.evaluate("$('gl').width+'x'+$('gl').height"))
                for k in ('aldea', 'aldea_noche', 'vegetacion', 'combate', 'zoom_lejos', 'mazmorra'):
                    escena(g, ESC[k], 2000)
                    if k == 'combate': g.evaluate("()=>{cuPause=false;CU.h.f.hp=1e9;window.__viva=setInterval(()=>{if(CU){CU.h.hp=CU.h.max;CU.h.inv=1}},50)}")
                    r = R[q][k] = g.evaluate(MIDE, 4000)
                    if k == 'combate': g.evaluate('()=>{clearInterval(__viva);cuPause=true}')
                    print(f"q{q} {k:12} fps {r['fps']:5} ms {r['ms']:6} p99 {r['p99']:6} gpu {r['gpu']:6} llamadas {r['llamadas']:5} tri {r['triangulos']//1000:5}k", flush=True)
                R[q]['avisos'] = list(dict.fromkeys(g.err)); b.close()
            json.dump(R, open(sys.argv[3], 'w'), indent=1)
        if que == 'costos':
            q = int(sys.argv[3]) if len(sys.argv) > 3 else 1; w, h = [int(x) for x in (sys.argv[4] if len(sys.argv) > 4 else '1920x1080').split('x')]; b, g = abre(p, url, q, w, h)
            sol = "(v)=>CV3.scene.traverse(o=>{if(o.isDirectionalLight)o.castShadow=v})"
            # se alterna prendido y apagado muchas veces y vale la mediana de las diferencias: la placa cambia sola de velocidad y una sola toma engaña
            part = "(v)=>CV3.scene.traverse(o=>{if(o.geometry&&o.geometry.attributes.fx)o.layers.set(v?0:7)})"
            solo = sys.argv[5].split(',') if len(sys.argv) > 5 else None
            for k in ('aldea', 'vegetacion'):
                escena(g, ESC[k], 2000)
                for e in solo or ('nada', 'ao', 'pincel', 'borde', 'vela', 'sombras', 'particulas'):
                    if e == 'particulas': g.evaluate("()=>{const h=CU.h;let i=0;window.__fx=setInterval(()=>{const a=i++*1.3;CV3.fx.estalla(i%2?'bola':'hielo',h.x+Math.cos(a)*4,h.z+Math.sin(a)*4,2.5)},60)}")  # unas 16 explosiones por segundo: mucho más que una pelea normal
                    d = []; a = []
                    for i in range(14):
                        si = i % 2 == 0
                        if e != 'nada': g.evaluate(sol if e == 'sombras' else part, si) if e in ('sombras', 'particulas') else g.evaluate('([e,v])=>CV3.efecto(e,v)', [e, si])
                        g.wait_for_timeout(120); v = g.evaluate(MIDE, 280)['gpu']; (a if si else d).append(v)
                    if e != 'nada': g.evaluate(sol if e == 'sombras' else part, True) if e in ('sombras', 'particulas') else g.evaluate("e=>CV3.efecto(e,true)", e)
                    if e == 'particulas': g.evaluate('()=>clearInterval(__fx)')
                    x = sorted(m - n for m, n in zip(a, d)); print(f'q{q} {k:10} {e:8} {x[3]:+.2f} ms (entre {x[1]:+.2f} y {x[5]:+.2f}) de {sorted(a)[3]:.2f}', flush=True)
            b.close()
        if que == 'fugas':
            b, g = abre(p, url, 1, 1280, 720)
            for i in range(7):
                for k in ('aldea', 'vegetacion', 'desierto', 'nieve', 'mazmorra'): escena(g, ESC[k], 700)
                print(i, g.evaluate('()=>{gc();gc();const m=CV3.R.info.memory;return{geometrias:m.geometries,texturas:m.textures,programas:CV3.R.info.programs.length,heapMB:Math.round(performance.memory.usedJSHeapSize/1048576)}}'), flush=True)
            print(list(dict.fromkeys(g.err))); b.close()


main()
