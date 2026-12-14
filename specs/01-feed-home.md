# SPEC 01 — Home: feed estático de OpenDayCare

> **Estado:** Implementado 
> **Depende de:** —
> **Fecha:** 2026-11-21
> **Objetivo:** Reemplazar la home por la pantalla Feed del mockup con estilos visualmente idénticos y copy en inglés, sin autenticación ni base de datos.

---

## Por qué existe esta spec

La home actual es el starter de `create-next-app`. Esta spec la reemplaza por la pantalla Feed real y fija el lenguaje visual (paleta, tipografías y componentes) que reutilizarán las próximas pantallas.

---

## Alcance

**Incluido:**

- Implementar la pantalla Feed de `references/pantallas/feed.dc.html` como `/` (`app/page.tsx`).
- Sidebar: logo "OpenDayCare" / "Sun Room", botón "New post", navegación (Feed activo, Children, Notices, My account) y footer de usuario ("Caro Giménez · Teacher · Sun Room").
- Main: encabezado "DAYCARE · SUN ROOM", saludo "Hi, Caro", subtítulo "12 children · Tuesday, Jun 17", composer prompt, divisor "POSTED TODAY" y 3 tarjetas de publicación.
- Estilo idéntico al mockup: colores, espaciados, radios, sombras, tipografías e íconos SVG.
- Datos hardcodeados en un array tipado en `lib/feed-data.ts` (copy en inglés).
- Componentes en `components/` (Sidebar, ComposerPrompt, PostCard).
- Actualizar `app/layout.tsx` (`lang="en"`, título "OpenDayCare") y cargar Fredoka + Nunito con `next/font`.
- Layout desktop fiel: sidebar de 248px y contenido principal con `max-width: 760px` centrado.

**Fuera de alcance (para futuras specs):**

- Autenticación, base de datos o cualquier persistencia.
- Interactividad real (likes, comentarios, modal de crear publicación).
- Navegación a otras pantallas: los enlaces quedan en `href="#"`.
- Responsive/mobile.
- Otras pantallas (Children, Notices, My account, New post, Login, etc.).
- Imágenes reales: se usa el placeholder punteado del mockup.
- Dark mode para esta pantalla (se fuerza el tema claro del mockup).

---

## Modelo de datos

`lib/feed-data.ts` define el tipo y los datos de las publicaciones. Los identificadores del código y el copy visible van en inglés:

```ts
export type PostKind = "achievement" | "activity" | "announcement";

export type FeedPost = {
  id: string;
  kind: PostKind;
  author: string;
  authorInitial: string;
  time: string;
  audience: string;
  body: string;
  likes: number;
  comments: number;
  photoLabel?: string;
};

export const feedPosts: FeedPost[] = [
  {
    id: "post-1",
    kind: "achievement",
    author: "Mateo",
    authorInitial: "M",
    time: "14:20",
    audience: "Mateo's family",
    body: "He used the potty all by himself for the first time! He was so happy to tell everyone. A big step.",
    likes: 3,
    comments: 1,
  },
  {
    id: "post-2",
    kind: "activity",
    author: "Mateo",
    authorInitial: "M",
    time: "09:40",
    audience: "Mateo's family",
    body: "We painted with tempera this morning. Mateo chose blue for everything and focused hard on mixing colors.",
    likes: 5,
    comments: 2,
    photoLabel: "Photo · painting with tempera",
  },
  {
    id: "post-3",
    kind: "announcement",
    author: "General announcement",
    authorInitial: "",
    time: "07:50",
    audience: "the whole room",
    body: "On Friday morning we're going to the park. Remember to send a cap and a small bottle of water.",
    likes: 8,
    comments: 0,
  },
];

export const postKindStyles: Record<
  PostKind,
  { label: string; badgeBg: string; badgeFg: string }
> = {
  achievement: { label: "ACHIEVEMENT", badgeBg: "#CFEBD8", badgeFg: "#3E9B6C" },
  activity: { label: "ACTIVITY", badgeBg: "#C7E7F1", badgeFg: "#2E89A6" },
  announcement: { label: "ANNOUNCEMENT", badgeBg: "#CCD8F4", badgeFg: "#4E72C8" },
};
```

El avatar se deriva de `kind`: `"announcement"` usa el ícono de megáfono; el resto usa `authorInitial`.

### Paleta y tokens (referencia del mockup)

- Fondo de página: `#F6ECDF` · Texto: `#3F362E`.
- Sidebar y tarjetas: `#FFFDF9` · Bordes: `#ECE0D0`.
- Texto secundario: `#A89A8B` / `#94887B` / `#8A7C6D`.
- Acento: `#D9583C` / `#E0654A` / `#C5503A`.
- Nav activo: fondo `#FBE3D8`, texto `#D9583C`.
- CTA "New post": gradiente `#F4977E` → `#EE8164`.
- Logo: gradiente `#F8C3A8` → `#F2937A`.
- Avatar Mateo: fondo `#A9D9E8`, texto `#1F7A93`.
- Placeholder de foto: borde `#DBCDBA`, fondo `#F4ECE1`, texto `#B0A290`.
- Radios: sidebar ítems 12px, tarjetas 20px, composer 18px.

---

## Plan de implementación

1. Crear `lib/feed-data.ts` con `PostKind`, `FeedPost`, `feedPosts` y `postKindStyles`. Verificación: `npx tsc --noEmit`.
2. Actualizar `app/layout.tsx` para cargar Fredoka (`--font-display`) y Nunito (`--font-sans`) con `next/font`, poner `lang="en"` y metadata `title: "OpenDayCare"`. Ajustar `app/globals.css` (fondo `#F6ECDF`, texto `#3F362E`, fuente base Nunito, exponer `--font-display` en `@theme inline`) y neutralizar el bloque `prefers-color-scheme: dark` para esta pantalla.
3. Crear `components/Sidebar.tsx` con logo, botón "New post", navegación (Feed activo) y footer de usuario. Íconos: reutilizar los SVG del mockup.
4. Crear `components/ComposerPrompt.tsx` con avatar "C", texto "Share a moment…" y botón de cámara.
5. Crear `components/PostCard.tsx` que recibe un `FeedPost`, resuelve el estilo con `postKindStyles`, y muestra avatar/badge/audiencia/cuerpo/placeholder de foto y acciones (corazón, comentario, "Edit").
6. Ensamblar `app/page.tsx`: layout flex sidebar + main, encabezado, `ComposerPrompt`, divisor "POSTED TODAY" y `feedPosts.map(...)` con `PostCard`.
7. Ajuste fino comparando una captura de `/` a 1440px contra `references/screenshots/feed.png` (guardar la captura en `.playwright-mcp/`); corregir diferencias de color, espaciado y tipografía.

---

## Criterios de aceptación

- [x] `npm run dev` levanta sin errores y `/` renderiza el feed.
- [x] La sidebar mide 248px y el contenido principal tiene `max-width: 760px` centrado.
- [x] Los colores coinciden con el mockup: fondo `#F6ECDF`, sidebar/tarjetas `#FFFDF9`, bordes `#ECE0D0`.
- [x] Todo el copy visible de la home está en inglés.
- [x] Se muestran exactamente 3 publicaciones: ACHIEVEMENT, ACTIVITY (con placeholder de foto) y ANNOUNCEMENT.
- [x] Los badges muestran la etiqueta y los colores correctos (ACHIEVEMENT verde, ACTIVITY celeste, ANNOUNCEMENT azul).
- [x] La tipografía es Fredoka en títulos y Nunito en texto, cargadas vía `next/font`.
- [x] Los íconos (logo, nav, corazón, comentario, cámara, megáfono, logout) usan los mismos SVG inline (viewBox y `path`s) que el mockup.
- [x] No hay errores ni warnings en la consola del navegador.
- [x] `npx tsc --noEmit` pasa.
- [x] `npx eslint app components lib` pasa.
- [x] Una captura de `/` a 924×540 (viewport de `references/screenshots/feed.png`) coincide con el mockup en paleta, espaciados, radios e íconos, con el copy en inglés indicado en esta spec.

---

## Decisiones tomadas y descartadas

- **Sí:** solo visual; enlaces y botones sin acción (`href="#"`). No hay auth ni DB.
- **Sí:** copy de la UI en inglés (traducido del mockup original en español).
- **Sí:** identificadores de código en inglés (`PostKind`: `achievement` / `activity` / `announcement`), según la convención del repo.
- **Sí:** Tailwind con valores exactos (`bg-[#F6ECDF]`, `p-[20px]`) para respetar la convención del repo.
- **Sí:** componentes en `components/` y datos en `lib/feed-data.ts`.
- **Sí:** Fredoka + Nunito vía `next/font`.
- **Sí:** contenido del mockup hardcodeado, incluida la fecha "Tuesday, Jun 17", para máxima fidelidad.
- **Sí:** desktop-only fiel al mockup.
- **No:** responsive/mobile; queda para otra spec.
- **No:** interactividad (likes, comentarios, composer modal).
- **No:** navegación real a otras pantallas.
- **No:** imágenes reales; se usa el placeholder del mockup.

---

## Riesgos identificados

| Riesgo                                                        | Mitigación                                                                 |
| ------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Tailwind v4 no aplica colores con hex arbitrario              | Usar sintaxis `bg-[#F6ECDF]` y validar con `npm run build`.                |
| `next/font` con Fredoka/Nunito falla o agrega peso            | Subset `latin` y pesos necesarios; verificar `npm run build`.              |
| El bloque `prefers-color-scheme: dark` de `globals.css` altera los colores | Neutralizarlo y fijar fondo/texto en el contenedor de la página. |
| El lint global falla por `references/pantallas/support.js`    | Validar solo el código nuevo con `npx eslint app components lib`.          |

---

## Lo que **no** está en esta spec

- Autenticación/login, base de datos o persistencia.
- Otras pantallas (Children, Notices, My account, New post, Login, etc.).
- Responsive/mobile.
- Interactividad real.
- Imágenes reales.

Cada uno de esos puntos, si se implementa, va en su propia spec.
