# Guía de Despliegue en Render

Esta guía te ayudará a desplegar la aplicación Performance Sports en Render.

## 📋 Prerrequisitos

1. Cuenta en [Render](https://render.com) (gratuita disponible)
2. Repositorio Git (GitHub, GitLab o Bitbucket) con el código

## 🚀 Pasos para Desplegar

### 1. Preparar el Repositorio

Asegúrate de que tu código esté en un repositorio Git y que el archivo `render.yaml` esté en la raíz del proyecto.

### 2. Conectar con Render

1. Inicia sesión en [Render Dashboard](https://dashboard.render.com)
2. Haz clic en **"New"** → **"Blueprint"**
3. Conecta tu repositorio Git
4. Render detectará automáticamente el archivo `render.yaml`

### 3. Configurar Variables de Entorno

Después de que Render cree los servicios, necesitarás configurar las variables de entorno. **IMPORTANTE**: Primero espera a que todos los servicios se desplieguen para obtener las URLs.

#### Frontend (sports-dashboard-frontend)

```
PORT=10000
VITE_API_URL=https://sports-analysis-backend.onrender.com
VITE_ML_SERVICE_URL=https://sports-ml-service.onrender.com
```

#### Backend (sports-analysis-backend)

```
DATABASE_URL=<Se configura automáticamente desde la base de datos>
JWT_SECRET=<Se genera automáticamente o configúralo manualmente>
JWT_EXPIRES_IN=24h
CORS_ORIGIN=https://sports-dashboard-frontend.onrender.com
ML_SERVICE_URL=https://sports-ml-service.onrender.com
NODE_ENV=production
PORT=10000
```

#### ML Service (sports-ml-service)

```
CORS_ORIGINS=https://sports-dashboard-frontend.onrender.com,https://sports-analysis-backend.onrender.com
PORT=10000
```

### 4. Orden de Configuración

1. **Primer despliegue**: Deja que Render cree todos los servicios
2. **Obtén las URLs**: Cada servicio tendrá una URL única (ej: `https://sports-analysis-backend.onrender.com`)
3. **Actualiza variables**: Ve a cada servicio y actualiza las variables de entorno con las URLs reales
4. **Re-despliega**: Después de actualizar las variables, Render re-desplegará automáticamente

### 5. Verificar el Despliegue

- **Frontend**: Debería mostrar la aplicación React
- **Backend**: Visita `https://tu-backend.onrender.com/api` para ver la documentación Swagger
- **ML Service**: Visita `https://tu-ml-service.onrender.com/health` para verificar el estado

## 🔧 Solución de Problemas

### Error de CORS
- Asegúrate de que `CORS_ORIGIN` en el backend apunte exactamente a la URL del frontend
- Asegúrate de que `CORS_ORIGINS` en el ML service incluya todas las URLs necesarias

### Error de Conexión a Base de Datos
- Verifica que `DATABASE_URL` esté configurado correctamente
- La base de datos puede tardar unos minutos en estar lista después de crearse

### Servicios en Sleep
- En el plan gratuito, los servicios pueden entrar en "sleep" después de 15 minutos de inactividad
- La primera solicitud después del sleep puede tardar ~30 segundos
- Considera usar un plan pago para producción

### Build Fails
- Verifica los logs de build en Render
- Asegúrate de que todas las dependencias estén en `package.json` o `requirements.txt`
- Verifica que los comandos de build sean correctos

## 📝 Notas Adicionales

- El archivo `render.yaml` configura automáticamente los 3 servicios y la base de datos
- La base de datos PostgreSQL se crea automáticamente con el plan gratuito
- Puedes actualizar las variables de entorno en cualquier momento desde el dashboard
- Los cambios en variables de entorno requieren un re-despliegue automático

## 🔐 Seguridad

- **NUNCA** subas archivos `.env` al repositorio
- Usa variables de entorno secretas en Render para información sensible
- Genera un `JWT_SECRET` fuerte y único para producción
- Considera usar HTTPS siempre (Render lo proporciona automáticamente)

