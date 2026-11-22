# SPEC 02 — Niños: listado y perfil estáticos de OpenDayCare

> **Estado:** Implemented
> **Depende de:** SPEC 01
> **Fecha:** 2026-11-21
> **Objetivo:** Implementar en `/children` y `/children/[id]` el listado y el perfil de los mockups con estilos idénticos, copy en inglés, datos hardcodeados y navegación real entre ambas pantallas.

---

## Por qué existe esta spec

La SPEC 01 fijó el lenguaje visual del Feed. Esta spec extiende ese mismo lenguaje al flujo de gestión de niños reutilizando el sidebar, los tokens de color y las tipografías ya existentes, sin introducir backend.

---

## Alcance

**Incluido:**

- `references/pantallas/ninos.dc.html` como `/children` (`app/children/page.tsx`).
- `references/pantallas/perfil-nino.dc.html` como `/children/[id]` (`app/children/[id]/page.tsx`), con `/children/mateo` como perfil completo.
- Adaptar `components/Sidebar.tsx` con prop `active: "feed" | "children"`, `next/link` en lugar de `<a href="#">`, y paso de `active="feed"` desde `app/page.tsx`.
- Componentes nuevos en `components/`: `ChildCard`, `ChildrenSearch`, `ChildProfileHeader`, `AllergyNote`, `ChildDetails`, `LinkedParents`.
- Datos hardcodeados y tipados en `lib/children-data.ts`: 8 niños del listado y el perfil de Mateo.
- Navegación real: tarjeta → `/children/<id>` y "Back to Children" → `/children`.
- `generateStaticParams()` con los 8 ids y `notFound()` para ids inexistentes.
- Estilo idéntico al mockup: colores, espaciados, radios, sombras, íconos SVG inline y tipografías Fredoka/Nunito.
- Copy visible en inglés, coherente con SPEC 01.

**Fuera de alcance (para futuras specs):**

- Autenticación, base de datos o persistencia.
- Búsqueda funcional: el input queda inerte.
- Acciones de "Add child", "Edit", "Day summary", "Link another parent" y logout.
- Navegación a Notices, My account o New post.
- Fotos reales, responsive/mobile y dark mode.

---

## Modelo de datos

`lib/children-data.ts` define la estructura y los datos. Identificadores de código y copy visible en inglés:

```ts
export type ParentStatus = "active" | "pending";

export type Parent = {
  id: string;
  name: string;
  initial: string;
  avatarBg: string;
  role: string;
  status: ParentStatus;
};

export type Child = {
  id: string;
  name: string;
  initial: string;
  age: number;
  avatarBg: string;
  avatarFg: string;
  allergyBadge?: string;
  linkedParentsLabel: string;
  allergyNote?: string;
  birthDate?: string;
  room?: string;
  admission?: string;
  parents?: Parent[];
};

export const children: Child[] = [ /* 8 entradas */ ];

export function getChildById(id: string): Child | undefined {
  return children.find((child) => child.id === id);
}
```

Los 8 ids: `mateo`, `sofia`, `benjamin`, `valentina`, `tomas`, `emma`, `lucas`, `olivia`. Solo Mateo tiene `allergyNote`, `birthDate`, `room`, `admission` y `parents` completos; los demás renderizan la misma estructura con los campos disponibles.

**Copy fijado (inglés):**

- Listado: `MANAGEMENT` / `Children` / `Add child` / `Search children…` / `SUN ROOM` / `8 children` / `3 years · 2 parents linked` / `2 years · no parents linked`.
- Badges: `PEANUT`, `LACTOSE`, `LINK`.
- Perfil: `Back to Children` / `Mateo Fernández` / `3 years · Sun Room` / `Edit` / `Allergies & notes` / `Peanut allergy. Avoid nuts. Keeps an inhaler in his backpack.` / `Date of birth` → `Mar 12, 2022` / `Room` → `Sun` / `Admission` → `Feb 2025` / `Day summary` / `LINKED PARENTS` / `Lucía Fernández · Mom · active` → `ACTIVE` / `Diego Fernández · Dad · invitation sent` → `PENDING` / `Link another parent`.

**Tokens del mockup:**

- Avatares: `#A9D9E8/#1F7A93`, `#F4B8CC/#C44A7A`, `#B9DEC4/#3E8B62`, `#F4DC8E/#9A7B1E`, `#C9B6E8/#7B5FC0`.
- Alerta: fondo `#FBDAD6`, ícono `#F4A8A0`, título `#C5413A`, texto `#B25249`.
- Badge `PEANUT`: `#FBD8CC/#D9684A`; `LACTOSE` y `LINK`: `#F9D2DE/#C56486`.
- Píldoras `ACTIVE`: `#CFEBD8/#3E9B6C`; `PENDING`: `#F7E7A6/#9A7B1E`.
- Botón oscuro `#3F362E`; CTA degradado `#F4977E` → `#EE8164`; tarjetas `#FFFDF9` con borde `#ECE0D0`.
- Radios: tarjetas de niños 18px, alerta y paneles 16px, inputs 14px.

---

## Plan de implementación

1. Crear `lib/children-data.ts` con los tipos, los 8 niños y `getChildById`. Verificación: `npx tsc --noEmit`.
2. Modificar `components/Sidebar.tsx`: prop `active`, `Link` de `next/link`, `href="/"` en logo, `/children` en Children, `href="#"` en Notices/My account/logout; actualizar `app/page.tsx` con `<Sidebar active="feed" />`.
3. Crear `components/ChildCard.tsx` con avatar, nombre, `age · linkedParentsLabel`, badge opcional y `Link href={`/children/${child.id}`}`.
4. Crear `components/ChildrenSearch.tsx` con el input inerte y `placeholder="Search children…"`.
5. Ensamblar `app/children/page.tsx`: flex sidebar + main (`max-width: 880px`), encabezado, buscador, divisor `SUN ROOM` y grilla de 2 columnas con `children.map(...)`.
6. Crear `components/ChildProfileHeader.tsx`, `AllergyNote.tsx`, `ChildDetails.tsx` y `LinkedParents.tsx` con el markup y los SVG del mockup.
7. Crear `app/children/[id]/page.tsx` con `PageProps<'/children/[id]'>`, `generateStaticParams()`, `notFound()` y el armado del perfil con `active="children"`.
8. Ajuste fino comparando capturas de `/children` y `/children/mateo` a 924×540 contra `references/screenshots/ninos2.png` y el HTML del perfil (guardar capturas en `.playwright-mcp/`).
9. Verificación final: `npx tsc --noEmit`, `npx eslint app components lib` y `npm run build`.

---

## Criterios de aceptación

- [x] `npm run dev` levanta sin errores y `/children` renderiza exactamente 8 tarjetas.
- [x] `/children/mateo` renderiza "Mateo Fernández", "3 years · Sun Room", la nota de alergias, las 3 filas de datos y los 2 padres vinculados.
- [x] El sidebar mide 248px, muestra "Children" activo en `/children` y `/children/mateo`, y "Feed" activo en `/`.
- [x] Todo el copy visible de ambas pantallas está en inglés y coincide con el listado de esta spec.
- [x] Hacer clic en una tarjeta navega a `/children/<id>` y "Back to Children" vuelve a `/children`.
- [x] Escribir en el buscador mantiene las 8 tarjetas y la ruta `/children`, y los controles Add child, Edit, Day summary, Link another parent y logout usan `href="#"` y no navegan a otra ruta.
- [x] Los badges muestran PEANUT con fondo `#FBD8CC` y texto `#D9684A`, y LACTOSE y LINK con fondo `#F9D2DE` y texto `#C56486`.
- [x] Las píldoras ACTIVE y PENDING usan `#CFEBD8/#3E9B6C` y `#F7E7A6/#9A7B1E`.
- [x] La tipografía es Fredoka en títulos y Nunito en texto, heredada de SPEC 01.
- [x] Los SVGs inline del logo, la navegación, la lupa, la flecha, la alerta, el logout y el signo más usan los mismos atributos `d` y `circle` que los mockups `ninos.dc.html` y `perfil-nino.dc.html`.
- [x] No hay errores ni warnings en la consola del navegador.
- [x] `npx tsc --noEmit`, `npx eslint app components lib` y `npm run build` pasan.
- [x] Las capturas a 924×540 de `/children` y `/children/mateo`, guardadas en `.playwright-mcp/`, coinciden con `references/screenshots/ninos2.png` y `perfil-nino.dc.html` en los valores computados de paleta (`#F6ECDF`, `#FFFDF9`, borde `#ECE0D0`), ancho de sidebar (248px), radios (18px en tarjetas y 16px en alerta y paneles), padding del contenido (`34px 40px 80px`) y gap de grilla (14px).

---

## Decisiones tomadas y descartadas

- **Sí:** copy en inglés para mantener consistencia con SPEC 01, aunque los mockups estén en español.
- **Sí:** rutas `/children` y `/children/[id]` por pedido explícito, con `generateStaticParams` para los 8 ids.
- **Sí:** adaptar el Sidebar compartido con una prop de ítem activo en vez de duplicarlo.
- **Sí:** datos hardcodeados en `lib/children-data.ts`, igual que `lib/feed-data.ts`.
- **Sí:** navegación real solo entre listado y perfil; los demás controles quedan inertes.
- **Sí:** Tailwind con valores hex arbitrarios, convención de SPEC 01.
- **No:** búsqueda funcional, formularios, auth, DB ni persistencia.
- **No:** responsive, dark mode ni páginas de Notices/My account.

---

## Riesgos identificados

| Riesgo | Mitigación |
| --- | --- |
| Typed routes rechacen `href` dinámicos | Usar template literals `` `/children/${child.id}` ``, validados por typed routes; verificar con `npx tsc --noEmit`. |
| `cacheComponents` exija `generateStaticParams` no vacío | Exportarlo con los 8 ids y `notFound()` para ids fuera de la lista. |
| El lint global falle por `references/pantallas/support.js` | Ejecutar `npx eslint app components lib`. |

---

## Lo que **no** está en esta spec

- Búsqueda funcional, formularios de alta/edición ni vinculación de padres.
- Autenticación, base de datos o persistencia.
- Otras pantallas (Notices, My account, New post, Login).
- Responsive/mobile, imágenes reales ni dark mode.
