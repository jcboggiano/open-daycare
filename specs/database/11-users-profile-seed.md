# SPEC 11 — Perfiles en `public.users` para los usuarios de prueba (staff y admin)

> **Estado:** Implemented
> **Depende de:** SPEC 08, SPEC 10
> **Fecha:** 2026-12-13
> **Objetivo:** Verificar `public.users` y sus enums y sembrar los perfiles de `staff.test` y `admin.test` en la guardería «Guardería La Tortuga», dejando al staff con credenciales de prueba en `.env`.

---

## Por qué existe esta spec

SPEC 08 ya aplicó `public.users` y los enums `user_role` / `user_status`. SPEC 10 sembró 4 guarderías. En `auth.users` existen `staff.test@opendaycare.local` y `admin.test@opendaycare.local`, pero `public.users` tiene 0 filas: los usuarios no tienen perfil de dominio ni guardería. Esta spec completa ese hueco sin tocar el DDL ni abrir acceso vía RLS.

---

## Alcance

**Incluido:**

- Verificación en la base real de que `public.users`, `user_role` (`staff,parent,admin`) y `user_status` (`pending,active`) existen con la estructura de SPEC 08.
- Verificación de FKs (`id → auth.users` ON DELETE CASCADE; `daycare_id → public.daycares`), RLS habilitado, 0 políticas y 0 triggers propios.
- Migración `seed_users_profiles` vía MCP `apply_migration`: inserta exactamente 2 filas en `public.users`, una por usuario de auth existente, resueltas por email (sin UUIDs hardcodeados).
- `staff.test@opendaycare.local` → `role = staff`, `full_name` desde `raw_user_meta_data`, `daycare_id` = «Guardería La Tortuga».
- `admin.test@opendaycare.local` → `role = admin`, mismo `daycare_id`, mismo criterio de `full_name`.
- Reset de contraseña de `staff.test@opendaycare.local` **fuera de migración**, con `execute_sql` y `extensions.crypt(..., extensions.gen_salt('bf', 10))`.
- Agregar `TEST_STAFF_EMAIL` y `TEST_STAFF_PASSWORD` al `.env` local (archivo gitignored).
- Conectar `app/sign-in/page.tsx` con el `SignInForm` existente (que ya invoca la Server Action `signIn`), sin agregar lógica de autenticación nueva.
- Verificación funcional: login con las credenciales de staff llega a `/`.

**Fuera de alcance (para futuras specs):**

- Trigger `AFTER INSERT` sobre `auth.users` y función `SECURITY DEFINER`.
- Políticas RLS, `GRANT`s y lectura de `public.users` desde la app.
- Reset de la contraseña del admin (ya tiene `TEST_ADMIN_PASSWORD`).
- Signup, activación por invitación, OAuth o reset de password de usuarios reales.
- Mostrar identidad real en el sidebar o cambios en `app/`, `components/` o `lib/` más allá de conectar `app/sign-in/page.tsx` con el `SignInForm` existente.
- Otras tablas (`rooms`, `children`, `parent_children`, `invitations`, `posts`, etc.).

---

## Modelo de datos

Migración `seed_users_profiles`:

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

Reset de contraseña (no es migración; se ejecuta una vez):

```sql
update auth.users
set encrypted_password = extensions.crypt('<TEST_STAFF_PASSWORD>', extensions.gen_salt('bf', 10)),
    updated_at = now()
where email = 'staff.test@opendaycare.local';
```

Convenciones:

- `pgcrypto` vive en el esquema `extensions`; se llama `extensions.crypt` / `extensions.gen_salt`.
- El valor exacto de la contraseña no se escribe en esta spec: se toma de `.env` (`TEST_STAFF_PASSWORD`), que está en `.gitignore`.
- `id` no se genera: se reutiliza el UUID de `auth.users(id)`.
- `status` toma su default `active`; `notify_on_post` y `daily_summary_enabled` toman `true`; `created_at`/`updated_at` toman `now()`.
- Sin UUIDs de guardería hardcodeados: el vínculo se resuelve por `name = 'Guardería La Tortuga'`.
- RLS se mantiene habilitado y sin políticas (deny-all); la migración inserta con privilegios de owner.

Estado resultante esperado:

| Usuario auth | `role` | `status` | `full_name` | Guardería |
| --- | --- | --- | --- | --- |
| `staff.test@opendaycare.local` | `staff` | `active` | `Staff Test` | Guardería La Tortuga |
| `admin.test@opendaycare.local` | `admin` | `active` | `Admin Test` | Guardería La Tortuga |

Relación verificada: `users.daycare_id → daycares.id` (N usuarios : 1 guardería; 1 guardería : N usuarios).

---

## Plan de implementación

1. Verificar el estado previo: `public.users` con 0 filas, enums `user_role`/`user_status` con sus valores, RLS activo, 0 políticas, 0 triggers, y la migración `seed_users_profiles` ausente del historial. Verificación: consultas a `information_schema`, `pg_policies`, `pg_trigger` y `list_migrations`.
2. Confirmar que los 2 usuarios de auth existen, están confirmados y tienen `full_name` en `raw_user_meta_data`; confirmar que existe la guardería `Guardería La Tortuga`. Verificación: `select` sobre `auth.users` y `public.daycares`.
3. Aplicar `apply_migration` con nombre `seed_users_profiles` y el SQL del modelo de datos. Verificación: la llamada responde éxito.
4. Verificar el resultado: exactamente 2 filas, roles `staff`/`admin`, `daycare_id` de «Guardería La Tortuga», `full_name` esperado y sin filas extra. Verificación: `select` con `join`.
5. Verificar que no cambió nada más: `pg_policies` sigue en 0, RLS sigue activo, no hay triggers nuevos sobre `public.users` ni `auth.users`, FKs intactas. Verificación: consultas a `pg_class`, `pg_policies`, `pg_trigger` y `pg_constraint`.
6. Reset de contraseña del staff con `execute_sql`. Verificación: `encrypted_password` empieza con `$2` y `extensions.crypt('<TEST_STAFF_PASSWORD>', encrypted_password) = encrypted_password`; `list_migrations` no suma entradas.
7. Agregar `TEST_STAFF_EMAIL=staff.test@opendaycare.local` y `TEST_STAFF_PASSWORD=<valor>` a `.env`. Verificación: `git check-ignore .env` confirma que está ignorado y `git status --short` no lo muestra.
8. Verificación funcional: login en `/sign-in` con `TEST_STAFF_EMAIL`/`TEST_STAFF_PASSWORD` redirige a `/`; logout vuelve a `/sign-in`. Correr `npx tsc --noEmit`, `npx eslint app components lib utils` y `npm run build`.

---

## Criterios de aceptación

- [x] `public.users` existe con las 10 columnas de SPEC 08 y los enums `user_role` (`staff,parent,admin`) y `user_status` (`pending,active`) con esos valores exactos.
- [x] La migración `seed_users_profiles` aparece en el historial de migraciones del proyecto.
- [x] `select count(*) from public.users` devuelve exactamente `2`.
- [x] Existe una fila con `id` igual al de `auth.users` para `staff.test@opendaycare.local`, `role = staff`, `status = active` y `full_name = 'Staff Test'`.
- [x] Existe una fila con `id` igual al de `auth.users` para `admin.test@opendaycare.local`, `role = admin`, `status = active` y `full_name = 'Admin Test'`.
- [x] Ambas filas tienen `daycare_id` igual al `id` de la guardería con `name = 'Guardería La Tortuga'`.
- [x] La sentencia INSERT de `seed_users_profiles` resuelve `daycare_id` con `join public.daycares d on d.name = 'Guardería La Tortuga'` y no contiene ningún UUID literal de guardería.
- [x] RLS sigue habilitado en `public.users` y `pg_policies` sigue devolviendo 0 filas.
- [x] No existe ningún trigger no interno sobre `auth.users` ni `public.users` (`pg_trigger` devuelve 0 filas).
- [x] Las FKs `users_id_fkey` (→ `auth.users`, ON DELETE CASCADE) y `users_daycare_id_fkey` (→ `public.daycares`) siguen presentes.
- [x] `encrypted_password` del staff es un hash bcrypt válido (prefijo `$2`, 60 caracteres) y `POST /auth/v1/token?grant_type=password` autentica con `TEST_STAFF_EMAIL`/`TEST_STAFF_PASSWORD` de `.env`.
- [x] `list_migrations` no contiene ninguna migración de reset de contraseña y `seed_users_profiles` sigue siendo la última entrada.
- [x] `.env` contiene `TEST_STAFF_EMAIL=staff.test@opendaycare.local` y `TEST_STAFF_PASSWORD`, y `git check-ignore .env` confirma que está ignorado.
- [x] El formulario de `/sign-in` envía `TEST_STAFF_EMAIL`/`TEST_STAFF_PASSWORD` a una Server Action, redirige a `/` y crea una sesión de Supabase válida.
- [x] `git status --short` solo muestra `specs/database/11-users-profile-seed.md` y el único cambio de código de esta spec es `app/sign-in/page.tsx` (conectar `<SignInForm />`); no hay cambios en `components/`, `lib/`, `utils/`, `references/` ni en `.env`.
- [x] `npx tsc --noEmit`, `npx eslint app components lib utils` y `npm run build` pasan.

---

## Decisiones tomadas y descartadas

- **Sí:** verificar la tabla/enums existentes en vez de recrearlos; SPEC 08 ya los aplicó y recrear exigiría `drop` destructivo sin beneficio.
- **Sí:** sembrar perfiles para staff y admin; ambos existen en `auth.users` y `public.users` está vacía, así la base queda consistente.
- **Sí:** resolver `id` y `daycare_id` por email y nombre, sin hardcodear UUIDs generados; lo exige AGENTS.md y evita romper en otra base.
- **Sí:** una sola migración `seed_users_profiles` para las 2 filas; es atómica y verificable con `count(*) = 2`.
- **Sí:** ambos perfiles en «Guardería La Tortuga»; `daycare_id` es `NOT NULL` y es la primera guardería sembrada.
- **Sí:** `on conflict (id) do nothing`; hace el insert idempotente y no pisa perfiles editados a mano.
- **Sí:** reset de contraseña con `execute_sql` fuera de migración; evita dejar el hash de un secreto de prueba en el historial versionado.
- **Sí:** bcrypt costo 10 vía `extensions.crypt` / `extensions.gen_salt('bf', 10)`; es el formato que GoTrue valida al hacer login.
- **Sí:** credenciales de staff en `.env`; el archivo está gitignored y sigue el patrón de `TEST_ADMIN_EMAIL`/`TEST_ADMIN_PASSWORD`.
- **Sí:** conectar `app/sign-in/page.tsx` con el `SignInForm` existente; sin eso la UI de login queda desconectada y el criterio de login funcional no se puede verificar.
- **No:** trigger `AFTER INSERT` sobre `auth.users`; va en la spec de auth/onboarding.
- **No:** políticas RLS o `GRANT`s; la app todavía no lee `public.users` y se mantiene deny-all.
- **No:** reset de la contraseña del admin; ya tiene `TEST_ADMIN_PASSWORD`.
- **No:** crear usuarios nuevos de auth ni implementar signup.
- **No:** otros cambios de UI (sidebar, lectura de perfiles, etc.) más allá de conectar el formulario de `/sign-in`.
- **No:** Supabase CLI local ni archivos `supabase/migrations/*`.

---

## Riesgos identificados

| Riesgo | Mitigación |
|--------|------------|
| El `UPDATE` directo a `auth.users.encrypted_password` omite a GoTrue | Se usa bcrypt compatible con GoTrue; se valida el hash con `crypt(...) = encrypted_password` y se prueba login real. Si falla, se resetea desde el Dashboard. |
| El usuario de auth fue borrado o la guardería cambió de nombre | El paso 1 y 2 verifican que existan antes de aplicar; el `join` no insertaría nada y `count(*) = 2` lo detectaría. |
| Se filtra la contraseña de prueba | Solo se guarda en `.env` (gitignored) y no se escribe en esta spec ni en el historial de migraciones; es una credencial de demo local. |
| El insert duplica filas si se re-ejecuta | Las migraciones corren una sola vez y el `on conflict (id) do nothing` lo evita igual. |
| `.env` se sube al repo por error | `.gitignore` ya excluye `.env*`; el paso 7 verifica con `git check-ignore`. |

---

## Lo que **no** está en esta spec

- Trigger sobre `auth.users`, función `SECURITY DEFINER`, signup, invitaciones o activación de cuentas.
- Políticas RLS, `GRANT`s o lectura de `public.users` desde la app.
- Mostrar identidad real en el sidebar o cambios de UI más allá de conectar el `SignInForm` existente en `/sign-in`.
- Reset de la contraseña del admin.
- Otras tablas del esquema (`rooms`, `children`, `parent_children`, `invitations`, `posts`, etc.).
- Supabase CLI local, `config.toml` o `supabase/migrations/*`.

Cada uno de esos puntos, si se implementa, va en su propia spec.
