# SPEC 07 — Tabla `daycares` y primera migración aplicada a Supabase

> **Estado:** Implemented
> **Depende de:** Ninguna (primera spec de base de datos)
> **Fecha:** 2026-12-05
> **Objetivo:** Crear la tabla `public.daycares` en Supabase mediante la migración `create_daycares_table`, con RLS habilitado y sin datos semilla.

---

## Por qué existe esta spec

El esquema en `07-DB-Schema` es solo de diseño y la base de datos está vacía. Esta spec aplica la primera tabla del esquema usando el patrón de migraciones del proyecto (historial en Supabase vía MCP), sentando la base para las tablas dependientes.

---

## Alcance

**Incluido:**

- Migración `create_daycares_table` aplicada al proyecto Supabase `frtsngruwgrgplfgozkm` vía MCP `apply_migration`.
- Creación de `public.daycares` con las columnas `id`, `name` y `created_at`.
- `id uuid` PK con default `gen_random_uuid()`.
- `name text` obligatorio.
- `created_at timestamptz` obligatorio con default `now()`.
- `alter table public.daycares enable row level security`.
- Verificación de estructura, RLS y ausencia de políticas en la base real.

**Fuera de alcance (para futuras specs):**

- Cualquier otra tabla del esquema (`users`, `rooms`, `children`, etc.).
- Datos semilla o guarderías de ejemplo.
- Políticas RLS, `GRANT`s y acceso vía Data API.
- Autenticación, triggers, funciones, storage o cliente `supabase-js` en la app.
- Inicializar Supabase CLI, `supabase/config.toml` o archivos `supabase/migrations/*`.
- Cambios en `app/`, `components/`, `lib/`, `references/` o specs existentes.

---

## Modelo de datos

Tabla única `public.daycares`. DDL de la migración:

```sql
create table public.daycares (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

alter table public.daycares enable row level security;
```

Convenciones:

- `gen_random_uuid()` está disponible por la extensión `pgcrypto` ya instalada.
- Nombres de columnas en inglés, según la convención de `07-DB-Schema`.
- No se agrega `updated_at`: la referencia solo define `created_at`.
- No se agregan índices: `id` es la PK y no hay búsquedas definidas aún.

Estado resultante esperado:

| Columna | Tipo | Restricciones |
| --- | --- | --- |
| `id` | `uuid` | PK, `default gen_random_uuid()` |
| `name` | `text` | `not null` |
| `created_at` | `timestamptz` | `not null`, `default now()` |

RLS: habilitado. Políticas: ninguna. `anon` y `authenticated` no leen ni escriben hasta una spec de acceso.

---

## Plan de implementación

1. Confirmar que `public.daycares` no existe y que la migración `create_daycares_table` no está en el historial. Verificación: consultar `information_schema.tables` y `supabase_migrations.schema_migrations`.
2. Aplicar `apply_migration` con nombre `create_daycares_table` y el DDL del modelo de datos. Verificación: la llamada responde éxito.
3. Verificar que el historial contiene `create_daycares_table`. Verificación: `list_migrations` o `select` sobre `supabase_migrations.schema_migrations`.
4. Verificar columnas, tipos, defaults y PK. Verificación: consulta a `information_schema.columns` y `pg_constraint` filtrando por `public.daycares`.
5. Verificar RLS y políticas. Verificación: `pg_class.relrowsecurity = true` para `daycares` y `count(*) = 0` en `pg_policies`.
6. Ejecutar `get_issues`/`get_advisors` de seguridad. Verificación: sin hallazgos críticos ni warnings atribuibles a la tabla; el INFO `rls_enabled_no_policy` es esperado y aceptado.
7. Confirmar que no se crearon archivos locales ni filas. Verificación: `git status` sin cambios de código y `select count(*) from public.daycares = 0`.

---

## Criterios de aceptación

- [x] La tabla `public.daycares` existe en el proyecto Supabase `frtsngruwgrgplfgozkm`.
- [x] `public.daycares` tiene exactamente las columnas `id`, `name` y `created_at`, sin columnas extra.
- [x] `id` es `uuid`, primary key, con default `gen_random_uuid()`.
- [x] `name` es `text` y `not null`.
- [x] `created_at` es `timestamptz`, `not null`, con default `now()`.
- [x] RLS está habilitado en `public.daycares` (`relrowsecurity = true`).
- [x] No existe ninguna política sobre `public.daycares` (`pg_policies` devuelve 0 filas).
- [x] La migración `create_daycares_table` aparece en el historial de migraciones.
- [x] `get_issues` de seguridad no reporta hallazgos críticos ni warnings cuyo recurso afectado sea `public.daycares`; el único hallazgo sobre esa tabla es el INFO `rls_enabled_no_policy`.
- [x] `public.daycares` tiene 0 filas.
- [x] No hay archivos nuevos ni modificados en `app/`, `components/`, `lib/`, `references/` ni `specs/`, salvo esta spec.
- [x] No se creó carpeta `supabase/` ni archivos `supabase/migrations/*`.

---

## Decisiones tomadas y descartadas

- **Sí:** aplicar solo con MCP `apply_migration`, igual que `create_test_table`/`drop_test_table`; el proyecto no tiene Supabase CLI inicializado.
- **Sí:** columnas exactas de la referencia `daycares` (`id`, `name`, `created_at`); no se inventa `updated_at`.
- **Sí:** `id uuid` con `gen_random_uuid()`, coherente con la convención del esquema y con `pgcrypto` disponible.
- **Sí:** `name not null` como mínimo de integridad, aunque la referencia no lo marque explícito.
- **Sí:** RLS habilitado sin políticas como default seguro mientras no exista auth; es el patrón recomendado por Supabase.
- **Sí:** solo estructura, sin seed; los datos iniciales irán en otra spec.
- **No:** CLI local y archivos versionados en `supabase/migrations/`. Se descarta para no introducir configuración que el proyecto no tiene.
- **No:** políticas `SELECT` para `authenticated`, `GRANT`s al Data API, `updated_at`, índices, triggers ni funciones.
- **No:** otras tablas del esquema; cada una va en su propia spec.

---

## Riesgos identificados

| Riesgo | Mitigación |
| --- | --- |
| El advisor reporta `rls_enabled_no_policy` | Es un INFO esperado por la decisión de deny-all; se documenta y no se agregan políticas en esta spec. |
| La tabla queda inaccesible para la app vía Data API | Intencional hasta la spec de auth/RLS; el `service_role` y las migraciones siguen operando. |
| `apply_migration` impacta la base remota directamente | Verificar antes que `public` no contiene `daycares` y que no hay migración homónima; el DDL queda registrado en esta spec. |
| No queda archivo local de la migración | El historial de Supabase es la fuente de verdad; si luego se adopta CLI, `db pull` la materializará. |

---

## Lo que **no** está en esta spec

- Tablas `users`, `rooms`, `children`, `parent_children`, `invitations`, `posts` y el resto del esquema.
- Datos semilla, políticas RLS, `GRANT`s o acceso desde la app.
- Cliente `supabase-js`, auth, triggers, funciones, storage ni queries.
- Supabase CLI local, `config.toml` o `supabase/migrations/*`.
- Cambios en `app/`, `components/`, `lib/` o `references/`.

Cada uno de esos puntos, si se implementa, va en su propia spec.
