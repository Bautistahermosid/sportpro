# 🚀 Inicio Rápido - Despliegue en Render

## Pasos Rápidos

1. **Sube tu código a GitHub/GitLab/Bitbucket**

2. **En Render Dashboard:**
   - Click en "New" → "Blueprint"
   - Conecta tu repositorio
   - Render detectará `render.yaml` automáticamente

3. **Espera el primer despliegue** (5-10 minutos)

4. **Configura las variables de entorno** con las URLs reales:

   **Frontend:**
   ```
   VITE_API_URL=https://[tu-backend-url].onrender.com
   VITE_ML_SERVICE_URL=https://[tu-ml-service-url].onrender.com
   ```

   **Backend:**
   ```
   CORS_ORIGIN=https://[tu-frontend-url].onrender.com
   ML_SERVICE_URL=https://[tu-ml-service-url].onrender.com
   ```

   **ML Service:**
   ```
   CORS_ORIGINS=https://[tu-frontend-url].onrender.com,https://[tu-backend-url].onrender.com
   ```

5. **Re-despliega** (automático al cambiar variables)

## ✅ Verificación

- Frontend: `https://[tu-frontend-url].onrender.com`
- Backend API: `https://[tu-backend-url].onrender.com/api`
- ML Health: `https://[tu-ml-service-url].onrender.com/health`

## 📚 Documentación Completa

Ver `RENDER_DEPLOY.md` para detalles completos.

