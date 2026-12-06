<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes â€” APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` â€” verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# OpenDayCare

Daycare management app with two roles (staff / familia). Built with Next.js App Router; the UI is implemented from the static design mockups in `references/`, not invented from scratch.

## Commands

Use `npm` (lockfile: `package-lock.json`).

- `npm run dev` â€” dev server (Turbopack) on http://localhost:3000
- `npm run build` / `npm start` â€” production build / serve
- `npx tsc --noEmit` â€” typecheck (passes; there is no `typecheck` script)
- `npx eslint app` â€” lint the app (passes)
- `npm run lint` â€” **currently fails**: the flat config also lints the generated mockup runtime `references/pantallas/support.js` (2 errors). This is not caused by app code. Scope to `npx eslint app`, or add `references/**` to the ignores in `eslint.config.mjs` first.
- No test framework or test script exists yet.

## Stack quirks

- Next.js 16.4.6 + React 19.3, App Router. This is newer than most training data â€” read `node_modules/next/dist/docs/` before using APIs. Typed routes are on (e.g. `LayoutProps<"/">`).
- `next.config.ts` enables `cacheComponents`, `partialPrefetching`, and `experimental.agentFeedback`; the bundler is Turbopack.
- Tailwind CSS v4 is wired through a **Turbopack loader** (`@tailwindcss/turbopack`), not PostCSS. There is no `postcss.config`. Styles live in `app/globals.css` (`@import "tailwindcss"` + `@theme inline`); do not add a PostCSS config.

## Design references (source of truth for UI)

- `references/pantallas/*.dc.html` â€” self-contained HTML mockups for every screen (staff and family). Open in a browser.
- `references/screenshots/*.png` â€” rendered screenshots of those mockups.
- `references/pantallas/support.js` â€” generated runtime for the mockups. Do not edit, lint-fix, or refactor it.
- UI copy is Spanish (Rioplatense): "NiÃ±os", "familia de Mateo", etc. Keep it consistent.

## Spec-driven workflow

- Skills: `.agents/skills/spec` and `.agents/skills/spec-impl`.
- Large feature â†’ run `/spec` first; it writes `specs/NN-slug.md` in state `Draft`. A human flips it to `Approved`.
- Implement only approved specs with `/spec-impl NN-slug` (creates branch `spec-NN-slug`, pauses after each step).
- Verify an implemented spec with `/verify-spec specs/NN-slug.md` (`.opencode/command/verify-spec.md`); it runs the `spec-verifier` agent at `.opencode/agent/spec-verifier.md`.
- `spec-verifier` checks every acceptance criterion against the real code, commands and browser, rewrites non-boolean criteria, marks only verified `[x]`, and may edit **only** the `## Criterios de aceptaciÃ³n` section of `specs/*.md`. It never changes source code, config, mockups or screenshots.
- Specs live in `specs/` (e.g. `01-feed-home.md`); config in `specs/.spec-config.yml`.
- Any spec related to the database must be created in `specs/database/` (e.g. `specs/database/07-children-table.md`).

## MCPs

- Playwright: write screenshots and any Playwright output to `.playwright-mcp/`.
- Context7: use it for up-to-date framework/library docs instead of guessing.
- Supabase: remote MCP (`mcp.supabase.com`, project_ref `frtsngruwgrgplfgozkm`), features docs/account/database/debugging/development/functions/branching/feedback/notebooks. Use it to inspect the schema, run SQL, read logs and manage migrations on the project.

## Supabase (base de datos)

- The database is hosted on Supabase (project_ref `frtsngruwgrgplfgozkm`). `SUPABASE_DB_PASSWORD` lives in `.env`; never commit it or expose it to the client.
- The reference schema (tables, columns, relations) is in `../07-DB-Schema` via the `docs` reference in `opencode.json`. It is design-only and **not yet applied** to the database.
- Before writing queries or migrations, verify the real schema with the Supabase MCP (`list_tables`, `execute_sql`); do not assume the reference schema matches production.
- Supabase changes frequently: check `https://supabase.com/changelog.md` and the current docs before implementing. Every table in an exposed schema (e.g. `public`) needs RLS enabled plus policies that match the real access model.
- **Siempre usa migraciones para manipular la base de datos:** cualquier cambio en el esquema (tablas, columnas, Ã­ndices, RLS, polÃ­ticas, funciones, etc.) se aplica mediante una migraciÃ³n vÃ­a Supabase MCP (`apply_migration`). Nunca ejecutes DDL directo (`CREATE TABLE`, `ALTER TABLE`, etc.) fuera de una migraciÃ³n, salvo para inspecciÃ³n (`SELECT`/`information_schema`). El historial de migraciones en Supabase es la fuente de verdad.

## Supabase (app)

- Usar los paquetes oficiales de Supabase para Next.js/App Router: `@supabase/ssr` y `@supabase/supabase-js` (ya instalados) para interactuar con la base de datos y Auth desde la app.
- Crear clientes separados para browser y server siguiendo el patron SSR de Supabase (`createBrowserClient` / `createServerClient` con cookies). No usar el cliente de service role en el navegador; en cliente usar solo la publishable/anon key con RLS.
- Antes de implementar integracion, consultar la doc actual de Supabase para Next.js (skill `supabase` + Context7) porque las APIs/guías cambian.

## Skills

- `.agents/skills/supabase` - load for ANY Supabase task (Database, Auth, Edge Functions, Realtime, Storage, RLS, migrations, logs, debugging).
- `.agents/skills/supabase-postgres-best-practices` - load BEFORE writing or changing anything in Postgres (tables, columns, indexes, RLS, migrations, SQL). It is a security/performance guide, not just performance.

## Spec Driven Development - Skills
- /spec usaremos esta habilidad para crear las especificaciones
- /spec-impl usaremos esta habilidad para crear la implementaciÃ³n de las especificaciones

## Reglas de codigo
- Usar codigo limpio, nombres, funciones, variables, etc.  en ingles. 
