// Eon : manteau long, pèlerine déchirée, capuche profonde et, derrière la tête,
// un cadran solaire brisé. L'écharpe est simulée en direct par le jeu.
export const EON_W = 60, EON_H = 60, EON_OX = 28, EON_OY = 57;

export const eonModel = {
  name: 'eon', yaw: 0.72, pitch: 0.1,
  glsl: /* glsl */`
vec3 J(int i){return vec3(uP[i*3],uP[i*3+1],uP[i*3+2]);}
// 0 bassin 1 poitrine 2 tête 3 genouG 4 piedG 5 genouD 6 piedD 7 coudeG 8 mainG 9 coudeD 10 mainD
#define SWAY uP[40]
#define FLARE uP[41]
#define LIFT uP[42]
#define PHASE uP[43]
#define BLINK uP[44]
#define NOD uP[45]
vec2 map(vec3 p){
 vec3 pel=J(0),che=J(1),hea=J(2);
 vec2 r=vec2(1e3,0);
 // Jambes et bottes
 for(int s=0;s<2;s++){vec3 hip=pel+vec3(0,0,s==0?1.9:-1.9),k=J(3+s*2),f=J(4+s*2);
  r=U(r,vec2(cone2(p,hip,k,2.1,1.6),BOOT));r=U(r,vec2(cone2(p,k,f+vec3(0,1.4,0),1.6,1.25),BOOT));
  vec3 q=p-f;r=S(r,vec2(ell(q-vec3(1.1,.9,0),vec3(2.7,1.3,1.4)),BOOT),.5);
  r=U(r,vec2(torus((q-vec3(0,4.4,0)).xzy,1.7,.5),GOLD));}
 // Bras
 for(int s=0;s<2;s++){vec3 sh=che+vec3(0,1.2,s==0?3.4:-3.4),e=J(7+s*2),h=J(8+s*2);
  r=U(r,vec2(cone2(p,sh,e,1.8,1.7),CLOAK2));r=U(r,vec2(cone2(p,e,mix(e,h,.8),1.9,1.5),CLOAK));r=U(r,vec2(cone2(p,e,h,1.2,1.),BOOT));r=U(r,vec2(length(p-h)-1.25,BONE));}
 // Torse
 r=S(r,vec2(cone2(p,pel,che,2.7,3.3),BOOT),.6);
 r=U(r,vec2(torus((p-pel-vec3(0,1.6,0)).xzy,2.8,.65),GOLD));
 // Manteau : cloche ouverte à l'avant, ourlet en lambeaux
 {float top=che.y+1.5,hem=4.2+LIFT;float t=clamp((top-p.y)/(top-hem),0.,1.);
  vec3 q=p-vec3(mix(che.x,pel.x,t),0,0);q.x-=SWAY*t*t+sin(PHASE+t*4.)*.55*t;
  float a=atan(q.z,q.x),w=mix(3.6,6.1+FLARE,pow(t,.8));
  float fold=sin(a*7.+t*1.5+PHASE*.5)*.55*t+sin(a*3.-PHASE)*.45*t;
  float d=(length(q.xz*vec2(1.,1.12))-w-fold);d=abs(d)-.55;
  float tear=noise(vec3(a*2.6,3.,1.))*5.2+noise(vec3(a*7.,1.,4.))*2.4;
  d=max(d,hem+tear-1.2-p.y);d=max(d,p.y-top);
  float open=.42+t*.55;d=max(d,(open-abs(a))*max(length(q.xz),1.));
  r=U(r,vec2(d*.62,CLOAK));}
 // Pèlerine courte, bordée d'or
 {vec3 q=p-che-vec3(0,2.4,0);float t=clamp(-q.y/7.5,0.,1.);q.x-=SWAY*.25*t;float a=atan(q.z,q.x);
  float w=mix(2.6,5.5+FLARE*.35,sqrt(t))+sin(a*5.+1.)*.3*t;
  float d=abs(length(q.xz*vec2(1.05,.9))-w)-.6;float hem=-6.3-noise(vec3(a*3.,8.,2.))*2.6-(a<0.?1.4:0.);
  d=max(d,hem-q.y);d=max(d,q.y-.3);r=U(r,vec2(d*.62,(q.y<hem+1.15)?GOLD:CLOAK2));}
 // Col d'écharpe
 r=U(r,vec2(torus((p-che-vec3(.5,3.5+sin(atan(p.z,p.x-che.x)*3.)*.4,0)).xzy*vec3(1.,1.1,1.),4.3,1.25),RED));
 // Capuche
 {vec3 q=p-hea;q.xy*=rot(NOD);
  float o=ell(q-vec3(-.5,.3,0),vec3(4.7,5.3,4.5));
  // Pointe qui retombe vers l'arrière, et tombant qui rejoint les épaules
  o=smin(o,cone2(q,vec3(-1.6,3.6,0),vec3(-6.6,3.4+SWAY*.05,0),3.2,1.3),2.);
  o=smin(o,cone2(q,vec3(-6.4,3.4+SWAY*.05,0),vec3(-9.6+SWAY*.1,-.6-SWAY*.25,0),1.3,.35),1.);
  o=smin(o,cone2(q,vec3(-1.4,-2.,0),vec3(-1.8,-7.,0),4.1,4.4),2.);
  o=smin(o,cone2(q,vec3(-.5,4.6,0),vec3(3.9,2.9,0),1.6,.9),1.6);
  float in_=ell(q-vec3(2.9,-.7,0),vec3(4.4,4.2,3.3));
  vec2 hood=vec2(smax(o,-in_,.5),CLOAK);
  if(in_<.7&&q.x>1.2)hood.y=CLOAK2;
  r=S(r,hood,.4);
  r=U(r,vec2(ell(q-vec3(.8,-.5,0),vec3(3.8,4.,3.)),VOID));
  // Cadran brisé
  vec3 c=q-vec3(-1.4,2.2,0)+vec3(sin(uYaw),0,cos(uYaw))*6.5;c.xz*=rot(.12);c.xy*=rot(.3+NOD*.5);float a=atan(c.y,c.x);
  float ring=length(vec2(length(c.xy)-8.6,c.z))-.72;ring=max(ring,-(abs(a+2.05)-.42)*8.);ring=max(ring,-(abs(a-.25)-.12)*8.);
  float ka=mod(a+PI/12.,PI/6.)-PI/12.;vec2 tick=length(c.xy)*vec2(cos(ka),sin(ka));
  float tk=box(vec3(tick-vec2(10.3,0),c.z),vec3(1.1,.42,.4));tk=max(tk,-(abs(a+2.05)-.5)*8.);
  r=U(r,vec2(min(ring,tk),GOLD));}
 return r;}
void surface(vec3 p,vec3 n,inout float m,inout float L){
 if(m==CLOAK||m==CLOAK2)L+=(noise(p*.9)-.5)*.10;
 if(m==GOLD)L=L*.75+.32;
 if(m==CLOAK&&p.y<11.)L-=.05*(11.-p.y)*.35;}
`,
};

const TAU = Math.PI * 2;
const mix = (a, b, t) => a + (b - a) * t;

/** Genou ou coude placé par géométrie : deux segments de longueurs données. */
function bend(a, b, l1, l2, dir) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const d = Math.min(l1 + l2 - 0.05, Math.hypot(dx, dy) || 0.01);
  const h = Math.sqrt(Math.max(0, l1 * l1 - ((l1 * l1 - l2 * l2 + d * d) / (2 * d)) ** 2));
  const m = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const ux = dx / Math.hypot(dx, dy || 0.01), uy = dy / Math.hypot(dx, dy || 0.01);
  return [a[0] + ux * m - uy * h * dir, a[1] + uy * m + ux * h * dir, (a[2] + b[2]) / 2];
}

/** Point du modèle → pixel de l'image. */
export function project([x, y, z]) {
  const { yaw, pitch } = eonModel;
  return [EON_OX + x * Math.cos(yaw) - z * Math.sin(yaw), EON_OY - (y * Math.cos(pitch) - x * Math.sin(pitch) * Math.sin(yaw) - z * Math.sin(pitch) * Math.cos(yaw))];
}

/** Les yeux sont posés à la main, toujours nets : deux traits clairs au fond de la capuche. */
export function paintEyes(canvas, { head, nod, blink }) {
  if (blink >= 1) return;
  const c = Math.cos(-nod), s = Math.sin(-nod);
  const [x, y] = project([head[0] + 4.2 * c + 0.4 * s, head[1] + 4.2 * s - 0.4 * c, head[2] + 1.6]).map(Math.round);
  const ctx = canvas.getContext('2d');
  for (const dx of [0, 2]) {
    ctx.fillStyle = '#fff6d8'; ctx.fillRect(x + dx, y - (blink ? 0 : 1), 1, 1);
    ctx.fillStyle = blink ? '#8d6f5c' : '#f0cf8e'; ctx.fillRect(x + dx, y, 1, 1);
  }
}

function pose(o) {
  const { x = 0, y = 0, lean = 0, headX = 0, headY = 0, feet, hands, sway = 0, flare = 0, lift = 0, phase = 0, blink = 0, nod = 0 } = o;
  const pel = [x, 15.2 + y, 0];
  const che = [x + lean * 0.62, 23 + y, 0];
  const head = [che[0] + 1 + lean * 0.45 + headX, 31.2 + y + headY, 0];
  const J = [pel, che, head];
  feet.forEach(([fx, fy], i) => {
    const z = i ? -1.9 : 1.9;
    const hip = [pel[0], pel[1], z], foot = [fx, fy, z * 0.9];
    J.push(bend(hip, [foot[0], foot[1] + 1.4, foot[2]], 7.2, 7.4, 1), foot);
  });
  hands.forEach(([hx, hy, hz = 0], i) => {
    const z = (i ? -1 : 1) * 4;
    const sh = [che[0], che[1] + 1.2, z], hand = [che[0] + hx, che[1] + hy, z + (i ? -1 : 1) * hz];
    J.push(bend(sh, hand, 5.4, 5.2, -1), hand);
  });
  const params = J.flat();
  params[40] = sway; params[41] = flare; params[42] = lift; params[43] = phase; params[44] = blink; params[45] = nod;
  return { params, blink, nod, head, neck: project([che[0] - 0.4, che[1] + 3.2, 0]) };
}

const mixPose = (a, b, t) => {
  const e = t * t * (3 - 2 * t), m = (p, q) => p + (q - p) * e;
  return { ...a, params: a.params.map((v, i) => m(v, b.params[i])), nod: m(a.nod, b.nod), blink: t < 0.45 ? 1 : t < 0.6 ? 0.5 : 0, head: a.head.map((v, i) => m(v, b.head[i])), neck: a.neck.map((v, i) => m(v, b.neck[i])) };
};
const STAND = { y: -0.3, feet: [[2.2, 0], [-2.4, 0]], hands: [[1.4, -8.6], [-0.6, -8.8]], sway: -0.6 };
const SLUMP = { y: -9.4, lean: 5.4, headX: 2.4, headY: -4.4, nod: 0.62, feet: [[6.4, 0], [-3.6, 0]], hands: [[4.6, -8.6, 1], [1.4, -9]], sway: -1.2, flare: 3.4, lift: 1.4, blink: 1 };
const cycle = (n, fn) => Array.from({ length: n }, (_, i) => pose(fn((i / n) * TAU, i, i / n)));

/** Pied au sol la moitié du cycle, puis levé et ramené vers l'avant. */
function stride(p, length, height) {
  const t = ((p / TAU) % 1 + 1) % 1;
  if (t < 0.5) return [mix(length, -length, t * 2), 0];
  const s = (t - 0.5) * 2;
  return [mix(-length, length, s * s * (3 - 2 * s)), Math.sin(s * Math.PI) * height];
}

export const EON_ANIMS = {
  idle: { fps: 8, loop: true, frames: cycle(12, (a, i) => ({
    y: Math.sin(a) * 0.45 - 0.3, headY: Math.sin(a - 0.6) * 0.3, feet: [[2.2, 0], [-2.4, 0]],
    hands: [[1.4, -8.6 + Math.sin(a) * 0.3], [-0.6, -8.8]], sway: -0.6 + Math.sin(a) * 0.5, phase: a, blink: i === 8 ? 0.5 : 0 })) },
  walk: { fps: 14, loop: true, frames: cycle(12, (a) => ({
    y: Math.abs(Math.sin(a)) * 1 - 0.8, lean: 1.4, headX: 0.3, feet: [stride(a, 5.6, 3.2), stride(a + Math.PI, 5.6, 3.2)],
    hands: [[-Math.cos(a) * 3.6 + 0.4, -8], [Math.cos(a) * 3.6 + 0.4, -8]], sway: -2.2 + Math.sin(a * 2) * 0.7, flare: 0.4, phase: a * 2 })) },
  run: { fps: 18, loop: true, frames: cycle(12, (a) => ({
    y: Math.abs(Math.sin(a + 0.5)) * 2.4 - 1.7, lean: 6.2, headX: 1, headY: -1, nod: 0.12,
    feet: [stride(a, 8.6, 6.6), stride(a + Math.PI, 8.6, 6.6)].map(([x, y]) => [x + 0.6, y]),
    hands: [[-Math.cos(a) * 6 - 0.8, -5.4 + Math.sin(a) * 1.4], [Math.cos(a) * 6 - 0.8, -5.4 - Math.sin(a) * 1.4]],
    sway: -7.4 + Math.sin(a * 2) * 0.9, flare: 1, lift: 2.8, phase: a * 2 })) },
  jump: { fps: 14, loop: true, frames: cycle(6, (a) => ({
    y: 1.4, lean: 2.2, headY: 0.4, nod: -0.14, feet: [[4.6, 6.4], [-3.4, 1.4]], hands: [[3.4, -5.6, 1], [-4.2, -4.8, 1.4]],
    sway: -2.6, flare: -0.8, lift: 0.4, phase: a })) },
  apex: { fps: 14, loop: true, frames: cycle(6, (a) => ({
    y: 1.6, lean: 1.4, nod: -0.02, feet: [[3.8, 5.6], [-3.4, 3.4]], hands: [[4.4, -3.4, 2], [-4.6, -2.8, 2]],
    sway: -2, flare: 1.4, lift: 3.2, phase: a })) },
  fall: { fps: 16, loop: true, frames: cycle(6, (a) => ({
    y: 1, lean: 0.6, headY: -0.4, nod: 0.2, feet: [[3, 1.2], [-3.4, 3.6]], hands: [[5, 0.2, 3], [-5, 0.8, 3]],
    sway: -1.4, flare: 3.4 + Math.sin(a) * 0.5, lift: 7.4, phase: a * 2 })) },
  land: { fps: 18, loop: false, frames: [
    pose({ y: -6, lean: 4.4, headX: 1, headY: -2.4, nod: 0.3, feet: [[5, 0], [-4.4, 0]], hands: [[4.4, -8.4, 1], [-3.8, -5, 2]], flare: 3, lift: 2, phase: 1 }),
    pose({ y: -4.4, lean: 3.6, headX: 0.8, headY: -1.6, nod: 0.22, feet: [[4.6, 0], [-4, 0]], hands: [[3.6, -8, 1], [-3, -6, 1.4]], flare: 1.8, lift: 1, phase: 1.6 }),
    pose({ y: -2, lean: 2, headX: 0.4, headY: -0.6, nod: 0.1, feet: [[3.6, 0], [-3.2, 0]], hands: [[2.4, -8.2], [-1.8, -8]], flare: 0.6, phase: 2.2 }),
  ] },
  // --- cinématiques ---
  sleep: { fps: 5, loop: true, frames: cycle(8, (a) => ({ ...SLUMP, y: SLUMP.y + Math.sin(a) * 0.35, headY: SLUMP.headY + Math.sin(a - 0.5) * 0.3, phase: 1 })) },
  rise: { fps: 9, loop: false, frames: Array.from({ length: 12 }, (_, i) => mixPose(pose({ ...SLUMP, phase: 1 }), pose({ ...STAND, phase: 1 }), i / 11)) },
  gaze: { fps: 10, loop: false, frames: Array.from({ length: 6 }, (_, i) => ({ ...mixPose(pose(STAND), pose({ ...STAND, lean: -0.8, headX: -0.8, nod: -0.42, sway: -1.2 }), i / 5), blink: 0 })) },
  reach: { fps: 10, loop: false, frames: Array.from({ length: 7 }, (_, i) => ({ ...mixPose(pose(STAND), pose({ ...STAND, lean: 1.4, nod: -0.16, hands: [[10.4, 4.2, -2.4], [-1.2, -8.6]], sway: -1.6, flare: 0.4 }), i / 6), blink: 0 })) },
};
