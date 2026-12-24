// Camp z reálných fotek: 1) salto nad AirTrackem, 2) let nad areálem (fotka z dronu + spočítaná hloubka), 3) louka s překážkami, ohněm a bazénem.
import * as T from "three";

export function buildCamp({ scene, camp, cam, mat, VARY, TX, person, sparks, makeDecal, mobile, C }) {
  const box = (parent, w, h, d, x, y, z, frag, o = {}, u = {}) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), mat(VARY + frag, o, u)); m.position.set(x, y, z); parent.add(m); return m; };
  const PH = `vec3 ph(vec3 c){return pow(c,vec3(1.1))*1.12;}`;
  const AIR = `void main(){vec3 c=vec3(.5,.52,.56);if(n.y<.5){c=vec3(.018,.018,.024);if(vuv.y>.62)c=vec3(.95,.52,.02);}else{float e=min(vuv.y,1.-vuv.y);c=mix(vec3(.95,.52,.02),c,smoothstep(.02,.026,e));c=mix(c,vec3(.8),smoothstep(.012,.006,abs(vuv.y-.72)));c*=.9+.16*fbm(wp.xz*3.);}gl_FragColor=vec4(c*uAmb,1.);}`;

  /* ---------- 1) salto ---------- */
  const jump = new T.Group(); scene.add(jump);
  const bg = new T.Mesh(new T.PlaneGeometry(139, 47.7), mat(`${VARY}${PH}uniform sampler2D map;void main(){vec3 c=ph(texture2D(map,vuv).rgb)*1.25;float l=dot(c,vec3(.3,.6,.1));gl_FragColor=vec4(clamp(mix(vec3(l),c,1.22),0.,1.25),1.);}`, {}, { map: { value: TX.jumpbg } }));
  bg.position.set(-1.5, 47.7 / 2 - .7, -38); jump.add(bg);
  const sand = new T.Mesh(new T.PlaneGeometry(150, 60), mat(`${VARY}void main(){vec2 p=wp.xz;float a=fbm(p*1.3),b=fbm(p*6.),d=fbm(p*34.);float h=fbm(p*6.+vec2(.06,.05));vec3 c=vec3(.74,.6,.44)*(.62+.35*a+.3*d);c*=1.+(b-h)*3.2;
    float g=smoothstep(-26.,-29.,p.y+fbm(p*.6)*4.);c=mix(c,vec3(.1,.16,.04)*(.6+.9*d),g);gl_FragColor=vec4(c*uAmb,1.);}`));
  sand.rotation.x = -Math.PI / 2; sand.position.z = -9; jump.add(sand);
  box(jump, 13, .24, 2.1, 3.9, .13, -.85, AIR);
  const under = new T.Mesh(new T.PlaneGeometry(14, 3), mat(`${VARY}void main(){vec2 d=abs(vuv-.5)*2.;gl_FragColor=vec4(0.,0.,0.,.5*smoothstep(1.,.75,d.x)*smoothstep(1.,.5,d.y));}`, { transparent: true, depthWrite: false })); under.rotation.x = -Math.PI / 2; under.position.set(3.7, .012, -.95); jump.add(under);
  const D = { hz: 0, gain: 2.1 };
  person(jump, "vovak", 1.12, -.1, .2, -2.2, D); person(jump, "boys", .86, .5, .16, -2.12, D); person(jump, "party", 2.1, -4.2, -.05, -9, D); person(jump, "guys", 1.75, 3.6, 0, -7.5, D);
  const KW = 1.6, KH = KW * TX.salto.image.height / TX.salto.image.width;
  const kid = person(jump, "salto", KH, 0, 2, -1, { ...D, stand: false });
  const shade = new T.Mesh(new T.PlaneGeometry(1.7, .9), mat(`${VARY}void main(){float d=length((vuv-.5)*2.);gl_FragColor=vec4(0.,0.,.02,.42*smoothstep(1.,.15,d));}`, { transparent: true, depthWrite: false })); shade.rotation.x = -Math.PI / 2; shade.position.set(.1, .262, -.9); jump.add(shade);
  const patch = { x: -.262 * KW, y: .0 * KH }; // místo na tričku, ze kterého kamera vylétne
  const kidDecal = makeDecal(kid, patch.x, patch.y, .004, 0);
  sparks(jump, 90, new T.Vector3(9, 4, 6), new T.Vector3(0, 0, -2), C(.8, .7, .45), 14, .03);

  /* ---------- 2) let nad areálem ---------- */
  const drone = new T.Group(); scene.add(drone);
  const TH = Math.tan(T.MathUtils.degToRad(36)), TV = TH * 1123 / 2000;
  const layer = (map, sx, sy, top, cutEdges) => {
    const m = new T.Mesh(new T.PlaneGeometry(1, 1, sx, sy), mat(`${VARY}varying float ed;${PH}uniform sampler2D map;void main(){${cutEdges ? "if(ed>.5)discard;" : ""}vec3 c=ph(texture2D(map,vuv).rgb)*vec3(1.62,1.52,1.42);c=min(c,vec3(1.));
      float far=smoothstep(150.,900.,length(wp-cameraPosition));c=mix(c,vec3(.3,.42,.55),far*.38);float cl=smoothstep(.5,.75,fbm(vuv*vec2(3.4,3.)+vec2(uTime*.02,0.)));c*=1.-.2*cl;gl_FragColor=vec4(c,1.);}`, { side: T.DoubleSide }, { map: { value: map }, dz: { value: TX.dronez } },
      `${VARY}varying float ed;uniform sampler2D dz;float dsp(vec2 u){u=clamp(u,vec2(.002),vec2(.998));vec4 t=texture2D(dz,vec2(u.x,u.y*.5+${top ? ".5" : "0."}));return (t.r*65280.+t.g*255.)/65535.;}
      void main(){vuv=uv;n=vec3(0.,1.,0.);float d=dsp(uv);vec2 e=vec2(${(1 / sx).toFixed(6)},${(1 / sy).toFixed(6)});float a=dsp(uv+vec2(e.x,0.)),b=dsp(uv-vec2(e.x,0.)),c=dsp(uv+vec2(0.,e.y)),f=dsp(uv-vec2(0.,e.y));
      ed=step(.03,max(max(a,b),max(c,f))-min(min(a,b),min(c,f)));float z=1./mix(${(1 / 950).toFixed(6)},${(1 / 60).toFixed(6)},d);vec4 w=modelMatrix*vec4((uv.x-.5)*2.*${TH.toFixed(5)}*z,(uv.y-.5)*2.*${TV.toFixed(5)}*z,-z,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`));
    m.frustumCulled = false; drone.add(m); return m;
  };
  layer(TX.dronebg, 200, 112, false, false).renderOrder = -2; layer(TX.drone, mobile ? 266 : 400, mobile ? 150 : 225, true, true);

  /* ---------- 3) louka ---------- */
  const grass = new T.Mesh(new T.PlaneGeometry(260, 116), mat(`${VARY}${PH}uniform sampler2D map;vec3 tl(vec2 u){vec2 f=fract(u),e=min(f,1.-f),g=fract(u+vec2(.5,.37)),e2=min(g,1.-g);float w=smoothstep(0.,.2,min(e.x,e.y)),w2=smoothstep(0.,.2,min(e2.x,e2.y));
    return mix(mix(textureGrad(map,fract(u+vec2(.23,.71)),dFdx(u),dFdy(u)).rgb,textureGrad(map,g,dFdx(u),dFdy(u)).rgb,w2),textureGrad(map,f,dFdx(u),dFdy(u)).rgb,w);}
    void main(){vec2 p=wp.xz;vec3 c=mix(tl(p/3.1),tl(p.yx/7.3+.3),.4);c=ph(c)*vec3(1.42,1.72,.92);float a=fbm(p*.13),b=fbm(p*1.3);c*=.78+.5*a;
    float path=1.-smoothstep(1.2,2.3,abs(p.x-sin(p.y*.07)*1.4)+(b-.5)*2.2);c=mix(c,vec3(.36,.29,.2)*(.55+.9*fbm(p*7.)),path*.8);
    float sh=smoothstep(.42,.62,fbm(p*.1+vec2(3.,uTime*.012)));c*=mix(vec3(.55,.62,.74),vec3(1.12,1.06,.94),sh);c*=1.-.5*smoothstep(13.,19.,abs(p.x));gl_FragColor=vec4(haze(c,wp),1.);}`, {}, { map: { value: TX.grass } }));
  grass.rotation.x = -Math.PI / 2; grass.position.set(0, 0, -38); camp.add(grass);
  const wallM = (tint, rep, off) => mat(`${VARY}${PH}uniform sampler2D map;uniform vec3 tint;void main(){vec4 t=texture2D(map,vec2(vuv.x*${rep.toFixed(2)}+${off.toFixed(2)},vuv.y));if(t.a<.45)discard;vec3 c=ph(t.rgb)*tint*vec3(1.6,1.62,1.35)*(.7+.55*vuv.y);gl_FragColor=vec4(haze(c,wp),1.);}`, { side: T.DoubleSide }, { map: { value: TX.forest }, tint: { value: tint } });
  const wall = (w, h, x, z, ry, tint, rep, off) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), wallM(tint, rep, off)); m.position.set(x, h / 2 - .4, z); m.rotation.y = ry; camp.add(m); };
  for (const s of [-1, 1]) {
    wall(124, 21, s * 19.5, -38, -s * Math.PI / 2 + s * .02, C(1.25, 1.35, 1.1), 1.35, s > 0 ? .1 : .42);
    wall(140, 31, s * 27, -42, -s * Math.PI / 2, C(.95, 1.1, 1.05), 1.1, s > 0 ? .55 : .2);
    wall(110, 24, s * 68, -101, 0, C(1.1, 1.2, 1.05), 1.1, s > 0 ? .3 : .0);
  }
  wall(60, 13, 0, -99, 0, C(1.1, 1.2, 1.1), .9, .05); camp.children[camp.children.length - 1].position.y = 17.6; // koruny za střechou haly
  { // keře před lesem
    const R = ((s) => () => ((s = (s * 16807) % 2147483647) / 2147483647))(412), pts = [];
    for (let i = 0; i < 64; i++) { const s = i % 2 ? 1 : -1, z = 2 - R() * 96; pts.push([s * (14.6 + R() * 4.2), z, 2.6 + R() * 3.4, R()]); }
    pts.sort((a, b) => a[1] - b[1]); const g = new T.PlaneGeometry(1, 1); g.translate(0, .5, 0);
    const im = new T.InstancedMesh(g, mat(`${VARY}varying float r;${PH}uniform sampler2D map;void main(){vec4 t=texture2D(map,vuv);if(t.a<.45)discard;gl_FragColor=vec4(haze(ph(t.rgb)*mix(vec3(2.1,1.95,1.2),vec3(1.7,1.85,1.5),r)*(.6+.6*vuv.y),wp),1.);}`, { side: T.DoubleSide }, { map: { value: TX.shrub } },
      `${VARY}varying float r;uniform float uTime;void main(){vuv=uv;n=normal;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);w.x+=uv.y*uv.y*.06*sin(uTime*.9+w.z);wp=w.xyz;r=fract(float(gl_InstanceID)*.61803);gl_Position=projectionMatrix*viewMatrix*w;}`), pts.length);
    const m = new T.Matrix4(), q = new T.Quaternion(); pts.forEach(([x, z, h, r], i) => im.setMatrixAt(i, m.compose(new T.Vector3(x, -h * .16, z), q, new T.Vector3(h * 1.1 * (r < .5 ? -1 : 1), h, 1)))); im.frustumCulled = false; camp.add(im);
  }
  // chatky
  [["cabin1", 11.2, -40], ["cabin2", 13.2, -49], ["cabin1", 11.6, -58], ["cabin2", 13.4, -68], ["cabin2", -13, -36], ["cabin1", -12.6, -84]].forEach(([n, x, z]) => person(camp, n, 5.2, x, -.35, z, { gain: 1.35 }));
  // překážky: překližkové kozy, bedny a trubky podle fotky
  const WOOD = `${PH}uniform sampler2D map;void main(){vec2 u=abs(n.y)>.6?wp.xz:(abs(n.x)>.6?wp.zy:wp.xy);vec3 c=ph(texture2D(map,u*.55).rgb)*vec3(1.0,.8,.66);float l=n.y>.6?1.25:(n.z>.3?.95:.5);vec2 e=min(vuv,1.-vuv);c*=l*mix(.55,1.,smoothstep(0.,.03,min(e.x,e.y)));gl_FragColor=vec4(haze(c,wp),1.);}`;
  const wood = () => mat(VARY + WOOD, {}, { map: { value: TX.wood } });
  const blob = (w, d, x, z) => { const s = new T.Mesh(new T.PlaneGeometry(w, d), mat(`${VARY}void main(){vec2 q=abs(vuv-.5)*2.;gl_FragColor=vec4(0.,0.,0.,.5*smoothstep(1.,.6,q.x)*smoothstep(1.,.6,q.y));}`, { transparent: true, depthWrite: false })); s.rotation.x = -Math.PI / 2; s.position.set(x, .015, z); s.renderOrder = -1; camp.add(s); };
  const vault = (w, h, d0, d1, x, z, ry = 0) => { // lichoběžník
    const s = new T.Shape(); s.moveTo(-d0 / 2, 0); s.lineTo(d0 / 2, 0); s.lineTo(d1 / 2, h); s.lineTo(-d1 / 2, h); const g = new T.ExtrudeGeometry(s, { depth: w, bevelEnabled: false }); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2); const flat = g.index ? g.toNonIndexed() : g; flat.computeVertexNormals();
    const pos = flat.attributes.position, uv = new Float32Array(pos.count * 2); for (let i = 0; i < pos.count; i++) { uv[i * 2] = pos.getX(i) / w + .5; uv[i * 2 + 1] = pos.getY(i) / h; } flat.setAttribute("uv", new T.BufferAttribute(uv, 2));
    const m = new T.Mesh(flat, wood()); m.position.set(x, 0, z); m.rotation.y = ry; camp.add(m); blob(w * 1.25, d0 * 1.6, x + .15, z); };
  const crate = (w, h, d, x, z) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), wood()); m.position.set(x, h / 2, z); camp.add(m); blob(w * 1.5, d * 1.6, x + .1, z); };
  const pipe = (x0, z0, x1, z1, y) => { const a = new T.Vector3(x0, y, z0), b = new T.Vector3(x1, y, z1); const m = new T.Mesh(new T.CylinderGeometry(.03, .03, a.distanceTo(b), 8), mat(`${VARY}void main(){gl_FragColor=vec4(vec3(.72,.74,.78)*(.55+.5*max(n.y,0.)),1.);}`)); m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize()); camp.add(m); };
  vault(2.3, 1.05, 1.15, .42, -3.3, -29, .08); vault(2.0, 1.25, 1.2, .45, 4.6, -47.5, -.15); crate(1.5, 1.15, 1.1, -1.9 - 1.6, -32.5); crate(1.2, .85, 1, -3.1 - .8, -36);
  const GX = [-9.4, -7.4, -5.6], GZ = [-31, -33.6]; for (const z of GZ) { GX.forEach((x) => crate(.62, .46, .46, x, z)); pipe(GX[0], z, GX[2], z, .36); } GX.forEach((x) => pipe(x, GZ[0], x, GZ[1], .36));
  box(camp, 2.3, .26, 15, 5.4, .14, -30, AIR.replace(/vuv\.y/g, "vuv.x").replace("if(vuv.x>.62)", "if(vuv.y>.62)")); box(camp, 2.3, .26, 13, 4.9, .14, -72, AIR.replace(/vuv\.y/g, "vuv.x").replace("if(vuv.x>.62)", "if(vuv.y>.62)"));
  // bazén
  box(camp, 8.6, .16, 15.6, -9.2, .06, -59, `void main(){gl_FragColor=vec4(haze(vec3(.55,.55,.52)*(.8+.3*fbm(wp.xz*4.)),wp),1.);}`);
  const water = new T.Mesh(new T.PlaneGeometry(7.4, 14.4), mat(`${VARY}void main(){vec2 p=wp.xz;float t=uTime*.9;float a=fbm(p*1.6+vec2(t*.3,t*.2)),b=fbm(p*1.6+vec2(.09,.0)+vec2(t*.3,t*.2)),d=fbm(p*1.6+vec2(0.,.09)+vec2(t*.3,t*.2));vec3 N=normalize(vec3((a-b)*2.6,1.,(a-d)*2.6));
    vec3 v=normalize(wp-cameraPosition);vec3 r=reflect(v,N);float fr=.05+.95*pow(clamp(1.+dot(v,N),0.,1.),4.);float ca=pow(1.-abs(2.*fbm(p*2.3+N.xz*1.5+t*.25)-1.),7.);vec3 c=vec3(.02,.36,.5)+vec3(.25,.5,.5)*ca*.7;
    c=mix(c,sky(vec3(r.x,abs(r.y)+.05,r.z))*1.2,fr*.75);c+=pow(max(dot(r,normalize(vec3(.3,.5,-.8))),0.),160.)*3.;gl_FragColor=vec4(haze(c,wp),1.);}`)); water.rotation.x = -Math.PI / 2; water.position.set(-9.2, .15, -59); camp.add(water);
  // lidé
  person(camp, "jump", 1.62, -3.3, 1.95, -28.3, { stand: false, jump: 1, spin: 0, arc: .9 });
  person(camp, "kid", 1.5, .5, -.05, -31, { gain: 1.15 }); person(camp, "guys", 1.8, 7.6, 0, -27); person(camp, "guy", 1.45, 3.2, 0, -36);
  person(camp, "salto", 1.4, 5.4, 2.7, -31, { stand: false, jump: 1, spin: .32, arc: 1.4 }); person(camp, "flipA", 1.35, 4.6, 3.1, -47, { stand: false, jump: 1, spin: .34, arc: 1.7 });
  person(camp, "party", 2.35, -4.2, -.08, -49); person(camp, "spotL", 1.75, 2.9, 0, -45); person(camp, "guys", 1.8, -4.1, 0, -66, { flip: true });
  person(camp, "flyer", .85, -8.6, 2.6, -57, { stand: false, jump: 1, spin: .14, arc: 1.6 }); person(camp, "flip1", 1.15, 4.9, 3.2, -71, { stand: false, jump: 1, spin: .36, arc: 1.8 }); person(camp, "hand", 1.8, 4.8, 1.2, -77, { stand: false, jump: 1, spin: -.16, arc: .9 });
  // oheň
  const FX = 3.4, FZ = -57; person(camp, "boy1", 1.15, FX - 1.25, -.04, FZ - .3); person(camp, "boy2", 1.15, FX + 1.3, -.04, FZ - .2);
  const flame = new T.Mesh(new T.PlaneGeometry(1.7, 2.3), mat(`${VARY}void main(){vec2 u=vuv;float t=uTime*1.7;float f=fbm(vec2(u.x*4.,u.y*3.-t))+.5*fbm(vec2(u.x*9.,u.y*6.-t*1.7));float s=1.-smoothstep(.0,.42,abs(u.x-.5)+(u.y*.32));float a=smoothstep(.42,.95,f*.75+s*.85-u.y*.62);a*=smoothstep(0.,.08,u.y);
    gl_FragColor=vec4(mix(vec3(3.2,.6,.08),vec3(4.,2.4,.8),a)*a,a);}`, { transparent: true, depthWrite: false, blending: T.AdditiveBlending })); flame.position.set(FX, 1.05, FZ); camp.add(flame);
  for (let i = 0; i < 5; i++) { const l = new T.Mesh(new T.CylinderGeometry(.07, .08, 1.3, 6), mat(`${VARY}void main(){gl_FragColor=vec4(vec3(.09,.05,.03)+vec3(.8,.25,.05)*smoothstep(.3,.0,abs(vuv.y-.5)),1.);}`)); l.position.set(FX, .16, FZ); l.rotation.set(Math.PI / 2 - .2, 0, i * 1.26); camp.add(l); }
  sparks(camp, 70, new T.Vector3(1.6, 6, 1.6), new T.Vector3(FX, .4, FZ), C(4, 1.4, .3), 60, .22);
  sparks(camp, 200, new T.Vector3(30, 8, 80), new T.Vector3(0, 0, -50), C(.9, .8, .4), 26, .02);

  /* ---------- clona mezi záběry: mraky / větve ---------- */
  const veil = new T.Mesh(new T.PlaneGeometry(1, 1), mat(`${VARY}${PH}uniform sampler2D map;uniform float op,kind,k,asp;void main(){vec2 q=(vuv-.5)*vec2(asp,1.);vec3 c;float a;
    if(kind<.5){float f=fbm(q*2.2*k+vec2(uTime*.05,k*3.)),g=fbm(q*6.*k+f*2.);c=mix(vec3(.3,.47,.78),vec3(1.15),smoothstep(.32,.68,f*.7+g*.35));a=smoothstep(1.-op*1.25,1.45-op*1.25,f*.75+g*.35+.12);}
    else{vec2 u=q*k*.8;c=ph(texture2D(map,u+.5).rgb)*vec3(1.1,1.35,.95)*(.55+.5*fbm(q*3.));float f=fbm(q*7.*k)*.55+fbm(q*21.*k)*.3+length(q)*.32;a=smoothstep(1.-op*1.1,1.06-op*1.1,f);}
    gl_FragColor=vec4(c,a);}`, { transparent: true, depthTest: false, depthWrite: false }, { map: { value: TX.leaves }, op: { value: 0 }, kind: { value: 0 }, k: { value: 1 }, asp: { value: 1 } }));
  veil.renderOrder = 99; veil.position.z = -1; veil.frustumCulled = false; cam.add(veil);
  return { jump, drone, kid, kidDecal, patch, shade, veil, box };
}
