# SPEC 04 — Alta de niño: modal desde el listado de Children

> **Estado:** Implementado
> **Depende de:** SPEC 02
> **Fecha:** 2026-11-29
> **Objetivo:** Abrir desde el botón "Add child" de `/children` un modal de registro de niño con los campos del mockup `agregar-nino.dc.html`, validación de campos obligatorios y cierre sin persistencia.

---

## Por qué existe esta spec

SPEC 02 implementó `/children` con un botón "Add child" inerte (`href="#"`) y el mockup `agregar-nino.dc.html` define el formulario como pantalla independiente. Esta spec integra ese formulario como popup sobre el listado, sin crear rutas ni introducir backend.

---

## Alcance

**Incluido:**

- `components/AddChildModal.tsx` como client component con el botón disparador, el estado `isOpen` y el modal.
- Reemplazar el `<a href="#">` de `app/children/page.tsx` por `<AddChildModal />`, manteniendo la página como server component.
- Overlay oscuro translúcido y tarjeta centrada: `max-width: 520px`, fondo `#FBF4EC`, borde `#ECE0D0`, radio 24px, sombra `0 20px 50px -24px rgba(63,54,46,.35)`.
- Header: "Cancel" (`#94887B`, 700, 15px), título "Add child" (Fredoka 600, 18px, `#3F362E`), "Save" (`#D9583C`, 800, 15px).
- Campos: `FULL NAME` (placeholder "E.g. Martina López"), `DATE OF BIRTH` ("dd/mm/yyyy"), `ROOM` (`<select>` con Sun, Moon y Stars; Sun por defecto), `ALLERGIES (TAGS)` ("E.g. Peanut, Lactose") y `MEDICAL NOTES` (textarea, "Instructions, medication, contacts…").
- Validación al presionar Guardar: nombre, fecha y sala obligatorios; la fecha debe cumplir `dd/mm/aaaa`. Mensaje "This field is required" por campo vacío y "Use the format dd/mm/yyyy" si el formato es inválido. Con errores el modal no cierra.
- Cierre sin guardar mediante Cancel, tecla Esc y clic en el overlay. Guardar válido cierra el modal sin modificar la lista ni recargar la página.
- `role="dialog"`, `aria-modal="true"`, labels asociados a cada control y foco inicial en el primer campo.
- Constantes de copy y salas en `lib/add-child-data.ts`.
- Estilo idéntico al mockup: colores, espaciados, radios, sombras, SVG inline y tipografías Fredoka/Nunito.

**Fuera de alcance (para futuras specs):**

- Agregar el niño al listado, localStorage, base de datos, auth ni envío real del formulario.
- Ruta `/children/new`, intercepting routes, parallel routes ni cambios en el router.
- Date picker nativo: la fecha es un input de texto con placeholder `dd/mm/yyyy`.
- Tags de alergias dinámicos: el campo es texto libre.
- Edición de niños, vinculación de padres ni búsqueda funcional.
- Responsive/mobile, dark mode ni imágenes reales.
- Cambios en `components/Sidebar.tsx`, `app/globals.css`, `app/layout.tsx` ni `lib/children-data.ts`.

---

## Modelo de datos

`lib/add-child-data.ts` concentra el copy y las opciones. No se introduce persistencia.

```ts
export const addChildData = {
  cancelLabel: "Cancel",
  title: "Add child",
  saveLabel: "Save",
  fullNameLabel: "FULL NAME",
  fullNamePlaceholder: "E.g. Martina López",
  birthDateLabel: "DATE OF BIRTH",
  birthDatePlaceholder: "dd/mm/yyyy",
  roomLabel: "ROOM",
  allergiesLabel: "ALLERGIES (TAGS)",
  allergiesPlaceholder: "E.g. Peanut, Lactose",
  notesLabel: "MEDICAL NOTES",
  notesPlaceholder: "Instructions, medication, contacts…",
  requiredMessage: "This field is required",
  dateFormatMessage: "Use the format dd/mm/yyyy",
} as const;

export const rooms = ["Sun", "Moon", "Stars"] as const;
export type Room = (typeof rooms)[number];
```

Estado local del formulario, sin salir del componente:

```ts
type AddChildFormState = {
  fullName: string;
  birthDate: string;
  room: Room;
  allergies: string;
  medicalNotes: string;
};

type AddChildErrors = Partial<Record<"fullName" | "birthDate" | "room", string>>;
```

La validación de fecha es solo de formato (`/^\d{2}\/\d{2}\/\d{4}$/`), sin comprobar que la fecha exista en el calendario.

**Tokens del mockup:**

- Tarjeta: `#FBF4EC`, borde `#ECE0D0`, radio 24px, sombra `0 20px 50px -24px rgba(63,54,46,.35)`, ancho máximo 520px.
- Header: padding `20px 26px`, borde inferior `#ECE0D0`. Cuerpo: padding `24px 26px`.
- Labels: 12px, weight 800, letter-spacing `.7px`, color `#94887B`, margin-bottom 8px.
- Inputs: padding `13px 16px`, radio 14px, borde `1.5px solid #EADFD0`, fondo `#fff`, font-size 15px, color `#3F362E`, margin-bottom 18px.
- Textarea: `min-height: 90px`, `resize: vertical`, line-height 1.5. Placeholder `#B6A99B`.
- Chevron del select: SVG 16×16, stroke `#B0A290`, stroke-width 2.2, `path d="m6 9 6 6 6-6"`.
- Cancel `#94887B`, Save `#D9583C`, título Fredoka; resto Nunito, heredadas sin cambios.

---

## Plan de implementación

1. Crear `lib/add-child-data.ts` con `addChildData`, `rooms` y `Room`. Verificación: `npx tsc --noEmit`.
2. Crear `components/AddChildModal.tsx` con `"use client"`: botón disparador, `isOpen`, overlay, `role="dialog"`, cierre por Cancel/Esc/backdrop y foco inicial. Verificación: `/children` renderiza sin errores y el botón abre y cierra el modal vacío.
3. Reemplazar el `<a href="#">` de `app/children/page.tsx` por `<AddChildModal />`, conservando la página como server component. Verificación: `/children` sigue en HTTP 200 y no hay navegación al abrir el modal.
4. Agregar los cinco campos, el `<select>` con `rooms` y los SVG del mockup. Verificación visual contra `agregar-nino.dc.html`.
5. Agregar la validación de nombre, fecha y sala, el formato `dd/mm/aaaa` y los mensajes por campo. Verificación manual de los tres casos de error.
6. Conectar Guardar: cierra solo si pasa la validación, sin modificar los 8 niños ni persistir. Verificación manual.
7. Ajuste fino: captura a 924×540 del modal abierto guardada en `.playwright-mcp/` y comparada contra `references/pantallas/agregar-nino.dc.html` (no existe screenshot propio de esa pantalla).
8. Verificación final: `npx tsc --noEmit`, `npx eslint app components lib` y `npm run build`.

---

## Criterios de aceptación

- [x] `npm run dev` levanta sin errores y `/children` devuelve HTTP 200 sin errores en consola.
- [x] El botón "Add child" abre un modal centrado con overlay; la ruta permanece `/children` y no hay navegación.
- [x] El modal muestra el header "Cancel" / "Add child" / "Save" y los cinco campos con sus labels y placeholders del mockup, en inglés y según `lib/add-child-data.ts`.
- [x] `ROOM` es un `<select>` con las opciones Sun, Moon y Stars, con Sun seleccionado por defecto.
- [x] Guardar con nombre y fecha vacíos muestra "This field is required" bajo ambos campos y el modal permanece abierto; con `room` vacío (estado no alcanzable desde el `<select>`) se muestra el mismo mensaje en `#add-child-room-error` según `components/AddChildModal.tsx:37-39`; la lista sigue con 8 niños.
- [x] Guardar con una fecha que no cumple `dd/mm/aaaa` muestra "Use the format dd/mm/yyyy" y el modal permanece abierto.
- [x] Guardar con los tres campos completos y la fecha con formato válido cierra el modal, sin agregar niños ni recargar la página.
- [x] Cancelar, la tecla Esc y el clic en el overlay cierran el modal sin modificar la lista.
- [x] Los estilos declarados en `components/AddChildModal.tsx` y los valores computados en el navegador coinciden con el mockup: tarjeta `#FBF4EC`, borde `#ECE0D0`, radio 24px, sombra `0 20px 50px -24px rgba(63,54,46,.35)`, max-width 520px; header padding `20px 26px`; cuerpo padding `24px 26px`; labels 12px/800/`#94887B`; inputs borde declarado `1.5px solid #EADFD0` (`components/AddChildModal.tsx:20`, con valor computado escalado por el DPR del navegador), radio 14px, padding `13px 16px`; textarea min-height 90px; placeholder `#B6A99B`.
- [x] El chevron del select usa el SVG inline del mockup con `path d="m6 9 6 6 6-6"`, stroke `#B0A290` y stroke-width 2.2.
- [x] La tipografía es Fredoka en el título y Nunito en el resto, heredada sin cambios de `app/layout.tsx` ni `app/globals.css`.
- [x] No hay cambios en `lib/children-data.ts`, `components/Sidebar.tsx`, `app/globals.css` ni `app/layout.tsx`.
- [x] `npx tsc --noEmit`, `npx eslint app components lib` y `npm run build` pasan.
- [x] Una captura a 924×540 del modal abierto, guardada en `.playwright-mcp/`, coincide con `references/pantallas/agregar-nino.dc.html` en paleta, radios, paddings y tipografías, salvo el copy en inglés, el overlay y el select funcional.

---

## Decisiones tomadas y descartadas

- **Sí:** modal con `useState` local en un client component, sin ruta nueva ni intercepting routes; decisión del usuario.
- **Sí:** copy en inglés para mantener consistencia con la app implementada en SPEC 02 y SPEC 03, aunque el mockup y AGENTS.md estén en español; decisión del usuario.
- **Sí:** Guardar solo visual, sin modificar la lista ni persistir; decisión del usuario, coherente con el resto de la app estática.
- **Sí:** `<select>` real con Sun, Moon y Stars; decisión del usuario.
- **Sí:** nombre, fecha y sala obligatorios y formato `dd/mm/aaaa`; decisión del usuario. No se valida la fecha contra el calendario.
- **Sí:** overlay `rgba(63,54,46,.45)` y texto de error `#D9583C`: valores derivados del mockup, que no los define.
- **No:** agregar el niño al listado, localStorage, backend ni envío de formulario.
- **No:** date picker nativo, por conservar el placeholder `dd/mm/yyyy` del mockup.
- **No:** `/children/new`, intercepting routes ni cambios en el router.
- **No:** responsive, dark mode ni cambios en globals.css, layout.tsx ni el Sidebar.

---

## Riesgos identificados

| Riesgo | Mitigación |
| --- | --- |
| `cacheComponents` puede rechazar estado en una página server | Mantener `app/children/page.tsx` como server component y aislar el estado en `components/AddChildModal.tsx` con `"use client"`. |
| Typed routes rechacen enlaces nuevos | No se crean rutas ni `href` dinámicos; verificar con `npx tsc --noEmit`. |
| El mockup es una página standalone y no define color de overlay | Derivar el overlay de la sombra del mockup y documentarlo en Decisiones. |
| No existe screenshot propio de `agregar-nino.dc.html` | Comparar la captura contra el HTML del mockup. |
| El lint global falla por `references/pantallas/support.js` | Ejecutar `npx eslint app components lib`. |

---

## Lo que **no** está en esta spec

- Alta real de niños, persistencia, localStorage ni backend.
- Rutas nuevas, intercepting routes ni navegación asociada al modal.
- Date picker, tags dinámicos ni validación calendario de la fecha.
- Edición de niños, vinculación de padres ni búsqueda funcional.
- Responsive/mobile, dark mode ni cambios en el Sidebar, `globals.css` o `layout.tsx`.

Cada uno de esos puntos, si se implementa, va en su propia spec.
