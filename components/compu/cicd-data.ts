/* Datos de la consola de CI/CD. Todo sale de las corridas reales de devops-metricas (docs/evidencias) */
export type L = { es: string; en: string };
const l = (es: string, en: string): L => ({ es, en });

/* pipeline: segundos reales de cada trabajo (capturas DEV-03, DEV-05, DEV-06) */
export type Stage = { file: string; job: string; secs: number; note: L; gate?: string };
export const stages: Stage[] = [
  { file: "ci.yml", job: "ci", secs: 32, note: l("ruff + pytest contra PostgreSQL real", "ruff + pytest against a real PostgreSQL") },
  { file: "ci.yml", job: "imagen", secs: 23, note: l("docker build con el SHA del commit", "docker build with the commit SHA") },
  { file: "terraform.yml", job: "plan", secs: 38, note: l("validate + plan con identidad de solo lectura", "validate + plan with a read-only identity") },
  { file: "terraform.yml", job: "apply", secs: 0, note: l("solo desde main", "from main only"), gate: "infra" },
  { file: "entrega.yml", job: "dev", secs: 45, note: l("kustomize sobre K3s", "kustomize on K3s") },
  { file: "entrega.yml", job: "prod", secs: 46, note: l("el mismo SHA que pasó por dev", "the same SHA that passed dev"), gate: "prod" },
];
export const SHA = "e0a768b";

/* pods reales de notifier-dev (DEV-09, 2026-11-08) */
export const pods0 = [
  { name: "api-867887c777-vh4wx", kind: "deploy" as const, restarts: 0, age: "6m" },
  { name: "mailpit-5f5b644565-znbjj", kind: "deploy" as const, restarts: 1, age: "144m" },
  { name: "postgres-0", kind: "sts" as const, restarts: 0, age: "6m" },
  { name: "worker-c4b4d69c4-qtg4s", kind: "deploy" as const, restarts: 0, age: "2m" },
];

/* incidente controlado MET-07, corrida 2699b5ea (2026-11-11, UTC) */
export const phases = [
  { id: "base", name: l("base", "baseline"), email: { acc: 351, ok: 351, bad: 0, sli: 100, tries: 1.0, p95: 0.97 }, internal: { sli: 100, p95: 0.93 } },
  { id: "deg", name: l("degradación", "degradation"), email: { acc: 381, ok: 300, bad: 81, sli: 78.7, tries: 1.94, p95: 16.1 }, internal: { sli: 100, p95: 0.97 } },
  { id: "rec", name: l("recuperación", "recovery"), email: { acc: 366, ok: 366, bad: 0, sli: 100, tries: 1.02, p95: 0.99 }, internal: { sli: 100, p95: 0.97 } },
];

/* reconstrucción DEV-13 (2026-11-04): segundos */
export const rebuild = [
  { id: "destroy", name: "terraform destroy", secs: 137, show: "2 min 17 s" },
  { id: "apply", name: "terraform apply", secs: 91, show: "1 min 31 s" },
  { id: "k3s", name: "K3s Ready", secs: 120, show: "~2 min" },
  { id: "tls", name: "TLS Let's Encrypt", secs: 34, show: "34 s" },
];

/* prueba de carga en la VM (MET-03) */
export const load = [{ rps: 5, p95: 227 }, { rps: 15, p95: 202 }, { rps: 30, p95: 157 }];

export const tools = ["Terraform", "Docker", "GitHub Actions", "Kubernetes", "K3s", "Azure", "OIDC", "Prometheus", "Grafana", "OpenTelemetry", "Kustomize", "FastAPI", "PostgreSQL"];

export const repos = [
  { name: "devops-metricas", d: l("la plataforma: 7 workflows, Terraform, K3s, observabilidad", "the platform: 7 workflows, Terraform, K3s, observability") },
  { name: "devops-lab04", d: l("tickets en Azure Container Apps, 3 raíces de Terraform con OIDC", "tickets on Azure Container Apps, 3 Terraform roots with OIDC") },
  { name: "devopslab02", d: l("CI, promoción y rollback de una API FastAPI", "CI, promotion and rollback for a FastAPI API") },
  { name: "terraform-modules", d: l("módulos, estado remoto y ambientes", "modules, remote state and environments") },
  { name: "tf-clase13 · clase18", d: l("Terraform en GCP y detección de drift", "Terraform on GCP and drift detection") },
  { name: "k8s-service-stack", d: l("Kubernetes local con k3d: operar y recuperar", "local Kubernetes with k3d: operate and recover") },
  { name: "lab3 · 3.3-Prometheus", d: l("Prometheus, Grafana y OpenTelemetry", "Prometheus, Grafana and OpenTelemetry") },
];

/* capturas en public/shots/cicd/<file>.jpg */
export const shots: { file: string; id: string; cap: L }[] = [
  { file: "ci", id: "DEV-03", cap: l("CI en verde: ci e imagen en 35 s.", "Green CI: ci and image in 35 s.") },
  { file: "terraform", id: "DEV-06", cap: l("validate, plan y apply a la espera de aprobación.", "validate, plan and apply awaiting approval.") },
  { file: "entrega", id: "DEV-05", cap: l("El mismo SHA, desplegado en dev y luego en prod.", "The same SHA, deployed to dev then prod.") },
  { file: "presupuesto", id: "DEV-14", cap: l("Presupuesto de US$100 con alertas al 50, 80 y 100 %.", "US$100 budget with alerts at 50, 80 and 100%.") },
  { file: "dashboard", id: "MET-05", cap: l("Dashboard en reposo: solicitudes, éxito, intentos, p95.", "Dashboard at rest: requests, success, attempts, p95.") },
  { file: "degradacion", id: "MET-07", cap: l("Degradación: suben los reintentos del correo.", "Degradation: email retries climb.") },
  { file: "recuperacion", id: "MET-07", cap: l("Recuperación: el p95 vuelve a la base.", "Recovery: p95 returns to baseline.") },
  { file: "alerta", id: "MET-06", cap: l("NotifierDeliveryFailureRatioHigh en FIRING.", "NotifierDeliveryFailureRatioHigh in FIRING.") },
];

export const cmds = ["push", "pods", "incident", "rebuild", "load", "cost", "evidence", "repos", "about"] as const;
export type Cmd = (typeof cmds)[number] | "help" | "clear";
export const shown: Record<(typeof cmds)[number], string> = {
  push: "git push", pods: "kubectl get pods", incident: "incident", rebuild: "rebuild", load: "load", cost: "cost", evidence: "evidence", repos: "repos", about: "about",
};
/* lo que la gente puede escribir a mano */
export const alias: Record<string, Cmd> = {
  "git push": "push", push: "push", pipeline: "push", deploy: "push", ci: "push",
  "kubectl get pods": "pods", pods: "pods", "kubectl get pod": "pods", k8s: "pods",
  incident: "incident", incidente: "incident", chaos: "incident", metrics: "incident",
  rebuild: "rebuild", terraform: "rebuild", destroy: "rebuild", "terraform apply": "rebuild",
  load: "load", carga: "load", cost: "cost", costo: "cost", costos: "cost",
  evidence: "evidence", evidencia: "evidence", evidencias: "evidence", ls: "evidence",
  repos: "repos", about: "about", whoami: "about", help: "help", "?": "help", clear: "clear", cls: "clear",
};

export const copy = {
  es: {
    title: "devops-metricas — zsh", user: "melissa@vm-notifier", banner: "De un pull request a producción, con evidencia.",
    boot: ["Plataforma de notificaciones multicanal · DevOps y Métricas · Ciclo 3 · 2026.", "Esto es una consola de verdad: escribe un comando o toca uno de abajo. Todo sale de las corridas reales del repo."],
    help: "comandos disponibles", placeholder: "escribe un comando…", unknown: "comando no encontrado. Prueba con", hint: "toca un comando",
    desc: { push: "recorre el pipeline y aprueba los candados", pods: "los pods reales de K3s; mata uno y mira qué pasa", incident: "la degradación inducida, con números reales", rebuild: "destruir y reconstruir todo, con tiempos", load: "latencia bajo carga en la VM", cost: "cuánto cuesta mantenerlo", evidence: "capturas reales del repo", repos: "los 7 repos que revisé", about: "qué hice y con qué", clear: "limpiar la pantalla", help: "esta lista" },
    pushLead: "Reproducido a 10× la velocidad real. Los tiempos que ves en verde son los de GitHub.", running: "corriendo", approve: "aprobar", waiting: "esperando aprobación del entorno", approved: "aprobado", done: "en producción", again: "otra vez",
    podsLead: "Namespace notifier-dev, tomado de la VM el 2026-11-08.", kill: "matar", demo: "Simulado: así reacciona un Deployment. Los pods de arriba sí son los reales.", term: "Terminating", creating: "ContainerCreating", recreated: "recreado por el controlador", sts: "StatefulSet: conserva su nombre",
    incLead: "Falla inyectada en el proveedor de correo (503). Corrida 2699b5ea, 1645 solicitudes, fases de 300 s.", ch1: "correo", ch2: "interno", sli: "entrega en ≤30 s", p95: "p95", tries: "intentos prom.", failed: "fallidos", hyp: "hipótesis", obs: "observado", hypText: "0.6³ = 21.6 % de los correos terminarían failed.", obsText: "81 de 381 = 21.3 %.", isolated: "El canal interno no se movió: 100 % en las tres fases.",
    rbLead: "Prueba de reconstrucción del 2026-11-04: destruir la VM y volver a levantarla desde código.", rbTotal: "6 min 22 s de infraestructura", rbWait: "Los ~12 min entre destroy y apply fueron espera manual (lanzar y aprobar el segundo workflow), no de la infraestructura.", rbIp: "El nombre DNS y la IP pública no cambiaron.", play: "reproducir",
    loadLead: "Prueba de carga contra la API en la VM. Cero errores en las tres tasas.", errors: "errores", loadNote: "El p95 mejora al subir la tasa: con poco tráfico el primer arranque pesa más.",
    costLead: "Precios de lista de Azure, northcentralus. La VM solo cobra cómputo encendida.", hours: "horas por día", month: "al mes", cap: "tope del proyecto", fixedOff: "Apagada solo pagas disco + IP:", always: "24 h todo el mes serían", why: "por eso se apaga al terminar cada sesión.",
    evLead: "Capturas reales de docs/evidencias. Toca una para verla grande.", close: "cerrar",
    reposLead: "Lo que revisé para armar esto.",
    aboutRole: "rol", aboutPeriod: "periodo", aboutWhat: "lo que hice", aboutStack: "stack", aboutNote: "Repo hecho por un equipo: la atribución exacta de cada parte está en docs/EVIDENCIAS.md.",
  },
  en: {
    title: "devops-metricas — zsh", user: "melissa@vm-notifier", banner: "From a pull request to production, with evidence.",
    boot: ["Multichannel notifications platform · DevOps and Metrics · Term 3 · 2026.", "This is a working console: type a command or tap one below. Everything comes from the repo's real runs."],
    help: "available commands", placeholder: "type a command…", unknown: "command not found. Try", hint: "tap a command",
    desc: { push: "walk the pipeline and approve the gates", pods: "the real K3s pods; kill one and watch", incident: "the induced degradation, with real numbers", rebuild: "destroy and rebuild everything, with timings", load: "latency under load on the VM", cost: "what it costs to keep", evidence: "real screenshots from the repo", repos: "the 7 repos I went through", about: "what I did and with what", clear: "clear the screen", help: "this list" },
    pushLead: "Replayed at 10× real speed. The green timings are GitHub's own.", running: "running", approve: "approve", waiting: "waiting for environment approval", approved: "approved", done: "in production", again: "again",
    podsLead: "Namespace notifier-dev, taken from the VM on 2026-11-08.", kill: "kill", demo: "Simulated: this is how a Deployment reacts. The pods above are the real ones.", term: "Terminating", creating: "ContainerCreating", recreated: "recreated by the controller", sts: "StatefulSet: keeps its name",
    incLead: "Fault injected into the email provider (503). Run 2699b5ea, 1645 requests, 300 s phases.", ch1: "email", ch2: "internal", sli: "delivered in ≤30 s", p95: "p95", tries: "avg attempts", failed: "failed", hyp: "hypothesis", obs: "observed", hypText: "0.6³ = 21.6% of emails would end up failed.", obsText: "81 of 381 = 21.3%.", isolated: "The internal channel never moved: 100% in all three phases.",
    rbLead: "Rebuild test on 2026-11-04: destroy the VM and bring it back from code.", rbTotal: "6 min 22 s of infrastructure", rbWait: "The ~12 min between destroy and apply was manual waiting (launching and approving the second workflow), not infrastructure.", rbIp: "The DNS name and public IP did not change.", play: "replay",
    loadLead: "Load test against the API on the VM. Zero errors at all three rates.", errors: "errors", loadNote: "p95 improves as the rate rises: at low traffic the cold start weighs more.",
    costLead: "Azure list prices, northcentralus. The VM only bills compute while it is on.", hours: "hours per day", month: "per month", cap: "project cap", fixedOff: "Off, you only pay disk + IP:", always: "24 h all month would be", why: "which is why it shuts down after every session.",
    evLead: "Real screenshots from docs/evidencias. Tap one to enlarge.", close: "close",
    reposLead: "What I went through to build this.",
    aboutRole: "role", aboutPeriod: "period", aboutWhat: "what I did", aboutStack: "stack", aboutNote: "This repo was built by a team: exact attribution per part lives in docs/EVIDENCIAS.md.",
  },
};
