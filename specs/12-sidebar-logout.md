# SPEC 12 — Cierre de sesión desde el sidebar

> **Estado:** Implemented
> **Depende de:** SPEC 03
> **Fecha:** 2026-12-14
> **Objetivo:** Hacer funcional el ícono de cerrar sesión del `Sidebar` conectándolo al `POST /auth/signout` existente, sin restricción de rol.

---

## Por qué existe esta spec

El route handler `app/auth/signout/route.ts` ya cierra la sesión y redirige a `/sign-in`, pero el ícono del `Sidebar` sigue siendo un `<Link href="#">` inerte (`components/Sidebar.tsx:132`). Cerrar sesión es hoy imposible desde la UI.

SPEC 09 (Approved) describe el mismo cambio en su paso 6 dentro de un alcance más grande (auth, roles, middleware, `/forbidden`). Esta spec lo saca como unidad propia para poder implementarlo contra el código actual, sin esperar a SPEC 09 y sin dependencia dura de ella.

---

## Alcance

**Incluido:**

- Reemplazar en `components/Sidebar.tsx` el `<Link href="#">` del ícono de logout (líneas 132-150) por un `<form action="/auth/signout" method="post">` con un `<button type="submit">`.
- Conservar exactamente las clases, el `<svg>` y los atributos `title` / `aria-label` (`Log out`) del mockup.
- Reutilizar el handler `POST /auth/signout` (`app/auth/signout/route.ts`) tal como está: `supabase.auth.signOut()` + redirect 303 a `/sign-in`.
- El logout funciona para cualquier usuario autenticado (staff, admin o parent): ni el botón ni el handler dependen del rol.
- Sin diálogo de confirmación: un clic cierra la sesión y redirige.

**Fuera de alcance (para futuras specs):**

- Modal o prompt de confirmación.
- Manejo de error si `signOut()` falla, y cierre de sesión en todas las pestañas.
- Cambios en `app/auth/signout/route.ts`, en el middleware, en los roles o en `/forbidden`.
- Protección de rutas: redirigir a `/sign-in` al visitar `/`, `/children` o `/children/[id]` sin sesión (queda para SPEC 09).
- UI de familia (`familia-feed`, `familia-cuenta`) y su propio logout.
- La pantalla `mi-cuenta` y su botón "Cerrar sesión" del mockup.
- Identidad real en el sidebar (sigue `Caro Giménez` hardcodeado).
- Tests automatizados nuevos.

---

## Modelo de datos

No se introducen estructuras nuevas. El logout solo invoca `supabase.auth.signOut()`, que borra las cookies de sesión gestionadas por Supabase (`@supabase/ssr`) y redirige a `/sign-in`. No hay estado propio que persistir.

---

## Plan de implementación

1. **Wirear el botón** — en `components/Sidebar.tsx`, sustituir el `<Link href="#" title="Log out" aria-label="Log out" ...>` por un `<form action="/auth/signout" method="post" className="shrink-0">` que contenga un `<button type="submit" title="Log out" aria-label="Log out">` con las mismas clases (`w-8 h-8 rounded-[10px] bg-[#F6ECDF] text-[#94887B] flex items-center justify-center`) y el mismo `<svg>`. Verificación: el ícono se ve idéntico en `/`.
2. **Typecheck** — `npx tsc --noEmit` pasa (el `action` es una ruta string, no un typed route de `next/link`). Verificación: sin errores.
3. **Prueba manual del flujo** — con `staff.test` logueado, hacer clic en el ícono: se envía `POST /auth/signout` y se llega a `/sign-in`. Verificación: sesión cerrada. (Que las rutas privadas redirijan a `/sign-in` sin sesión queda fuera de alcance; ver SPEC 09.)
4. **Verificación final** — `npx eslint app components` y `npm run build` pasan.

---

## Criterios de aceptación

- [x] El ícono de logout del `Sidebar` es un `<button type="submit">` dentro de un `<form action="/auth/signout" method="post">`.
- [x] El botón conserva las clases del mockup (`bg-[#F6ECDF]`, `text-[#94887B]`, 32×32, `rounded-[10px]`) y el mismo `<svg>` de logout.
- [x] El botón mantiene `title="Log out"` y `aria-label="Log out"`.
- [x] Un clic estando autenticado envía `POST /auth/signout`, cierra la sesión de Supabase y redirige a `/sign-in`.
- [x] No aparece ningún diálogo de confirmación al cerrar sesión.
- [x] El logout no condiciona por rol: ni el botón ni `app/auth/signout/route.ts` verifican `role` o `status`.
- [x] No se agrega JavaScript de cliente ni hooks para el logout (form nativo).
- [x] `app/auth/signout/route.ts` no se modifica.
- [x] `npx tsc --noEmit`, `npx eslint app components` y `npm run build` pasan.

---

## Decisiones tomadas y descartadas

- **Sí:** spec nueva y focalizada en el logout; mantiene SPEC 09 sin reescribir.
- **Sí:** reutilizar el handler `POST /auth/signout` existente; no se crea ruta nueva.
- **Sí:** form HTML nativo (`<form method="post">`), sin componente de cliente; coherente con que el logout no necesita estado.
- **Sí:** único punto de entrada es el ícono del `Sidebar`.
- **Sí:** cierre de sesión directo, sin confirmación.
- **Sí:** logout sin restricción de rol; el Sidebar solo lo ven las pantallas de staff, pero el botón y el handler no filtran por rol.
- **Sí:** sin dependencia dura de SPEC 09; se implementa contra el código actual. Si SPEC 09 llega después, reemplaza el mismo link por un cambio equivalente.
- **No:** modal de confirmación.
- **No:** manejo de error de `signOut()` ni logout multi-pestaña.
- **No:** UI de familia, pantalla `mi-cuenta`, identidad real en sidebar ni tests automatizados.

---

## Riesgos identificados

| Riesgo | Mitigación |
| --- | --- |
| Solapamiento con SPEC 09 (paso 6) | Quien implemente segundo encuentra el cambio ya hecho; el resultado es el mismo. |
| Typed routes podrían tipar el `action` del form | `action` es un string de ruta válida; validar con `npx tsc --noEmit`. |
| El lint global falla por `references/pantallas/support.js` | Ejecutar `npx eslint app components`. |
| El redirect no limpia la sesión por RLS/cookies | El handler ya usa `createClient` con cookies; verificar que el flujo llegue a `/sign-in` con las cookies borradas. |
| Las rutas privadas no redirigen sin sesión | Fuera de alcance de esta spec; se cubre en SPEC 09 (middleware/auth). |

---

## Lo que **no** está en esta spec

- Modal de confirmación.
- Manejo de errores ni logout en todas las pestañas.
- Cambios en el route handler, middleware, roles o `/forbidden`.
- Protección de rutas (redirect a `/sign-in` sin sesión).
- UI de familia, pantalla `mi-cuenta` o su botón de cerrar sesión.
- Identidad real en el sidebar.
- Tests automatizados nuevos.

Cada uno de esos puntos, si se implementa, va en su propia spec.
