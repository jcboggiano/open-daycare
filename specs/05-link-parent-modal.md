# SPEC 05 — Vincular padre: modal desde el perfil del niño

> **Estado:** Implemented
> **Depende de:** SPEC 02
> **Fecha:** 2026-12-04
> **Objetivo:** Abrir desde "Link another parent" en el perfil de un niño un modal de invitación con validación de nombre y email que se cierra sin persistencia.

---

## Por qué existe esta spec

SPEC 02 implementó `/children/[id]` con el enlace "Link another parent" inerte (`href="#"`) y el mockup `vincular-padre.dc.html` define el formulario como pantalla independiente. Esta spec integra ese formulario como popup sobre el perfil, sin crear rutas ni introducir backend.

---

## Alcance

**Incluido:**

- `components/LinkParentModal.tsx` como client component con el botón disparador, el estado `isOpen` y el modal.
- Actualizar `components/LinkedParents.tsx` para recibir `childName: string`, reemplazar el `<a href="#">` de "Link another parent" por `<LinkParentModal childName={childName} />` y conservar el render/estilos existentes de la lista.
- Actualizar `app/children/[id]/page.tsx` para pasar `childName={child.name}` a `LinkedParents`; la página sigue siendo server component.
- Overlay y tarjeta centrada: overlay `rgba(63,54,46,.45)`, tarjeta `max-width: 480px`, fondo `#FBF4EC`, borde `#ECE0D0`, radio 24px, sombra `0 20px 50px -24px rgba(63,54,46,.35)`.
- Header: título "Link a parent" (Fredoka 600, 18px, `#3F362E`) + subtítulo `to {childName}` (13px, `#A89A8B`), botón de cierre con ícono X (`#F0E6D8`, icono `#94887B`, 34x34, radio 10px), sin navegación.
- Banner informativo: caja `#E3ECFB`, radio 14px, padding `13px 16px`, icono info `#4E72C8` (20x20) y texto `#3F5694` 13.5px line-height 1.45. El texto usa el nombre real del niño: `We'll send an email with a code so they can activate their account. They will only see {childName}'s feed.`
- Campos: `PARENT NAME` (placeholder "E.g. Diego Fernández"), `EMAIL` (`type="email"`, placeholder "email@example.com"), `RELATIONSHIP` como tres botones segmentados (`Mom` / `Dad` / `Guardian`, `Mom` seleccionado por defecto).
- Bloque de código: tarjeta `#FBF1D6`, borde `1.5px dashed #E6D08A`, radio 16px, padding 18px, centrado; label `INVITATION CODE`; código de 5 caracteres alfanuméricos en mayúsculas generado al abrir el modal (Fredoka 600, 34px, letter-spacing 7px, `#8A7234`); texto `Expires in 7 days` (`#A88526`).
- CTA: "Send invitation" a ancho completo con ícono de envío, gradiente `linear-gradient(180deg,#F4977E,#EE8164)`, texto blanco 800 15.5px, radio 14px, sombra `0 10px 22px -8px rgba(238,129,100,.7)`.
- Validación al enviar: nombre y email obligatorios; email con formato básico (`/^[^\s@]+@[^\s@]+\.[^\s@]+$/`). Mensajes inline bajo el campo: "This field is required" y "Enter a valid email" (`#D9583C`, `role="alert"`). Con errores el modal no cierra.
- Cierre sin guardar mediante X, tecla Escape y clic en el overlay. Envío válido cierra el modal sin agregar/modificar padres, sin persistir y sin recargar la página.
- Al abrir: resetea formulario/errores, genera un código nuevo y enfoca el campo nombre.
- `role="dialog"`, `aria-modal="true"`, `aria-labelledby` en el título y labels asociados a cada control.
- Constantes de copy/opciones en `lib/link-parent-data.ts`.
- Estilo idéntico al mockup: colores, espaciados, radios, sombras, SVG inline y tipografías Fredoka/Nunito.

**Fuera de alcance (para futuras specs):**

- Envío real de email, backend, auth ni persistencia.
- Agregar el padre invitado a la lista (ni en memoria) ni modificar `lib/children-data.ts`.
- Rutas nuevas, intercepting/parallel routes ni deep links para abrir el modal.
- Editar/eliminar padres, reenviar invitaciones ni lógica real de vencimiento.
- Comportamiento del botón "Day summary" (sigue inerte).
- Responsive/mobile, dark mode ni imágenes reales.
- Cambios en `components/Sidebar.tsx`, `components/AddChildModal.tsx`, `app/globals.css` ni `app/layout.tsx`.

---

## Modelo de datos

`lib/link-parent-data.ts` concentra el copy y las opciones. No se introduce persistencia.

```ts
export const linkParentData = {
  triggerLabel: "Link another parent",
  title: "Link a parent",
  subtitlePrefix: "to",
  nameLabel: "PARENT NAME",
  namePlaceholder: "E.g. Diego Fernández",
  emailLabel: "EMAIL",
  emailPlaceholder: "email@example.com",
  relationshipLabel: "RELATIONSHIP",
  codeLabel: "INVITATION CODE",
  codeExpires: "Expires in 7 days",
  submitLabel: "Send invitation",
  infoMessage:
    "We'll send an email with a code so they can activate their account. They will only see {childName}'s feed.",
  requiredMessage: "This field is required",
  invalidEmailMessage: "Enter a valid email",
} as const;

export const relationships = ["Mom", "Dad", "Guardian"] as const;
export type Relationship = (typeof relationships)[number];

export function generateInviteCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 5; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}
```

Estado local del formulario, sin salir del componente:

```ts
type LinkParentFormState = {
  name: string;
  email: string;
  relationship: Relationship;
};

type LinkParentErrors = Partial<Record<"name" | "email", string>>;
```

El código de invitación se guarda en estado local (`code: string`) generado al abrir; no forma parte del estado validado del formulario. El mensaje del banner reemplaza `{childName}` por el prop real.

**Tokens del mockup:**

- Overlay: `rgba(63,54,46,.45)`.
- Tarjeta: `#FBF4EC`, borde `#ECE0D0`, radio 24px, sombra `0 20px 50px -24px rgba(63,54,46,.35)`, max-width 480px.
- Header: padding `20px 26px`, borde inferior `#ECE0D0`. Cuerpo: padding `22px 26px`.
- Cierre: 34x34, radio 10px, fondo `#F0E6D8`, icono `#94887B`.
- Labels: 12px, weight 800, letter-spacing `.7px`, color `#94887B`.
- Inputs: padding `13px 16px`, radio 14px, borde `1.5px solid #EADFD0`, fondo `#fff`, font-size 15px, color `#3F362E`, margin-bottom 18px.
- Relación activa: borde `#9FB8EC`, fondo `#CCD8F4`, color `#4E72C8`. Inactiva: borde `#ECE0D0`, fondo `#FFFDF9`, color `#6E6359`. Botones radio 999px, padding 11px, 800 14px.
- Banner: fondo `#E3ECFB`, radio 14px, texto `#3F5694`, icono `#4E72C8`.
- Código: fondo `#FBF1D6`, borde `1.5px dashed #E6D08A`, radio 16px; código Fredoka 600 34px tracking 7px `#8A7234`; vence `#A88526`.
- CTA: gradiente `#F4977E -> #EE8164`, radio 14px, sombra `0 10px 22px -8px rgba(238,129,100,.7)`.
- Error: `#D9583C`, 12px, bold.

---

## Plan de implementación

1. Crear `lib/link-parent-data.ts` con `linkParentData`, `relationships`, `Relationship` y `generateInviteCode()`. Verificación: `npx tsc --noEmit`.
2. Crear `components/LinkParentModal.tsx` con `"use client"`: trigger "Link another parent", `isOpen`, overlay, `role="dialog"`, cierre por X/Esc/backdrop, reset + código nuevo al abrir y foco inicial en nombre. Verificación: en un perfil el botón abre/cierra el modal vacío sin navegar.
3. Implementar la UI del modal: header (título/subtítulo/X), banner info con `{childName}`, campos nombre/email, selector de relación, bloque de código y CTA con los SVG del mockup. Verificación visual contra `references/pantallas/vincular-padre.dc.html`.
4. Agregar validación (nombre/email requeridos, formato email) y submit (cierra solo si es válido; no modifica datos). Verificación manual de los tres casos de error y del envío válido.
5. Actualizar `components/LinkedParents.tsx` para recibir `childName` y renderizar `<LinkParentModal childName={childName} />`; actualizar `app/children/[id]/page.tsx` para pasar `childName={child.name}`. Verificación: `/children/mateo` devuelve 200 y la página sigue siendo server component.
6. Ajuste fino: captura a 924x540 del modal abierto guardada en `.playwright-mcp/` y comparada contra `references/pantallas/vincular-padre.dc.html`.
7. Verificación final: `npx tsc --noEmit`, `npx eslint app components lib` y `npm run build`.

---

## Criterios de aceptación

- [x] `npm run dev` levanta sin errores y `/children/mateo` devuelve HTTP 200 sin errores en consola.
- [x] Al hacer clic en "Link another parent" se abre un modal centrado sobre el perfil; la URL permanece en `/children/mateo` y no hay navegación.
- [x] El modal muestra "Link a parent" y `to Mateo Fernández` para el perfil de Mateo, el banner info con el nombre del niño, los campos PARENT NAME/EMAIL/RELATIONSHIP, el bloque INVITATION CODE y el CTA "Send invitation".
- [x] `RELATIONSHIP` muestra Mom, Dad y Guardian; Mom aparece seleccionada por defecto y al elegir otra opción cambia el estilo activo/inactivo.
- [x] El código de invitación es un valor alfanumérico en mayúsculas de 5 caracteres generado al abrir el modal y se regenera al reabrir; se muestra "Expires in 7 days".
- [x] Enviar con nombre y email vacíos muestra "This field is required" bajo ambos campos y el modal permanece abierto.
- [x] Enviar con un email inválido muestra "Enter a valid email" y el modal permanece abierto.
- [x] Enviar con nombre y email válidos cierra el modal y no cambia la lista de padres vinculados, ni los datos de `lib/children-data.ts`, ni recarga la página.
- [x] Cerrar con X, Escape o clic en el overlay cierra el modal sin cambios; al reabrir el formulario y errores se resetean y el código es nuevo.
- [x] Los estilos coinciden con el mockup: overlay `rgba(63,54,46,.45)`; tarjeta `#FBF4EC` borde `#ECE0D0` radio 24px sombra `0 20px 50px -24px rgba(63,54,46,.35)` max-width 480px; labels 12px/800/`#94887B`; inputs borde `1.5px solid #EADFD0` radio 14px; banner `#E3ECFB`; bloque código `#FBF1D6` borde `#E6D08A` dashed; CTA gradiente `#F4977E -> #EE8164`.
- [x] La tipografía es Fredoka en el título y Nunito en el resto, heredada sin cambios de `app/layout.tsx` ni `app/globals.css`.
- [x] No hay cambios en `lib/children-data.ts`, `components/Sidebar.tsx`, `components/AddChildModal.tsx`, `app/globals.css` ni `app/layout.tsx`.
- [x] `npx tsc --noEmit`, `npx eslint app components lib` y `npm run build` pasan.
- [x] Existe una captura a 924x540 del modal abierto en `.playwright-mcp/link-parent-modal-924x540.png` y muestra la tarjeta centrada con los mismos colores (`#FBF4EC`, `#ECE0D0`, `#E3ECFB`, `#FBF1D6`, degradado `#F4977E`→`#EE8164`), radios (24px, 14px y 16px) y tipografías (Fredoka en título y código, Nunito en el resto) que `references/pantallas/vincular-padre.dc.html`, salvo el copy en inglés, el código generado y el overlay sobre el perfil.

---

## Decisiones tomadas y descartadas

- **Sí:** copy en inglés para mantener consistencia con SPEC 01-04 (`Link a parent`, `Send invitation`, `Mom/Dad/Guardian`), aunque el mockup y AGENTS.md estén en español.
- **Sí:** el envío válido solo cierra el modal; no se agrega el padre ni se persisten datos (coherente con el alcance estático y los datos de perfil actuales).
- **Sí:** código de invitación generado al abrir (5 caracteres alfanuméricos en mayúsculas) y regenerado al reabrir; "Expires in 7 days" es texto fijo sin lógica real.
- **Sí:** validación = nombre requerido + email requerido + formato básico de email; `Mom` seleccionado por defecto.
- **Sí:** patrón de interacción igual a `AddChildModal` (overlay, dialog a11y, X/Esc/backdrop, reset al abrir, autofocus). Sin ruta nueva.
- **Sí:** `components/LinkedParents.tsx` recibe `childName` y aloja el trigger cliente; `app/children/[id]/page.tsx` permanece como server component.
- **No:** envío real de invitación, backend, localStorage ni mutación de `lib/children-data.ts`.
- **No:** agregar el padre pendiente a la lista, estado en URL/deep link ni edición de padres existentes.
- **No:** comportamiento de "Day summary", responsive/mobile ni dark mode.

---

## Riesgos identificados

| Riesgo | Mitigación |
| --- | --- |
| Convertir el trigger dentro de `LinkedParents.tsx` en cliente se maneje mal | `LinkedParents.tsx` no usa APIs server-only; mantener props serializables (`Parent[]`, `string`) y verificar con `npx tsc --noEmit`/build. |
| El banner del mockup hardcodea "Mateo" | Renderizar `They will only see {childName}'s feed.` desde el prop para que coincida con el perfil actual. |
| El código generado hace no determinista la comparación visual | El criterio verifica estructura/estilos; el valor del código se valida como 5 caracteres alfanuméricos en mayúsculas. |
| El lint global falla por `references/pantallas/support.js` | Usar `npx eslint app components lib` como comando de verificación. |

---

## Lo que **no** está en esta spec

- Envío real de invitaciones, activación de cuenta, backend ni persistencia.
- Alta/actualización de padres vinculados en la lista ni en `lib/children-data.ts`.
- Rutas nuevas, estado en URL, ni edición/reenvío/eliminación de invitaciones.
- Comportamiento de "Day summary".
- Cambios responsive/mobile ni dark mode.

Cada uno de esos puntos, si se implementa, va en su propia spec.
