// 猫の見た目：毛がら・顔つき・絵本のような ぬり と ふちどり
import * as THREE from './three.js';
import { HC, TAIL_SEG } from './catshape.js';

// 毛がら（pattern 0:むじ 1:しま 2:まだら 3:ハチワレ 4:ポイント）。white は 顔や胸の白の ひろさ
export const COATS = {
  saba: { name: 'サバトラ', pattern: 1, base: '#a09a99', dark: '#575052', belly: '#fffaf5', ear: '#8f8888', nose: '#f0787c', eye: '#d9cf5e', white: 1 },
  chatora: { name: 'ちゃトラ', pattern: 1, base: '#f2a95c', dark: '#cf6f28', belly: '#fff8ec', ear: '#e8994c', nose: '#f08a86', eye: '#8ccf6a', white: 0.95 },
  kiji: { name: 'キジトラ', pattern: 1, base: '#ab8d6c', dark: '#4d392b', belly: '#eddcc4', ear: '#957657', nose: '#c56a60', eye: '#cfdc62', white: 0 },
  mike: { name: 'みけ', pattern: 2, base: '#fffaf3', dark: '#453c3e', third: '#f09a45', belly: '#fffaf3', ear: '#f09a45', nose: '#f58f97', eye: '#e8bb45', white: 1 },
  hachi: { name: 'ハチワレ', pattern: 3, base: '#4a4649', dark: '#4a4649', belly: '#fffdf8', ear: '#4a4649', nose: '#f58f97', eye: '#efd353', white: 1 },
  kuro: { name: 'くろ', pattern: 0, base: '#3f3b43', dark: '#3f3b43', belly: '#4b4650', ear: '#3f3b43', nose: '#6e5a62', eye: '#f7cb3c', white: 0 },
  shiro: { name: 'しろ', pattern: 0, base: '#fffcf6', dark: '#fffcf6', belly: '#ffffff', ear: '#fff6ee', nose: '#f79aa2', eye: '#62bdf0', white: 0 },
  gray: { name: 'グレー', pattern: 0, base: '#93a0b2', dark: '#93a0b2', belly: '#a6b2c2', ear: '#8593a6', nose: '#7d7584', eye: '#a9e06a', white: 0 },
  point: { name: 'ポイント', pattern: 4, base: '#fbefdc', dark: '#6d5043', belly: '#fff8ec', ear: '#6d5043', nose: '#8c665c', eye: '#58b4f5', white: 0 },
  sabi: { name: 'さび', pattern: 2, base: '#4d3d38', dark: '#352c2c', third: '#d9843f', belly: '#5a463e', ear: '#453631', nose: '#6b4a48', eye: '#d8dc58', white: 0 },
  cream: { name: 'クリーム', pattern: 1, base: '#fbdfb0', dark: '#eab674', belly: '#fffaf0', ear: '#f3cf98', nose: '#f59a94', eye: '#f0b040', white: 0.95 },
};

// 顔つき。lid: まぶた(左,右) slant: +つり目 −たれ目 pupil: ひとみの大きさ cross: より目
// mouth 0:ω 1:へ 2:べろ 3:きば 4:ちいさい への字 brow: みけんの しわ smile: とじ方が ︵ scar: きず
const F = (name, o) => Object.assign({ name, r: 1, lid: [0, 0], slant: 0, pupil: 0.83, cross: 0, mouth: 0, brow: 0, smile: 0, scar: 0, gap: 0, wink: null }, o);
export const FACES = {
  pacchiri: F('ぱっちり', { r: 0.84, pupil: 0.8, mouth: 4 }),
  niko: F('にっこり', { r: 0.88, pupil: 0.8, mouth: 0, wink: [1, 1] }),
  jito: F('じとめ', { r: 1.04, lid: [0.56, 0.56], slant: -0.5, pupil: 0.66, mouth: 0, gap: -0.05 }),
  tare: F('たれめ', { r: 0.94, lid: [0.12, 0.12], slant: -0.75, pupil: 0.76, mouth: 4 }),
  tsuri: F('つりめ', { r: 0.95, lid: [0.12, 0.12], slant: 0.75, pupil: 0.62, mouth: 3 }),
  yori: F('よりめ', { r: 1.08, pupil: 0.4, cross: 0.45, mouth: 2, gap: -0.05 }),
  muttsuri: F('むっつり', { r: 0.86, lid: [0.3, 0.3], slant: 0.35, pupil: 0.6, mouth: 1, brow: 1, gap: 0.03 }),
  bikkuri: F('びっくり', { r: 1.16, pupil: 0.3, mouth: 5 }),
  wink: F('ウインク', { r: 0.88, mouth: 2, wink: [0, 1] }),
  kizu: F('きずあり', { lid: [0.15, 0.95], slant: 0.6, pupil: 0.6, mouth: 3, scar: 1 }),
};

const g3 = (a) => a.map((v) => v.toFixed(5)).join(',');
const NOISE = /* glsl */ `
float gPx;
float h11(float n){ return fract(sin(n*127.1)*43758.5453); }
float ch31(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float cvn(vec3 x){ vec3 i = floor(x); vec3 f = fract(x); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(ch31(i), ch31(i+vec3(1,0,0)), f.x), mix(ch31(i+vec3(0,1,0)), ch31(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(ch31(i+vec3(0,0,1)), ch31(i+vec3(1,0,1)), f.x), mix(ch31(i+vec3(0,1,1)), ch31(i+vec3(1,1,1)), f.x), f.y), f.z); }
// 毛先の ギザギザ
float spike(float t){ float i = floor(t), f = fract(t), c = 0.3 + 0.4*h11(i+3.0); float s = f < c ? f/c : (1.0-f)/(1.0-c); return s*(0.45+0.55*h11(i)); }
// d>0 が内がわ（メートル）
float edge(float d){ float w = max(gPx, 0.00035); return smoothstep(-w, w, d); }
`;

const COAT_GLSL = /* glsl */ `
varying vec3 vRest;
uniform vec3 uBase; uniform vec3 uDark; uniform vec3 uThird; uniform vec3 uBelly; uniform vec3 uEye; uniform vec3 uNose; uniform vec3 uLine;
uniform float uPattern; uniform float uWhite; uniform float uSeed; uniform vec2 uPawX;
uniform vec4 uFace;   // r, slant, pupil, cross
uniform vec4 uFace2;  // mouth, brow, smile, scar
uniform vec2 uLid; uniform vec2 uLook; uniform float uOpen; uniform float uGap; uniform float uLash;
${NOISE}
const vec3 HC = vec3(${g3(HC)});
// はしの とがった 一筆
float stroke(vec2 c, vec2 a, vec2 b, float w){
  vec2 ab = b-a; float h = clamp(dot(c-a,ab)/dot(ab,ab), 0.0, 1.0);
  float t = w * pow(clamp(4.0*h*(1.0-h), 0.0, 1.0), 0.6) * (0.75+0.5*h);
  return edge((t - length(c-a-ab*h))*0.078);
}
vec3 catCoat(vec3 p){
  vec3 q = p + vec3(uSeed*1.7, uSeed*0.3, uSeed);
  float n1 = cvn(q*26.0), n2 = cvn(q*70.0);
  vec3 hp = p - HC;
  float az = atan(hp.x, hp.z), aaz = abs(az), el = asin(clamp(hp.y/max(length(hp),1e-4), -1.0, 1.0));
  float head = 1.0 - step(1.09, length(hp/vec3(0.088,0.0725,0.0745)));
  head = max(head, step(0.225, p.z));
  head = max(head, step(0.058, abs(p.x))*step(0.25, p.y));
  float body = 1.0-head;
  float tail = body * (1.0 - step(-0.158, p.z)) * step(0.17, p.y);
  float leg = body*(1.0 - smoothstep(0.112, 0.118, p.y));
  float torso = body*(1.0-tail);
  float jx = spike(p.x*150.0 + uSeed), jz = spike(p.z*130.0 + uSeed), ja = spike((atan(p.x, p.z-0.118*step(0.0,p.z)+0.09*step(p.z,0.0)))*5.0 + uSeed);
  // 白いところ
  float bibW = 0.062*smoothstep(0.115, 0.215, p.y);
  float bib = torso * edge(p.z - 0.112 - max(p.y-0.2,0.0)*0.95 - 0.008*spike(p.y*50.0)) * edge(bibW - abs(p.x) - 0.009*spike(p.y*62.0+uSeed+abs(p.x)*40.0) - 0.004*spike(p.y*140.0));
  float belly = torso * step(0.06,p.y) * edge(0.046 - abs(p.x) - 0.01*jz) * edge(0.152 - p.y);
  float sock = body * (1.0-tail) * edge(0.047 - p.y - 0.012*ja);
  // 顔の白：ひたいの さきから ほおへ ひろがる
  float hw = el > 0.0 ? 0.36*pow(clamp(1.0-el/0.56,0.0,1.0),1.25) : 0.36 + 0.95*smoothstep(0.0,-0.75,el);
  hw *= 1.0 - 0.2*spike(el*9.0+uSeed)*smoothstep(0.1,-0.3,el) - 0.1*spike(el*13.0);
  float blaze = head * edge((hw - 0.02 - aaz)*0.075) * step(-0.02, hp.z);
  float muzzle = head * edge(0.031 - length((p-vec3(0.0,0.289,0.275))*vec3(0.9,1.1,1.0)) - 0.003*n2);
  vec3 col = uBase;
  if (uPattern < 0.5) {
    col = mix(uBase, uBelly, max(belly, max(bib*0.6, muzzle)));
  } else if (uPattern < 1.5) {
    float warp = (cvn(q*15.0)-0.5)*3.4;
    float th = mix(0.98, -0.05, smoothstep(0.118, 0.225, p.y + (n1-0.5)*0.045));
    float mBody = torso*(1.0-leg)*edge((sin(p.z*150.0 + warp + abs(p.x)*16.0) - th)*0.0065);
    float mLeg = leg*edge((sin(p.y*175.0 + warp*0.5 + (p.z>0.03?p.z*26.0:-p.z*20.0)) - 0.12 - 0.5*n1)*0.0055);
    float tz = (-0.152 - p.z)/${TAIL_SEG.toFixed(4)};
    float mTail = tail*max(edge((sin(tz*3.0 + warp*0.25) - 0.0)*0.008), edge((tz-7.05)*0.03));
    float spine = torso*edge(0.0095 - abs(p.x) - 0.004*n2)*step(0.22, p.y);
    vec2 c = vec2(aaz, el);
    // ひたいの M と ほおの すじ
    float mH = stroke(vec2(az,el), vec2(0.0,0.6), vec2(0.0,1.45), 0.06);
    mH = max(mH, stroke(c, vec2(0.2,0.52), vec2(0.42,1.22), 0.09));
    mH = max(mH, stroke(c, vec2(0.48,0.5), vec2(0.98,1.06), 0.1));
    mH = max(mH, stroke(c, vec2(0.13,0.44), vec2(0.44,0.5), 0.05));
    mH = max(mH, stroke(c, vec2(0.9,0.3), vec2(1.7,0.62), 0.09));
    mH = max(mH, stroke(c, vec2(0.92,0.02), vec2(1.75,0.16), 0.085));
    mH = max(mH, stroke(c, vec2(0.92,-0.25), vec2(1.6,-0.3), 0.075));
    float back = edge((sin(el*9.0 + warp*0.5) - mix(1.05, 0.2, smoothstep(1.7, 2.3, aaz)))*0.012)*step(1.7, aaz);
    mH = head*max(mH, back);
    float m = max(max(mBody, mLeg), max(max(mTail, mH), spine));
    col = mix(uBase, uDark, m*0.94);
    float w = uWhite > 0.2 ? max(max(blaze, muzzle), max(max(bib, sock), belly)) : max(muzzle*0.95, max(belly*0.8, bib*0.35));
    col = mix(col, uBelly, w);
  } else if (uPattern < 2.5) {
    float fq0 = uWhite > 0.2 ? 13.0 : 27.0;
    float a = cvn(q*fq0 + 3.1) + (n2-0.5)*0.05, b = cvn(q*fq0 + 11.7) + (n2-0.5)*0.05;
    float up = smoothstep(0.1, 0.17, p.y + (n1-0.5)*0.06);
    float mo = edge((a*up - (uWhite > 0.2 ? 0.47 : 0.6))*0.05), mb = edge((b*up - 0.56)*0.05);
    // 顔は 左右で 色ちがい
    float cap = head*edge((el + 0.25*aaz - 0.42 - 0.05*spike(aaz*9.0))*0.07);
    if (uWhite > 0.2) { mo = mix(mo, cap*step(0.0,p.x), head); mb = mix(mb, cap*step(p.x,0.0), head); }
    col = mix(uWhite > 0.2 ? uBelly : uBase, uThird, mo);
    col = mix(col, uDark, mb);
    col = mix(col, uBelly, muzzle*step(0.2,uWhite));
  } else if (uPattern < 3.5) {
    float hw2 = el > 0.0 ? 0.62*pow(clamp(1.0-el/0.62,0.0,1.0),0.9) : 0.62 + 1.15*smoothstep(0.0,-0.5,el);
    float bl = head*edge((hw2 - 0.035 - aaz)*0.075)*step(-0.05,hp.z);
    float low = torso*edge(0.142 + 0.03*smoothstep(0.0,0.1,p.z) - p.y - 0.01*jz);
    col = mix(uBase, uBelly, max(max(bl, muzzle), max(max(bib, sock), low)));
  } else {
    float dN = length((p-vec3(0.0,0.302,0.27))*vec3(0.85,1.0,1.0));
    float mask = head*(1.0 - smoothstep(0.024, 0.062, dN));
    float m = max(max(mask*0.9, body*(1.0-tail)*(1.0 - smoothstep(0.03, 0.1, p.y))), tail);
    col = mix(uBase, uDark, m);
    col = mix(col, uBelly, belly*(1.0-m));
  }
  // 毛の すじ（うすく）
  vec3 fq = head > 0.5 ? vec3(az*30.0, el*8.0, uSeed) : leg > 0.5 ? vec3(p.x*240.0, p.y*55.0, p.z*240.0) : vec3(p.x*190.0, p.y*190.0, p.z*50.0);
  float fur = cvn(fq + uSeed);
  col *= 1.0 + 0.07*smoothstep(0.66,0.8,fur) - 0.06*smoothstep(0.34,0.2,fur);
  // 足ゆびの線
  float fz = p.z > 0.0 ? step(0.131, p.z) : step(-0.075, p.z);
  float px = p.z > 0.0 ? uPawX.x : uPawX.y;
  float toe = body*fz*step(p.y, 0.024)*edge(0.00085 - abs(abs(abs(p.x)-px) - 0.0066));
  col = mix(col, uLine, toe*0.8);
  return col;
}
float arcSeg(vec2 p, vec2 c, float r, float w){ return edge(w - abs(length(p-c)-r)); }
// 顔。戻り値の a は「光の影響を へらす量」
vec4 catFace(vec3 p, vec3 fur, out vec3 glow){
  vec3 hp = p - HC; vec3 col = fur; float keep = 0.0; glow = vec3(0.0);
  if (hp.z < 0.012 || length(hp) > 0.13) return vec4(col, 0.0);
  for (int k = 0; k < 2; k++) {
    float s = k == 0 ? 1.0 : -1.0;
    float a = 0.485 + uGap, e = 0.05;
    vec3 n = vec3(s*sin(a)*cos(e), sin(e), cos(a)*cos(e)), ri = vec3(cos(a), 0.0, -s*sin(a)), up = cross(n, ri);
    if (dot(hp, n) < 0.03) continue;
    float R = 0.0198*uFace.x;
    vec2 c = vec2(dot(hp, ri), dot(hp, up)) / R;
    float ox = s*c.x, lid = k == 0 ? uLid.x : uLid.y, px = gPx/R;
    float rr = length(c*vec2(1.0, 0.97));
    if (rr > 1.7) continue;
    float open = 1.0 - smoothstep(0.78, 0.9, lid);
    float smile = uFace2.z;
    float cl = mix(-0.5 + 0.42*ox*ox, 0.28 - 0.62*ox*ox, smile);
    float hl = 1.22 - 0.1*ox*ox;
    float lidY = mix(hl, cl, lid) + open*(uFace.y*(0.62*ox - 0.42*sign(uFace.y)));
    #define E(d) smoothstep(-max(px,0.02), max(px,0.02), d)
    float disc = E(1.0 - rr), vis = disc*E(lidY - c.y)*open;
    // まぶた
    col = mix(col, fur*0.9, disc*(1.0-E(lidY-c.y))*open*0.8);
    // にじ色の部分
    vec3 iris = uEye * mix(1.14, 0.72, smoothstep(-0.5, 0.75, c.y));
    iris = mix(iris, uEye*0.45, E(rr-0.86)*0.75);
    iris = mix(iris, min(uEye*1.35+0.06, vec3(1.0)), E(0.2-abs(length(c-vec2(0.0,0.12))-0.93))*step(c.y,-0.25)*0.7);
    vec2 pc = c - vec2(uLook.x - s*uFace.w, uLook.y*0.8 + 0.02);
    float pr = uFace.z;
    float pup = E(pr - length(pc*vec2(1.0,0.96)));
    vec3 pcol = mix(vec3(0.012,0.011,0.016), uEye*0.16, smoothstep(0.2,-1.0,pc.y/pr));
    iris = mix(iris, pcol, pup);
    // まぶたの影と ひかり
    iris *= 1.0 - 0.4*smoothstep(0.42, 0.0, lidY - c.y)*step(0.02, lid+abs(uFace.y)) - 0.18*smoothstep(0.5,0.95,c.y);
    float hs = clamp(pr*1.3, 0.55, 1.0);
    float hi = E(0.235*hs - length((c - vec2(-0.27,0.36)*hs - uLook*0.4)*vec2(1.0,0.86)));
    float hi2 = E(0.1*hs - length(c - vec2(0.33,-0.38)*hs - uLook*0.4))*0.75;
    float h = max(hi, hi2);
    iris = mix(iris, vec3(1.0), h);
    col = mix(col, iris, vis);
    keep = max(keep, vis);
    glow = mix(glow, iris*0.3 + vec3(0.55)*h, vis);
    // ふちどり（上を ふとく）
    float tw = mix(0.06, 0.145, smoothstep(-0.3, 0.7, c.y));
    float ring = E(tw - abs(rr - 1.0 - tw*0.45))*E(lidY + 0.07 - c.y)*open;
    float cut = mix(0.0, 1.0, smoothstep(0.02, 0.1, max(lid, abs(uFace.y)*0.5)));
    float lw = mix(0.1, 0.095, 1.0-open);
    float ll = E(lw*(1.0-0.45*ox*ox*(1.0-open)) - abs(c.y - lidY))*E(mix(0.98,1.13,open) - (open > 0.5 ? rr : abs(ox)))*cut;
    // まつげ（メス）。とじた ときは はしに ひとつ
    float lash = 0.0;
    if (uLash > 0.5 && ox > 0.2) {
      for (int j = 0; j < 3; j++) {
        float an = 0.3 + float(j)*0.32; vec2 dr = vec2(cos(an), sin(an)), e2 = vec2(ox, c.y) - dr*1.06;
        dr = normalize(dr + vec2(0.35, 0.22)); float t = dot(e2, dr), L = 0.6 - 0.09*float(j);
        lash = max(lash, E(0.1*(1.0-t/L) - abs(dot(e2, vec2(-dr.y, dr.x))))*step(-0.05,t)*step(t,L));
      }
      lash *= open*step(c.y, lidY+0.35);
      vec2 e3 = vec2(ox-0.9, c.y-lidY); lash = max(lash, (1.0-open)*E(0.055 - abs(e3.y - e3.x*0.5))*step(0.0,e3.x)*step(e3.x,0.36));
    }
    // ひとみの きず
    float sc = uFace2.w*step(s,0.0)*E(0.07 - abs(ox - 0.12 - c.y*0.16))*E(1.45-abs(c.y));
    col = mix(col, vec3(0.80,0.36,0.33), sc*(1.0-vis));
    float ink = max(max(ring, ll), lash);
    col = mix(col, uLine*0.75, ink);
    keep = max(keep, ink*0.5);
  }
  if (hp.z > 0.04) {
    vec2 m = vec2(p.x, p.y - 0.3035); float ax = abs(m.x);
    // 口
    float ink = edge(0.0007 - ax)*step(m.y,-0.004)*step(-0.0118,m.y), mt = uFace2.x, w = 0.00085, y0 = -0.0115;
    float omega = arcSeg(vec2(ax,m.y), vec2(0.0068,y0), 0.0068, w)*step(m.y,y0);
    if (mt < 0.5 || (mt > 1.5 && mt < 3.5)) ink = max(ink, omega);
    else if (mt < 1.5) ink = max(ink, edge(w - abs(m.y - y0 + ax*0.55 + ax*ax*18.0))*step(ax,0.0125));
    else if (mt < 4.5) ink = max(ink, edge(w - abs(m.y - y0 + ax*0.62))*step(ax,0.0068));
    float mo = max(uOpen, mt > 4.5 ? 0.62 : 0.0);
    if (mo > 0.02) {
      vec2 o = (m - vec2(0.0, y0 - 0.0065*mo)) / vec2(0.0078*(0.7+0.3*mo), 0.0085*mo);
      float ol = (1.0-length(o))*0.0075;
      float in1 = edge(ol);
      col = mix(col, mix(vec3(0.36,0.05,0.07), vec3(0.95,0.42,0.45), edge((1.0-length(o-vec2(0.0,-0.75)))*0.006)), in1);
      ink = max(ink*(1.0-in1), edge(w - abs(ol)));
    } else if (mt > 1.5 && mt < 2.5) {
      vec2 o = (m - vec2(0.0012, y0 - 0.0085)) / vec2(0.0046, 0.0066);
      float ol = (1.0-length(o))*0.005, bl = step(m.y, y0-0.0048);
      float in1 = edge(ol)*bl;
      col = mix(col, vec3(0.96,0.38,0.42)*(1.0-0.25*edge(0.0005-abs(m.x-0.0012))), in1);
      ink = max(ink, edge(w*0.9 - abs(ol))*bl);
    } else if (mt > 2.5 && mt < 3.5) {
      float fx = abs(m.x-0.0085), fy = m.y - (y0-0.0052);
      float fd = min(-fy, fy + 0.0062 - fx*3.0);
      col = mix(col, vec3(1.0), edge(fd*0.6)*step(fx,0.004));
      ink = max(ink, edge(0.0005-abs(fd*0.5))*step(fx,0.0035)*step(fy,0.0006)*step(-0.0075,fy));
    }
    col = mix(col, uLine, ink*0.95);
    // 鼻
    float nd = min(0.0052 - m.y, (m.y + 0.0062) * 0.62 - ax * 0.62 + 0.0008); nd = min(nd, 0.0078-ax);
    vec3 nc = uNose * (1.0 + 0.35*edge(0.0011 - length((m-vec2(-0.0022,0.0026))*vec2(0.6,1.0))));
    col = mix(col, uNose*0.45, edge(nd+0.0009)); col = mix(col, nc, edge(nd));
    // ひげの ねもとの点
    vec2 wd = vec2(ax-0.0165, m.y+0.0085); float dots = 0.0;
    for (int i = 0; i < 3; i++) dots = max(dots, edge(0.0007 - length(wd - vec2(float(i==1)*0.0035, float(i-1)*0.0042))));
    col = mix(col, uLine, dots*0.4);
    // みけんの しわ
    if (uFace2.y > 0.5) { vec2 b = vec2(ax-0.0042, p.y-0.345); col = mix(col, uLine, edge(0.0008 - abs(b.x + b.y*0.12))*step(abs(b.y),0.0075)*0.85); }
  }
  return vec4(col, keep);
}
`;

// 絵のような 二段の 影
const TOON_RAMP = /* glsl */ `
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
  float d = dot( normal, lightDirection );
  float a = smoothstep( -0.06, 0.16, d );
  return mix( vec3( 0.20, 0.17, 0.24 ), vec3( 0.86, 0.85, 0.84 ), a ) + 0.12 * smoothstep( 0.55, 0.9, d );
}
`;
const RIM = /* glsl */ `
  float rimv = 1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0);
`;

function patch(m, u, key, vert, frag, apply) {
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + vert[0]).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + vert[1]);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\n' + frag)
      .replace('#include <gradientmap_pars_fragment>', TOON_RAMP)
      .replace('#include <emissivemap_fragment>', '{\n' + apply + '\n}\n#include <emissivemap_fragment>');
  };
  m.customProgramCacheKey = () => key;
  return m;
}
const C = (v) => ({ value: new THREE.Color(v) });

export function lineColor(c) { return new THREE.Color(c.pattern === 3 || c.base === '#3f3b43' ? '#17141a' : '#2b2224'); }

export function coatMaterial(c, face, seed, J) {
  const fem = J.g < 0;
  const f = FACES[face] || FACES.pacchiri;
  const u = {
    uBase: C(c.base), uDark: C(c.dark), uThird: C(c.third || c.dark), uBelly: C(c.belly), uEye: C(c.eye), uNose: C(c.nose), uLine: { value: lineColor(c) },
    uPattern: { value: c.pattern }, uWhite: { value: c.white || 0 }, uSeed: { value: seed }, uPawX: { value: new THREE.Vector2(J.fx, J.rx) },
    uFace: { value: new THREE.Vector4(f.r * (fem ? 1.05 : 0.97), f.slant, f.pupil, f.cross) }, uFace2: { value: new THREE.Vector4(f.mouth, f.brow, f.smile, f.scar) },
    uLid: { value: new THREE.Vector2(f.lid[0], f.lid[1]) }, uLook: { value: new THREE.Vector2() }, uOpen: { value: 0 }, uGap: { value: f.gap }, uLash: { value: fem ? 1 : 0 },
  };
  const m = new THREE.MeshToonMaterial({ color: 0xffffff });
  m.userData.u = u;
  return patch(m, u, 'catcoat-6', ['varying vec3 vRest;', 'vRest = position;'], COAT_GLSL, `
  gPx = 0.7*max(length(dFdx(vRest)), length(dFdy(vRest)));
  vec3 gl; vec4 cc = catFace(vRest, catCoat(vRest), gl);
  ${RIM}
  diffuseColor.rgb = cc.rgb * (1.0 - 0.16*smoothstep(0.075, 0.0, vRest.y)) + (1.0-cc.a)*cc.rgb*0.35*smoothstep(0.62, 0.9, rimv);
  totalEmissiveRadiance += gl;`);
}

// ---- 耳 ----
// 外がわと 内がわを ふちで つないだ、うすい 三角
export function earGeometry() {
  const w = 0.034, h = 0.059, d = 0.021, nu = 12, nv = 9, pos = [], uvs = [], ins = [], idx = [];
  const prof = (v) => w * (1 - v) * (1 + 0.3 * v) + 0.0065 * Math.sqrt(Math.max(0, 1 - v * v)) * v;
  const add = (u, v, inside) => {
    const x = u * prof(v), c = 1 - u * u;
    pos.push(x, v * h - 0.012 * (1 - v) * c, -d * c * (1 - 0.72 * v) * (inside ? 0.62 : 1) - (inside ? 0 : 0.0022 * c) - 0.006 * v * v);
    uvs.push(u, v); ins.push(inside ? 1 : 0); return pos.length / 3 - 1;
  };
  const out = [], inn = [];
  for (let j = 0; j <= nv; j++) { const a = [], b = []; for (let i = 0; i <= nu; i++) { const u = (i / nu) * 2 - 1, v = Math.pow(j / nv, 0.9); a.push(j === nv && i > 0 ? a[0] : add(j === nv ? 0 : u, v, false)); b.push(i === 0 || i === nu || j === nv ? a[i] : add(u, v, true)); } out.push(a); inn.push(b); }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
    idx.push(out[j][i], out[j + 1][i], out[j][i + 1], out[j][i + 1], out[j + 1][i], out[j + 1][i + 1]);
    idx.push(inn[j][i], inn[j][i + 1], inn[j + 1][i], inn[j][i + 1], inn[j + 1][i + 1], inn[j + 1][i]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aEar', new THREE.Float32BufferAttribute(uvs.flatMap((_, i) => (i % 2 ? [] : [uvs[i], uvs[i + 1], ins[i / 2]])), 3));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
export function earMaterial(c, seed) {
  const u = { uFur: C(c.ear), uIn: C(c.pattern === 0 && c.base === '#3f3b43' ? '#a5707c' : '#f7aca9'), uTuft: C(c.belly), uSeed: { value: seed } };
  const m = new THREE.MeshToonMaterial({ color: 0xffffff });
  return patch(m, u, 'catear-3', ['attribute vec3 aEar; varying vec3 vEar;', 'vEar = aEar;'], `varying vec3 vEar; uniform vec3 uFur; uniform vec3 uIn; uniform vec3 uTuft; uniform float uSeed;\n${NOISE}`, `
  gPx = 0.02 + max(length(dFdx(vEar.xy)), length(dFdy(vEar.xy)));
  float u = vEar.x, v = vEar.y, a = abs(u);
  vec3 col = uFur*(1.0 - 0.12*smoothstep(0.55,1.0,v));
  float inn = step(0.5, vEar.z)*edge(0.8 - a - 0.12*v)*edge(0.86 - v);
  vec3 pink = uIn*mix(0.86, 1.08, smoothstep(0.05, 0.75, v));
  pink = mix(pink, min(uIn*1.18, vec3(1.0)), edge(0.05 - abs(a - 0.36 + v*0.2))*step(0.25,v)*step(v,0.62)*0.6);
  float tuft = edge(0.16 + 0.34*spike(u*5.0+2.0)*(0.5+0.5*a) - v);
  pink = mix(pink, mix(uFur, uTuft, 0.65), tuft);
  col = mix(col, pink, inn);
  ${RIM}
  diffuseColor.rgb = col*(1.0 + 0.2*smoothstep(0.65,0.9,rimv));`);
}

// ---- ふちどり（うらがえした ひとまわり大きい形）----
export function outlineMaterial(color, base = 0.0011) {
  const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uW = { value: base };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uW;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat dz = -(modelViewMatrix * vec4(0.0,0.2,0.0,1.0)).z / max(projectionMatrix[1][1], 0.2);\ntransformed += normal * clamp(uW + dz*0.0016, uW, 0.011);');
  };
  m.customProgramCacheKey = () => 'catline-1';
  return m;
}

// ---- 足もとの やわらかい影 ----
export function contactShadow() {
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, uniforms: { uA: { value: 0.5 } },
    vertexShader: 'varying vec2 vP; void main(){ vP = uv*2.0-1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'varying vec2 vP; uniform float uA; void main(){ float d = 1.0 - clamp(length(vP), 0.0, 1.0); gl_FragColor = vec4(0.07, 0.06, 0.16, uA*d*d*(3.0-2.0*d)); }' });
  const g = new THREE.PlaneGeometry(1, 1); g.rotateX(-Math.PI / 2);
  return new THREE.Mesh(g, m);
}

// ---- ひげ（先の ほそい すじ）----
export function whiskerGeometry(hj) {
  const pos = [], idx = [];
  const strand = (p0, p1, sag, w) => {
    const N = 6, base = pos.length / 3;
    for (let i = 0; i <= N; i++) {
      const t = i / N, x = p0[0] + (p1[0] - p0[0]) * t, y = p0[1] + (p1[1] - p0[1]) * t + sag * 4 * t * (1 - t) * 0.5 - sag * t * t, z = p0[2] + (p1[2] - p0[2]) * t, r = w * (1 - t * 0.92);
      pos.push(x - hj.x, y + r - hj.y, z - hj.z, x - hj.x, y - r - hj.y, z - hj.z, x - hj.x, y - hj.y, z + r - hj.z, x - hj.x, y - hj.y, z - r - hj.z);
      if (i < N) for (const o of [0, 2]) { const a = base + i * 4 + o; idx.push(a, a + 1, a + 4, a + 1, a + 5, a + 4); }
    }
  };
  for (const s of [1, -1]) {
    for (let j = -1; j <= 1; j++) strand([s * 0.019, 0.295 + j * 0.004, 0.274], [s * (0.112 - Math.abs(j) * 0.006), 0.291 + j * 0.017, 0.255], 0.008, 0.00095);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
