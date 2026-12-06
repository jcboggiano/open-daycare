# SPEC 09 — Autenticación email/password y protección de rutas

> **Estado:** Approved
> **Depende de:** SPEC 03
> **Fecha:** 2026-12-06
> **Objetivo:** Implementar sign-in real con Supabase (email/password), logout y protección de rutas para que solo usuarios autenticados accedan a la app.

---

## Alcance 

**Incluido:**

- Login real en `/sign-in` con Server Action (`signInWithPassword`) usando `utils/supabase/server.ts`; formulario con `email` y `password`; redirección a `/` al éxito.
- Estados inline en `/sign-in`: `Email and password are required` (faltante) e `Invalid email or password` (credenciales inválidas o error de auth). Mensajes en inglés, sin revelar si el email existe.
- Logout real en `components/Sidebar.tsx`: acción/formulario que ejecuta `supabase.auth.signOut()` en servidor, cierra la sesión y redirige a `/sign-in`. Mantiene el nombre/rol hardcodeados del sidebar.
- Protección de rutas en `utils/supabase/middleware.ts` (invocado por `proxy.ts`): usuario no autenticado en cualquier ruta protegida → redirige a `/sign-in`; usuario autenticado en `/sign-in` o `/activate` → redirige a `/`. Se usa `supabase.auth.getUser()` (no `getSession()`).
- Rutas públicas: `/sign-in` y `/activate`. Rutas protegidas: todo lo demás (`/`, `/children`, `/children/[id]` y futuras). El `matcher` de `proxy.ts` mantiene la exclusión de `_next/static`, `_next/image`, `favicon.ico` y assets.
- Mantener `/activate` estática (sin auth real). “Forgot your password?” permanece inerte. Se preserva el copy/estilo de SPEC 03 salvo lo necesario para formulario y errores reales.

**Fuera de alcance (para futuras specs):**

- Activación real por invitación/token/consent, reset de password, signup, OAuth o lógica de roles en UI.
- Lectura de perfil desde `public.users` o nuevas políticas RLS para mostrar identidad real.
- Rate limiting, captcha, lockout o emails transaccionales.
- Tests automatizados nuevos.

---

## Modelo de datos 

No introduce tablas, columnas ni migraciones. Usa Supabase Auth (`auth.users`) ya existente. `public.users` no se consulta (RLS habilitado y sin políticas de lectura). No se hardcodean contraseñas; el formulario no precarga password (el email puede quedar vacío por defecto, no el valor mock).

---

## Plan de implementación

1. **Server Action de login** — crear `app/sign-in/actions.ts` (`"use server"`). Validar campos no vacíos; crear cliente server con `cookies()` + `utils/supabase/server.ts`; llamar `signInWithPassword({ email, password })`; en error retornar estado `{ error }`; en éxito `redirect("/")`. Verificación: `npx tsc --noEmit`.
2. **UI `/sign-in` real** — convertir `app/sign-in/page.tsx` en formulario que usa la action (con `useActionState` y un wrapper client si hace falta) manteniendo layout/estilos de SPEC 03. Inputs `name="email"` y `name="password"`, sin password precargado; mostrar error inline (`role="alert"`, color `#D9583C`) bajo el formulario; “Forgot your password?” sigue inerte; link a `/activate` intacto. Ajustar `components/AuthSubmitButton.tsx` o agregar botón submit equivalente para no romper `/activate` (que sigue usando link estático). Verificación manual: credencial inválida muestra error; campos vacíos muestra required.
3. **Logout** — crear acción de logout (p. ej. `app/auth/actions.ts` server action o handler dedicado) que ejecuta `signOut()` y redirige a `/sign-in`. En `components/Sidebar.tsx` reemplazar el `<Link href="#">` de logout por un `<form action=...><button>` con el mismo estilo/icono/`aria-label`. Verificación: click en logout lleva a `/sign-in` y la sesión queda cerrada.
4. **Protección de rutas** — actualizar `utils/supabase/middleware.ts`: obtener usuario con `getUser()`; definir `isAuthRoute = pathname === "/sign-in" || pathname === "/activate"`; si `!user && !isAuthRoute` redirigir a `/sign-in` (preservando cookies de `supabaseResponse`); si `user && isAuthRoute` redirigir a `/`. No tocar el matcher de `proxy.ts`. Verificación: anónimo en `/` o `/children` redirige a `/sign-in`; autenticado en `/sign-in` redirige a `/`.
5. **Verificación final** — flujo real contra Supabase: login con usuario de prueba entra a `/`; navegar a `/children`; logout vuelve a `/sign-in`; `/activate` accesible sin sesión. Correr `npx tsc --noEmit`, `npx eslint app components lib utils` y `npm run build`. (Nota: `npm run lint` global falla por `references/pantallas/support.js`, fuera de alcance.)

---

## Criterios de aceptación

- [x] `/sign-in` autentica con email/password reales contra Supabase y redirige a `/` en éxito.
- [x] Submit con campos vacíos muestra `Email and password are required`; un email registrado con contraseña incorrecta y un email no registrado muestran el mismo mensaje `Invalid email or password`.
- [x] Usuario no autenticado que visita `/`, `/children` o `/children/[id]` es redirigido a `/sign-in`.
- [x] Usuario autenticado que visita `/sign-in` o `/activate` es redirigido a `/`.
- [x] `/activate` sin sesión devuelve HTTP 200 y muestra el copy de `lib/auth-data.ts` (`Welcome to OpenDayCare`, `Mateo · Sun Room`, `7K4P9`, `lucia.fernandez@gmail.com`, `Activate my account`) con el fondo `#FBF4EC`, el CTA degradado `#F4977E`→`#EE8164` y el borde `#F2A78E` de CREATE PASSWORD definidos en SPEC 03.
- [x] El botón de logout en el sidebar cierra sesión y redirige a `/sign-in`; el nombre/rol del sidebar sigue hardcodeado.
- [x] “Forgot your password?” permanece inerte; no hay flujo de reset.
- [x] La protección usa `getUser()` en `proxy`/middleware (no `getSession()`); no se expone service role al cliente.
- [x] `npx tsc --noEmit`, `npx eslint app components lib utils` y `npm run build` pasan.

---

## Decisiones tomadas y descartadas

- **Sí:** Server Action + `signInWithPassword` en servidor (patrón SSR de Supabase; manejo correcto de cookies).
- **Sí:** protección en `utils/supabase/middleware.ts` + `proxy.ts` existente (convención `proxy` de Next 16).
- **Sí:** errores inline mínimos en inglés y mensaje genérico para credenciales inválidas.
- **Sí:** logout real; identidad de sidebar hardcodeada para evitar lectura de `public.users`/RLS en esta spec.
- **Sí:** `/activate` se mantiene estático; la activación real requiere flujo de invitación y queda fuera.
- **No:** activar cuenta real, reset password, signup, OAuth o perfil DB.
- **No:** políticas RLS nuevas o cambios de esquema.
- **No:** mostrar identidad real desde Auth/DB en el sidebar.

---

## Riesgos identificados

| Riesgo | Mitigación |
| --- | --- |
| Bucle de redirección o matcher mal configurado | Excluir `/sign-in` y `/activate` en la lógica; mantener matcher que ignora assets/_next; probar anónimo y autenticado. |
| Cookies no se persisten en Server Action | Usar `createServerClient` con `cookies()`/`setAll` ya implementado y `redirect()` desde la action. |
| `cacheComponents` + lectura de sesión en render | No leer sesión en páginas estáticas; la protección queda en proxy/middleware y el login/logout en boundaries de acción/form. |
| `/activate` sigue con CTA a `/` (ruta protegida) | Se mantiene fuera de alcance por ser pantalla estática de SPEC 03; se documenta como comportamiento conocido. |

---

## Lo que **no** está en esta spec

- Activación real de cuenta, invitaciones, reset de password, signup ni OAuth.
- Políticas RLS nuevas ni lectura de `public.users`.
- Identidad real en sidebar.
- Rate limiting, captcha, lockout o emails transaccionales.

Cada uno de esos puntos, si se implementa, va en su propia spec.
