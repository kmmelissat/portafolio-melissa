---
name: rendimiento-3d
description: Diagnostica por qué el cuarto 3D del portafolio tarda en cargar, se congela o va lento. Úsala ANTES de proponer cualquier optimización de la escena (materiales, sombras, efectos, Blender, horneado, cambiar de librería).
---

# Diagnóstico de rendimiento del cuarto 3D

Regla principal: **primero aislar la causa con números, después arreglar.** No propongas soluciones grandes por intuición. En este proyecto la "causa obvia" (materiales, sombras, efectos) resultó NO ser el problema; el culpable real fue una textura de canvas.

## 1. Medir en condiciones reales
1. `npx next build && npx next start -p 3100`. Nunca midas con `next dev`.
2. Usa Chrome con un **perfil nuevo en cada medición** (playwright-core con `executablePath` del Chrome instalado), para que la caché de shaders no falsee los resultados. Repite al menos 3 veces: la variación entre corridas es grande.
3. Inyecta un detector de congelamientos antes de cargar la página (`addInitScript`): un `setInterval` de 50 ms que registre los huecos de más de 300 ms. Mide también cuándo aparece `.cScene.ready`.

## 2. Aislar por eliminación (bisección)
Antes de cambiar nada, agrega interruptores **temporales** por URL y mide cada variante:
- **Sin 3D** (no montar la escena): ¿la traba es del 3D o del HTML/CSS?
- **Canvas vacío** (sin objetos): ¿es crear WebGL o los objetos?
- **Todo con un solo `MeshBasicMaterial`**, sin sombras: ¿son los materiales y los shaders?
- **Sin efectos de pantalla** (`EffectComposer`) y **sin `Environment`**.
- **Quitar componentes uno por uno** (Room, MacBook, Turntable, IPhone, Lipstick, Plant, Frappe, Desk, Decor): el que hace desaparecer la traba es el culpable. Después bisecta dentro de él.

Borra los interruptores al terminar.

## 3. Si hace falta más detalle
- **Perfil de CPU** (CDP `Profiler`): solo ve JavaScript. Si mucho tiempo aparece como `(program)` o `(idle)` durante una traba, el problema está en el navegador o en la GPU, no en JS.
- **Trace de Chrome** (`browser.startTracing` con las categorías `devtools.timeline`, `gpu`, `disabled-by-default-gpu.service`): revela si la GPU está compilando shaders o ejecutando WebGL (`CommandBufferService:PutChanged`), o pintando 2D/canvas (`RasterDecoderImpl`, `IOSurfaceImageBacking…Dawn`).
- `?debug` en la URL: logs de `components/compu/debug.ts`, con la cantidad de shaders compilados y la GPU usada.

## Causas ya encontradas (revisa esto primero)
| Síntoma | Causa | Arreglo |
|---|---|---|
| ~2 s congelada al cargar; la GPU aparece "pintando 2D" | `x.filter = "blur()"` por cada figura en un canvas | `blurred()` de `Room.tsx`: un desenfoque por capa |
| Traba al prender o apagar luces | luces que se montan y desmontan → todos los shaders se recompilan | dejarlas montadas con `intensity={0}` |
| Primera visita mucho más lenta que las siguientes | compilación de shaders en frío (variantes de material físico) | menos variantes de material; reutilizar `Gloss`/`Metal` |
| Escena redibujada dos veces por cuadro | `transmission` en un material | vidrio falso: `transparent` + `opacity` |

## Lo que NO funcionó (no lo repitas sin evidencia nueva)
- **Hornear la luz en Blender** sobre la escena hecha en código: no bajó el tiempo, porque las piezas en vivo conservaban sus materiales caros y la traba real era otra.
- **Quitar el mapa de entorno, las sombras suaves o los materiales físicos**: afeó el cuarto y el ahorro fue menor que el ruido de la medición.
