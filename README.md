# Performance Sports App

Una aplicación completa de análisis deportivo y rendimiento construida con arquitectura de microservicios.

## 🏗️ Arquitectura del Proyecto

```
analis-deportivo-web/
├── src/                         # Frontend (Vite + React)
│   ├── components/              # Componentes React
│   │   ├── SportsDashboard.jsx
│   │   ├── Login.jsx
│   │   ├── Biometria.jsx
│   │   ├── CalendarView.jsx
│   │   ├── Configuracion.jsx
│   │   ├── DeviceConnection.jsx
│   │   ├── entrenamiento.jsx
│   │   ├── GestionClubes.jsx
│   │   ├── HistorialMedico.jsx
│   │   ├── Objetivos.jsx
│   │   ├── OnboardingForm.jsx
│   │   ├── Social.jsx
│   │   └── VideoAnalisis.jsx
│   ├── contexts/                # Contextos de React
│   │   ├── AuthContext.jsx
│   │   ├── CalendarEventsContext.jsx
│   │   └── VideoAnalisisContext.jsx
│   ├── services/                # Servicios API
│   │   ├── apiFootball.js
│   │   ├── biometricsService.js
│   │   ├── clubService.js
│   │   └── userService.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── backend/                     # NestJS API
│   ├── src/
│   │   ├── athletes/           # Módulo de atletas
│   │   ├── auth/               # Autenticación JWT
│   │   ├── biometrics/         # Datos biométricos
│   │   ├── clubs/              # Gestión de clubes
│   │   ├── medical-history/   # Historial médico
│   │   ├── teams/              # Gestión de equipos
│   │   ├── users/              # Gestión de usuarios
│   │   ├── app.module.ts
│   │   ├── main.ts
│   │   └── seed.ts
│   ├── test/                   # Tests E2E
│   ├── dist/                   # Build compilado
│   ├── docker-compose.yml
│   └── Dockerfile
│
├── main.py                     # ML Service (FastAPI)
├── requirements.txt            # Dependencias Python
│
├── package.json                # Frontend dependencies
├── vite.config.js              # Configuración Vite
├── tailwind.config.js          # Configuración Tailwind
└── README.md
```

## 🚀 Características Principales

### Frontend (Vite + React)
- **Dashboard Interactivo**: Visualización en tiempo real de métricas deportivas
- **Gráficos Avanzados**: Charts de rendimiento, zonas de entrenamiento, análisis de fatiga
- **Gestión de Clubes y Divisiones**: Sistema completo para administrar clubes y sus equipos
- **Onboarding Inteligente**: Proceso guiado de 3 pasos para nuevos usuarios
- **Gestión de Entrenamientos**: Planificación, seguimiento y análisis de sesiones
- **Análisis Social**: Comparación con otros atletas, rankings, desafíos
- **Biometría**: Seguimiento de datos biométricos y conexión con dispositivos
- **Historial Médico**: Registro y seguimiento de lesiones y progreso médico
- **Análisis de Video**: Análisis de videos deportivos
- **Calendario**: Gestión de eventos y partidos
- **Integración con API-Football**: Datos de ligas, equipos y partidos
- **Responsive Design**: Optimizado para desktop, tablet y móvil

### Backend (NestJS)
- **API RESTful**: Endpoints para todas las funcionalidades
- **Autenticación JWT**: Sistema seguro de autenticación con Passport
- **Base de Datos**: PostgreSQL con TypeORM
- **Módulos Organizados**: 
  - Auth: Autenticación y autorización
  - Users: Gestión de usuarios con onboarding
  - Clubs: Gestión de clubes deportivos
  - Teams: Gestión de equipos y divisiones
  - Athletes: Gestión de atletas
  - Biometrics: Datos biométricos y sincronización con dispositivos
  - Medical History: Historial médico y seguimiento de lesiones
- **Documentación**: Swagger/OpenAPI integrado
- **Seeding**: Scripts para poblar la base de datos inicial

### ML Service (Python/FastAPI)
- **Predicción de Fatiga**: Análisis de patrones de entrenamiento basado en frecuencia cardíaca, duración e intensidad
- **Predicción de Rendimiento**: Forecasting basado en datos históricos de entrenamiento
- **Análisis de Riesgo de Lesiones**: Detección temprana de patrones de riesgo
- **Recomendaciones Personalizadas**: IA para optimizar entrenamientos
- **API RESTful**: Endpoints para predicciones y análisis

## 🛠️ Tecnologías Utilizadas

### Frontend
- **Vite** - Build tool y dev server
- **React 18** - Biblioteca UI
- **JavaScript (JSX)** - Lenguaje de programación
- **Tailwind CSS** - Framework de estilos
- **Recharts** - Librería de gráficos
- **Lucide React** - Iconos
- **React Context API** - Gestión de estado global

### Backend
- **NestJS** - Framework Node.js
- **TypeScript** - Tipado estático
- **PostgreSQL** - Base de datos
- **TypeORM** - ORM
- **JWT** - Autenticación
- **Passport** - Estrategias de autenticación
- **Swagger** - Documentación API

### ML Service
- **FastAPI** - Framework Python
- **TensorFlow/PyTorch** - Machine Learning
- **Scikit-learn** - Algoritmos ML
- **Pandas/NumPy** - Manipulación de datos
- **XGBoost/LightGBM** - Modelos de boosting

## 📦 Instalación y Configuración

### Prerrequisitos
- Node.js 18+
- Python 3.9+
- PostgreSQL 13+
- npm/yarn

### Frontend
```bash
npm install
npm run dev
```
El frontend se ejecuta en `http://localhost:3000`

### Backend
```bash
cd backend
npm install
npm run start:dev
```
El backend se ejecuta en `http://localhost:3001`
La documentación Swagger está disponible en `http://localhost:3001/api`

### ML Service
```bash
pip install -r requirements.txt
python main.py
```
El servicio ML se ejecuta en `http://localhost:8000`

## 🔧 Variables de Entorno

### Frontend (.env.local)
```
VITE_API_URL=http://localhost:3001
VITE_ML_SERVICE_URL=http://localhost:8000
```

### Backend (.env)
```
# Database
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=password
DATABASE_NAME=sports_analysis

# JWT
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=24h

# App
PORT=3001
NODE_ENV=development

# CORS
CORS_ORIGIN=http://localhost:3000

# ML Service
ML_SERVICE_URL=http://localhost:8000
```

### ML Service (.env)
```
# Opcional: Si el servicio ML necesita acceso a la base de datos
DATABASE_URL=postgresql://user:password@localhost:5432/sports_analysis
MODEL_PATH=./models/
```

## 📊 Funcionalidades del Dashboard

### Dashboard Editable y Personalizable ✨

El dashboard incluye un sistema completo de widgets personalizables:

- **🎛️ Gestión de Widgets**: Activa, desactiva y reordena widgets con drag & drop
- **📏 Tamaños Flexibles**: Cambia el tamaño de cada widget (pequeño, mediano, grande, completo)
- **➕ Widgets Personalizados**: Crea tus propios gráficos cruzando datos de la app
- **🎨 Personalización Completa**: Elige tipo de gráfico, colores y fuentes de datos
- **💾 Persistencia**: Tu configuración se guarda automáticamente

#### Crear Widgets Personalizados

Puedes crear widgets de estadísticas personalizados con:
- **5 Tipos de Gráficos**: Línea, Barras, Área, Circular, Radar
- **4 Fuentes de Datos**: Rendimiento, Partidos, Zonas, Estadísticas
- **Campos Cruzables**: Combina cualquier métrica disponible
- **Visualización Flexible**: Ajusta tamaños, colores y estilos

Ver [Guía Completa de Widgets](WIDGETS_PERSONALIZADOS.md) para más detalles.

### Widgets Por Defecto

1. **Métricas en Tiempo Real**
   - Frecuencia cardíaca
   - Calorías quemadas
   - Distancia recorrida
   - Tiempo de entrenamiento

2. **Análisis de Rendimiento**
   - Gráficos de evolución con Recharts
   - Comparación de períodos
   - Tendencias y patrones
   - Predicciones de rendimiento desde ML Service

3. **Gestión de Entrenamientos**
   - Planificación de sesiones
   - Seguimiento en tiempo real
   - Análisis post-entrenamiento
   - Historial completo

4. **Biometría**
   - Registro de datos biométricos
   - Conexión con dispositivos wearables
   - Sincronización de datos

5. **Historial Médico**
   - Registro de lesiones
   - Seguimiento del progreso de recuperación
   - Historial completo de registros médicos

6. **Análisis Social**
   - Comparación con otros atletas
   - Rankings y logros
   - Gestión de equipos
   - Compartir progreso

7. **Calendario y Eventos**
   - Vista de calendario de entrenamientos
   - Gestión de partidos y eventos
   - Integración con API-Football para datos de ligas y equipos

8. **Análisis de Video**
   - Carga y análisis de videos deportivos
   - Contexto para análisis de rendimiento

9. **Objetivos**
   - Establecimiento de metas
   - Seguimiento de objetivos

## 🤖 Machine Learning

### Endpoints del ML Service

El servicio ML expone los siguientes endpoints:

- `POST /predict/fatigue` - Predicción de fatiga basada en datos de entrenamiento
- `POST /predict/performance` - Predicción de rendimiento futuro
- `POST /analyze/injury-risk` - Análisis de riesgo de lesiones
- `GET /health` - Health check del servicio

### Modelos Implementados
- **Fatiga**: Predicción basada en frecuencia cardíaca, duración e intensidad
- **Rendimiento**: Forecasting usando datos históricos de entrenamiento
- **Lesiones**: Análisis de patrones de riesgo y factores de lesión
- **Recomendaciones**: Sistema de recomendaciones personalizadas para optimizar entrenamientos

### Datos Utilizados
- Frecuencia cardíaca (array de valores)
- Duración del entrenamiento
- Intensidad del entrenamiento
- Tipo de deporte
- Datos históricos de rendimiento

## 📱 Mobile

Actualmente no hay implementación móvil. El frontend es responsive y funciona en dispositivos móviles a través del navegador.

## 🚀 Despliegue

### Docker
```bash
docker-compose up -d
```

### Despliegue en Render

Esta aplicación está lista para desplegarse en Render usando el archivo `render.yaml` incluido.

#### Prerrequisitos
1. Cuenta en [Render](https://render.com)
2. Repositorio Git (GitHub, GitLab o Bitbucket) con el código

#### Pasos para Desplegar

1. **Conectar el Repositorio**
   - Ve a tu dashboard de Render
   - Haz clic en "New" → "Blueprint"
   - Conecta tu repositorio Git
   - Render detectará automáticamente el archivo `render.yaml`

2. **Configurar Variables de Entorno**

   **Frontend (sports-dashboard-frontend):**
   - `PORT`: `10000` (Render lo configura automáticamente)
   - `VITE_API_URL`: URL del backend desplegado (ej: `https://sports-analysis-backend.onrender.com`)
   - `VITE_ML_SERVICE_URL`: URL del servicio ML (ej: `https://sports-ml-service.onrender.com`)

   **Backend (sports-analysis-backend):**
   - `DATABASE_URL`: Se configura automáticamente desde la base de datos
   - `JWT_SECRET`: Se genera automáticamente (o configúralo manualmente)
   - `JWT_EXPIRES_IN`: `24h`
   - `CORS_ORIGIN`: URL del frontend desplegado (ej: `https://sports-dashboard-frontend.onrender.com`)
   - `ML_SERVICE_URL`: URL del servicio ML (ej: `https://sports-ml-service.onrender.com`)
   - `NODE_ENV`: `production`
   - `PORT`: `10000` (Render lo configura automáticamente)

   **ML Service (sports-ml-service):**
   - `CORS_ORIGINS`: URLs separadas por comas (ej: `https://sports-dashboard-frontend.onrender.com,https://sports-analysis-backend.onrender.com`)
   - `PORT`: `10000` (Render lo configura automáticamente)

3. **Desplegar**
   - Render creará automáticamente los 3 servicios y la base de datos
   - El despliegue puede tardar varios minutos la primera vez
   - Una vez completado, cada servicio tendrá su propia URL

4. **Configurar URLs después del Despliegue**
   - Después del primer despliegue, actualiza las variables de entorno con las URLs reales
   - Especialmente `CORS_ORIGIN` y `CORS_ORIGINS` deben apuntar a las URLs de producción

5. **Ejecutar Migraciones/Seeding (Opcional)**
   ```bash
   # Conectarte al servicio backend y ejecutar:
   npm run seed
   ```

#### Notas Importantes
- El plan gratuito de Render puede poner los servicios en "sleep" después de inactividad
- Para producción, considera usar planes pagos para mejor rendimiento
- La base de datos PostgreSQL se crea automáticamente con el plan gratuito
- Las variables de entorno se pueden actualizar en cualquier momento desde el dashboard

### Otros Proveedores de Producción
- Frontend: Vercel/Netlify (build estático con Vite)
- Backend: AWS/DigitalOcean/Docker
- ML Service: AWS SageMaker/Google Cloud AI/Docker
- Base de datos: AWS RDS/Google Cloud SQL/PostgreSQL

## 📚 Documentación Adicional

- [Guía de Onboarding](ONBOARDING_GUIDE.md) - Sistema de primer ingreso de usuarios
- [Gestión de Clubes y Divisiones](CLUBES_Y_DIVISIONES.md) - Sistema de clubes y equipos
- [Widgets Personalizados](WIDGETS_PERSONALIZADOS.md) - Creación de widgets en el dashboard

## 📈 Roadmap

- [x] Sistema de onboarding para nuevos usuarios
- [x] Gestión de clubes y divisiones
- [ ] Integración con wearables (Apple Watch, Garmin)
- [ ] Análisis de video con IA
- [ ] Nutrición inteligente
- [ ] Coaching virtual
- [ ] Realidad aumentada para entrenamientos

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature
3. Commit tus cambios
4. Push a la rama
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para detalles.

## 📞 Soporte

Para soporte técnico, contacta a [soporte@performancesports.com](mailto:soporte@performancesports.com)
