# SPEC 10 — Columna `address` y seed de 4 guarderías en `public.daycares`

> **Estado:** Implemented
> **Depende de:** SPEC 07
> **Fecha:** 2026-12-13
> **Objetivo:** Agregar la columna `address text not null` a `public.daycares` y sembrar exactamente 4 guarderías ficticias uruguayas mediante una única migración.

---

## Por qué existe esta spec

SPEC 07 creó `public.daycares` solo con estructura (`id`, `name`, `created_at`) y sin datos. El esquema funcional necesita la dirección de cada guardería y datos mínimos para probar la app. Esta spec aplica ambos cambios en la base real de Supabase vía MCP `apply_migration`, siguiendo el mismo patrón que SPEC 07 y SPEC 08.

---

## Alcance

**Incluido:**

- Migración `add_daycares_address_and_seed` aplicada al proyecto Supabase `frtsngruwgrgplfgozkm` vía MCP `apply_migration`.
- `alter table public.daycares add column address text not null`.
- Inserción de exactamente 4 filas en `public.daycares` con `name` y `address` ficticios de Montevideo, sin IDs explícitos (los genera `gen_random_uuid()`).
- Verificación de columna, `not null`, cantidad de filas y contenido en la base real.

**Fuera de alcance (para futuras specs):**

- Actualizar la tabla `public.users` o sus relaciones con las guarderías sembradas.
- Políticas RLS, `GRANT`s o acceso de `anon`/`authenticated` a `public.daycares`.
- Cliente `supabase-js`, auth, storage, queries ni UI.
- `updated_at`, índices, triggers o funciones.
- Supabase CLI local, `supabase/config.toml` o archivos `supabase/migrations/*`.
- Modificar la referencia de diseño `../07-DB-Schema` ni los mockups en `references/`.

---

## Modelo de datos

DDL de la migración:

```sql
alter table public.daycares
  add column address text not null;

insert into public.daycares (name, address) values
  ('Guardería La Tortuga', 'Av. 18 de Julio 1234, Montevideo'),
  ('Jardín Arcoíris', 'Bvar. Artigas 4567, Montevideo'),
  ('Guardería Pimpollos', 'Av. Brasil 2780, Montevideo'),
  ('Jardín Los Cedros', 'Av. Italia 3310, Montevideo');
```

Convenciones:

- Nombres de columnas en inglés, según la convención de `07-DB-Schema`.
- `address text not null` es seguro porque la tabla tiene 0 filas (verificado al escribir esta spec).
- No se fijan `id`: los genera el default `gen_random_uuid()`. No se hardcodean IDs generados en migraciones de datos.
- `created_at` toma su default `now()`.

Estado resultante esperado de la tabla:

| Columna | Tipo | Restricciones |
| --- | --- | --- |
| `id` | `uuid` | PK, `default gen_random_uuid()` |
| `name` | `text` | `not null` |
| `address` | `text` | `not null` |
| `created_at` | `timestamptz` | `not null`, `default now()` |

RLS: se mantiene habilitado sin políticas. La migración inserta con privilegios de owner y no requiere políticas.

---

## Plan de implementación

1. Confirmar el estado previo: `public.daycares` existe con 0 filas, no tiene columna `address` y la migración `add_daycares_address_and_seed` no está en el historial. Verificación: `information_schema.columns` y `list_migrations`.
2. Aplicar `apply_migration` con nombre `add_daycares_address_and_seed` y el DDL del modelo de datos. Verificación: la llamada responde éxito.
3. Verificar que el historial contiene `add_daycares_address_and_seed`. Verificación: `list_migrations` o `select` sobre `supabase_migrations.schema_migrations`.
4. Verificar la columna nueva: existe, es `text` y `is_nullable = 'NO'`. Verificación: consulta a `information_schema.columns`.
5. Verificar el seed: `select count(*) = 4` y que cada fila tiene `name` y `address` no vacíos. Verificación: `select` sobre `public.daycares`.
6. Ejecutar `get_issues(type=security)`. Verificación: sin hallazgos críticos ni warnings nuevos atribuibles a `public.daycares`; el INFO `rls_enabled_no_policy` sigue esperado.
7. Confirmar que no se crearon archivos locales. Verificación: `git status --short` solo muestra esta spec.

---

## Criterios de aceptación

- [x] `public.daycares` tiene la columna `address` de tipo `text` con `is_nullable = 'NO'`.
- [x] La migración `add_daycares_address_and_seed` aparece en el historial de migraciones del proyecto.
- [x] `select count(*) from public.daycares` devuelve exactamente `4`.
- [x] Las 4 filas tienen `name` y `address` no nulos y no vacíos.
- [x] La fila `Guardería La Tortuga` existe con dirección `Av. 18 de Julio 1234, Montevideo`.
- [x] La fila `Jardín Arcoíris` existe con dirección `Bvar. Artigas 4567, Montevideo`.
- [x] La fila `Guardería Pimpollos` existe con dirección `Av. Brasil 2780, Montevideo`.
- [x] La fila `Jardín Los Cedros` existe con dirección `Av. Italia 3310, Montevideo`.
- [x] Los `id` de las 4 filas son UUIDs distintos generados por default (ninguno fue hardcodeado en la migración).
- [x] RLS sigue habilitado en `public.daycares` (`relrowsecurity = true`) y `pg_policies` sigue devolviendo 0 filas.
- [x] `get_issues(type=security)` no reporta hallazgos de severidad `critical` ni hallazgos de severidad `warning` cuyo recurso afectado sea `public.daycares`.
- [x] `git status --short` no muestra archivos nuevos ni modificados fuera de `specs/database/`; los únicos archivos modificados son `specs/database/07-daycares-table.md`, `specs/database/08-usuarios-table.md` y esta spec.

---

## Decisiones tomadas y descartadas

- **Sí:** `address text not null`. La tabla estaba vacía; agregar la restricción después de sembrar habría requerido un `default` o un backfill.
- **Sí:** una sola migración con `alter table` + `insert`. Es atómica y deja la tabla consistente en un solo paso.
- **Sí:** exactamente 4 registros ficticios uruguayos, para que el criterio sea verificable con `count(*) = 4`.
- **Sí:** inserciones sin `id` explícito. Los UUIDs los genera `gen_random_uuid()`; hardcodearlos complicaría futuras migraciones.
- **Sí:** insertar con MCP `apply_migration`, igual que SPEC 07 y SPEC 08; el proyecto no tiene Supabase CLI inicializado.
- **No:** `address` nullable o con `default ''`. Permitiría direcciones faltantes en un campo que el producto necesita.
- **No:** `unique` sobre `name` o `address`. No hay requisito de unicidad y los datos de demo podrían repetirse en futuras pruebas.
- **No:** dos migraciones separadas. Agrega pasos sin beneficio para una tabla vacía.
- **No:** `updated_at`, índices, políticas RLS ni `GRANT`s en esta spec.

---

## Riesgos identificados

| Riesgo | Mitigación |
| --- | --- |
| La tabla ya tiene filas y `add column ... not null` falla | Se verificó `count(*) = 0` antes de escribir esta spec; el paso 1 lo re-verifica antes de aplicar. |
| La migración se re-ejecuta y duplica filas | Las migraciones corren una sola vez por base; el historial de Supabase lo garantiza. |
| `apply_migration` impacta la base remota directamente | El DDL y los datos quedan registrados en esta spec; el historial de migraciones es la fuente de verdad. |

---

## Lo que **no** está en esta spec

- Políticas RLS, `GRANT`s o acceso desde la app.
- Relación de `public.users` con las guarderías sembradas, auth o signup.
- Cliente `supabase-js`, queries, storage o UI.
- `updated_at`, índices, triggers, funciones o Supabase CLI local.
- Otras tablas del esquema (`rooms`, `children`, `parent_children`, `invitations`, `posts`, etc.).

Cada uno de esos puntos, si se implementa, va en su propia spec.
