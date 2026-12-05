export const vertex = /* glsl */ `
attribute vec2 position; attribute vec2 uv; varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position, 0., 1.); }`;

/* La gota: revela, refracta bajo el cursor y pasa de una imagen a otra. Salida con alfa premultiplicado. */
export const drop = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tA, tB;
uniform float uReveal, uMix, uHover, uTime, uAspect;
uniform vec2 uMouse, uOrigin, uFitA, uFitB;

vec2 asp(vec2 p){ return p * vec2(uAspect, 1.); }
vec4 pick(sampler2D t, vec2 uv, vec2 fit){ return texture2D(t, vec2((uv.x - .5) * fit.x + .5, 1. - (1. - uv.y) * fit.y)); }

void main(){
  vec2 m = asp(vUv - uMouse);
  float R = .2 * uHover, r = length(m);
  float inside = (1. - smoothstep(R - .004, R, r)) * step(.01, uHover);
  float k = clamp(r / max(R, .001), 0., 1.);
  vec2 uv = mix(vUv, uMouse + (vUv - uMouse) * (.74 + .26 * pow(k, 4.)), inside);
  float rim = (1. - smoothstep(0., .012, abs(r - R))) * step(.01, uHover);

  vec2 c = asp(vUv - uOrigin);
  vec2 dir = c / max(length(c), .0001);
  float ang = atan(c.y, c.x);
  float wob = sin(ang * 3. + uTime * 4.) * .025 + sin(ang * 5. - uTime * 3.) * .015;
  float far = length(asp(max(uOrigin, 1. - uOrigin))) + .15;
  float dist = length(c);

  float rr = pow(uReveal, 1.5) * far + wob * (1. - uReveal);
  float edge = exp(-pow((dist - rr) * 14., 2.)) * step(uReveal, .999) * step(.001, uReveal);
  float mask = uReveal >= 1. ? 1. : (1. - smoothstep(rr - .006, rr + .006, dist)) * step(.001, uReveal);
  vec4 col = pick(tA, uv - dir * edge * .05, uFitA) * mask;
  col += vec4(edge * .16) * pick(tA, vUv, uFitA).a;

  if (uMix > 0.) {
    float tr = smoothstep(0., 1., uMix) * far + wob * (1. - uMix);
    float e = exp(-pow((dist - tr) * 11., 2.)) * step(uMix, .999);
    vec2 bend = dir * e * .07;
    col = dist < tr ? pick(tB, uv - bend, uFitB) : pick(tA, uv + bend, uFitA);
    col.rgb += e * .22 * col.a;
  }
  col += vec4(rim * (.12 + .45 * smoothstep(-.2, 1., dot(m / max(r, .0001), vec2(-.6, .8))))) * col.a;
  gl_FragColor = vec4(min(col.rgb, vec3(1.)), min(col.a, 1.));
}`;

/* Superficie de agua: cada toque deja una onda que refracta lo que está debajo */
export const water = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform sampler2D tA;
uniform float uAspect;
uniform vec3 uDrops[12];
void main(){
  vec2 disp = vec2(0.); float light = 0.;
  for (int i = 0; i < 12; i++) {
    vec3 d = uDrops[i];
    if (d.z < 0.) continue;
    vec2 v = (vUv - d.xy) * vec2(uAspect, 1.);
    float r = length(v), front = r - d.z * .9;
    float wave = sin(front * 34.) * exp(-front * front * 30.) * exp(-d.z * 1.5);
    disp += v / max(r, .0001) * wave * .06;
    light += wave * dot(v / max(r, .0001), vec2(-.5, .85));
  }
  vec4 col = texture2D(tA, vUv + disp / vec2(uAspect, 1.));
  float shine = max(light, 0.) * .2;
  gl_FragColor = vec4(min(col.rgb + shine, vec3(1.)), min(col.a + shine, 1.));
}`;
