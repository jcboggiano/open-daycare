# SPEC 06 — Crear publicación: modal desde el sidebar y el feed

> **Estado:** Implemented
> **Depende de:** SPEC 01, SPEC 02
> **Fecha:** 2026-12-04
> **Objetivo:** Abrir un modal de "nueva publicación" desde el botón "New post" del sidebar y el composer del feed, con destinatario, tipo, descripción obligatoria y fotos estáticas, que se cierra sin persistir.

---

## Por qué existe esta spec

SPEC 01 implementó el feed con `ComposerPrompt` y el botón "New post" del `Sidebar` inertes (`href="#"`), y el mockup `crear-publicacion.dc.html` define el formulario como pantalla independiente. Esta spec integra ese formulario como popup reutilizable sobre cualquier pantalla que use el sidebar, sin crear rutas ni introducir backend.

---

## Alcance

**Incluido:**

- `lib/create-post-data.ts` con el copy, los siete tipos de publicación y los helpers de estado inicial.
- `components/CreatePostModal.tsx` como client component con `variant: "sidebar" | "composer"`, estado `isOpen` y modal.
- Reemplazar el `<Link href="#">New post</Link>` de `components/Sidebar.tsx` por `<CreatePostModal variant="sidebar" />`; `Sidebar.tsx` sigue siendo server component.
- Reemplazar el `<a href="#">` de `components/ComposerPrompt.tsx` por `<CreatePostModal variant="composer" />`.
- Overlay y tarjeta centrada: overlay `rgba(63,54,46,.45)`, tarjeta `max-width: 580px`, fondo `#FBF4EC`, borde `#ECE0D0`, radio 24px, sombra `0 20px 50px -24px rgba(63,54,46,.35)`.
- Overlay con scroll vertical y tarjeta centrada cuando el viewport es bajo (la tarjeta es más alta que 540px).
- Header: "Cancel" (`#94887B`, 700, 15px), título "New post" (Fredoka 600, 18px, `#3F362E`), "Post" (`#D9583C`, 800, 15px).
- Sección `TO`: píldoras de destinatario para los 3 primeros niños de `lib/children-data.ts` (Mateo, Sofía, Benjamín) con su inicial y colores de avatar, más "Whole room" sin avatar. Mateo seleccionado por defecto.
- Sección `TYPE`: siete píldoras (Meal, Nap, Activity, Achievement, Mood, Photo, Announcement) con los colores del mockup. Meal seleccionado por defecto.
- Sección `DESCRIPTION`: `<textarea>` `min-height: 120px`, placeholder "Tell us how today went…", vacío al abrir.
- Sección `PHOTOS`: miniatura estática 96x96 y tarjeta "Add" 96x96 con borde dashed e ícono `+`, ambas inertes.
- Validación al publicar: descripción obligatoria; mensaje "This field is required" bajo el textarea (`#D9583C`, `role="alert"`); con error el modal no cierra.
- Cierre sin guardar mediante Cancel, tecla Escape y clic en el overlay. Publicar válido cierra el modal sin agregar publicaciones al feed, sin persistir y sin recargar la página.
- Al abrir: resetea formulario/errores y enfoca el textarea de descripción.
- `role="dialog"`, `aria-modal="true"`, `aria-labelledby` en el título y labels/ids únicos vía `useId()`.
- Estilo idéntico al mockup: colores, espaciados, radios, sombras, SVG inline y tipografías Fredoka/Nunito.

**Fuera de alcance (para futuras specs):**

- Crear las páginas Avisos (`/notices`) y Mi cuenta (`/account`); el trigger del sidebar quedará disponible para ellas cuando existan.
- Agregar, editar o eliminar publicaciones del feed, en memoria o persistidas; comportamientos de los enlaces "Edit" de cada `PostCard`.
- Persistencia (localStorage, IndexedDB, backend), auth ni envío real.
- Selector de archivo, preview de imagen real, subida o borrado de fotos.
- Rutas nuevas, intercepting/parallel routes ni deep links para abrir el modal.
- Responsive/mobile, dark mode ni imágenes reales.
- Cambios en `lib/children-data.ts`, `lib/feed-data.ts`, `app/globals.css`, `app/layout.tsx`, `components/AddChildModal.tsx` ni `components/LinkParentModal.tsx`.

---

## Modelo de datos

`lib/create-post-data.ts` concentra el copy y las opciones. No se introduce persistencia.

```ts
export const createPostData = {
  triggerSidebarLabel: "New post",
  triggerComposerLabel: "Share a moment…",
  cancelLabel: "Cancel",
  title: "New post",
  submitLabel: "Post",
  audienceLabel: "TO",
  typeLabel: "TYPE",
  descriptionLabel: "DESCRIPTION",
  descriptionPlaceholder: "Tell us how today went…",
  photosLabel: "PHOTOS",
  addPhotoLabel: "Add",
  wholeRoomLabel: "Whole room",
  requiredMessage: "This field is required",
} as const;

export const postTypes = [
  { id: "meal", label: "Meal", badgeBg: "#9A7B1E", badgeFg: "#fff" },
  { id: "nap", label: "Nap", badgeBg: "#E7DCF6", badgeFg: "#7B5FC0" },
  { id: "activity", label: "Activity", badgeBg: "#2E89A6", badgeFg: "#fff" },
  { id: "achievement", label: "Achievement", badgeBg: "#CFEBD8", badgeFg: "#3E9B6C" },
  { id: "mood", label: "Mood", badgeBg: "#F9D2DE", badgeFg: "#C56486" },
  { id: "photo", label: "Photo", badgeBg: "#FBD8CC", badgeFg: "#D9684A" },
  { id: "announcement", label: "Announcement", badgeBg: "#CCD8F4", badgeFg: "#4E72C8" },
] as const;

export type PostTypeId = (typeof postTypes)[number]["id"];
```

Destinatarios derivados en el componente desde `children.slice(0, 3)` más `"whole-room"`. Estado local del formulario, sin salir del componente:

```ts
type CreatePostFormState = {
  audienceId: string; // child.id o "whole-room"
  typeId: PostTypeId;
  description: string;
};

type CreatePostErrors = Partial<Record<"description", string>>;

const initialFormState: CreatePostFormState = {
  audienceId: children[0].id,
  typeId: "meal",
  description: "",
};
```

**Tokens del mockup:**

- Overlay: `rgba(63,54,46,.45)`.
- Tarjeta: `#FBF4EC`, borde `#ECE0D0`, radio 24px, sombra `0 20px 50px -24px rgba(63,54,46,.35)`, max-width 580px.
- Header: padding `20px 26px`, borde inferior `#ECE0D0`. Cuerpo: padding `24px 26px`.
- Labels: 12px, weight 800, letter-spacing `.7px`, color `#94887B`, margin-bottom 10px.
- Píldora de destinatario: radio 999px, padding `6px 14px 6px 6px`, 700 14px. Activa: borde/fondo `#3F362E`, texto blanco. Inactiva: borde `1.5px solid #ECE0D0`, fondo `#FFFDF9`, texto `#6E6359`. Avatar 26x26, Fredoka 600 13px. "Whole room": padding `6px 16px`, sin avatar.
- Píldora de tipo: radio 999px, padding `8px 16px`, 800 13.5px, colores por tipo de `postTypes`. Seleccionada con `box-shadow: 0 0 0 2px #3F362E`.
- Textarea: padding `14px 16px`, radio 14px, borde `1.5px solid #EADFD0`, fondo `#fff`, 15px, line-height 1.5, `min-height: 120px`, `resize: vertical`.
- Fotos: 96x96, radio 14px. Miniatura: fondo `#F4ECE1`, borde `#ECE0D0`, ícono `#CBB89F`. Tile "Add": borde `1.5px dashed #DBCDBA`, fondo `#F4ECE1`, ícono `#C5503A`, label 12px `#B0A290`.
- Error: `#D9583C`, 12px, bold.

---

## Plan de implementación

1. Crear `lib/create-post-data.ts` con `createPostData`, `postTypes` y `PostTypeId`. Verificación: `npx tsc --noEmit`.
2. Crear `components/CreatePostModal.tsx` con `"use client"`: trigger según `variant`, `isOpen`, overlay con scroll, `role="dialog"`, cierre por Cancel/Esc/backdrop, reset + foco en descripción al abrir, ids con `useId()`. Verificación: el trigger del sidebar abre y cierra el modal vacío sin navegar.
3. Implementar la UI: header, píldoras `TO` derivadas de `children.slice(0, 3)` + "Whole room", píldoras `TYPE` desde `postTypes`, textarea `DESCRIPTION` y bloque `PHOTOS` con los SVG del mockup. Verificación visual contra `references/pantallas/crear-publicacion.dc.html`.
4. Agregar validación de descripción obligatoria y submit (cierra solo si es válido; no modifica el feed). Verificación manual del error y del cierre válido.
5. Reemplazar el enlace "New post" de `components/Sidebar.tsx` por `<CreatePostModal variant="sidebar" />`; conservar `Sidebar` como server component. Verificación: `/`, `/children` y `/children/mateo` devuelven 200 y abren el modal.
6. Reemplazar el enlace de `components/ComposerPrompt.tsx` por `<CreatePostModal variant="composer" />`. Verificación: en `/` el composer abre el modal y la URL no cambia.
7. Ajuste fino: captura a 924x540 del modal abierto guardada en `.playwright-mcp/` y comparada contra `references/pantallas/crear-publicacion.dc.html`.
8. Verificación final: `npx tsc --noEmit`, `npx eslint app components lib` y `npm run build`.

---

## Criterios de aceptación

- [x] `npm run dev` levanta sin errores y `/`, `/children` y `/children/mateo` devuelven HTTP 200 sin errores en consola.
- [x] En `/`, `/children` y `/children/mateo`, el botón "New post" del sidebar abre un diálogo con la tarjeta centrada en el viewport; la URL no cambia y no hay navegación.
- [x] En `/`, el composer "Share a moment…" abre un diálogo con el título "New post" y las mismas secciones que el trigger del sidebar, y la URL permanece en `/`.
- [x] El modal muestra el header "Cancel" / "New post" / "Post" y las secciones `TO`, `TYPE`, `DESCRIPTION`, `PHOTOS` en inglés según `lib/create-post-data.ts`.
- [x] `TO` muestra Mateo, Sofía, Benjamín y "Whole room"; Mateo aparece seleccionado por defecto y al elegir otro cambia su `aria-pressed` y los colores de borde, fondo y texto entre activo e inactivo.
- [x] `TYPE` muestra Meal, Nap, Activity, Achievement, Mood, Photo y Announcement; Meal aparece seleccionado por defecto y cada píldora usa los colores de `postTypes`.
- [x] Publicar con la descripción vacía muestra "This field is required" bajo el textarea y el modal permanece abierto.
- [x] Publicar con descripción no vacía cierra el modal, no agrega publicaciones al feed y no recarga la página.
- [x] Cancelar, la tecla Escape y el clic en el overlay cierran el modal sin modificar el feed ni la URL; al reabrir, el textarea está vacío, no hay errores y Mateo y Meal vuelven a estar seleccionados.
- [x] Al abrir, el foco está en el textarea de descripción.
- [x] Los estilos coinciden con el mockup: overlay `rgba(63,54,46,.45)`; tarjeta `#FBF4EC` borde `#ECE0D0` radio 24px sombra `0 20px 50px -24px rgba(63,54,46,.35)` max-width 580px; header padding `20px 26px`; cuerpo padding `24px 26px`; labels 12px/800/`#94887B`; textarea borde `1.5px solid #EADFD0` radio 14px min-height 120px; miniaturas de fotos 96x96 radio 14px.
- [x] El modal tiene `role="dialog"`, `aria-modal="true"`, `aria-labelledby` en el título y el textarea con label/`aria-describedby` cuando hay error.
- [x] La tipografía es Fredoka en el título y Nunito en el resto, heredada sin cambios de `app/layout.tsx` ni `app/globals.css`.
- [x] No hay cambios en `lib/children-data.ts`, `lib/feed-data.ts`, `components/AddChildModal.tsx`, `components/LinkParentModal.tsx`, `app/globals.css` ni `app/layout.tsx`.
- [x] `npx tsc --noEmit`, `npx eslint app components lib` y `npm run build` pasan.
- [x] Existe una captura a 924x540 del modal abierto en `.playwright-mcp/create-post-modal-924x540.png` y muestra la tarjeta con los colores (`#FBF4EC`, `#ECE0D0`, `#3F362E`, `#94887B`, `#D9583C`), radios (24px, 14px, 999px) y tipografías (Fredoka en el título, Nunito en el resto) del mockup, salvo el copy en inglés y el overlay sobre la pantalla.

---

## Decisiones tomadas y descartadas

- **Sí:** un único `CreatePostModal` con `variant: "sidebar" | "composer"` para reutilizar el modal en dos disparadores con markup distinto.
- **Sí:** el trigger del sidebar cubre todas las páginas existentes y quedará disponible para Avisos/Mi cuenta cuando se creen; no se crean esas páginas en esta spec.
- **Sí:** copy en inglés para mantener consistencia con SPEC 01–05, aunque el mockup y AGENTS.md estén en español.
- **Sí:** destinatarios derivados de los 3 primeros niños de `lib/children-data.ts` + "Whole room", igual que el mockup pero leyendo datos reales.
- **Sí:** descripción obligatoria; destinatario y tipo con valor por defecto (Mateo y Meal); publicar solo cierra el modal sin mutar el feed ni persistir.
- **Sí:** bloque de fotos estático con miniatura placeholder y "Add" inerte; no hay selector de archivo.
- **Sí:** el textarea arranca vacío en vez de precargar el texto de ejemplo del mockup, para un formulario real.
- **Sí:** estado de selección de `TYPE` con anillo `box-shadow: 0 0 0 2px #3F362E`, porque el mockup no define un estado seleccionado explícito.
- **Sí:** overlay con scroll vertical para que el modal (más alto que 540px) siga siendo usable.
- **No:** agregar/editar/eliminar publicaciones, persistencia, backend ni auth.
- **No:** comportamiento de los enlaces "Edit" de `PostCard` ni de las páginas Avisos/Mi cuenta.
- **No:** selector/preview de imágenes, rutas nuevas, responsive/mobile ni dark mode.

---

## Riesgos identificados

| Riesgo | Mitigación |
| --- | --- |
| `Sidebar.tsx` y `ComposerPrompt.tsx` importan un client component | Es un patrón válido en App Router; mantener las páginas y `Sidebar` como server components y verificar con `npx tsc --noEmit`/build. |
| Hay dos instancias de `CreatePostModal` en `/` (sidebar + composer) | Cada una maneja su propio `isOpen`; el markup del modal solo se renderiza abierto y los ids usan `useId()`. |
| La tarjeta es más alta que un viewport de 540px | Overlay con `overflow-y-auto` y tarjeta centrada; la captura compara colores/estructura, no el alto completo. |
| El mockup hardcodea nombres y texto de ejemplo | Destinatarios desde `lib/children-data.ts` y textarea vacío; se documenta como decisión. |
| El lint global falla por `references/pantallas/support.js` | Usar `npx eslint app components lib` como comando de verificación. |

---

## Lo que **no** está en esta spec

- Agregar, editar o eliminar publicaciones del feed; persistencia, localStorage ni backend.
- Páginas Avisos y Mi cuenta, y el comportamiento de los enlaces "Edit".
- Selector de archivo, preview o subida de fotos.
- Rutas nuevas, deep links ni intercepting routes.
- Responsive/mobile, dark mode ni cambios en `globals.css`, `layout.tsx`, `children-data.ts` o `feed-data.ts`.

Cada uno de esos puntos, si se implementa, va en su propia spec.
