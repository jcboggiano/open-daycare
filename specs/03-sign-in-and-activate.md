# SPEC 03 — Acceso: pantallas de sign-in y activación de cuenta

> **Estado:** Implemented
> **Depende de:** SPEC 01
> **Fecha:** 2026-11-22
> **Objetivo:** Implementar en `/sign-in` y `/activate` las pantallas de acceso y activación de los mockups con estilos idénticos, copy en inglés, datos hardcodeados y navegación al feed existente.

---

## Por qué existe esta spec

SPEC 01 fijó los tokens de color, las tipografías y el shell del feed del personal. Esta spec reutiliza ese lenguaje visual en las primeras pantallas que no usan el sidebar y fija dos salidas deliberadas respecto de los mockups: sin selector de rol y con copy en inglés.

---

## Alcance

**Incluido:**

- `references/pantallas/login.dc.html` como `/sign-in` (`app/sign-in/page.tsx`).
- `references/pantallas/activar-cuenta.dc.html` como `/activate` (`app/activate/page.tsx`).
- `/sign-in`: grid de 2 columnas; panel izquierdo con degradado, logo, headline, descripción y "Sun Room Daycare"; panel derecho con `EMAIL` (caro@opendaycare.com), `PASSWORD` (placeholder `••••••••`), "Forgot your password?", CTA "Sign in" → `/` y link a `/activate`.
- `/activate`: layout centrado, ícono de sol, "Welcome to OpenDayCare", tarjeta de invitación ("You were invited to follow" / "Mateo · Sun Room"), campos `INVITATION CODE` (7K4P9), `EMAIL` (lucia.fernandez@gmail.com), `CREATE PASSWORD`, casilla de autorización marcada, CTA "Activate my account" → `/` y link a `/sign-in`.
- Copy visible en inglés, coherente con SPEC 01 y SPEC 02.
- Constantes tipadas en `lib/auth-data.ts` y componentes compartidos `AuthBrand` y `AuthSubmitButton` en `components/`.
- Navegación real con `next/link` a `/`, `/sign-in` y `/activate`.
- Estilo idéntico al mockup: colores, espaciados, radios, sombras, íconos SVG inline y tipografías Fredoka/Nunito.

**Fuera de alcance (para futuras specs):**

- La sección "INGRESO COMO" y la lógica `pickStaff`/`pickParent` de los mockups.
- Autenticación real, sesión, validación de contraseña, persistencia ni envío de formularios.
- Recuperación de contraseña funcional ni casilla de autorización interactiva.
- La pantalla `familia-feed` del mockup y cualquier otra pantalla nueva.
- El `Sidebar` compartido: estas dos pantallas no lo usan.
- Responsive/mobile, dark mode, imágenes reales.
- Cambios en `app/layout.tsx` ni en `app/globals.css`.

---

## Modelo de datos

`lib/auth-data.ts` concentra el copy y los valores del mockup en dos constantes `as const`. No se introduce persistencia ni tipos de dominio nuevos.

```ts
export const signInData = {
  brand: "OpenDayCare",
  headline: "Every child's day, shared with their family.",
  description: "Post moments, manage rooms and keep families close, all in one place.",
  location: "Sun Room Daycare",
  title: "Sign in",
  subtitle: "Log in to see today.",
  emailLabel: "EMAIL",
  email: "caro@opendaycare.com",
  passwordLabel: "PASSWORD",
  passwordPlaceholder: "••••••••",
  forgotLabel: "Forgot your password?",
  submit: "Sign in",
  switchLabel: "Invited by the daycare?",
  switchText: "Activate your account",
  switchHref: "/activate",
} as const;

export const activationData = {
  title: "Welcome to OpenDayCare",
  description: "You were invited to follow your child's day. Create your password to activate the account.",
  invitedLabel: "You were invited to follow",
  childAndRoom: "Mateo · Sun Room",
  inviteCodeLabel: "INVITATION CODE",
  inviteCode: "7K4P9",
  emailLabel: "EMAIL",
  email: "lucia.fernandez@gmail.com",
  passwordLabel: "CREATE PASSWORD",
  consentLabel: "I authorize the daycare to take and share photos of my child in the app.",
  submit: "Activate my account",
  switchLabel: "Already have an account?",
  switchText: "Sign in",
  switchHref: "/sign-in",
} as const;
```

**Tokens del mockup:**

- Fondo de página `#FBF4EC`; texto `#3F362E`; secundario `#94887B`; placeholder `#B6A99B`; bordes de inputs `#EADFD0`.
- Acento de links `#C5503A` / `#D9583C`.
- Logo: gradiente `#F8C3A8` → `#F2937A`, radio 18px y sombra `0 12px 26px -10px rgba(238,129,100,.65)`; en el panel izquierdo, radio 14px sobre fondo translúcido.
- Panel izquierdo: gradiente `#F6A98E` → `#F2937A` → `#EC7E62`, con dos círculos decorativos `rgba(255,255,255,.12)` y `.10`.
- CTA: gradiente `#F4977E` → `#EE8164`, radio 15px y sombra `0 10px 22px -8px rgba(238,129,100,.7)`.
- Tarjeta de invitación: fondo blanco, borde `#EADFD0`, radio 16px; avatar `#A9D9E8` / `#1F7A93`.
- Casilla de autorización: fondo `#FBF1D6`, check `#5FB97E`, texto `#8A7234`, radio 14px y check 8px.
- Borde de CREATE PASSWORD: `#F2A78E` (estado visual del mockup, sin validación real).
- Radios: inputs y botones secundarios 14px, CTA 15px, tarjeta 16px, logo 18px.
- Tipografías Fredoka para títulos y Nunito para texto, heredadas de SPEC 01.

---

## Plan de implementación

1. Crear `lib/auth-data.ts` con `signInData` y `activationData`. Verificación: `npx tsc --noEmit`.
2. Crear `components/AuthBrand.tsx` con el SVG del sol y el wordmark, en dos variantes (blanco sobre degradado y sobre fondo claro), y `components/AuthSubmitButton.tsx` con el gradiente y la sombra del CTA, sin comportamiento de submit. Verificación: `npx tsc --noEmit`.
3. Crear `app/sign-in/page.tsx` con el grid de dos columnas, el panel izquierdo y el formulario visual del panel derecho; `Link` a `/` y `/activate`. Verificación: `/sign-in` renderiza sin errores.
4. Crear `app/activate/page.tsx` con el layout centrado, la tarjeta de invitación, los tres campos, la casilla marcada y `Link` a `/` y `/sign-in`. Verificación: `/activate` renderiza sin errores.
5. Ajuste fino: capturas de `/sign-in` y `/activate` a 924×540 guardadas en `.playwright-mcp/` y comparadas contra los HTML de los mockups (no existen screenshots propias para estas dos pantallas).
6. Verificación final: `npx tsc --noEmit`, `npx eslint app components lib` y `npm run build`.

---

## Criterios de aceptación

- [x] `npm run dev` levanta sin errores y `/sign-in` y `/activate` devuelven HTTP 200.
- [x] Todo el copy visible de ambas pantallas está en inglés y coincide con `lib/auth-data.ts`.
- [x] `/sign-in` muestra el panel izquierdo con degradado, logo, headline, descripción y "Sun Room Daycare", y el panel derecho con EMAIL, PASSWORD, "Forgot your password?" y el CTA.
- [x] `/sign-in` no muestra la sección "INGRESO COMO" ni los botones Personal/Familia.
- [x] El campo EMAIL de `/sign-in` contiene `caro@opendaycare.com` y PASSWORD muestra el placeholder `••••••••`.
- [x] `/activate` muestra el ícono de sol, "Welcome to OpenDayCare", la tarjeta "Mateo · Sun Room", el código 7K4P9, el email lucia.fernandez@gmail.com, CREATE PASSWORD, la casilla de autorización marcada y el CTA.
- [x] El CTA de `/sign-in` y el de `/activate` navegan a `/`, el link de `/sign-in` navega a `/activate` y el de `/activate` a `/sign-in`.
- [x] El fondo de ambas páginas es `#FBF4EC` y no modifica el fondo global `#F6ECDF` de `app/globals.css`.
- [x] Los valores computados coinciden con los mockups: CTA con gradiente `#F4977E`→`#EE8164`, radio 15px y sombra `0 10px 22px -8px rgba(238,129,100,.7)`; casilla `#FBF1D6` con check `#5FB97E`; borde de CREATE PASSWORD `#F2A78E`; y los SVG del sol y del check usan los mismos atributos `circle`, `path` y `polyline` que los mockups.
- [x] La tipografía es Fredoka en títulos y Nunito en texto, heredada sin cambios de `app/layout.tsx` ni `app/globals.css`.
- [x] No hay errores ni warnings en la consola del navegador.
- [x] `npx tsc --noEmit`, `npx eslint app components lib` y `npm run build` pasan.
- [x] Dos capturas a 924×540 guardadas en `.playwright-mcp/` coinciden con `references/pantallas/login.dc.html` y `references/pantallas/activar-cuenta.dc.html` en fondo `#FBF4EC`, padding del panel izquierdo `56px 60px`, padding del contenedor derecho `40px`, radios de 14px en inputs y 15px en el CTA, e íconos SVG, salvo el copy en inglés y la ausencia del selector de rol.

---

## Decisiones tomadas y descartadas

- **Sí:** copy en inglés, aunque AGENTS.md y los mockups estén en español; decisión explícita del usuario para mantener consistencia con SPEC 01 y SPEC 02.
- **Sí:** rutas `/sign-in` y `/activate`, con ambos CTA apuntando a `/` sin crear `familia-feed`.
- **Sí:** campo EMAIL en `/sign-in` con el valor `caro@opendaycare.com` del mockup.
- **Sí:** constantes en `lib/auth-data.ts` y componentes compartidos en `components/`, según la convención de SPEC 01 y SPEC 02.
- **No:** sección "INGRESO COMO", botones Personal/Familia ni `pickStaff`/`pickParent`. Decisión del usuario: el acceso es solo con email y contraseña, sin noción de rol; prevalece sobre la respuesta anterior que pedía el selector interactivo.
- **No:** autenticación, validación, sesión, persistencia, recuperación de contraseña ni casilla interactiva.
- **No:** Sidebar, responsive, dark mode ni pantallas nuevas.

---

## Riesgos identificados

| Riesgo | Mitigación |
| --- | --- |
| No existen screenshots de referencia para login y activar-cuenta | Comparar las capturas contra los HTML de los mockups y contra el color `#F2937A` del template de thumbnail. |
| `app/globals.css` fija el fondo `#F6ECDF` en `body` | Fijar `#FBF4EC` en el contenedor de cada página; no modificar las variables globales para no afectar `/` ni `/children`. |
| El lint global falla por `references/pantallas/support.js` | Ejecutar `npx eslint app components lib`. |
| Typed routes rechacen los `Link` a rutas nuevas | Crear los archivos de página antes de linkear y validar con `npx tsc --noEmit`. |

---

## Lo que **no** está en esta spec

- Selector de Personal/Familia ni lógica de roles.
- Autenticación, validación, persistencia ni envío de formularios.
- Recuperación de contraseña funcional ni casilla interactiva.
- La pantalla `familia-feed` ni otras pantallas nuevas.
- Sidebar, responsive/mobile, imágenes reales ni dark mode.

Cada uno de esos puntos, si se implementa, va en su propia spec.
