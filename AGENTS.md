# Reglas de Estructura y Sistema de Diseño — `yourpelu-app` (Frontend)

## 1. Sistema de Diseño e Identidad Visual (Mobile-First)
YourPelu es una aplicación **mobile-first oscura (PWA)** con estética azul profundo y acentos fucsia/rosa. Toda vista o componente nuevo debe respetar estrictamente esta identidad:

### Paleta de Colores (definida en `app/globals.css`)
- **Fondo principal de pantalla**: `bg-brandBlue` (`#1b1b45`).
- **Fondo oscuro estructural** (body, barras fijas, navs): `bg-darkBrandBlue` (`#15153a`).
- **Superficies de tarjetas / botones de menú**: `bg-luminiBrandBlue` (`#31316a`).
- **Superficies elevadas / dropdowns / modales**: `bg-exposeBrandBlue` (`#313156`).
- **Tonos secundarios suaves**: `bg-ligthBrandBlue` (`#4e4e86`), `bg-ligthyBrandBlue` (`#b0b0d8`).
- **Acento principal (brand accent)**: familia Tailwind `pink` (`text-pink-400`, `text-pink-500`, `border-pink-500`, `border-pink-600/30`, `bg-pink-600/10`, `bg-pink-500`).
- **Texto**: `text-white` para títulos/principal, `text-gray-300` / `text-gray-400` para subtítulos o metadatos.
- **No usar** el color obsoleto de `tailwind.config.js` (`#FFCE1B`).

### Tipografía, Espaciado y Componentes
- **Fuente principal**: `Lexend Deca` (configurada en `app/layout.tsx`).
- **Contenedor estándar de páginas en Workspace**:
  ```tsx
  <div className="px-4 py-2 max-w-4xl mx-auto space-y-4 animate-slideIn">
  ```
- **Encabezados de sección**: centrados, `text-2xl font-bold text-white tracking-tight`, destacando la palabra clave con `<span className="text-pink-400">...</span>`.
- **Tarjetas interactivas / accesos de menú**:
  `bg-luminiBrandBlue hover:bg-pink-600/10 border border-pink-600/30 hover:border-pink-500 rounded-2xl shadow-lg transition-all duration-200`
- **Grids mobile-first**: `grid grid-cols-2 gap-2 w-full` (usando `col-span-2` para ítems destacados de ancho completo).
- **Respetar navegación fija**: el layout de workspace reserva espacio inferior (`pb-16`) para `BottomNavWorkspace`; no superponer botones flotantes sobre la barra inferior (`z-50`).
- **Iconografía**: usar exclusivamente `react-icons`.
- **Animaciones**: usar las clases utilitarias existentes (`animate-fadeIn`, `animate-slideIn`, `animate-fade-in-out`) y spinners consistentes (`border-4 border-pink-500 border-t-transparent rounded-full animate-spin`).

### Librerías UI Permitidas / Restricciones
- **Estilos**: Tailwind CSS v4 + utilidades de `app/globals.css`.
- **No agregar nuevas librerías de UI o calendarios**: evitar importar `@mui/material`, `@headlessui/react` o `axios` en componentes nuevos (son dependencias a reducir/eliminar). Usar Tailwind nativo para inputs, modales y formularios.

## 2. Estructura de Rutas (Next.js 16 App Router)
```
app/
├── (public)/          # Rutas públicas de auth (/, /login, /register, /login-setup, /setup-account)
├── initial-setup/     # Wizard de configuración inicial del establecimiento
├── turnos/[slug]/     # Reserva pública de turnos
├── feed/[slug]/       # Feed público del establecimiento (no duplicar en public-feed/)
├── workspace/         # Panel autenticado
│   ├── commercial/    # Servicios, turnos, horarios, productos, insumos, clientes, info
│   ├── finance/       # Finanzas del establecimiento (admin)
│   ├── metrics/       # Métricas del establecimiento (admin)
│   ├── staff/         # Gestión de staff (admin)
│   ├── user-staff/    # Panel dedicado al rol staff (appointments, finance, metrics)
│   ├── profile/       # Perfil del usuario
│   └── components/    # Componentes compartidos del workspace
├── components/        # Componentes UI globales reutilizables
├── context/           # React Contexts (EstablishmentContext, WizardContext)
├── hooks/             # Hooks de datos y negocio (`use*.ts`)
└── lib/               # Helpers HTTP (`apiGet`, `apiPost`, `apiPut`, `apiPatch`, `apiDelete`) y utilidades
```
- **Prefijo obligatorio de workspace**: usar siempre `/workspace/*`. **Nunca** crear links hacia el prefijo legacy `/dashboard/*`.
- **Layouts**: solo `app/layout.tsx` puede renderizar `<html>` y `<body>`. Los layouts anidados nunca deben declarar `<html>` ni `<body>`.
- **Separación página vs componente**: no importar un `page.tsx` como componente dentro de un `layout.tsx` u otra página; extraer la UI reutilizable a una carpeta `components/`.

## 3. Datos, Autenticación y Estado
- **Clientes HTTP**: realizar todas las llamadas al backend mediante los helpers en `app/lib/` (`apiGet`, `apiPost`, `apiPut`, `apiPatch`, `apiDelete`) usando `NEXT_PUBLIC_API_URL` y `credentials: "include"`. No usar `apiUpdate.ts` (duplicado de `apiPut.ts`) ni `useFakeAuth.ts`.
- **Autenticación y roles**:
  - Respetar la separación de rutas por rol (`admin` vs `staff` → `/workspace/user-staff/*`).
  - No crear nuevos hooks de autenticación; centralizar el uso en el hook/contexto vigente y evitar llamadas redundantes a `/auth/me`.
- **Eventos de establecimiento**: usar un único nombre de evento consistente (`establishment-changed`) al notificar cambios del establecimiento activo.

## 4. Calidad de Código y TypeScript
- **Tipado estricto**: evitar `any` en props, estados y respuestas de API. Reutilizar o centralizar tipos en `types/` (siguiendo el patrón de `types/establishment-finance.ts` y `types/user-metrics.ts`) en lugar de redefinir `User` o `Establishment` en cada archivo.
- **Limpieza**: no dejar `console.log` en código de producción ni archivos duplicados.
