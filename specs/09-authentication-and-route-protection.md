# SPEC 09 — Autenticación email/password, roles y protección de rutas

> **Estado:** Implemented
> **Depende de:** SPEC 03, SPEC 08, SPEC 11
> **Fecha:** 2026-12-14
> **Objetivo:** Completar el login real email/password contra Supabase y proteger rutas por sesión y rol (staff/admin) con RLS self-select, perfiles de prueba y pantalla 403.

---

## Por qué existe esta spec

La versión anterior de SPEC 09 quedó Approved, pero la implementación es parcial: el login real ya existe en `app/sign-in/actions.ts` y el logout en `app/auth/signout/route.ts`, mientras que `utils/supabase/middleware.ts` solo refresca la sesión y el sidebar sigue con un link inerte.

Además, el alcance ahora incluye roles. La base real tiene `public.users` con 0 filas, RLS activo y 0 políticas, así que ni siquiera se puede leer el rol propio. Esta spec cierra ese hueco y protege la app de verdad.

---

## Alcance

**Incluido:**

- Login real en `/sign-in` con `signInWithPassword` (ya implementado en `app/sign-in/actions.ts` y `components/SignInForm.tsx`); se conserva y se verifica, sin reescribir salvo ajustes necesarios.
- Logout real desde `components/Sidebar.tsx` con `POST /auth/signout` (route handler existente), preservando estilo, ícono y `aria-label`.
- Protección en `utils/supabase/middleware.ts` (invocado por `proxy.ts`) usando `supabase.auth.getUser()`.
- Rutas públicas: `/sign-in` y `/activate`. Ruta especial: `/forbidden`. Todo lo demás es protegido (`/`, `/children`, `/children/[id]` y futuras).
- Autorización por rol: solo `staff` y `admin` con `status = active` acceden a rutas protegidas.
- Usuario `parent`, `status = pending` o sin fila en `public.users` → `/forbidden`.
- Migración con política RLS self-select en `public.users` y `grant select` a `authenticated`.
- Migración idempotente que re-siembra los perfiles de `staff.test` y `admin.test` en «Guardería La Tortuga».
- Usuario de prueba `parent.test@opendaycare.local` con perfil `parent` para verificar el rechazo.
- Página `/forbidden` con copy en inglés y estilo coherente con las pantallas de auth.
- Variables `TEST_PARENT_EMAIL` y `TEST_PARENT_PASSWORD` en `.env` (gitignored).
- Identidad del sidebar sigue hardcodeada (Caro Giménez).
- `/activate` sigue siendo estática y pública.

**Fuera de alcance (para futuras specs):**

- UI de familia (`familia-feed`) o cualquier pantalla específica para `parent`.
- Mostrar identidad real desde Auth o `public.users` en el sidebar.
- Signup, activación real por invitación, reset de password y OAuth.
- Administración de roles o cambio de rol desde la app.
- Roles en `app_metadata` / custom access token hook.
- Rate limiting, captcha, lockout o emails transaccionales.
- Tests automatizados nuevos.

---

## Modelo de datos

No se agregan tablas ni columnas. Se usa `public.users` de SPEC 08 (`id`, `daycare_id`, `role`, `status`, `full_name`) y `auth.users`.

**Migración `users_select_own_policy`:**

```sql
grant select on public.users to authenticated;

create policy users_select_own on public.users
for select to authenticated
using (auth.uid() = id);
```

**Migración `reseed_users_profiles`:**

```sql
insert into public.users (id, daycare_id, role, full_name)
select
  u.id,
  d.id,
  t.role::public.user_role,
  coalesce(u.raw_user_meta_data->>'full_name', u.email)
from (values
  ('staff.test@opendaycare.local', 'staff'),
  ('admin.test@opendaycare.local', 'admin')
) as t(email, role)
join auth.users u on u.email = t.email
join public.daycares d on d.name = 'Guardería La Tortuga'
on conflict (id) do nothing;
```

**Usuario `parent.test` (fuera de migración, con `execute_sql`):**

- `auth.users`: `instance_id = '00000000-0000-0000-0000-000000000000'`, `aud = 'authenticated'`, `role = 'authenticated'`, `email_confirmed_at = now()`, `raw_app_meta_data = {"provider":"email","providers":["email"]}`, `raw_user_meta_data = {"full_name":"Parent Test"}`, `encrypted_password = extensions.crypt(<TEST_PARENT_PASSWORD>, extensions.gen_salt('bf', 10))`.
- `auth.identities`: `provider = 'email'`, `provider_id = id del usuario`, `identity_data` con `sub` y `email`.
- `public.users`: `role = 'parent'`, `status = 'active'`, `daycare_id` de «Guardería La Tortuga», `full_name = 'Parent Test'`.

Convenciones:

- La contraseña no se escribe en esta spec: se toma de `.env` (`TEST_PARENT_PASSWORD`).
- El perfil se resuelve por email y por nombre de guardería, sin UUIDs hardcodeados.
- `status` y `role` se leen de `public.users`; `auth.users` solo aporta la sesión.

---

## Plan de implementación

1. **Política RLS self-select** — aplicar `apply_migration` con nombre `users_select_own_policy` y el SQL del modelo de datos. Verificación: `pg_policies` muestra 1 política `SELECT` para `authenticated` con `qual = (auth.uid() = id)`.
2. **Re-siembra de perfiles** — aplicar `apply_migration` con nombre `reseed_users_profiles`. Verificación: `select count(*) from public.users = 2` y roles `staff`/`admin` con la guardería correcta.
3. **Usuario parent de prueba** — crear `auth.users` + `auth.identities` + `public.users` con `execute_sql` y la contraseña de `.env`; agregar `TEST_PARENT_EMAIL`/`TEST_PARENT_PASSWORD` a `.env`. Verificación: `POST /auth/v1/token?grant_type=password` autentica y `public.users` tiene 3 filas.
4. **Página `/forbidden`** — crear `app/forbidden/page.tsx` con `AuthBrand`, título `Access denied`, mensaje y formulario `POST /auth/signout` con botón de volver a iniciar sesión. Verificación: `npx tsc --noEmit` y la página renderiza.
5. **Protección en middleware** — actualizar `utils/supabase/middleware.ts`: tras `getUser()`, si no hay usuario y la ruta no es pública, redirigir a `/sign-in`; si hay usuario, consultar `public.users` (`role`, `status`) y decidir. Reglas: autorizado = fila existente, `status = 'active'` y `role in ('staff','admin')`; no autorizado en ruta distinta de `/forbidden` → `/forbidden`; autorizado en ruta pública o `/forbidden` → `/`. Copiar cookies de `supabaseResponse` en cada redirect con `cookies.setAll(...)`. Verificación: anónimo en `/` va a `/sign-in`; staff entra a `/`; parent va a `/forbidden`.
6. **Logout real en sidebar** — reemplazar el `<Link href="#">` de `components/Sidebar.tsx` por `<form action="/auth/signout" method="post">` con `<button>` que conserve clases, ícono y `aria-label`. Verificación: click cierra sesión y llega a `/sign-in`.
7. **Verificación final** — flujo real contra Supabase con staff, admin y parent; correr `npx tsc --noEmit`, `npx eslint app components lib utils` y `npm run build`.

---

## Criterios de aceptación

- [x] `staff.test` inicia sesión en `/sign-in` y accede a `/`, `/children` y `/children/[id]`.
- [x] `admin.test` inicia sesión y accede a las mismas rutas protegidas.
- [x] `parent.test` inicia sesión y es redirigido a `/forbidden` al intentar `/`.
- [x] Un usuario con `status = pending` o sin fila en `public.users` es redirigido a `/forbidden`.
- [x] Un usuario anónimo que visita `/`, `/children`, `/children/[id]` o `/forbidden` es redirigido a `/sign-in`.
- [x] Un usuario `staff`/`admin` autenticado que visita `/sign-in` o `/activate` es redirigido a `/`.
- [x] Un usuario `parent` autenticado que visita `/sign-in` o `/activate` es redirigido a `/forbidden`.
- [x] `/forbidden` se muestra a usuarios autenticados sin permiso y su botón hace `POST /auth/signout`, cierra la sesión y redirige a `/sign-in`.
- [x] La protección usa `getUser()` y nunca `getSession()`; no se usa service role en el cliente.
- [x] La política `users_select_own` existe y `public.users` tiene `grant select` para `authenticated`.
- [x] `public.users` tiene exactamente 3 filas: `staff`, `admin` y `parent`, todas en «Guardería La Tortuga».
- [x] El botón de logout del sidebar hace `POST /auth/signout`, cierra la sesión y redirige a `/sign-in`.
- [x] `/activate` sigue siendo pública y conserva su UI/copy estático de SPEC 03.
- [x] El sidebar sigue mostrando `Caro Giménez` hardcodeado.
- [x] Los redirects del middleware preservan las cookies de sesión y no producen bucles.
- [x] `.env` contiene `TEST_PARENT_EMAIL` y `TEST_PARENT_PASSWORD`, y `git check-ignore .env` confirma que está ignorado.
- [x] `npx tsc --noEmit`, `npx eslint app components lib utils` y `npm run build` pasan.

---

## Decisiones tomadas y descartadas

- **Sí:** actualizar SPEC 09 en lugar de crear una spec nueva; el feature es el mismo y ya estaba Approved.
- **Sí:** roles reales (`staff`, `admin`, `parent`) leyendo `public.users` desde el proxy con un lookup por PK.
- **Sí:** RLS self-select (`auth.uid() = id`) más `grant select` a `authenticated`; es el mínimo necesario para leer el perfil propio.
- **Sí:** re-sembrar los perfiles en esta spec; sin filas en `public.users` la autorización por rol no puede funcionar.
- **Sí:** `parent.test` como cuenta real para verificar el rechazo de punta a punta.
- **Sí:** `/forbidden` para autenticados sin permiso; `/sign-in` para anónimos.
- **Sí:** redirect de usuario autorizado que entra a `/sign-in`, `/activate` o `/forbidden` hacia `/`.
- **Sí:** copiar cookies de `supabaseResponse` en cada redirect para no perder la sesión.
- **No:** rol en `app_metadata` ni custom access token hook; agrega configuración y no es necesario para este alcance.
- **No:** UI de familia, identidad real en sidebar, signup, reset, OAuth ni administración de roles.
- **No:** lógica de autorización en cada página o layout; se centraliza en el proxy.
- **No:** tests automatizados nuevos; la verificación es manual y con build.

---

## Riesgos identificados

| Riesgo | Mitigación |
| --- | --- |
| Consulta a `public.users` en cada request agrega latencia | Es un lookup por PK indexada de una sola fila. |
| RLS mal configurada bloquea la lectura del perfil | Probar con login real de staff antes de cerrar la spec. |
| Bucle de redirect entre `/`, `/sign-in` y `/forbidden` | Reglas explícitas por ruta y excepción de `/forbidden` para no autorizados. |
| Crear `parent.test` por SQL omite a GoTrue | Insertar también `auth.identities`, email confirmado y hash bcrypt; validar con el endpoint de token. Si falla, crearlo desde el Dashboard. |
| Redirect sin cookies cierra la sesión | Copiar cookies de `supabaseResponse` con `cookies.setAll(...)`. |
| `public.users` sigue vacía | La migración `reseed_users_profiles` se verifica con `count(*)`. |
| `cacheComponents` y lectura de sesión en render | No leer sesión en páginas estáticas; la protección queda en el proxy. |

---

## Lo que **no** está en esta spec

- UI de familia o rutas específicas para `parent`.
- Identidad real en el sidebar.
- Signup, invitaciones, activación real, reset de password u OAuth.
- Administración de roles o roles en `app_metadata`.
- Rate limiting, captcha, lockout o emails transaccionales.
- Tests automatizados nuevos.

Cada uno de esos puntos, si se implementa, va en su propia spec.
