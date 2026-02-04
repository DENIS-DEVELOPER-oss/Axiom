# SYNIA LAB - Plataforma de Gestión de Investigación Científica

## Proyecto

Aplicación web multi-rol para gestión de proyectos de investigación, asesoría de tesis, cursos y artículos científicos. Orientada al mercado peruano (idioma español).

## Stack Tecnológico

- **Framework**: Next.js 15 (App Router) + React 19 + TypeScript
- **Base de datos**: Prisma 6 con SQLite (desarrollo), migratable a PostgreSQL
- **Autenticación**: NextAuth v4 con Credentials Provider y JWT
- **UI**: Radix UI + Tailwind CSS v4 + CVA (class-variance-authority)
- **Validación**: Zod
- **Iconos**: lucide-react
- **Gráficos**: Recharts

## Comandos

```bash
npm run dev          # Servidor en puerto 5000
npm run build        # Build de producción
npm run lint         # ESLint
npx prisma db push   # Sincronizar schema con DB
npx prisma db seed   # Poblar datos de prueba
npx prisma studio    # UI visual de la base de datos
```

## Estructura del Proyecto

```
D:\AXIOM/
├── prisma/
│   ├── schema.prisma      # Modelos: User, Organization, Membership, Client,
│   │                      # Project, Task, Payment, Document, Curso,
│   │                      # CursoUsuario, Articulo, ArticuloUsuario,
│   │                      # Account, Session, VerificationToken
│   ├── seed.ts            # Datos de prueba
│   └── dev.db             # Base de datos SQLite
├── src/
│   ├── app/
│   │   ├── (main)/        # Páginas públicas (landing, services, courses, etc.)
│   │   ├── admin/         # Dashboard y CRUD admin (protegido: rol ADMIN)
│   │   ├── asesor/        # Dashboard asesor (protegido: rol ADMIN, ASESOR)
│   │   ├── cliente/       # Dashboard cliente (protegido: rol ADMIN, ASESOR, CLIENTE)
│   │   ├── auth/          # Páginas de signin/signup
│   │   ├── api/           # 23 API routes (CRUD + dashboards)
│   │   ├── layout.tsx     # Layout raíz (Geist fonts, Toaster)
│   │   └── globals.css    # Variables CSS, gradientes, animaciones
│   ├── components/
│   │   ├── ui/            # Componentes base (shadcn-style): button, input, card,
│   │   │                  # table, dialog, select, badge, skeleton, etc.
│   │   ├── layout/        # Navbar, Footer, Sidebar (colapsable, responsive)
│   │   └── dashboard/     # StatsCard
│   ├── lib/
│   │   ├── auth.ts        # Configuración NextAuth (CredentialsProvider + JWT)
│   │   ├── prisma.ts      # Singleton de Prisma Client
│   │   ├── rbac.ts        # Permisos por rol (hasPermission, getRoleRedirect)
│   │   ├── api-helpers.ts # getCurrentUser, checkPermission, paginatedResponse
│   │   ├── utils.ts       # cn() para merge de clases Tailwind
│   │   └── validations/   # Schemas Zod: auth, client, project, task, payment, curso, articulo
│   ├── middleware.ts       # Protección de rutas por rol con withAuth
│   └── types/
│       └── next-auth.d.ts  # Augmentación de tipos NextAuth (role, organizationId)
```

## Arquitectura

### Roles (RBAC)

| Rol | Acceso | Ruta base |
|-----|--------|-----------|
| ADMIN | Todo el sistema | /admin |
| ASESOR | Clientes, proyectos, tareas, documentos | /asesor |
| CLIENTE | Solo sus proyectos y cursos (lectura) | /cliente |
| COAUTOR | Participación en cursos y artículos | - |
| COLABORADOR | Colaboración limitada en proyectos | - |

### Multi-tenancy

Cada usuario pertenece a una `Organization` a través de `Membership`. Todas las queries están scoped por `organizationId` del usuario autenticado.

### API Routes

Patrón consistente en todos los endpoints:
- Autenticación via `getCurrentUser()` de api-helpers
- Permisos via `hasPermission(role, "resource:action")` de rbac
- Scoping por organización en todas las queries
- Paginación con `getPaginationParams()` y `paginatedResponse()`
- Validación con schemas Zod en POST/PUT
- Next.js 15 params: `params: Promise<{ id: string }>` con `await params`

### Modelos Prisma (campos clave)

- **Project**: `name` (no "title"), no tiene campo `progress`
- **Task**: `title`, `status`, `priority`, `dueDate`, `projectId`, `assigneeId`, `creatorId`
- **Curso**: `title`, `category` (no "modality"), `content` (no "syllabus"), `price`, `duration`
- **Articulo**: `title`, `abstract`, `journal`, `doi`, `publishedAt` (no "submissionDate")
- **Client**: `name`, `email`, `phone`, `company`, `status`

## Convenciones de Código

### Estilos

- Tailwind CSS v4 usando `@import "tailwindcss"` y `@theme inline` en globals.css (NO tailwind.config.ts)
- Variables CSS en HSL: `--primary: 172 66% 40%` (teal)
- Clases custom: `.gradient-bg`, `.gradient-text`, `.glass-effect`
- Componentes UI siguen el patrón shadcn: `React.forwardRef` + CVA + `cn()`

### Páginas

- Páginas client-side usan `"use client"` con `useState` + `useEffect` + `fetch`
- Dashboards protegidos wrappean children con `<SessionProvider>` en el layout
- Tablas CRUD: búsqueda, paginación, diálogos para crear/editar

### Formularios en API

- POST/PUT envían JSON con campo `name` para proyectos (no `title`)
- Las fechas se envían como strings ISO y se convierten a `Date` en el servidor
- `clientId` es requerido para proyectos (validación Zod)

## Usuarios de Prueba

| Rol | Email | Contraseña |
|-----|-------|------------|
| Admin | admin@synialab.com | admin123 |
| Asesor | asesor@synialab.com | asesor123 |
| Cliente | cliente@synialab.com | cliente123 |

## Variables de Entorno

```
DATABASE_URL="file:./dev.db"
NEXTAUTH_SECRET="<cambiar-en-produccion>"
NEXTAUTH_URL="http://localhost:5000"
```

## Notas Importantes

- La DB SQLite está en `prisma/dev.db`. Para resetear: `npx prisma db push --force-reset && npx prisma db seed`
- El middleware solo protege rutas `/admin/*`, `/asesor/*`, `/cliente/*`
- Las API routes validan permisos internamente con RBAC
- El seed crea una organización "SYNIA LAB" con slug `synia-lab`
- Passwords hasheados con bcryptjs (12 rounds)
