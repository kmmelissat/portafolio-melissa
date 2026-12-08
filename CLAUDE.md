@AGENTS.md

# Portafolio: reglas de rendimiento del cuarto 3D

La escena (`components/compu/`) está hecha en código con React Three Fiber: unos 600 objetos y unas 30 texturas que se dibujan en canvas al cargar. Lo que sigue ya costó un día entero de trabajo; respétalo.

## Antes de optimizar: medir y aislar
- **Nunca propongas una solución grande** (hornear en Blender, reescribir materiales, cambiar de librería) sin haber encontrado antes la causa con una medición. Usa la skill `rendimiento-3d`.
- Mide siempre contra un **build de producción** (`next build && next start`), nunca con `next dev`: React monta todo dos veces en desarrollo.
- La primera visita compila shaders en frío y tarda más. Compara siempre en igualdad de condiciones (navegador nuevo cada vez).
- El tiempo que mide JavaScript **no es** todo el costo: el trabajo de la GPU llega después, a veces en otra tarea.

## Reglas para texturas en canvas (`useCanvas`)
- **Nunca pongas `x.filter = "blur(...)"` antes de dibujar muchas figuras.** Cada figura con filtro es una pasada aparte en la GPU: 1.550 figuras congelaron la página unos 2 s. Usa `blurred(x, px, draw)` de `Room.tsx`, que desenfoca la capa entera una sola vez.
- Agrupa los trazos por color (un `beginPath` y un `fill` por color), como en `grain()`, en vez de miles de `fillRect` con cambio de `fillStyle`.

## Reglas para la escena
- Las luces se quedan **siempre montadas**; para apagarlas, `intensity={0}`. Montarlas y desmontarlas recompila todos los shaders.
- Cada combinación nueva de material físico (clearcoat, sheen, transmission, metalness) es otro shader que compilar. Reutiliza los materiales existentes (`Gloss`, `Metal`…) antes de inventar uno.
- Evita `transmission` (vidrio real): obliga a redibujar toda la escena en cada cuadro.

## Herramientas disponibles
- `?debug` en la URL activa los logs de `components/compu/debug.ts`: fases de carga, congelamientos del hilo principal, cuadros por segundo y GPU usada.
