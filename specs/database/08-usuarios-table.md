# SPEC 08 — Tabla `public.users` y enums `user_role` / `user_status`

> **Estado:** Implementes
> **Depende de:** SPEC 07
> **Fecha:** 2026-12-05
> **Objetivo:** Crear la tabla `public.users`, los enums `user_role` y `user_status`, con FK `daycare_id` → `public.daycares`, RLS habilitado y sin políticas ni semilla.

---

## Por qué existe esta spec

El esquema en `07-DB-Schema` es solo de diseño y la base de datos está vacía. SPEC 07 ya aplicó `public.daycares`. Esta spec aplica la tabla `public.users` con sus enums, siguiendo el mismo patrón de migraciones vía Supabase MCP, y sentando la base para las tablas dependientes (`parent_children`, `invitations`, `posts`, etc.).

---

## Alcance

**Incluido:**

- Migración `create_users_table` aplicada al proyecto Supabase `frtsngruwgrgplfgozkm` vía MCP `apply_migration`.
- Creación de los enums `public.user_role` (`staff`, `parent`, `admin`) y `public.user_status` (`pending`, `active`).
- Creación de `public.users` con las columnas `id`, `daycare_id`, `role`, `status`, `full_name`, `avatar_url`, `notify_on_post`, `daily_summary_enabled`, `created_at`, `updated_at`.
- `id uuid` PK con default `gen_random_uuid()` y FK → `auth.users(id)` ON DELETE CASCADE.
- `daycare_id uuid` FK → `public.daycares(id)`.
- `role user_role` y `status user_status` (default `active`).
- `notify_on_post boolean` default `true`, `daily_summary_enabled boolean` default `true`.
- `created_at` / `updated_at timestamptz` con default `now()`.
- `alter table public.users enable row level security`.
- Verificación de estructura, enums, FK, RLS y ausencia de políticas en la base real.

**Fuera de alcance (para futuras specs):**

- Trigger `AFTER INSERT` sobre `auth.users` ni función `SECURITY DEFINER` (van en la spec de auth/onboarding).
- Políticas RLS, `GRANT`s y acceso vía Data API.
- Datos semilla ni usuario staff de prueba (el `staff` se crea vía signup en una spec posterior).
- Cliente `supabase-js`, auth, storage o queries.
- Cambios en `app/`, `components/`, `lib/`, `references/` ni specs existentes.
- Supabase CLI local, `supabase/config.toml` o archivos `supabase/migrations/*`.

---

## Modelo de datos

DDL de la migración:

```sql
create type public.user_role as enum ('staff', 'parent', 'admin');

create type public.user_status as enum ('pending', 'active');

create table public.users (
  id uuid primary key default gen_random_uuid(),
  daycare_id uuid not null references public.daycares(id),
  role public.user_role not null,
  status public.user_status not null default 'active',
  full_name text not null,
  avatar_url text,
  notify_on_post boolean not null default true,
  daily_summary_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.users enable row level security;
```

Convenciones:

- `gen_random_uuid()` está disponible por la extensión `pgcrypto` ya instalada.
- Nombres de columnas y enums en inglés, según la convención de `07-DB-Schema`.
- `id` comparte UUID con `auth.users(id)` (Supabase Auth).
- `daycare_id` no null: cada usuario pertenece a una guardería (1 user : 1 daycare; 1 daycare : N users).
- RLS: habilitado. Políticas: ninguna. `anon` y `authenticated` no leen ni escriben hasta una spec de acceso.

Estado resultante esperado:

| Columna | Tipo | Restricciones |
| --- | --- | --- |
| `id` | `uuid` | PK, `default gen_random_uuid()`, FK → `auth.users(id)` ON DELETE CASCADE |
| `daycare_id` | `uuid` | FK → `public.daycares(id)`, not null |
| `role` | `user_role` | `not null` |
| `status` | `user_status` | `not null`, `default 'active'` |
| `full_name` | `text` | `not null` |
| `avatar_url` | `text` | nullable |
| `notify_on_post` | `boolean` | `not null`, `default true` |
| `daily_summary_enabled` | `boolean` | `not null`, `default true` |
| `created_at` | `timestamptz` | `not null`, `default now()` |
| `updated_at` | `timestamptz` | `not null`, `default now()` |

RLS: habilitado. Políticas: ninguna.

---

## Plan de implementación

1. Confirmar que `public.users` no existe y que la migración `create_users_table` no está en el historial. Verificación: `information_schema.tables` y `list_migrations`.
2. Aplicar `apply_migration` con nombre `create_users_table` y el DDL del modelo de datos. Verificación: la llamada responde éxito.
3. Verificar que el historial contiene `create_users_table`. Verificación: `list_migrations` o `select` sobre `supabase_migrations.schema_migrations`.
4. Verificar columnas, tipos, defaults, PK y FK. Verificación: consulta a `information_schema.columns` y `pg_constraint` filtrando por `public.users`.
5. Verificar que los enums `user_role` y `user_status` existen con los valores correctos. Verificación: `pg_type` / `pg_enum`.
6. Verificar RLS y políticas. Verificación: `pg_class.relrowsecurity = true` para `users` y `count(*) = 0` en `pg_policies`.
7. Ejecutar `get_issues`/`get_advisors` de seguridad. Verificación: sin hallazgos críticos ni warnings atribuibles a `public.users`; el INFO `rls_enabled_no_policy` es esperado y aceptado.
8. Confirmar que no se crearon archivos locales ni filas. Verificación: `git status` sin cambios de código y `select count(*) from public.users = 0`.

---

## Criterios de aceptación

- [x] La tabla `public.users` existe en el esquema `public` del proyecto Supabase `frtsngruwgrgplfgozkm`.
- [x] Los enums `public.user_role` y `public.user_status` existen con los valores definidos en el esquema (`staff,parent,admin` y `pending,active`).
- [x] `public.users` tiene exactamente las columnas `id`, `daycare_id`, `role`, `status`, `full_name`, `avatar_url`, `notify_on_post`, `daily_summary_enabled`, `created_at`, `updated_at`, sin columnas extra.
- [x] `id` es `uuid`, primary key, con default `gen_random_uuid()` y FK → `auth.users(id)` ON DELETE CASCADE.
- [x] `daycare_id` es `uuid`, `not null`, FK → `public.daycares(id)`.
- [x] `role` es `user_role` y `status` es `user_status`, ambos `not null`; `status` tiene default `'active'::user_status`.
- [x] `notify_on_post` y `daily_summary_enabled` son `boolean` `not null` con default `true`.
- [x] `created_at` y `updated_at` son `timestamptz` `not null` con default `now()`.
- [x] RLS está habilitado en `public.users` (`pg_class.relrowsecurity = true`).
- [x] No existe ninguna política RLS sobre `public.users` (`pg_policies` devuelve 0 filas).
- [x] La migración `create_users_table` aparece en el historial de migraciones del proyecto.
- [x] `get_issues(type=security)` no reporta hallazgos críticos ni warnings cuyo recurso afectado sea `public.users`; el único hallazgo de seguridad sobre esa tabla es el INFO `rls_enabled_no_policy`.
- [x] `public.users` tiene 0 filas (`select count(*) = 0`).
- [x] `git status --short` no muestra archivos nuevos ni modificados en `app/`, `components/`, `lib/`, `references/` ni otros archivos de `specs/`; el único archivo modificado es esta spec (`specs/database/08-usuarios-table.md`).

---

## Decisiones tomadas y descartadas

- **Sí:** aplicar solo con MCP `apply_migration`, igual que `create_daycares_table`; el proyecto no tiene Supabase CLI inicializado.
- **Sí:** crear los enums `user_role` y `user_status` como tipos propios de Postgres, valores en inglés (`staff`, `parent`, `admin` / `pending`, `active`).
- **Sí:** `id uuid` con `gen_random_uuid()`, coherente con la convención del esquema y con `pgcrypto` disponible.
- **Sí:** `daycare_id not null` FK → `public.daycares(id)`; un usuario pertenece a una guardería y una guardería tiene muchos usuarios.
- **Sí:** FK `id` → `auth.users(id)` ON DELETE CASCADE; no se duplica `email` ni `password_hash`.
- **Sí:** `status` default `'active'`; el estado previo al signup se modela en `invitations`.
- **Sí:** RLS habilitado sin políticas como default seguro mientras no exista auth; es el patrón recomendado por Supabase.
- **Sí:** solo estructura, sin seed; los datos iniciales (usuario staff) irán en otra spec.
- **No:** trigger `AFTER INSERT` sobre `auth.users` ni función `SECURITY DEFINER`. Van en una spec de auth/onboarding porque `users.id` depende de `auth.users`.
- **No:** usuario staff semillado. Imposible insertar sin registro previo en Supabase Auth; se crea vía signup.
- **No:** políticas RLS, `GRANT`s, índices, `updated_at` con trigger, funciones ni storage en esta spec.
- **No:** CLI local y archivos versionados en `supabase/migrations/`. Se descarta para no introducir configuración que el proyecto no tiene.
- **No:** otras tablas del esquema; cada una va en su propia spec.

---

## Riesgos identificados

| Riesgo | Mitigación |
|--------|------------|
| El advisor reporta `rls_enabled_no_policy` | Es un INFO esperado por la decisión de deny-all; se documenta y no se agregan políticas en esta spec. |
| La tabla queda inaccesible para la app vía Data API | Intencional hasta la spec de auth/RLS; el `service_role` y las migraciones siguen operando. |
| `apply_migration` impacta la base remota directamente | Verificar antes que `public` no contiene `users` y que no hay migración homónima; el DDL queda registrado en esta spec. |
| No queda archivo local de la migración | El historial de Supabase es la fuente de verdad; si luego se adopta CLI, `db pull` la materializará. |

---

## Lo que **no** está en esta spec

- Trigger sobre `auth.users`, función `SECURITY DEFINER`, auth, signup, cliente `supabase-js`.
- Políticas RLS, `GRANT`s o acceso desde la app.
- Usuario staff semillado ni datos de prueba.
- Supabase CLI local, `config.toml` o `supabase/migrations/*`.
- Cambios en `app/`, `components/`, `lib/` ni `references/`.
- Otras tablas del esquema (`rooms`, `children`, `parent_children`, `invitations`, `posts`, etc.).

Cada uno de esos puntos, si se implementa, va en su propia spec.
