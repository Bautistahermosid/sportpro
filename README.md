<h1 align="center">SportPro</h1>

<p align="center">
  Plataforma web para cuerpos técnicos y deportistas: rendimiento del equipo, entrenamientos, calendario, historial médico y análisis táctico en un solo lugar.<br>
  <a href="https://sportpro-iota.vercel.app"><strong>sportpro-iota.vercel.app »</strong></a>
</p>

<p align="center">
  <img alt="React 18" src="https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-646cff?logo=vite&logoColor=white">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind-38bdf8?logo=tailwindcss&logoColor=white">
  <img alt="NestJS" src="https://img.shields.io/badge/NestJS-e0234e?logo=nestjs&logoColor=white">
  <img alt="PostgreSQL" src="https://img.shields.io/badge/PostgreSQL-4169e1?logo=postgresql&logoColor=white">
  <img alt="FastAPI" src="https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white">
</p>

---

## Qué es

SportPro es una app para clubes. Un club se registra y crea sus divisiones y equipos. Los usuarios entran con uno de dos roles:

- **CT (cuerpo técnico)**: gestiona el club, arma alineaciones, registra mapas de pases y sigue el estado del plantel.
- **Deportista**: ve su calendario, sus entrenamientos, sus objetivos y su historial médico.

Al entrar por primera vez, un onboarding guiado completa el perfil (3 pasos para el CT, 4 para deportistas).

## Funcionalidades

| Sección | Qué incluye |
|---|---|
| **Dashboard** | Estadísticas del equipo, rendimiento, radar de métricas, zonas del campo, próximos partidos y resultados recientes. Los widgets se pueden mostrar u ocultar, reordenar con drag & drop y cambiar de tamaño. También podés crear widgets propios (línea, barras, área, circular o radar) cruzando datos de la app. |
| **Calendario** | Partidos, entrenamientos y eventos del equipo. |
| **Entrenamientos** | Planificación y seguimiento de sesiones. |
| **Objetivos** | Metas con seguimiento y actualizaciones de progreso. |
| **Alineación** *(CT)* | Formaciones por deporte con jugadores que se arrastran en la cancha. |
| **Mapa de Pases** *(CT)* | Registro de pases por partido, conexiones entre jugadores y mapa de calor. |
| **Organización** *(CT)* | Gestión del club, sus divisiones y equipos. |
| **Historial Médico** | Lesiones, seguimiento de la recuperación, vacunas y documentos. |
| **Configuración** | Perfil, preferencias, notificaciones, privacidad, dispositivos y datos. |

## Arquitectura

```mermaid
flowchart LR
  FE["Frontend<br/>React + Vite"] -- REST + JWT --> BE["Backend<br/>NestJS"]
  BE -- TypeORM --> DB[("PostgreSQL<br/>Supabase")]
  ML["Servicio ML<br/>FastAPI (prototipo)"]
```

- **Frontend** (`src/`): React 18, Tailwind, Recharts y Lucide. Habla con el backend a través de los servicios de `src/services/`.
- **Backend** (`backend/`): NestJS con TypeORM, autenticación JWT con Passport, validación con DTOs y documentación con Swagger.
  - Módulos: `auth`, `users`, `clubs`, `teams`, `athletes`, `matches`, `calendar-events`, `pass-map`, `medical-history` y `biometrics`.
- **Base de datos**: PostgreSQL. El esquema completo para Supabase está en [`supabase/schema.sql`](supabase/schema.sql).
- **Servicio ML** (`main.py`): API en FastAPI con endpoints de fatiga, rendimiento y riesgo de lesión. Por ahora **devuelve respuestas simuladas** y no está conectado al frontend (ver [hoja de ruta](#hoja-de-ruta)).

## Correrlo localmente

Requisitos: Node.js 18+, Docker (o un PostgreSQL propio) y, opcionalmente, Python 3.10 u 3.11 para el servicio ML (TensorFlow 2.15 no soporta versiones más nuevas).

### 1. Base de datos

```bash
cd backend
docker compose up -d postgres
```

### 2. Backend (http://localhost:3001)

```bash
cd backend
cp env.example .env      # completá JWT_SECRET y poné PORT=3001
npm install
npm run start:dev
npm run seed             # en otra terminal: usuarios, equipo y datos de ejemplo
```

La documentación de la API queda en http://localhost:3001/api (Swagger).

### 3. Frontend (http://localhost:3000)

```bash
npm install
npm run dev
```

Por defecto apunta a `http://localhost:3001`. Para otra URL, definí `VITE_API_URL` en un `.env`.

### 4. Servicio ML (opcional, http://localhost:8000)

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python main.py
```

## Deploy

- **Vercel**: el frontend y el backend se despliegan como proyectos separados. El backend usa [`backend/api/index.ts`](backend/api/index.ts) como función serverless.
- **Render**: [`render.yaml`](render.yaml) define el frontend, el backend, el servicio ML y la base de datos. Pasos en [`RENDER_DEPLOY.md`](RENDER_DEPLOY.md).

## Documentación

- [Guía de onboarding](ONBOARDING_GUIDE.md)
- [Clubes y divisiones](CLUBES_Y_DIVISIONES.md) · [inicio rápido](QUICK_START_CLUBES.md)
- [Widgets personalizados](WIDGETS_PERSONALIZADOS.md) · [ejemplos](EJEMPLOS_WIDGETS.md)
- [Deploy en Render](RENDER_DEPLOY.md) · [inicio rápido](QUICK_START_RENDER.md)

## Hoja de ruta

- [ ] Entrenar modelos reales de fatiga, rendimiento y riesgo de lesión, y mostrar sus predicciones en el dashboard.
- [ ] Pantalla de biometría y conexión con wearables (el módulo `biometrics` ya existe en el backend).
- [ ] Análisis de video de partidos y entrenamientos.
- [ ] Datos de ligas reales vía API-Football.
- [ ] Tests del frontend y más tests E2E del backend.

## Estructura

```
src/                    # Frontend
├── components/         # Secciones: dashboard, calendario, médico, mapa de pases…
├── contexts/           # AuthContext, CalendarEventsContext
└── services/           # Clientes de la API REST
backend/
├── src/<módulo>/       # Controller, service, entidades y DTOs por dominio
├── api/index.ts        # Entrada serverless para Vercel
└── docker-compose.yml  # PostgreSQL + backend
supabase/schema.sql     # Esquema de la base de datos
main.py                 # Servicio ML (FastAPI)
render.yaml             # Blueprint de Render
```
