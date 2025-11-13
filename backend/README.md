# NestJS Backend - Sports Analysis API

## Instalación y configuración

### Prerrequisitos
- Node.js (v16 o superior)
- PostgreSQL
- npm o yarn

### Instalación
```bash
cd backend
npm install
```

### Configuración de la base de datos
1. Crear una base de datos PostgreSQL llamada `sports_analysis`
2. Copiar el archivo `env.example` a `.env` y configurar las variables:
```bash
cp env.example .env
```

3. Editar `.env` con tus credenciales de base de datos:
```
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=tu_usuario
DATABASE_PASSWORD=tu_password
DATABASE_NAME=sports_analysis
```

### Ejecutar la aplicación
```bash
# Desarrollo
npm run start:dev

# Producción
npm run build
npm run start:prod
```

## API Endpoints

### Autenticación
- `POST /auth/login` - Iniciar sesión
- `GET /auth/profile` - Obtener perfil del usuario
- `POST /auth/init-users` - Crear usuarios por defecto

### Usuarios
- `GET /users` - Obtener todos los usuarios
- `GET /users/:id` - Obtener usuario por ID
- `POST /users` - Crear usuario
- `PATCH /users/:id` - Actualizar usuario
- `DELETE /users/:id` - Eliminar usuario

### Deportistas
- `GET /athletes` - Obtener todos los deportistas
- `GET /athletes/:id` - Obtener deportista por ID
- `POST /athletes` - Crear deportista
- `PATCH /athletes/:id` - Actualizar deportista
- `DELETE /athletes/:id` - Eliminar deportista

### Biometría
- `GET /biometrics` - Obtener todos los datos biométricos
- `GET /biometrics/:id` - Obtener datos biométricos por ID
- `GET /biometrics/latest/:athleteId` - Obtener datos más recientes de un deportista
- `POST /biometrics` - Crear datos biométricos
- `PATCH /biometrics/:id` - Actualizar datos biométricos
- `DELETE /biometrics/:id` - Eliminar datos biométricos

### Historial Médico
- `GET /medical-history` - Obtener todos los registros médicos
- `GET /medical-history/:id` - Obtener registro médico por ID
- `POST /medical-history` - Crear registro médico
- `PATCH /medical-history/:id` - Actualizar registro médico
- `DELETE /medical-history/:id` - Eliminar registro médico
- `POST /medical-history/:id/progress` - Agregar progreso a una lesión
- `GET /medical-history/:id/progress` - Obtener progreso de una lesión

## Documentación API
Una vez que el servidor esté ejecutándose, puedes acceder a la documentación Swagger en:
http://localhost:3000/api

## Usuarios por defecto
Para crear los usuarios de prueba, ejecuta:
```bash
curl -X POST http://localhost:3000/auth/init-users
```

Usuarios creados:
- **CT**: `ct` / `ct123`
- **Deportista**: `deportista` / `deportista123`
- **Admin**: `admin` / `admin123`
