# SPEC 13 — Identidad real del usuario en el sidebar

> **Estado:** Implemented
> **Depende de:** SPEC 09, SPEC 11
> **Fecha:** 2026-12-14
> **Objetivo:** Mostrar en el bloque de usuario del `Sidebar` el nombre, la inicial y el rol reales del usuario que inició sesión, leídos de `public.users`, en lugar del `Caro Giménez` fijo.

---

## Por qué existe esta spec

El pie del `Sidebar` (`components/Sidebar.tsx:119-154`) muestra `Caro Giménez` / `Teacher · Sun Room` y un avatar `C` hardcodeados, igual que el mockup `feed.dc.html`. Ya existen login real (SPEC 09), perfiles en `public.users` (SPEC 11) y la política RLS self-select que permite al usuario leer su propia fila. Falta conectar esa identidad real a la UI.

---

## Alcance

**Incluido:**

- Reemplazar en `components/Sidebar.tsx` el nombre fijo `Caro Giménez` (línea 126) por el `full_name` real del usuario autenticado.
- La inicial del avatar (línea 122, hoy `C`) pasa a ser la primera letra del nombre en mayúscula; se conserva el color `bg-[#F2937A]`, el tamaño 38×38 y la forma circular.
- El subtítulo (línea 129, hoy `Teacher · Sun Room`) pasa a mostrar el rol traducido: `Staff` o `Admin`.
- Nuevo helper server-only `lib/current-user.ts` con `getCurrentUserProfile()`: lee la sesión con `getUser()` y consulta `public.users` (`full_name`, `role`) por `id`.
- Nuevo componente async `components/SidebarUser.tsx` que llama al helper y renderiza avatar + nombre + subtítulo.
- El componente se renderiza dentro de un `<Suspense>` en el pie del `Sidebar`, con un fallback del mismo alto para no romper el layout.
- Fallback de datos: si `full_name` es null o vacío, se usa el email de la sesión.
- Sin migración: la política RLS self-select y el `grant select` a `authenticated` de SPEC 09 ya permiten leer la fila propia.

**Fuera de alcance (para futuras specs):**

- Saludo `Hi, Caro` de `app/page.tsx:18` y los textos `DAYCARE · SUN ROOM` / `Sun Room` del sidebar y del feed.
- UI de familia (`familia-feed`, `familia-cuenta`) y su propio sidebar.
- Pantalla `mi-cuenta` y su nombre/email del mockup.
- Edición de perfil, subida de avatar (`avatar_url`), colores por usuario o salas reales (no existe tabla/columna de room).
- Migraciones, RLS nueva, cambios en middleware, roles o `/forbidden`.
- Tests automatizados nuevos.

---

## Modelo de datos

No se introducen estructuras nuevas. Se reutiliza `public.users` (SPEC 08 / SPEC 11) con la política RLS self-select de SPEC 09 (`using (auth.uid() = id)`).

```ts
// lib/current-user.ts
export type CurrentUser = {
  name: string; // public.users.full_name, o el email de la sesión si falta
  role: "staff" | "parent" | "admin" | null;
};

export async function getCurrentUserProfile(): Promise<CurrentUser | null>;
```

Convenciones:

- La consulta es `select("full_name, role").eq("id", user.id).maybeSingle()`.
- `name = full_name?.trim() || user.email`.
- La inicial del avatar es la primera letra de `name` en mayúscula.
- Rol → etiqueta: `staff` → `Staff`, `admin` → `Admin`, `parent` → `Parent`, `null` → sin subtítulo.
- Se usa el cliente server con cookies (`utils/supabase/server`) y RLS; nunca service role ni `getSession()`.

---

## Plan de implementación

1. **Crear `lib/current-user.ts`** con el tipo `CurrentUser` y `getCurrentUserProfile()` (usa `cookies()` y `createClient` de `utils/supabase/server`). Verificación: `npx tsc --noEmit` pasa.
2. **Crear `components/SidebarUser.tsx`** (async server component) que llama a `getCurrentUserProfile()` y renderiza el avatar con la inicial dinámica, el nombre y el subtítulo con el rol. Si devuelve `null`, no renderiza nada. Verificación: `npx tsc --noEmit` pasa.
3. **Actualizar el pie de `components/Sidebar.tsx`**: mantener el `<form action="/auth/signout" method="post">` fuera del boundary y envolver `<SidebarUser />` en `<Suspense fallback={<SidebarUserFallback />}>`, con un fallback del mismo alto (avatar y dos líneas placeholder). Verificación: el pie se ve igual en `/`.
4. **Prueba funcional** con `staff.test` y `admin.test`: el pie muestra `Staff Test` / `Admin Test`, inicial `S` / `A` y subtítulo `Staff` / `Admin`; el logout sigue redirigiendo a `/sign-in`. Verificación: sesiones reales contra Supabase.
5. **Verificación final**: `npx tsc --noEmit`, `npx eslint app components lib utils` y `npm run build` pasan, y el build no reporta `blocking-prerender-runtime`.

---

## Criterios de aceptación

- [x] El pie del `Sidebar` muestra el `full_name` real del usuario autenticado y ya no `Caro Giménez`.
- [x] Con `staff.test` (full_name `Staff Test`) el nombre es `Staff Test`, la inicial del avatar `S` y el subtítulo `Staff`.
- [x] Con `admin.test` (full_name `Admin Test`) el nombre es `Admin Test`, la inicial del avatar `A` y el subtítulo `Admin`.
- [x] El avatar conserva el color `bg-[#F2937A]`, el tamaño 38×38 y la forma circular del mockup.
- [x] Si `full_name` es null o vacío, el nombre cae al email de la sesión.
- [x] El subtítulo deriva del `role` (`staff` → `Staff`, `admin` → `Admin`) y ya no muestra `Teacher · Sun Room`.
- [x] La identidad se lee de `public.users` por `auth.uid()` con el cliente server y RLS; no se usa service role ni `getSession()`.
- [x] No se agregan tablas, columnas ni migraciones.
- [x] El `<form action="/auth/signout" method="post">` sigue fuera del `<Suspense>` y el logout sigue redirigiendo a `/sign-in`.
- [x] El acceso a datos está dentro de un `<Suspense>` y `npm run build` no reporta `blocking-prerender-runtime`.
- [x] `npx tsc --noEmit`, `npx eslint app components lib utils` y `npm run build` pasan.

---

## Decisiones tomadas y descartadas

- **Sí:** DAL `getCurrentUserProfile()` + componente async `SidebarUser` envuelto en `<Suspense>`; solo el bloque de usuario se transmite y las rutas siguen prerenderizables.
- **Sí:** `await io()` (de `next/cache`) antes de leer la sesión, porque `supabase.auth.getUser()` usa `Date.now()` (IO síncrono) y no puede diferirse; evita el error de prerender en dev sin afectar el build.
- **Sí:** leer de `public.users` con la RLS self-select existente; no se toca la base.
- **Sí:** subtítulo = rol traducido (`Staff` / `Admin`); la base no tiene sala.
- **Sí:** fallback al email de la sesión cuando falta `full_name`.
- **Sí:** inicial del avatar derivada del nombre.
- **Sí:** el logout queda estático, fuera del boundary.
- **No:** leer `cookies()` a nivel de página con helper+prop; con `cacheComponents` rompe el prerender (`blocking-prerender-runtime`).
- **No:** saludo `Hi, Caro` del feed y `Sun Room`; van en su propia spec si se piden.
- **No:** UI de familia, `mi-cuenta`, edición de perfil, `avatar_url`, migraciones o tests nuevos.

---

## Riesgos identificados

| Riesgo | Mitigación |
| --- | --- |
| `blocking-prerender-runtime` si el helper se llama fuera de `<Suspense>` | Mantener el acceso a cookies/DB dentro del boundary del pie del `Sidebar`. |
| Nombre vacío o fila ausente en `public.users` | Fallback al email de la sesión; el middleware ya garantiza fila para staff/admin. |
| El fallback de `<Suspense>` descoloca el layout | Fallback con el mismo alto y estructura que el bloque final. |
| Duplicar la estructura del pie entre el componente y su fallback | Mantenerlos juntos y reutilizar clases. |
| El lint global falla por `references/pantallas/support.js` | Ejecutar `npx eslint app components lib utils`. |

---

## Lo que **no** está en esta spec

- Saludo `Hi, Caro` del feed y los textos `DAYCARE · SUN ROOM` / `Sun Room`.
- UI de familia (`familia-feed`, `familia-cuenta`).
- Pantalla `mi-cuenta`.
- Edición de perfil, `avatar_url`, colores por usuario o salas reales.
- Migraciones, RLS nueva, middleware, roles o `/forbidden`.
- Tests automatizados nuevos.

Cada uno de esos puntos, si se implementa, va en su propia spec.
