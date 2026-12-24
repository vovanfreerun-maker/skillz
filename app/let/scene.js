// Jeden souvislý 3D let: střecha → merch → camp → hala → televize → oknem ven na show → noční obloha.
import * as T from "three";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { simulateCloth, CLOTH_ASPECT } from "./cloth";
import LETTERS from "./letters.json";

const IMG = "/img/let/";
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const mix = (a, b, t) => a + (b - a) * t;
function rng(seed) { return () => ((seed = (seed * 16807) % 2147483647) / 2147483647); }

/* ---------- kamera ----------  [p, x,y,z, kam se dívá x,y,z] */
export const SWAP = 0.215;
// nápis SKILLZ na mikině (metry, vůči nohám) a výřez detailní fotky látky ve stejném měřítku
const WORD = { x: -.0456, y: 1.0087, w: .1223, h: .1223 * CLOTH_ASPECT, roll: -.196 };
const ROOF_CAM = [
  [0, 0, 1.08, 3.55, 0, 1.02, 0],
  [0.04, 0, 1.1, 3.35, 0, 1.03, 0],
  [0.105, -0.34, 1.2, 1.8, -0.34, 1.14, 0],
  [0.155, -0.32, 1.18, 1.65, -0.32, 1.12, 0],
  [0.172, WORD.x - .1, 1.09, 1.0, WORD.x - .1, 1.05, 0],
  [0.186, WORD.x, WORD.y, .5, WORD.x, WORD.y, 0],
  [0.2, WORD.x, WORD.y, .235, WORD.x, WORD.y, 0],
  [SWAP, WORD.x, WORD.y, .1, WORD.x, WORD.y, 0], // poslední vzdálenost se dopočítá podle displeje
];
const LAND_CAM = [
  [SWAP, -1.5, 17, 19, 0, 1.5, -30],
  [0.245, -.6, 14.5, 12, 0, 1.6, -34],
  [0.285, .9, 7.2, -1, -.4, 2.2, -36],
  [0.32, 1.1, 4.0, -11, -.7, 2.6, -40],
  [0.36, -0.6, 3.5, -26, -0.9, 2.5, -52],
  [0.405, 0.6, 3.0, -56, 0, 3.4, -95],
  [0.45, 0, 2.7, -90, 0, 3.0, -120],
  [0.49, 0, 3.0, -103, 0, 3.1, -137],
  [0.54, 0.6, 3.3, -112, 0, 3.4, -137],
  [0.6, -4.6, 4.1, -124.5, -5, 4.15, -137],
  [0.665, -4.9, 4.2, -126.5, -5, 4.2, -137],
  [0.705, 2.8, 4.4, -127, 5.4, 4.6, -139],
  [0.735, 6, 4.7, -137, 5, 5.2, -160],
  [0.775, 4, 13, -147, 0.5, 3, -178],
  [0.815, 0, 21, -145, 0, 2.6, -183],
  [0.86, -4, 25, -148, 0, 3, -184],
  [0.9, -1, 38, -148, 0, 56, -200],
  [0.94, 0, 52, -148, 0, 92, -200],
  [1, 0, 54, -148, 0, 98, -200],
];
function track(keys) {
  return (p, out) => {
    const n = keys.length; let i = 0;
    while (i < n - 2 && p > keys[i + 1][0]) i++;
    const a = keys[i], b = keys[i + 1], h = b[0] - a[0], t = clamp((p - a[0]) / h), t2 = t * t, t3 = t2 * t;
    const tan = (j, k) => {
      if (j === 0 || j === n - 1) return 0;
      const d0 = (keys[j][k] - keys[j - 1][k]) / (keys[j][0] - keys[j - 1][0]);
      const d1 = (keys[j + 1][k] - keys[j][k]) / (keys[j + 1][0] - keys[j][0]);
      return d0 * d1 <= 0 ? 0 : (2 * d0 * d1) / (d0 + d1); // monotónní: žádné překmity
    };
    for (let k = 1; k <= 6; k++)
      out[k - 1] = (2 * t3 - 3 * t2 + 1) * a[k] + (t3 - 2 * t2 + t) * h * tan(i, k) + (3 * t2 - 2 * t3) * b[k] + (t3 - t2) * h * tan(i + 1, k);
    return out;
  };
}
const roofCam = track(ROOF_CAM), landCam = track(LAND_CAM);

/* ---------- denní doba ---------- */
const C = (r, g, b) => new T.Color(r, g, b);
const TIMES = {
  dawn: { top: C(.006, .004, .016), mid: C(.02, .008, .065), low: C(.2, .03, .2), hot: C(2.6, .72, .36), fog: C(.05, .014, .12), amb: C(.5, .4, .7), stars: .8, cloud: .72 },
  day: { top: C(.02, .1, .36), mid: C(.07, .25, .62), low: C(.3, .42, .52), hot: C(.42, .3, .12), fog: C(.5, .7, .82), amb: C(1.05, .98, .86), stars: 0, cloud: .55 },
  sunset: { top: C(.03, .02, .12), mid: C(.16, .05, .26), low: C(.5, .12, .16), hot: C(1.7, .55, .16), fog: C(.42, .14, .26), amb: C(.7, .46, .5), stars: .1, cloud: .7 },
  night: { top: C(.002, .003, .012), mid: C(.004, .007, .03), low: C(.03, .015, .07), hot: C(.12, .03, .12), fog: C(.015, .012, .045), amb: C(.16, .15, .32), stars: 1.6, cloud: .12 },
};
const U = {
  uTime: { value: 0 }, uTop: { value: C(0, 0, 0) }, uMid: { value: C(0, 0, 0) }, uLow: { value: C(0, 0, 0) }, uHot: { value: C(0, 0, 0) },
  uFog: { value: C(0, 0, 0) }, uAmb: { value: C(1, 1, 1) }, uStars: { value: 0 }, uCloud: { value: 0 }, uDens: { value: .0005 },
};
function setTime(a, b, t) {
  for (const [u, k] of [["uTop", "top"], ["uMid", "mid"], ["uLow", "low"], ["uHot", "hot"], ["uFog", "fog"], ["uAmb", "amb"]]) U[u].value.copy(a[k]).lerp(b[k], t);
  U.uStars.value = mix(a.stars, b.stars, t); U.uCloud.value = mix(a.cloud, b.cloud, t);
}

const GLSL = `
uniform float uTime,uStars,uCloud,uDens;uniform vec3 uTop,uMid,uLow,uHot,uFog,uAmb;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,v=0.;for(int i=0;i<4;i++){v+=a*ns(p);p=p*2.03+17.1;a*=.5;}return v;}
vec3 sky(vec3 d){float y=max(d.y,0.);float az=atan(d.x,-d.z);float g=exp(-az*az*2.6);
 vec3 c=mix(uMid,uTop,smoothstep(.1,.5,y));c=mix(c,uLow*(.4+.7*g),exp(-y*9.));return c+uHot*g*exp(-y*17.)*.8;}
vec3 haze(vec3 c,vec3 wp){vec3 v=wp-cameraPosition;float d=length(v);vec3 n=v/d;float f=1.-exp(-d*uDens);
 return mix(c,sky(normalize(vec3(n.x,max(n.y,.012),n.z)))*.8,f);}`;
const VERT = `varying vec3 wp,n;varying vec2 vuv;void main(){vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;vuv=uv;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const VARY = `varying vec3 wp,n;varying vec2 vuv;`;
const mat = (frag, extra = {}, uniforms = {}, vert = VERT) =>
  new T.ShaderMaterial({ vertexShader: vert, fragmentShader: GLSL + frag, uniforms: { ...U, ...uniforms }, ...extra });

export async function createFlight(canvas, { mobile = false } = {}) {
  await document.fonts.load("40px Anton").catch(() => {});
  const renderer = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" });
  renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .95;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(35, 1, .04, 9000);
  scene.add(cam);
  const roof = new T.Group(), land = new T.Group(), camp = new T.Group(), hall = new T.Group(), square = new T.Group(), finale = new T.Group();
  scene.add(roof, land); land.add(camp, hall, square, finale);

  const loader = new T.TextureLoader();
  const tex = (n, o = {}) => new Promise((res) => loader.load(n[0] === "/" ? n : `${IMG}${n}.webp`, (t) => {
    t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; Object.assign(t, o); res(t);
  }, undefined, () => res(null)));
  const names = ["fabric", "vova", "kid", "tree", "flip1", "flip2", "flipA", "flyer", "hand", "dive", "party", "guys", "guy", "spotL", "boy1", "boy2", "trainer", "show2", "show5"];
  const photos = { ph1: "ph-ev-praha", ph2: "ph-show4", ph3: "ph-show2", ph4: "ph-g13", ph5: "ph-vova-parkour", ph6: "ph-show-main" };
  const TX = {};
  await Promise.all([
    ...names.map(async (n) => { TX[n] = await tex(n); }),
    ...Object.entries(photos).map(async ([k, v]) => { TX[k] = await tex(v); }),
    (async () => { TX.pattern = await tex("pattern", { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping }); })(),
  ]);

  /* ---------- obloha ---------- */
  const skyMesh = new T.Mesh(new T.SphereGeometry(8000, 48, 24), mat(`varying vec3 d;void main(){vec3 k=normalize(d);vec3 c=sky(k);float az=atan(k.x,-k.z),y=max(k.y,0.);
   float cl=fbm(vec2(az*3.2+uTime*.004,y*13.)+3.)*.7+fbm(vec2(az*7.+4.,y*34.))*.36;float b=smoothstep(.5,.74,cl)*smoothstep(-.01,.07,y)*(1.-smoothstep(.3,.75,y));
   c=mix(c,uLow*1.05+uHot*.12*exp(-y*6.),b*uCloud);
   vec2 q=k.xz/(k.y+.35)*95.;vec2 id=floor(q);float r=h21(id);vec2 o=vec2(h21(id+3.1),h21(id+7.7))*.6+.2;float s=smoothstep(.16*r*r+.03,.0,length(fract(q)-o))*step(.72,r);
   s*=.6+.4*sin(uTime*(1.+3.*r)+r*50.);c+=s*uStars*vec3(.85,.88,1.)*smoothstep(.05,.3,k.y)*(.4+1.8*h21(id+1.3));
   gl_FragColor=vec4(c,1.);}`, { side: T.BackSide, depthWrite: false }, {}, `varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`));
  skyMesh.frustumCulled = false; scene.add(skyMesh);

  /* ---------- lidé z fotek ---------- */
  const people = [];
  const personFrag = `${VARY}uniform sampler2D map;uniform vec3 tint;uniform float gain,op,hz;void main(){vec4 t=texture2D(map,vuv);if(t.a*op<.02)discard;
    vec3 c=pow(t.rgb,vec3(1.12))*gain*tint;c=mix(c,haze(c,wp),hz);gl_FragColor=vec4(c,t.a*op);}`;
  function person(parent, name, height, x, y, z, o = {}) {
    const t = TX[name]; if (!t) return null;
    const w = height * t.image.width / t.image.height;
    const m = new T.Mesh(new T.PlaneGeometry(w, height), mat(personFrag, { transparent: true, depthWrite: false, side: T.DoubleSide },
      { map: { value: t }, tint: { value: o.tint || C(1, 1, 1) }, gain: { value: (o.gain ?? 1.75) * (o.k ?? .62) }, op: { value: 1 }, hz: { value: o.hz ?? 1 } }));
    if (o.stand !== false) m.geometry.translate(0, height / 2, 0);
    m.position.set(x, y, z); if (o.flip) m.scale.x = -1;
    m.userData = { ...o, x, y, z }; parent.add(m); if (o.jump || o.face) people.push(m);
    if (o.stand !== false && o.shadow !== false) {
      const s = new T.Mesh(new T.PlaneGeometry(w * 1.5, w * .7), mat(`${VARY}void main(){float d=length((vuv-.5)*2.);gl_FragColor=vec4(0.,0.,.01,.55*smoothstep(1.,.1,d));}`, { transparent: true, depthWrite: false }));
      s.rotation.x = -Math.PI / 2; s.position.set(x, y + .02, z + .02); s.renderOrder = -1; parent.add(s);
    }
    return m;
  }

  /* ---------- město (střecha i náměstí) ---------- */
  function city(parent, list, inst) {
    const g = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), mat(`varying vec3 wp,n,sz,lp;varying float id;void main(){vec3 c=uAmb*vec3(.02,.014,.035);
      if(n.y>.5)c=uAmb*vec3(.05,.035,.09);c+=max(dot(n,normalize(vec3(-sign(wp.x)*.9,0.,.25))),0.)*(uHot*.02+uLow*.05);
      if(abs(n.y)<.5&&sz.x>4.){float u=abs(n.x)>.5?lp.z:lp.x;vec2 g=vec2(u/2.3,(lp.y-sz.y*.5)/3.4);vec2 i=floor(g),f=fract(g);
       float w=smoothstep(.14,.22,f.x)*smoothstep(.86,.78,f.x)*smoothstep(.22,.3,f.y)*smoothstep(.8,.72,f.y);
       float fl=h21(vec2(i.y*1.7,id));float on=step(.84-.12*fl,h21(i+id*3.7));float k=h21(i*1.3+id);vec3 lc=k<.72?vec3(1.,.5,.2):(k<.9?vec3(.65,.3,1.):vec3(.35,.7,1.));
       c+=w*on*lc*(.35+1.1*h21(i+3.3+id));}
      if(sz.x<2.&&lp.y>sz.y*.5-1.6)c+=vec3(3.,.12,.2)*(.5+.5*sin(uTime*2.+id));gl_FragColor=vec4(haze(c,wp),1.);}`, {}, {},
      `varying vec3 wp,n,sz,lp;varying float id;void main(){vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);wp=w.xyz;n=normal;sz=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));lp=position*sz;id=float(gl_InstanceID);gl_Position=projectionMatrix*viewMatrix*w;}`), list.length);
    const m = new T.Matrix4(), q = new T.Quaternion();
    list.forEach(([x, t, z, w, d], i) => { const h = t + inst; m.compose(new T.Vector3(x, t - h / 2, z), q, new T.Vector3(w, h, d)); g.setMatrixAt(i, m); });
    g.frustumCulled = false; parent.add(g); return g;
  }
  {
    const R = rng(7), list = [];
    for (let z = -75; z > -3400; z -= z > -900 ? 46 : 96) { const half = Math.abs(z) * .74 + 90, st = z > -900 ? 40 : 88;
      for (let x = -half; x < half; x += st) { if (R() < .12) continue; const az = Math.abs(x / z); let top;
        if (z > -330) top = -64 + R() * 22 + (az > .62 ? R() * 60 : 0); else if (z > -470) top = az < .62 ? -62 + R() * 16 : -20 + R() * 60; else top = -45 + Math.pow(R(), 2.6) * (150 + Math.abs(z) * .075);
        const w = (z > -900 ? 20 : 46) * (.8 + R() * .6), d = (z > -900 ? 20 : 46) * (.8 + R() * .6);
        list.push([x + (R() - .5) * 14, top, z + (R() - .5) * 14, w, d]);
        if (R() < .12 && z < -480) list.push([x, top + 22 + R() * 22, z, 1.3, 1.3]); } }
    city(roof, list, 190);
  }

  /* ---------- písmena VOVA ---------- */
  const letters = new T.Group(); roof.add(letters);
  const LM = mat(`${VARY}void main(){float t=smoothstep(-58.,70.,wp.y);float gr=fbm(wp.xy*.05)*.5+fbm(wp.xy*.4)*.25;vec3 c;
    if(n.z>.6){c=mix(vec3(.05,.012,.13),vec3(.66,.58,.8),pow(t,.9))*(.7+.5*gr);vec2 p=abs(fract(wp.xy/17.)-.5);c*=1.-.2*smoothstep(.487,.497,max(p.x,p.y));}
    else{c=(.1+.75*t)*(.6+.8*gr)*vec3(.95,.2,.26)*(.35+.65*max(dot(n,normalize(vec3(-sign(wp.x),.3,0.))),0.));if(n.y>.3)c=vec3(1.1,.4,.45);}
    gl_FragColor=vec4(haze(c,wp),1.);}`);
  const letterGeo = {};
  for (const ch of "VOA") {
    const sp = new T.ShapePath();
    for (const c of LETTERS[ch]) { const a = c.slice(1); if (c[0] === "M") sp.moveTo(...a); else if (c[0] === "L") sp.lineTo(...a); else if (c[0] === "Q") sp.quadraticCurveTo(...a); else if (c[0] === "C") sp.bezierCurveTo(...a); }
    let sh = sp.toShapes(false); if (!sh.length || (ch !== "V" && !sh[0].holes.length)) sh = sp.toShapes(true);
    const k = 134 / LETTERS.cap, g = new T.ExtrudeGeometry(sh, { depth: 26 / k, bevelEnabled: true, bevelSize: .9 / k, bevelThickness: .9 / k, bevelSegments: 2, curveSegments: 20 });
    g.scale(k, k, k); g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.min.x + b.max.x) / 2, 0, -26); letterGeo[ch] = g;
  }
  const letterMeshes = ["V", "O", "V", "A"].map((ch) => { const m = new T.Mesh(letterGeo[ch], LM); letters.add(m); return m; });

  /* ---------- střecha ---------- */
  const rf = new T.Mesh(new T.PlaneGeometry(80, 16), mat(`${VARY}void main(){vec2 p=wp.xz;vec3 v=normalize(wp-cameraPosition);float nn=fbm(p*2.2),f=fbm(p*26.);vec3 c=vec3(.02,.016,.03)*(.55+.9*nn+.4*f);
    vec2 j=abs(fract(p/1.9+.5)-.5)*1.9;c*=1.-.65*smoothstep(.012,.004,min(j.x,j.y));float pud=smoothstep(.5,.6,fbm(p*vec2(.75,1.1)+5.3));
    vec2 rip=(vec2(fbm(p*30.+uTime*.15),fbm(p*30.+9.))-.5)*mix(.1,.008,pud);vec3 r=reflect(v,normalize(vec3(rip.x,1.,rip.y)));float fr=pow(clamp(1.+v.y,0.,1.),3.2);
    c+=sky(normalize(vec3(r.x,max(r.y,.004),r.z)))*fr*mix(.3,1.1,pud);gl_FragColor=vec4(c,1.);}`));
  rf.rotation.x = -Math.PI / 2; rf.position.z = -.2; roof.add(rf);
  const ledge = new T.Mesh(new T.BoxGeometry(80, .34, .38), mat(`${VARY}void main(){float g=fbm(wp.xy*vec2(6.,14.));vec3 c=vec3(.016,.011,.028)*(.5+g);if(n.y>.5)c=vec3(.5,.1,.3)*exp(-wp.x*wp.x*.03)*(.55+.8*g)+vec3(.06,.02,.11);gl_FragColor=vec4(c,1.);}`));
  ledge.position.set(0, .17, -8.2); roof.add(ledge);
  person(roof, "vova", 1.8, 0, 0, 0, { gain: 1.2, k: 1, hz: 0, tint: C(1, .95, 1.04) });
  // lehká ranní mlha
  const mist = new T.Mesh(new T.PlaneGeometry(700, 90), mat(`${VARY}void main(){float m=fbm(vec2(vuv.x*7.+uTime*.02,vuv.y*3.));float a=smoothstep(0.,.35,vuv.y)*smoothstep(1.,.25,vuv.y)*m*.75;gl_FragColor=vec4(vec3(.5,.12,.28)*.7,a);}`, { transparent: true, depthWrite: false }));
  mist.position.set(0, -34, -300); roof.add(mist);

  /* ---------- látka: detail na mikině → vítr ji strhne → camp ---------- */
  const FABRIC = `uniform sampler2D map;vec3 fab(vec2 u){return pow(texture2D(map,u).rgb,vec3(1.08))*vec3(1.06,1.,1.08);}`;
  const decal = new T.Mesh(new T.PlaneGeometry(WORD.w * 5, WORD.h * 5), mat(`${VARY}${FABRIC}uniform float op,near;void main(){vec2 u=(vuv-.5)*5.+.5;vec2 f=fract(u),e=min(f,1.-f);float n1=fbm(u*9.)*.5;float w=smoothstep(0.,mix(.2,.04,near),min(e.x,e.y)-n1*.12*(1.-near));
    vec2 g=fract(u+vec2(.5,.37)),e2=min(g,1.-g);float w2=smoothstep(0.,.15,min(e2.x,e2.y));vec3 c=max(fab(f)*w,(1.-w)*max(fab(g)*w2,fab(fract(u+vec2(.23,.71)))*(1.-w2)));float r=length((vuv-.5)*vec2(${(WORD.w * 5).toFixed(4)},${(WORD.h * 5).toFixed(4)}));
    gl_FragColor=vec4(c,op*smoothstep(.2,.1,r+(1.-op)*.12));}`, { transparent: true, depthWrite: false }, { map: { value: TX.fabric }, op: { value: 0 }, near: { value: 0 } }));
  decal.position.set(WORD.x, WORD.y, .002); decal.rotation.z = WORD.roll; decal.renderOrder = 5; roof.add(decal);
  const NX = mobile ? 40 : 58, NY = mobile ? 27 : 39, FR = await simulateCloth(NX, NY, 44);
  const clothGeo = new T.PlaneGeometry(1, CLOTH_ASPECT, NX - 1, NY - 1); clothGeo.attributes.position.setUsage(T.DynamicDrawUsage); clothGeo.attributes.normal.setUsage(T.DynamicDrawUsage);
  const cloth = new T.Mesh(clothGeo, mat(`${VARY}varying vec3 vn,vp;${FABRIC}uniform float w;void main(){vec3 N=normalize(vn+vec3(0.,0.,1e-6));float back=N.z<0.?1.:0.;N*=1.-2.*back;vec3 L=normalize(vec3(-.45,.6,.75));
    float s=mix(1.,.16+1.12*pow(max(dot(N,L)*.5+.5,0.),2.2)/pow(L.z*.5+.5,2.2),smoothstep(0.,.12,w));vec3 c=fab(vuv);c=mix(c,c*.6+.02,back);
    float sh=pow(clamp(1.-N.z,0.,1.),3.)*smoothstep(0.,.2,w);gl_FragColor=vec4(min(c*s+vec3(.5,.62,.75)*sh*.1,vec3(1.)),1.);}`, { side: T.DoubleSide }, { map: { value: TX.fabric }, w: { value: 0 } },
    `${VARY}varying vec3 vn,vp;void main(){vuv=uv;n=normal;vn=normal;vec4 v=vec4(position,1.);vp=position;wp=position;gl_Position=projectionMatrix*v;}`));
  cloth.frustumCulled = false; cloth.renderOrder = -5; scene.add(cloth);
  let clothW = 1, lastF = -1;
  function setCloth(w) { // w 0..1, poloha mezi uloženými snímky
    const f = w * (FR.length - 1), i = Math.min(FR.length - 2, Math.floor(f)), t = f - i; if (f === lastF) return; lastF = f;
    const a = FR[i], b = FR[i + 1], p = clothGeo.attributes.position.array, zm = .72;
    for (let k = 0; k < a.length; k += 3) { p[k] = mix(a[k], b[k], t) * clothW; p[k + 1] = mix(a[k + 1], b[k + 1], t) * clothW; const z = mix(a[k + 2], b[k + 2], t) * clothW; p[k + 2] = (z > 0 ? zm * (1 - Math.exp(-z / zm)) : z) - 1; }
    clothGeo.attributes.position.needsUpdate = true; clothGeo.computeVertexNormals();
  }

  /* ================= CAMP ================= */
  const grassGround = new T.Mesh(new T.PlaneGeometry(420, 104), mat(`${VARY}void main(){vec2 p=wp.xz;float a=fbm(p*.12),b=fbm(p*1.7),c1=fbm(p*9.);vec3 g=mix(vec3(.03,.085,.014),vec3(.1,.2,.03),a*.9+b*.35);g*=.6+.75*c1;
    float path=1.-smoothstep(1.5,2.5,abs(p.x-sin(p.y*.07)*1.6)+(b-.5)*1.6);g=mix(g,vec3(.24,.17,.1)*(.65+.6*c1),path*.85);
    float sun=smoothstep(.4,.62,fbm(p*.09+vec2(8.,uTime*.01)));g*=mix(vec3(.62,.72,.85),vec3(1.35,1.22,.95),sun);gl_FragColor=vec4(haze(g*uAmb,wp),1.);}`));
  grassGround.rotation.x = -Math.PI / 2; grassGround.position.set(0, 0, -43); camp.add(grassGround);

  { // tráva
    const N = mobile ? 5000 : 14000, g = new T.PlaneGeometry(.5, .42, 1, 2); g.translate(0, .2, 0);
    const im = new T.InstancedMesh(g, mat(`${VARY}varying float r;void main(){float x=vuv.x*7.;float i=floor(x),f=fract(x)-.5;float h=.45+.55*h21(vec2(i,r));float w=.42*(1.-vuv.y/h);if(vuv.y>h||abs(f+(vuv.y*vuv.y)*(h21(vec2(i,r+2.))-.5)*.9)>w)discard;
      vec3 c=mix(vec3(.035,.09,.015),mix(vec3(.13,.27,.03),vec3(.26,.32,.06),h21(vec2(r,3.))),vuv.y);gl_FragColor=vec4(haze(c*uAmb,wp),1.);}`, { side: T.DoubleSide }, {},
      `${VARY}varying float r;uniform float uTime;void main(){vuv=uv;n=normal;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);w.x+=uv.y*uv.y*.07*sin(uTime*1.6+w.x*.8+w.z*.6);wp=w.xyz;r=float(gl_InstanceID%997);gl_Position=projectionMatrix*viewMatrix*w;}`), N);
    const R = rng(31), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler();
    for (let i = 0; i < N; i++) { const z = 7 - R() * 98; let x = (R() - .5) * 2; x = Math.sign(x) * (Math.pow(Math.abs(x), 1.5) * 19); if (Math.abs(x - Math.sin(z * .07) * 1.6) < 1.7) x += x < 0 ? -2.6 : 2.6;
      const s = .5 + R() * .55; e.set(0, (R() - .5) * 1.4, 0); q.setFromEuler(e); m.compose(new T.Vector3(x, 0, z), q, new T.Vector3(s, s, s)); im.setMatrixAt(i, m); }
    im.frustumCulled = false; camp.add(im);
  }
  { // les
    const far = new T.Group(); camp.add(far); camp.userData.far = far;
    const back = new T.Mesh(new T.PlaneGeometry(2600, 700), mat(`${VARY}void main(){vec3 g=mix(vec3(.02,.06,.025),vec3(.06,.13,.04),fbm(wp.xz*.05));gl_FragColor=vec4(haze(g*uAmb,wp),1.);}`)); back.rotation.x = -Math.PI / 2; back.position.set(0, -.2, -445); far.add(back);
    const pts = [], fpts = [], R = rng(99);
    for (let i = 0; i < (mobile ? 200 : 420); i++) fpts.push([(R() - .5) * 300, -142 - R() * 130, 9 + R() * 9, R()]);
    for (let i = 0; i < (mobile ? 260 : 460); i++) { const z = 12 - R() * 112, side = R() < .5 ? -1 : 1; const d = Math.pow(R(), 1.35) * 60; const x = side * (15 + Math.sin(z * .11 + side) * 2.6 + d + (z < -82 ? 7 : 0)); pts.push([x, z, 8.5 + R() * 7 + d * .1, R()]); }
    for (const [list, parent] of [[pts, camp], [fpts, far]]) {
    list.sort((a, b) => a[1] - b[1]);
    const g = new T.PlaneGeometry(1, 1); g.translate(0, .5, 0);
    const im = new T.InstancedMesh(g, mat(`${VARY}varying float r;uniform sampler2D map;void main(){vec4 t=texture2D(map,vuv);float edge=smoothstep(.0,.13,min(vuv.x,1.-vuv.x)+(fbm(vuv*vec2(14.,24.)+r*9.)-.62)*.2);if(t.a*edge<.45)discard;
      vec3 c=t.rgb*mix(vec3(1.5,1.75,1.25),vec3(1.35,1.85,1.6),r)*(.85+.6*r);c*=.55+.75*vuv.y;gl_FragColor=vec4(haze(c*uAmb,wp),1.);}`, { side: T.DoubleSide }, { map: { value: TX.tree } },
      `${VARY}varying float r;uniform float uTime;void main(){vuv=uv;n=normal;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);w.x+=uv.y*uv.y*.09*sin(uTime*.8+w.z);wp=w.xyz;r=fract(float(gl_InstanceID)*.61803);gl_Position=projectionMatrix*viewMatrix*w;}`), list.length);
    const m = new T.Matrix4(), q = new T.Quaternion();
    list.forEach(([x, z, h, r], i) => m.compose(new T.Vector3(x, -.3, z), q, new T.Vector3(h * .5 * (r < .5 ? -1 : 1) * (.85 + r * .4), h, 1)) && im.setMatrixAt(i, m));
    im.frustumCulled = false; parent.add(im);
    }
  }
  // kopce v dálce
  for (const [z, h, col] of [[-520, 74, C(.1, .22, .16)], [-760, 120, C(.13, .27, .3)]]) {
    const m = new T.Mesh(new T.PlaneGeometry(1900, h), mat(`${VARY}uniform vec3 col;void main(){float t=.45+.45*fbm(vec2(vuv.x*9.+col.b*40.,1.))+.05*fbm(vec2(vuv.x*160.,4.));if(vuv.y>t)discard;gl_FragColor=vec4(haze(col*(.7+.5*fbm(vuv*vec2(90.,12.))),wp),1.);}`, {}, { col: { value: col } }));
    m.position.set(0, h * .38, z); camp.add(m);
  }
  const box = (parent, w, h, d, x, y, z, frag, o = {}) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(VARY + frag, o)); m.position.set(x, y, z); parent.add(m); return m; };
  const AIR = `void main(){vec3 c=vec3(.42,.43,.47);if(n.y<.5){c=vec3(.03,.03,.04);if(abs(vuv.y-.55)<.12)c=vec3(.9,.55,.03);}c*=.8+.3*fbm(wp.xz*2.);gl_FragColor=vec4(haze(c*uAmb,wp),1.);}`;
  box(camp, 2.6, .34, 17, 4.6, .2, -24, AIR); box(camp, 3.2, .34, 13, -5.4, .2, -62, AIR);
  // děti a trenéři
  person(camp, "kid", 1.5, -.7, -.05, -21, { gain: 1.15 });
  person(camp, "party", 2.35, -3.4, -.08, -12);
  person(camp, "guys", 1.8, 7.2, 0, -19); person(camp, "guy", 1.45, 2.5, 0, -30);
  person(camp, "spotL", 1.75, 2.35, 0, -23, { flip: false });
  person(camp, "trainer", 1.35, 4.2, -.1, -48, { gain: 1.9 });
  person(camp, "boy1", 1.15, -5.2, -.04, -36.4); person(camp, "boy2", 1.15, -2.7, -.04, -36.2);
  person(camp, "guys", 1.8, -8.2, 0, -60, { flip: true }); person(camp, "party", 2.3, 5.2, -.08, -70);
  person(camp, "flipA", 1.35, 4.6, 3.5, -22, { stand: false, jump: 1, spin: .34, arc: 1.7 });
  person(camp, "flip2", 1.7, -2.2, 4.4, -33, { stand: false, jump: 1, spin: -.26, arc: 2 });
  person(camp, "flyer", .85, 3.4, 4.3, -44, { stand: false, jump: 1, spin: .12, arc: 1.6 });
  person(camp, "flip1", 1.15, -5.2, 3.7, -60, { stand: false, jump: 1, spin: .36, arc: 1.8 });
  person(camp, "hand", 1.8, 4.2, 1.1, -61, { stand: false, jump: 1, spin: -.16, arc: .9 });
  // oheň
  const flame = new T.Mesh(new T.PlaneGeometry(1.7, 2.3), mat(`${VARY}void main(){vec2 u=vuv;float t=uTime*1.7;float f=fbm(vec2(u.x*4.,u.y*3.-t))+.5*fbm(vec2(u.x*9.,u.y*6.-t*1.7));float s=1.-smoothstep(.0,.42,abs(u.x-.5)+(u.y*.32));float a=smoothstep(.42,.95,f*.75+s*.85-u.y*.62);a*=smoothstep(0.,.08,u.y);
    gl_FragColor=vec4(mix(vec3(3.2,.6,.08),vec3(4.,2.4,.8),a)*a,a);}`, { transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
  flame.position.set(-4, 1.05, -36); camp.add(flame);
  for (let i = 0; i < 5; i++) { const l = new T.Mesh(new T.CylinderGeometry(.07, .08, 1.3, 6), mat(`${VARY}void main(){gl_FragColor=vec4(vec3(.09,.05,.03)+vec3(.8,.25,.05)*smoothstep(.3,.0,abs(vuv.y-.5)),1.);}`)); l.position.set(-4, .16, -36); l.rotation.set(Math.PI / 2 - .2, 0, i * 1.26); camp.add(l); }
  function sparks(parent, N, ext, pos, col, size, speed) {
    const g = new T.BufferGeometry(), a = new Float32Array(N * 3), R = rng(5 + N); for (let i = 0; i < N * 3; i++) a[i] = R(); g.setAttribute("position", new T.BufferAttribute(a, 3));
    const m = new T.Points(g, mat(`varying float a;uniform vec3 col;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(col*smoothstep(.5,.0,d)*a,1.);}`, { transparent: true, depthWrite: false, blending: T.AdditiveBlending },
      { col: { value: col }, ext: { value: ext }, sz: { value: size }, sp: { value: speed } }, `varying float a;uniform vec3 ext;uniform float sz,sp,uTime;void main(){vec3 q=position;q.y=fract(q.y+uTime*sp*(.5+position.x));a=smoothstep(0.,.1,q.y)*smoothstep(1.,.5,q.y);vec3 p=(q-vec3(.5,0.,.5))*ext;p.x+=sin(uTime+position.z*30.)*.25;vec4 v=modelViewMatrix*vec4(p,1.);gl_PointSize=min(sz/-v.z,40.);gl_Position=projectionMatrix*v;}`));
    m.position.copy(pos); m.frustumCulled = false; parent.add(m); return m;
  }
  sparks(camp, 70, new T.Vector3(1.6, 6, 1.6), new T.Vector3(-4, .4, -36), C(4, 1.4, .3), 60, .22);
  sparks(camp, 240, new T.Vector3(34, 9, 90), new T.Vector3(0, 0, -45), C(.9, .8, .4), 34, .02);

  /* ================= BUDOVA A HALA ================= */
  const Z0 = -95, Z1 = -137, HW = 14, HH = 10;
  const canvasTex = (w, h, draw) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); draw(x, w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.userData.ctx = x; return t; };
  const wallWithHole = (w, h, hole) => { const s = new T.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h); s.lineTo(-w / 2, h); const [x0, y0, x1, y1] = hole; const p = new T.Path(); p.moveTo(x0, y0); p.lineTo(x0, y1); p.lineTo(x1, y1); p.lineTo(x1, y0); s.holes.push(p); return new T.ExtrudeGeometry(s, { depth: .6, bevelEnabled: false }); };
  const neonM = (col, k = 1) => new T.MeshBasicMaterial({ color: new T.Color(...col).multiplyScalar(k) });
  const VIO = [.62, .12, 1.6], ORG = [2.2, .62, .08], CYA = [.1, .7, 1.8];
  const bar = (parent, x0, y0, z0, x1, y1, z1, col, r = .06, k = 1.6) => { const a = new T.Vector3(x0, y0, z0), b = new T.Vector3(x1, y1, z1), m = new T.Mesh(new T.CylinderGeometry(r, r, a.distanceTo(b), 6), neonM(col, k)); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize()); parent.add(m); return m; };
  const facade = new T.Mesh(wallWithHole(38, 12.5, [-3.6, .01, 3.6, 5.6]), mat(`${VARY}void main(){float s=smoothstep(.46,.5,abs(fract(wp.x/1.1)-.5));vec3 c=vec3(.05,.045,.075)*(1.-.6*s)*(.7+.6*fbm(wp.xy*vec2(1.,3.)));
    float dx=max(abs(wp.x)-3.6,0.),dy=max(wp.y-5.6,0.);c+=vec3(.5,.1,1.3)*.55*exp(-length(vec2(dx,dy))*.55);c+=vec3(.9,.3,1.)*.2*exp(-abs(wp.y-9.)*.8)*exp(-abs(wp.x)*.13);gl_FragColor=vec4(haze(c,wp),1.);}`));
  facade.position.set(0, 0, Z0 - .5); hall.add(facade);
  for (const s of [-1, 1]) bar(hall, s * 3.7, 0, Z0 + .18, s * 3.7, 5.7, Z0 + .18, VIO, .09, 2.4);
  bar(hall, -3.7, 5.7, Z0 + .18, 3.7, 5.7, Z0 + .18, VIO, .09, 2.4); bar(hall, -19, 12.5, Z0 + .18, 19, 12.5, Z0 + .18, ORG, .07, 1.2);
  const word = (txt, col, it = true) => canvasTex(1024, 256, (x, w, h) => { let fs = 210; do x.font = `${it ? "italic " : ""}${fs}px Anton, Impact, sans-serif`; while (x.measureText(txt).width > w * .92 && (fs -= 6)); x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = col; x.fillText(txt, w / 2, h / 2 + 8); });
  const signM = (t, k) => new T.MeshBasicMaterial({ map: t, transparent: true, color: new T.Color(k, k, k), depthWrite: false });
  const sign = new T.Mesh(new T.PlaneGeometry(13, 3.25), signM(word("SKILLZ", "#fff"), 1.5)); sign.position.set(0, 8.9, Z0 + .25); hall.add(sign);
  // záře ze dveří
  const doorGlow = new T.Mesh(new T.PlaneGeometry(12, 14), mat(`${VARY}void main(){vec2 u=vec2(abs(vuv.x-.5)*2.,vuv.y);float a=exp(-u.x*u.x*5.)*smoothstep(0.,1.,u.y)*.9;gl_FragColor=vec4(vec3(.55,.14,1.3)*a,1.);}`, { transparent: true, depthWrite: false, blending: T.AdditiveBlending }));
  doorGlow.rotation.x = -Math.PI / 2; doorGlow.scale.y = -1; doorGlow.position.set(0, .06, Z0 + 7); doorGlow.material.side = T.DoubleSide; hall.add(doorGlow);
  // vnitřek
  const L = Z0 - Z1, zc = (Z0 + Z1) / 2;
  const floor = new T.Mesh(new T.PlaneGeometry(HW * 2, L), mat(`${VARY}void main(){vec2 p=vec2(wp.x,-wp.z-95.);vec2 cell=vec2(5.6,6.);vec2 g=p;g.x+=14.;vec2 id=floor(g/cell),f=fract(g/cell)*cell;vec2 e=min(f,cell-f);float m=min(e.x,e.y);
    vec3 pad=mod(id.x+id.y,2.)<.5?vec3(.2,.04,.5):vec3(.62,.2,.02);pad*=.55+.5*smoothstep(0.,.35,m);vec3 mt=vec3(.012,.012,.02)+vec3(.05,.045,.07)*(.5+.5*sin(p.x*70.)*sin(p.y*70.))*.5;vec3 c=mix(pad,mt,smoothstep(.62,.68,m));
    c+=vec3(.9,.9,1.)*.5*smoothstep(.05,.02,abs(m-.72));vec3 v=normalize(wp-cameraPosition);float fr=pow(clamp(1.+v.y,0.,1.),4.);float ls=exp(-pow(abs(abs(wp.x)-5.)-0.,2.)*.6);c+=vec3(.5,.18,1.)*ls*(.06+.35*fr);c+=vec3(1.1,.45,.3)*exp(-pow(wp.x-6.,2.)*.05)*exp(-(wp.z+137.)*.13)*.5;gl_FragColor=vec4(c,1.);}`));
  floor.rotation.x = -Math.PI / 2; floor.position.set(0, .03, zc); hall.add(floor);
  const wallF = `void main(){vec2 p=vec2(-wp.z,wp.y);float pan=smoothstep(.485,.5,abs(fract(p.x/6.)-.5));vec3 c=vec3(.035,.025,.07)*(.8+.5*fbm(p*2.))*(1.-.7*pan);float t=smoothstep(2.6,2.5,p.y);c=mix(c,vec3(.13,.03,.32)*(.6+.5*fbm(p*3.)),t);
    c+=vec3(.55,.12,1.4)*.5*exp(-abs(p.y-2.6)*2.4);c+=vec3(.4,.2,.9)*.25*exp(-(10.-p.y)*.6);gl_FragColor=vec4(c,1.);}`;
  for (const s of [-1, 1]) { const w = box(hall, .3, HH, L, s * (HW + .15), HH / 2, zc, wallF); w.renderOrder = -2; bar(hall, s * (HW - .05), 2.6, Z0, s * (HW - .05), 2.6, Z1, VIO, .05, 2); }
  box(hall, HW * 2, .3, L, 0, HH + .15, zc, `void main(){float b=smoothstep(.44,.46,abs(fract(wp.z/4.2)-.5));vec3 c=vec3(.02,.017,.035)*(1.+1.5*b);gl_FragColor=vec4(c,1.);}`);
  for (const x of [-9, -3, 3, 9]) bar(hall, x, HH - .6, Z0 - 2, x, HH - .6, Z1 + 2, x % 9 ? [1.2, 1.1, 1.5] : VIO, .07, 2.1);
  for (let z = Z0 - 5; z > Z1 + 2; z -= 7) { box(hall, HW * 2, .35, .3, 0, HH - .3, z, `void main(){gl_FragColor=vec4(vec3(.03,.025,.05),1.);}`); }
  // zadní stěna: vlevo televize, vpravo okno
  const WX0 = 2.2, WX1 = 10.6, WY0 = 1.6, WY1 = 8.4;
  const back = new T.Mesh(wallWithHole(HW * 2, HH, [WX0, WY0, WX1, WY1]), mat(`${VARY}uniform float tv;void main(){vec3 c=vec3(.04,.028,.08)*(.8+.5*fbm(wp.xy*2.));vec2 q=max(abs(wp.xy-vec2(-5.,4.2))-vec2(4.,2.25),0.);c+=mix(vec3(.45,.14,1.),vec3(.75,.05,.1),tv)*.55*exp(-length(q)*1.1);
    vec2 w=max(abs(wp.xy-vec2(6.4,5.))-vec2(4.2,3.4),0.);c+=vec3(1.5,.55,.25)*.35*exp(-length(w)*1.5);if(abs(n.x)>.5||abs(n.y)>.5)c=vec3(1.1,.42,.3)*.8;gl_FragColor=vec4(c,1.);}`, {}, { tv: { value: 0 } }));
  back.position.set(0, 0, Z1 - .3); hall.add(back);
  for (const [a, b, c, d] of [[WX0, WY0, WX1, WY0], [WX0, WY1, WX1, WY1], [WX0, WY0, WX0, WY1], [WX1, WY0, WX1, WY1]]) bar(hall, a, b, Z1 + .35, c, d, Z1 + .35, ORG, .06, 1.5);
  // zeď z druhé strany (zvenku)
  const outer = new T.Mesh(wallWithHole(38, 12.5, [WX0, WY0, WX1, WY1]), mat(`${VARY}void main(){gl_FragColor=vec4(haze(uAmb*vec3(.05,.04,.08),wp),1.);}`)); outer.position.set(0, 0, Z1 - 1); hall.add(outer);
  box(hall, 38, .4, L + 2, 0, 12.6, zc, `void main(){gl_FragColor=vec4(haze(uAmb*vec3(.05,.04,.08),wp),1.);}`);
  // velké fotky na bočních stěnách
  const photo = (t, w, x, y, z, ry, parent = hall, k = .8) => { if (!t) return; const h = w * t.image.height / t.image.width; const g = new T.Group(); const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t, color: new T.Color(k, k, k) })); const f = new T.Mesh(new T.PlaneGeometry(w + .24, h + .24), neonM(VIO, 1.5)); f.position.z = -.03; g.add(f, m); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g); return g; };
  photo(TX.ph1, 7.5, -HW + .12, 5.6, -107, Math.PI / 2); photo(TX.ph2, 7.5, HW - .12, 5.6, -107, -Math.PI / 2); photo(TX.ph4, 7.5, HW - .12, 5.6, -120, -Math.PI / 2); photo(TX.ph3, 6.6, -HW + .12, 5.6, -120, Math.PI / 2);
  const HT = C(1.02, .86, 1.2);
  person(hall, "dive", .82, 2.6, 5.1, -113, { stand: false, jump: 1, spin: .05, arc: 1, tint: HT, hz: 0, gain: 2 });
  person(hall, "flip2", 1.75, -5.6, 4.6, -111, { stand: false, jump: 1, spin: .28, arc: 1.7, tint: HT, hz: 0, gain: 2.1 });
  person(hall, "flipA", 1.35, 6.8, 4.2, -118, { stand: false, jump: 1, spin: -.3, arc: 1.6, tint: HT, hz: 0 });
  person(hall, "hand", 1.8, -2.2, 3.4, -121, { stand: false, jump: 1, spin: .2, arc: 1.2, tint: HT, hz: 0, gain: 2.1 });
  person(hall, "guys", 1.8, -9.5, 0, -115, { tint: HT, hz: 0 }); person(hall, "party", 2.3, 10.4, 0, -114, { tint: HT, hz: 0 }); person(hall, "guy", 1.5, 8.4, 0, -125, { tint: HT, hz: 0 }); person(hall, "trainer", 1.35, -10.6, 0, -106, { tint: HT, hz: 0, flip: true });
  sparks(hall, 160, new T.Vector3(26, 9, 40), new T.Vector3(0, .3, zc), C(.55, .3, 1.1), 26, .015);

  // televize
  const tvTex = canvasTex(1280, 720, () => {}), tvx = tvTex.userData.ctx, slides = ["ph5", "ph6", "ph3", "ph1"].map((k) => TX[k]).filter(Boolean);
  const tvM = mat(`${VARY}uniform sampler2D map;uniform float on;void main(){float y=(vuv.y-.5);float open=smoothstep(0.,.35,on);if(abs(y)*2.>max(open,.012)){gl_FragColor=vec4(.004,.004,.008,1.);return;}
    float st=h21(floor(vuv*vec2(320.,180.))+floor(uTime*24.));float gl=(1.-smoothstep(.45,.95,on));vec2 u=vuv;u.x+=gl*.07*(ns(vec2(vuv.y*24.,uTime*9.))-.5);vec3 c=texture2D(map,u).rgb*.95;c.r=mix(c.r,texture2D(map,u+vec2(.012*gl,0.)).r*.95,.9);
    c=mix(c,vec3(st)*vec3(.4,.43,.5),gl*.85);c*=.93+.07*sin(vuv.y*720.*3.1416);gl_FragColor=vec4(c*step(.001,on),1.);}`, {}, { map: { value: tvTex }, on: { value: 0 } });
  const tv = new T.Mesh(new T.PlaneGeometry(8, 4.5), tvM); tv.position.set(-5, 4.2, Z1 + .46); hall.add(tv);
  box(hall, 8.4, 4.9, .3, -5, 4.2, Z1 + .3, `void main(){gl_FragColor=vec4(vec3(.012,.012,.02)+vec3(.05)*step(.5,n.y),1.);}`);
  let lastSlide = -1;
  function drawTv(t) {
    const f = t / 3.4, i = Math.floor(f) % slides.length; if (i === lastSlide && (f % 1) > .35) return; lastSlide = i;
    const x = tvx, W = 1280, H = 720, im = slides[i]?.image; if (!im) return;
    x.fillStyle = "#0b0a12"; x.fillRect(0, 0, W, H); const s = Math.max(W / im.width, H / im.height); x.drawImage(im, (W - im.width * s) / 2, (H - im.height * s) / 2, im.width * s, im.height * s);
    const g = x.createLinearGradient(0, H * .55, 0, H); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.9)"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = "#ff0033"; x.beginPath(); x.roundRect(W / 2 - 92, H / 2 - 64, 184, 128, 34); x.fill(); x.fillStyle = "#fff"; x.beginPath(); x.moveTo(W / 2 - 24, H / 2 - 36); x.lineTo(W / 2 + 40, H / 2); x.lineTo(W / 2 - 24, H / 2 + 36); x.fill();
    x.font = "64px Anton, Impact, sans-serif"; x.fillText("SONICVOVA", 48, 104); x.fillStyle = "rgba(255,255,255,.3)"; x.fillRect(56, H - 48, W - 112, 8); x.fillStyle = "#ff0033"; x.fillRect(56, H - 48, (W - 112) * ((i + .4) / slides.length), 8); tvTex.needsUpdate = true;
  }

  /* ================= NÁMĚSTÍ A SHOW ================= */
  const SZ = -184;
  const ground = new T.Mesh(new T.PlaneGeometry(600, 460), mat(`${VARY}void main(){vec2 p=wp.xz-vec2(0.,${SZ}.);float r=length(p*vec2(.8,1.));vec2 q=vec2(atan(p.x,p.y)*22.,r/1.5);vec2 f=abs(fract(q)-.5);vec3 c=vec3(.1,.075,.11)*(.7+.6*fbm(wp.xz*.8));c*=1.-.35*smoothstep(.46,.5,max(f.x,f.y));
    c*=uAmb*1.1;c+=vec3(.55,.18,1.2)*exp(-r*.11)*.55;c+=vec3(1.4,.55,.2)*exp(-r*.05)*.12;gl_FragColor=vec4(haze(c,wp),1.);}`));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, 0, Z1 - 1 - 230); square.add(ground);
  { const R = rng(21), list = []; for (let i = 0; i < 260; i++) { const a = R() * 6.283, d = 74 + Math.pow(R(), .8) * 260, x = Math.sin(a) * d * 1.05, z = SZ - 14 + Math.cos(a) * d; if (z > Z1 - 12) continue; const w = 14 + R() * 14; list.push([x, 10 + R() * 16 + (d > 130 ? R() * 46 : 0), z, w, 14 + R() * 14]); } city(square, list, 0); }
  // pódium
  box(square, 30, 1.1, 12, 0, .55, SZ, `void main(){vec3 c=vec3(.03,.025,.05);if(n.y>.5){c=vec3(.42,.42,.52)*(.8+.3*fbm(wp.xz*2.));vec2 e=vec2(15.-abs(wp.x),6.-abs(wp.z+${-SZ}.));if(min(e.x,e.y)<.45)c=vec3(1.1,.6,.04);c*=.9+.9*exp(-abs(wp.x)*.12);}gl_FragColor=vec4(c,1.);}`);
  const led = new T.Mesh(new T.PlaneGeometry(30, 9.5), mat(`${VARY}uniform sampler2D map,wd;void main(){vec2 u=vuv*vec2(1.5,.48)+vec2(uTime*.02,0.);vec3 c=texture2D(map,u).rgb*.8;vec4 w=texture2D(wd,(vuv-.5)*vec2(1.15,1.42)+.5);c=mix(c*.6,vec3(1.02),w.a);vec2 d=abs(fract(vuv*vec2(240.,76.))-.5);c*=1.-.35*smoothstep(.3,.5,max(d.x,d.y));gl_FragColor=vec4(c,1.);}`, {}, { map: { value: TX.pattern }, wd: { value: word("SKILLZ SHOW", "#fff") } }));
  led.position.set(0, 6.4, SZ - 6.6); square.add(led); box(square, 31, 10.4, .5, 0, 6.3, SZ - 7, `void main(){gl_FragColor=vec4(vec3(.02,.016,.03),1.);}`);
  for (const x of [-16, 16]) box(square, .8, 13, .8, x, 6.5, SZ - 5, `void main(){float g=step(.42,abs(fract(wp.y*1.2)-.5));gl_FragColor=vec4(vec3(.06,.055,.08)*(1.+2.*g),1.);}`);
  // kužely světel
  const beams = [];
  for (let i = 0; i < 8; i++) { const h = 26, g = new T.ConeGeometry(3.1, h, 24, 1, true); g.translate(0, -h / 2, 0);
    const m = new T.Mesh(g, mat(`${VARY}uniform vec3 col;void main(){vec3 v=normalize(cameraPosition-wp);float e=pow(abs(dot(v,n)),1.6);gl_FragColor=vec4(col*e*pow(clamp(vuv.y,0.,1.),1.7)*.3,1.);}`, { transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide }, { col: { value: [C(.8, .3, 1.8), C(1.9, .7, .2), C(.25, .8, 1.9), C(1.8, .25, .8)][i % 4] } }));
    m.position.set(-15.4 + i * 4.4, 12.4, SZ - 5.4); square.add(m); beams.push(m); }
  { // dav lidí
    const N = mobile ? 1300 : 3200, body = new T.BoxGeometry(.44, .62, .24); body.translate(0, 1.06, 0); const legs = [-.11, .11].map((x) => { const l = new T.BoxGeometry(.16, .78, .18); l.translate(x, .39, 0); return l; }); const head = new T.SphereGeometry(.155, 8, 6); head.translate(0, 1.52, 0); const arm = new T.BoxGeometry(.1, .62, .1); arm.translate(.27, 1.5, .02);
    const tag = (g, v) => { g.setAttribute("part", new T.BufferAttribute(new Float32Array(g.attributes.position.count).fill(v), 1)); return g.index ? g.toNonIndexed() : g; };
    const g = mergeGeometries([tag(body, 0), ...legs.map((l) => tag(l, .3)), tag(head, 1), tag(arm, 2)]);
    const im = new T.InstancedMesh(g, mat(`varying vec3 wp,n;varying float pt,r;void main(){vec3 cl=h21(vec2(r,1.))<.3?.5+.5*cos(6.283*(h21(vec2(r,2.))+vec3(0.,.33,.67))):vec3(h21(vec2(r,5.)))*vec3(.5,.45,.6);cl*=.45;
      float hh=h21(vec2(r,9.));vec3 sk=mix(vec3(.5,.3,.2),vec3(.1,.055,.04),step(.35,hh));if(pt>.2)cl=vec3(.03,.035,.07);if(pt>.5)cl=pt>1.5?vec3(.5,.3,.2):(n.y>.1?sk*.5:vec3(.5,.3,.2));
      vec3 L=vec3(0.,5.,${SZ}.)-wp;float d=length(L);float s=max(dot(n,L/d),0.);vec3 c=cl*uAmb*(.45+.5*max(n.y,0.));vec3 col=.5+.5*cos(uTime*.7+wp.x*.1+vec3(0.,2.,4.));c+=cl*(vec3(1.2,.5,1.7)+col)*s*8./(d*.6+4.);
      if(pt>1.5&&wp.y>1.6&&h21(vec2(r,12.))<.35)c=vec3(1.2,1.25,1.5);gl_FragColor=vec4(haze(c,wp),1.);}`, {}, {}, `attribute float part;uniform float uTime;varying vec3 wp,n;varying float pt,r;
      float h(float x){return fract(sin(x*12.9898)*43758.5453);}void main(){pt=part;r=float(gl_InstanceID)*.137;vec3 q=position;float k=h(r);if(part>1.5&&k>.42)q=vec3(0.,.5,0.);vec4 w=modelMatrix*instanceMatrix*vec4(q,1.);w.y+=abs(sin(uTime*(2.6+k)+k*20.))*.28*step(.35,h(r+3.));wp=w.xyz;n=normalize(mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*w;}`), N);
    const R = rng(77), m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(); let i = 0;
    while (i < N) { const a = R() * 6.283, d = Math.sqrt(R()) * 40, x = Math.sin(a) * d * 1.3, z = SZ + Math.cos(a) * d * .95 + 6; if (Math.abs(x) < 17.5 && z < SZ + 8.6 && z > SZ - 30) continue; if (z > Z1 - 5 || z < SZ - 12) continue; if (R() < ss(24, 42, d) * .85) continue;
      const s = .82 + R() * .3; e.set(0, Math.atan2(-x, SZ - z) + Math.PI, 0); q.setFromEuler(e); m.compose(new T.Vector3(x, 0, z), q, new T.Vector3(s, s, s)); im.setMatrixAt(i++, m); }
    im.frustumCulled = false; square.add(im);
  }
  const ST = C(1.25, .98, 1.15);
  person(square, "show5", 4.4, -5.4, 4.8, SZ + 1, { stand: false, jump: 2, spin: .4, arc: 1.6, face: 1, tint: ST, hz: 0, gain: 2.2 });
  person(square, "flipA", 3.6, 5.8, 5.6, SZ + 1, { stand: false, jump: 2, spin: -.5, arc: 2, face: 1, tint: ST, hz: 0, gain: 1.9 });
  person(square, "show2", 2.9, 0, 7.8, SZ + 2, { stand: false, jump: 2, spin: .9, arc: 2.4, face: 1, tint: ST, hz: 0, gain: 2 });
  person(square, "vova", 3.3, -11.4, 1.1, SZ + 2.5, { shadow: false, tint: ST, hz: 0, gain: 1.8 }); person(square, "trainer", 2.3, 11.4, 1.05, SZ + 2.5, { shadow: false, tint: ST, hz: 0, gain: 1.8 });
  sparks(square, 300, new T.Vector3(50, 16, 34), new T.Vector3(0, 1, SZ + 4), C(1.6, .8, .5), 90, .03);

  /* ================= SOUHVĚZDÍ ================= */
  // obrys skutečného salta z fotky z campu
  const PTS = [[2.03, 9.6], [1.09, 8.6], [0.88, 7.38], [-1.63, 2.93], [-2.1, 3.07], [-3.07, 2.49], [-3.07, 1.02], [-5.47, -2.46], [-4.4, -7.13], [-2.89, -8.63], [-1.06, -9.28], [-0.38, -10.28], [0.77, -10.28], [2.57, -9.6], [2.93, -8.06], [3.28, -8.2], [2.24, -6.52], [4.9, -3.57], [4.18, -2.78], [3.68, -4.18], [1.96, -5.26], [0.66, -6.66], [-0.45, -5.87], [1.24, -0.74], [5.44, 3.57], [4.86, 4.33], [3.32, 4.04], [3.0, 3.36], [3.46, 2.85], [2.42, 1.88], [1.45, 2.75], [0.59, 0.38], [-1.09, -0.34], [1.74, 6.95], [3.11, 7.59]];
  const LINKS = PTS.map((_, i) => [i, (i + 1) % PTS.length]);
  const con = new T.Group(); finale.add(con);
  const conU = { d: { value: 0 } };
  if (TX.flip2) { // jemný obrys postavy uvnitř souhvězdí
    const im = TX.flip2.image, m = new T.Mesh(new T.PlaneGeometry(21 * im.width / im.height, 21), mat(`${VARY}uniform sampler2D map;uniform float d;void main(){vec4 t=texture2D(map,vuv);float l=dot(t.rgb,vec3(.33));gl_FragColor=vec4((vec3(.14,.07,.34)+l*vec3(.3,.22,.62))*t.a*.55*smoothstep(.45,1.,d),1.);}`, { transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending }, { ...conU, map: { value: TX.flip2 } }));
    m.position.z = -.1; con.add(m);
  }
  LINKS.forEach(([a, b], i) => { const A = new T.Vector3(...PTS[a], 0), B = new T.Vector3(...PTS[b], 0), len = A.distanceTo(B); const m = new T.Mesh(new T.PlaneGeometry(len, .42), mat(`${VARY}uniform float d,i;void main(){float t=clamp(d*${LINKS.length}.-i,0.,1.);if(vuv.x>t)discard;float a=exp(-pow((vuv.y-.5)*13.,2.));gl_FragColor=vec4(vec3(.8,.5,2.)*a*1.3,1.);}`, { transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending }, { ...conU, i: { value: i } })); m.position.copy(A).add(B).multiplyScalar(.5); m.rotation.z = Math.atan2(B.y - A.y, B.x - A.x); con.add(m); });
  PTS.forEach(([x, y], i) => { const m = new T.Mesh(new T.PlaneGeometry(i % 4 ? 1.7 : 3.2, i % 4 ? 1.7 : 3.2), mat(`${VARY}uniform float d,i;void main(){vec2 u=vuv-.5;float r=length(u);float t=smoothstep(i/${PTS.length}.-.02,i/${PTS.length}.+.04,d);float tw=.8+.2*sin(uTime*2.+i*3.);float a=(exp(-r*r*900.)*4.+exp(-r*16.)*.55+exp(-abs(u.x)*90.-abs(u.y)*9.)*.8+exp(-abs(u.y)*90.-abs(u.x)*9.)*.8)*t*tw*smoothstep(.5,.3,r);gl_FragColor=vec4(vec3(1.2,1.15,1.7)*a,1.);}`, { transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending }, { ...conU, i: { value: i } })); m.position.set(x, y, .1); con.add(m); });

  /* ---------- vykreslování ---------- */
  const rt = new T.WebGLRenderTarget(2, 2, { type: T.HalfFloatType, samples: mobile ? 2 : 4 });
  const comp = new EffectComposer(renderer, rt); comp.addPass(new RenderPass(scene, cam));
  // pojistka: jediný vadný pixel by jinak přes bloom zčernal celý obraz
  comp.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null } }, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: "uniform sampler2D tDiffuse;varying vec2 u;void main(){vec3 c=texture2D(tDiffuse,u).rgb;bool ok=c.r>=0.&&c.r<1e4&&c.g>=0.&&c.g<1e4&&c.b>=0.&&c.b<1e4;gl_FragColor=vec4(ok?min(c,vec3(20.)):vec3(0.),1.);}" }));
  let bloom = null; if (!mobile) { bloom = new UnrealBloomPass(new T.Vector2(2, 2), .26, .6, 1.05); comp.addPass(bloom); }
  comp.addPass(new OutputPass());
  let W = 1, H = 1, maxDpr = 1, dpr = 1, portrait = false;
  function resize() {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight; const asp = W / H; portrait = asp < .9;
    maxDpr = Math.min(devicePixelRatio || 1, mobile ? 1.5 : 1.75); dpr = Math.min(dpr, maxDpr) === dpr && dpr !== 1 ? dpr : maxDpr;
    cam.aspect = asp; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); comp.setPixelRatio(dpr); comp.setSize(W, H);
    // písmena: na mobilu menší a nad hlavou
    // konec přiblížení: detail látky přesně vyplní displej, stejný výřez pak převezme látka ve větru
    const tn = Math.tan(T.MathUtils.degToRad((portrait ? 56 : 35) / 2)), end = .92 * Math.min(WORD.h / (2 * tn), WORD.w / (2 * tn * asp)); ROOF_CAM[ROOF_CAM.length - 1][3] = end; clothW = WORD.w / end; lastF = -1;
    const xs = portrait ? [-105, -35, 35, 105] : [-143, -70, 70, 143], s = portrait ? clamp(asp * 1.05, .4, .8) : clamp(asp / 1.7, .75, 1);
    letterMeshes.forEach((m, i) => m.position.set(xs[i] * s, portrait ? 32 : -58, -400)); letterMeshes.forEach((m) => m.scale.setScalar(s));
    con.scale.setScalar(portrait ? .62 : 1);
  }
  const P = new Array(6), look = new T.Vector3(), mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  const fin = new Array(6); landCam(1, fin);
  { const c = new T.Vector3(fin[0], fin[1], fin[2]), l = new T.Vector3(fin[3], fin[4], fin[5]).sub(c).normalize(); con.position.copy(c).addScaledVector(l, 62); con.up.set(0, 1, 0); con.lookAt(c); con.translateY(5.6); }

  function pose(p, time) {
    U.uTime.value = time; const onRoof = p < SWAP;
    roof.visible = onRoof; land.visible = !onRoof;
    if (onRoof) { roofCam(p, P); setTime(TIMES.dawn, TIMES.dawn, 0); U.uDens.value = .0005; }
    else {
      landCam(p, P); const z = P[2];
      camp.visible = z > Z0 - 14; camp.userData.far.visible = p < .42; hall.visible = p < .9; square.visible = p > .42; finale.visible = p > .88;
      if (p < .5) { setTime(TIMES.day, TIMES.day, 0); U.uDens.value = .0024; }
      else { const k = ss(.865, .935, p); setTime(TIMES.sunset, TIMES.night, k); U.uDens.value = mix(.0014, .0009, k); }
    }
    cam.fov = portrait ? 56 : 35; if (portrait && onRoof) cam.fov = mix(44, 56, ss(.04, .1, p));
    const calm = onRoof ? 1 - ss(.16, .2, p) : ss(.28, .32, p), k = (onRoof ? .1 : p > .73 ? 1.2 : .35) * calm;
    let ox = P[0], lx = P[3]; if (portrait && onRoof) { const c = mix(1, .15, ss(.04, .07, p) * (1 - ss(.165, .185, p))); ox *= c; lx *= c; } // na výšku drž Vovu uprostřed
    cam.position.set(ox + mouse.x * k, P[1] - mouse.y * k * .5 + (p > .28 && p < .7 ? Math.sin(time * .9) * .05 : 0), P[2]);
    look.set(lx, P[4], P[5]); cam.lookAt(look); if (onRoof) cam.rotateZ(WORD.roll * ss(.176, .212, p)); else cam.rotateZ(clamp((lx - ox) * -.012, -.07, .07) * calm);
    cam.updateProjectionMatrix(); cam.updateMatrixWorld(); skyMesh.position.copy(cam.position);
    // látka
    const w = clamp((p - SWAP) / .075); cloth.visible = !onRoof && w < 1; if (cloth.visible) { setCloth(w); cloth.material.uniforms.w.value = w; }
    decal.material.uniforms.op.value = ss(.177, .197, p); decal.material.uniforms.near.value = ss(.203, SWAP - .001, p); decal.visible = p > .177;
    // skoky: trik se točí podle toho, jak se kamera blíží (tedy podle scrollu)
    for (const m of people) { const o = m.userData; if (o.face) m.quaternion.copy(cam.quaternion); else m.rotation.set(0, 0, 0);
      const t = o.jump === 2 ? (p - .8) * 26 + time * .35 : (cam.position.z - o.z - 11) * .32; m.rotateZ(t * (o.jump === 2 ? o.spin * 1.5 : o.spin * 1.35)); const a = o.jump === 2 ? Math.sin(t * 1.3 + o.x) * .5 : 1 - Math.min(1, (t * .42) ** 2); m.position.y = o.y + (a - .5) * o.arc;
      if (o.jump === 1) { const near = cam.position.z - o.z; m.material.uniforms.op.value = ss(1.2, 3.2, near); } }
    for (const g of [camp, hall]) for (const m of g.children) { const q = m.material?.uniforms; if (q?.gain && !m.userData.jump) q.op.value = ss(.6, 2.2, cam.position.z - m.userData.z); }
    tvM.uniforms.on.value = ss(.555, .605, p); back.material.uniforms.tv.value = ss(.57, .605, p); if (p > .5 && p < .74) drawTv(time);
    beams.forEach((b, i) => b.rotation.set(-.55 + .22 * Math.sin(time * .6 + i), 0, .42 * Math.sin(time * .45 + i * 1.7)));
    conU.d.value = ss(.925, .985, p);
  }
  let acc = 0, cnt = 0;
  function render(p, time, dt) {
    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 4); mouse.y += (mouse.ty - mouse.y) * Math.min(1, dt * 4);
    // když zařízení nestíhá, sníží se rozlišení
    if (dt < .25) { acc += dt; if (++cnt === 40) { const avg = acc / cnt; acc = cnt = 0; const n = avg > .03 ? Math.max(.7, dpr * .82) : dpr; if (n < dpr - .02) { dpr = n; renderer.setPixelRatio(dpr); comp.setPixelRatio(dpr); } } }
    pose(clamp(p), time); comp.render(dt);
  }
  resize();
  return {
    render, resize, pointer: (x, y) => { mouse.tx = x; mouse.ty = y; },
    warm: () => { roof.visible = land.visible = camp.visible = hall.visible = square.visible = finale.visible = true; renderer.compile(scene, cam); },
    dispose: () => { scene.traverse((o) => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach((m) => m.dispose()); }); Object.values(TX).forEach((t) => t?.dispose()); comp.dispose(); renderer.dispose(); },
  };
}
