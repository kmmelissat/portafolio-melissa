export const vertex = /* glsl */ `
attribute vec2 position; attribute vec2 uv; varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position, 0., 1.); }`;

const head = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tA, tB;
uniform float uReveal, uMix, uHover, uTime, uAspect;
uniform vec2 uMouse, uOrigin, uTexel;
const vec3 BG = vec3(.031);
float ease(float t){ t = clamp(t, 0., 1.); return 1. - pow(1. - t, 3.); }
float hash(float n){ return fract(sin(n * 91.37) * 43758.5453); }
`;

/* A. LECTURA: la imagen se construye como una gráfica de barras que se acomoda */
export const bars = head + /* glsl */ `
const float N = 56.;
void main(){
  float i = floor(vUv.x * N), x = (i + .5) / N;
  float delay = x * .45 + hash(i) * .2;
  float near = exp(-pow((x - uMouse.x) * 9., 2.)) * uHover;
  float lift = near * (.045 + (uMouse.y - .5) * .14) + near * sin(uTime * 3. + i * .5) * .008;
  vec2 uv = vec2(vUv.x, vUv.y - lift);

  float h = ease(uReveal * 1.75 - delay);
  vec3 a = vUv.y <= h ? texture2D(tA, vec2(uv.x, uv.y + (1. - h) * .35)).rgb : BG;
  a += (1. - smoothstep(0., .006, abs(vUv.y - h))) * step(h, .999) * step(.001, h) * .9;

  float m = ease(uMix * 1.75 - delay);
  vec3 col = a;
  if (uMix > 0.) {
    vec3 b = texture2D(tB, vec2(uv.x, uv.y + (1. - m))).rgb;
    col = vUv.y <= m ? b : texture2D(tA, vec2(uv.x, uv.y - m * .25)).rgb * (1. - m * .6);
    col += (1. - smoothstep(0., .006, abs(vUv.y - m))) * step(m, .999) * step(.001, m) * .9;
  }
  float gap = step(.93, fract(vUv.x * N)) * near;
  gl_FragColor = vec4(mix(col, BG, gap * .8), 1.);
}`;

/* B. BOCETO: primero las líneas de la interfaz, después el producto terminado */
export const sketch = head + /* glsl */ `
float lum(sampler2D t, vec2 p){ return dot(texture2D(t, p).rgb, vec3(.299, .587, .114)); }
vec3 lines(sampler2D t, vec2 p){
  vec2 e = uTexel * 1.6;
  float gx = lum(t, p + vec2(e.x, 0.)) - lum(t, p - vec2(e.x, 0.));
  float gy = lum(t, p + vec2(0., e.y)) - lum(t, p - vec2(0., e.y));
  float edge = smoothstep(.05, .28, length(vec2(gx, gy)));
  vec2 g = abs(fract(p * vec2(uAspect, 1.) * 14.) - .5);
  float grid = step(.488, max(g.x, g.y)) * .05;
  return BG + vec3(edge * .85 + grid);
}
void main(){
  float d = vUv.x * .75 + (1. - vUv.y) * .25;
  float draw = uReveal * 2.4, paint = uReveal * 2.4 - 1.15;
  vec3 col = BG;
  if (d < draw) col = lines(tA, vUv);
  if (d < paint) col = texture2D(tA, vUv).rgb;
  col += (1. - smoothstep(0., .004, abs(d - paint))) * step(uReveal, .999) * .8;

  if (uMix > 0.) {
    float out_ = uMix * 2.4, in_ = uMix * 2.4 - 1.15;
    if (d < out_) col = mix(lines(tA, vUv), lines(tB, vUv), smoothstep(.25, .75, uMix));
    if (d < in_) col = texture2D(tB, vUv).rgb;
    col += (1. - smoothstep(0., .004, abs(d - in_))) * step(uMix, .999) * .8;
  }
  // lupa de rayos X: bajo el cursor se ve la estructura
  vec2 q = abs((vUv - uMouse) * vec2(uAspect, 1.)) - vec2(.2, .14) * uHover;
  float box = max(q.x, q.y);
  if (box < 0. && uHover > .01) col = uMix > .5 ? lines(tB, vUv) : lines(tA, vUv);
  col = mix(col, vec3(1.), (1. - smoothstep(0., .004, abs(box))) * uHover * .8);
  gl_FragColor = vec4(col, 1.);
}`;

/* C. GOTA: una lente de vidrio líquido que revela y refracta */
export const drop = head + /* glsl */ `
vec2 asp(vec2 p){ return p * vec2(uAspect, 1.); }
void main(){
  vec2 c = asp(vUv - uOrigin);
  float ang = atan(c.y, c.x);
  float wob = sin(ang * 3. + uTime * 4.) * .025 + sin(ang * 5. - uTime * 3.) * .015;

  // lente bajo el cursor
  vec2 m = asp(vUv - uMouse);
  float R = .2 * uHover, r = length(m);
  float inside = 1. - smoothstep(R - .004, R, r);
  float k = clamp(r / max(R, .001), 0., 1.);
  vec2 uv = mix(vUv, uMouse + (vUv - uMouse) * (.74 + .26 * pow(k, 4.)), inside);
  float rim = (1. - smoothstep(0., .012, abs(r - R))) * step(.01, uHover);

  float far = length(asp(max(uOrigin, 1. - uOrigin))) + .15;
  float rr = pow(uReveal, 1.5) * far + wob * (1. - uReveal);
  float dist = length(c);
  float edge = exp(-pow((dist - rr) * 14., 2.)) * step(uReveal, .999) * step(.001, uReveal);
  vec3 col = dist < rr ? texture2D(tA, uv - normalize(c + .0001) * edge * .05).rgb : BG;
  col += edge * .22;

  if (uMix > 0.) {
    float tr = smoothstep(0., 1., uMix) * far + wob * (1. - uMix);
    float e = exp(-pow((dist - tr) * 11., 2.)) * step(uMix, .999);
    vec2 bend = normalize(c + .0001) * e * .07;
    col = dist < tr ? texture2D(tB, uv - bend).rgb : texture2D(tA, uv + bend).rgb;
    col += e * .25;
  }
  col += rim * (.18 + .5 * smoothstep(-.2, 1., dot(normalize(m + .0001), normalize(vec2(-.6, .8)))));
  gl_FragColor = vec4(col, 1.);
}`;
