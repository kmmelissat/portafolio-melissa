import { useSyncExternalStore } from "react";

/* mismo corte que frame.ts y los @media del CSS: en pantallas angostas todo vive en el celular, no en la laptop */
const query = "(max-width:700px)";
const subscribe = (notify: () => void) => { const m = matchMedia(query); m.addEventListener("change", notify); return () => m.removeEventListener("change", notify); };
export const usePhone = () => useSyncExternalStore(subscribe, () => matchMedia(query).matches, () => false);
