# Quick Start - Sistema de Clubes

## 🚀 Inicio Rápido

### 1. Backend ya está configurado ✅

El backend ya tiene todo lo necesario:
- ✅ Módulo de Clubes creado
- ✅ Endpoints API disponibles
- ✅ Base de datos configurada (se creará automáticamente)
- ✅ Relación Club-Team establecida

### 2. Reinicia el backend

```bash
cd backend
npm run start:dev
```

La base de datos se actualizará automáticamente con las nuevas tablas.

### 3. Verifica que funciona

Abre Swagger en: `http://localhost:3001/api`

Deberías ver los nuevos endpoints de `/clubs`:
- GET `/clubs` - Obtener todos los clubes
- POST `/clubs` - Crear nuevo club
- Y más...

### 4. Integra el componente en el Dashboard

Abre `src/components/SportsDashboard.jsx` y agrega:

```jsx
import GestionClubes from './GestionClubes';
import { Building2 } from 'lucide-react';

// En el array de menuItems, agrega:
{
  id: 'clubes',
  name: 'Clubes',
  icon: Building2,
  component: GestionClubes
}
```

### 5. ¡Listo! Prueba el sistema

1. Inicia sesión en la aplicación
2. Busca "Clubes" en el menú
3. Crea tu primer club
4. Agrega divisiones al club

## 📝 Crear datos de ejemplo (opcional)

Si quieres crear clubes de prueba rápidamente:

### Opción A: Desde la UI
1. Ve a la sección "Clubes"
2. Clic en "Nuevo Club"
3. Completa el formulario
4. Guarda

### Opción B: Usando la API directamente

```bash
# Obtener token JWT (después de login)
TOKEN="tu_token_aqui"

# Crear un club
curl -X POST http://localhost:3001/clubs \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Club Deportivo Morón",
    "location": "Morón",
    "colors": "Azul y Blanco",
    "foundedYear": 1971
  }'

# Crear una división (equipo) para ese club
curl -X POST http://localhost:3001/teams \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Morón - Primera División",
    "category": "Primera",
    "sport": "futbol",
    "clubId": 1
  }'
```

### Opción C: Script de seed

Hemos incluido un ejemplo en `backend/src/clubs/seed-clubs.example.ts`.
Puedes adaptar ese código a tu `seed.ts` principal.

## 🎯 Ejemplo completo desde cero

### 1. Crear un Club

```javascript
// Desde el frontend
import clubService from './services/clubService';

const nuevoClub = await clubService.createClub({
  name: "Club Atlético River Plate",
  description: "Club de fútbol argentino",
  location: "Buenos Aires",
  address: "Av. Figueroa Alcorta 7597",
  foundedYear: 1901,
  colors: "Rojo y Blanco"
});
```

### 2. Crear Divisiones en el Club

```javascript
// Primera división
await clubService.createTeam({
  name: "River Plate - Primera",
  category: "Primera",
  sport: "futbol",
  clubId: nuevoClub.id
});

// Reserva
await clubService.createTeam({
  name: "River Plate - Reserva",
  category: "Reserva",
  sport: "futbol",
  clubId: nuevoClub.id
});

// Juveniles
await clubService.createTeam({
  name: "River Plate - Sub 20",
  category: "Sub-20",
  sport: "futbol",
  clubId: nuevoClub.id
});
```

### 3. Ver las divisiones del club

```javascript
const divisiones = await clubService.getClubTeams(nuevoClub.id);
console.log(divisiones); // Array con 3 equipos
```

## 🔍 Verificar que todo funciona

### Backend:
```bash
# Ver todos los clubes
curl http://localhost:3001/clubs \
  -H "Authorization: Bearer $TOKEN"

# Ver clubes activos
curl http://localhost:3001/clubs/active \
  -H "Authorization: Bearer $TOKEN"

# Ver equipos de un club
curl http://localhost:3001/teams/club/1 \
  -H "Authorization: Bearer $TOKEN"
```

### Frontend:
1. Abre la consola del navegador (F12)
2. Ejecuta:
```javascript
import clubService from './services/clubService';
const clubs = await clubService.getAllClubs();
console.log(clubs);
```

## 🐛 Solución de problemas comunes

### Error: "Cannot find module 'ClubsModule'"
- **Solución**: Asegúrate de que el backend se haya reiniciado después de crear los archivos

### Error: "clubs relation does not exist"
- **Solución**: TypeORM creará la tabla automáticamente. Reinicia el backend con `npm run start:dev`

### El componente no aparece en el menú
- **Solución**: Verifica que agregaste el item al array `menuItems` en `SportsDashboard.jsx`

### Error 401: Unauthorized
- **Solución**: Asegúrate de estar autenticado. Todos los endpoints requieren JWT token.

## 📚 Más información

- [Documentación completa](./CLUBES_Y_DIVISIONES.md)
- [Guía de Onboarding](./ONBOARDING_GUIDE.md)
- [README principal](./README.md)

## 🎉 ¡Eso es todo!

Ahora tienes un sistema completo para gestionar clubes y divisiones. 

**Características disponibles**:
- ✅ Crear, editar y eliminar clubes
- ✅ Agregar divisiones (equipos) a cada club
- ✅ Ver información detallada de cada club
- ✅ Organizar equipos por club
- ✅ Interfaz moderna y responsive
- ✅ API REST completa y documentada

¿Necesitas ayuda? Consulta `CLUBES_Y_DIVISIONES.md` para más detalles.
