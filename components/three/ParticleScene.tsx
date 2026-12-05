"use client";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { textShape, knot, chart, globe } from "@/lib/shapes";

export type Story = { shape: number; introDone: boolean };
type Props = { story: RefObject<Story>; count: number; reduced: boolean; visible: boolean; onReveal: () => void };

const vertexShader = /* glsl */ `
attribute vec3 aMT; attribute vec3 aCode; attribute vec3 aChart; attribute vec3 aGlobe; attribute vec4 aSeed;
uniform float uTime, uShape, uForm, uBurst, uJoin, uHover, uAspect, uPx, uScale;
uniform vec2 uMouse, uOffset;
uniform vec3 uPink, uViolet, uPeach;
varying vec3 vColor; varying float vAlpha;

mat2 rot(float a){ return mat2(cos(a), -sin(a), sin(a), cos(a)); }
vec3 yaw(vec3 p, float a){ p.xz = rot(a) * p.xz; return p; }

void main(){
  float t = uTime;
  vec3 s0 = position;
  s0.xy = rot(t * .14) * s0.xy;
  s0 = yaw(s0, sin(t * .37) * .65);
  s0.yz = rot(sin(t * .29) * .35) * s0.yz;
  s0 *= 1. + .045 * sin(t * 1.3 + position.y * 2.2 + position.x);
  vec3 s1 = yaw(aCode, sin(t * .5) * .38);
  vec3 s2 = yaw(aChart, -.35 + sin(t * .45) * .3);
  vec3 s3 = yaw(aGlobe, t * .28); s3.xy = rot(.35) * s3.xy;

  // cada partícula viaja con un pequeño desfase hacia la forma siguiente
  float k1 = clamp(uShape * 1.35 - aSeed.x * .35, 0., 1.);
  float k2 = clamp((uShape - 1.) * 1.35 - aSeed.x * .35, 0., 1.);
  float k3 = clamp((uShape - 2.) * 1.35 - aSeed.x * .35, 0., 1.);
  vec3 target = mix(mix(mix(s0, s1, smoothstep(0., 1., k1)), s2, smoothstep(0., 1., k2)), s3, smoothstep(0., 1., k3));
  float travel = sin(fract(uShape) * 3.14159);
  vec3 dir = normalize(aSeed.yzw - .5);
  target += dir * travel * aSeed.x * .9;

  vec3 cloud = dir * (3. + aSeed.x * 6.);
  vec3 p = mix(cloud, aMT, uForm);
  p = mix(p, aMT * 1.5 + dir * (2.5 + aSeed.x * 5.), uBurst);
  p = mix(p, target, uJoin);
  p += .035 * vec3(sin(t * 1.7 + aSeed.y * 40.), cos(t * 1.4 + aSeed.z * 40.), sin(t * 1.1 + aSeed.w * 40.));

  // durante la entrada la forma está centrada; después se corre a su lugar
  vec3 world = p * uScale + vec3(uOffset * uJoin, 0.);
  vec4 mv = modelViewMatrix * vec4(world, 1.);
  vec4 clip = projectionMatrix * mv;

  // deformación con el cursor: empuja, abre un hueco y levanta una ola
  vec2 d = (clip.xy / clip.w - uMouse) * vec2(uAspect, 1.);
  float f = exp(-dot(d, d) / .075) * uHover;
  vec2 away = normalize(d + vec2(.0001));
  mv.xy += away * f * (.75 + aSeed.y * .8);
  mv.xy += vec2(-away.y, away.x) * f * sin(t * 5. + aSeed.x * 12.) * .3;
  mv.z += f * (aSeed.z - .3) * 2.;
  gl_Position = projectionMatrix * mv;

  float spark = step(.985, aSeed.w);
  gl_PointSize = uPx * (.012 + aSeed.y * .014 + spark * .03 + f * .016) / -mv.z;

  float g = clamp(p.y * .26 + p.x * .12 + .5 + (aSeed.z - .5) * .35, 0., 1.);
  vec3 col = g < .5 ? mix(uViolet, uPink, g * 2.) : mix(uPink, uPeach, g * 2. - 1.);
  vColor = mix(col, uPeach, f * .6) * (1. + spark * 1.8);
  vAlpha = .5 + .35 * aSeed.x + .06 * sin(t * 2. + aSeed.y * 30.);
}`;

const fragmentShader = /* glsl */ `
varying vec3 vColor; varying float vAlpha;
void main(){
  vec2 c = abs(gl_PointCoord - .5);
  float a = 1. - smoothstep(.3, .5, max(c.x, c.y)); // píxel cuadrado de borde suave
  gl_FragColor = vec4(vColor, a * vAlpha);
}`;

const ease = (a: number, b: number, t: number) => THREE.MathUtils.smoothstep(t, a, b);

function Points({ story, count, reduced, onReveal }: Omit<Props, "visible">) {
  const { size, viewport, gl, invalidate } = useThree();
  const clock = useRef(0);
  const mouse = useRef({ x: 0, y: 0, on: 0 });

  const geometry = useMemo(() => {
    const css = getComputedStyle(document.documentElement).getPropertyValue("--font-unbounded") || "sans-serif";
    const g = new THREE.BufferGeometry();
    const seed = new Float32Array(count * 4).map(() => Math.random());
    g.setAttribute("position", new THREE.BufferAttribute(knot(count), 3));
    g.setAttribute("aMT", new THREE.BufferAttribute(textShape(count, "MT", 6.2, css), 3));
    g.setAttribute("aCode", new THREE.BufferAttribute(textShape(count, "</>", 5, css), 3));
    g.setAttribute("aChart", new THREE.BufferAttribute(chart(count), 3));
    g.setAttribute("aGlobe", new THREE.BufferAttribute(globe(count), 3));
    g.setAttribute("aSeed", new THREE.BufferAttribute(seed, 4));
    return g;
  }, [count]);

  const material = useMemo(() => new THREE.ShaderMaterial({
    vertexShader, fragmentShader, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 }, uShape: { value: 0 }, uForm: { value: 0 }, uBurst: { value: 0 }, uJoin: { value: 0 },
      uHover: { value: 0 }, uAspect: { value: 1 }, uPx: { value: 1000 }, uScale: { value: 1 },
      uMouse: { value: new THREE.Vector2() }, uOffset: { value: new THREE.Vector2() },
      uPink: { value: new THREE.Color("#ff3d9a") }, uViolet: { value: new THREE.Color("#8b5cf6") }, uPeach: { value: new THREE.Color("#ffb48a") },
    },
  }), []);
  useEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);

  useEffect(() => {
    if (reduced) { const redraw = () => invalidate(); addEventListener("scroll", redraw, { passive: true }); redraw(); return () => removeEventListener("scroll", redraw); }
    const move = (e: PointerEvent) => { mouse.current = { x: (e.clientX / innerWidth) * 2 - 1, y: 1 - (e.clientY / innerHeight) * 2, on: 1 }; };
    const off = () => { mouse.current.on = 0; };
    addEventListener("pointermove", move); addEventListener("pointerdown", move);
    document.documentElement.addEventListener("pointerleave", off); addEventListener("pointercancel", off);
    return () => { removeEventListener("pointermove", move); removeEventListener("pointerdown", move); document.documentElement.removeEventListener("pointerleave", off); removeEventListener("pointercancel", off); };
  }, [reduced, invalidate]);

  useFrame((_, delta) => {
    const u = material.uniforms, dt = Math.min(delta, 0.1), s = story.current!;
    if (s.introDone && clock.current === 0) clock.current = 10; // al volver al inicio no se repite
    if (!reduced) clock.current += dt;
    if (scrollY > innerHeight * 0.35 && clock.current < 10) clock.current = 10; // quien ya hace scroll se salta la entrada
    const t = reduced ? 10 : clock.current;
    if (t > 3.1) onReveal();
    u.uTime.value = reduced ? 0 : t;
    u.uForm.value = ease(0, 1.2, t);
    u.uBurst.value = ease(2, 2.5, t);
    u.uJoin.value = reduced ? 1 : ease(2.45, 3.9, t);
    if (t > 3.9) s.introDone = true;
    u.uShape.value = reduced ? Math.round(s.shape) : THREE.MathUtils.damp(u.uShape.value, s.shape, 6, dt);

    const m = mouse.current, k = 1 - Math.exp(-10 * dt);
    u.uMouse.value.lerp({ x: m.x, y: m.y } as THREE.Vector2, k);
    u.uHover.value += (m.on - u.uHover.value) * k;
    u.uAspect.value = size.width / size.height;
    u.uPx.value = size.height * gl.getPixelRatio() * 1.207;

    const narrow = size.width < 800;
    u.uScale.value = narrow ? viewport.width / 6.6 : Math.min(1, viewport.width / 11.4);
    u.uOffset.value.set(narrow ? 0 : viewport.width * 0.22, narrow ? viewport.height * 0.2 : 0);
  });

  return <points geometry={geometry} material={material} frustumCulled={false} />;
}

export default function ParticleScene({ story, count, reduced, visible, onReveal }: Props) {
  const [fonts, setFonts] = useState(false);
  useEffect(() => { document.fonts.ready.then(() => setFonts(true)); }, []);
  if (!fonts) return null;
  return (
    <Canvas camera={{ position: [0, 0, 8], fov: 45 }} dpr={[1, count > 25000 ? 1.75 : 1.5]} gl={{ antialias: false, powerPreference: "high-performance" }}
      frameloop={!visible ? "never" : reduced ? "demand" : "always"} aria-hidden>
      <color attach="background" args={["#000000"]} />
      <Points story={story} count={count} reduced={reduced} onReveal={onReveal} />
      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur intensity={0.8} luminanceThreshold={0.22} luminanceSmoothing={0.2} radius={0.45} levels={6} />
      </EffectComposer>
    </Canvas>
  );
}
