# Sistema de Gestión de Clubes y Divisiones

## 📋 Descripción General

Se ha implementado un sistema completo para gestionar clubes deportivos y sus divisiones (equipos). Este sistema permite organizar mejor la estructura deportiva, agrupando múltiples equipos bajo un mismo club.

## 🏗️ Arquitectura

### Relaciones de Entidades

```
Club (1) ─────── (N) Team
  │
  ├── name
  ├── location
  ├── address
  ├── contact info
  ├── foundedYear
  ├── colors
  └── isActive
```

Un **Club** puede tener múltiples **Teams** (divisiones), y cada **Team** pertenece a un **Club**.

## 🔧 Backend

### Entidad Club

**Ubicación**: `backend/src/clubs/entities/club.entity.ts`

**Campos**:
- `id`: number (Primary Key)
- `name`: string (único) - Nombre del club
- `description`: string (opcional) - Descripción del club
- `location`: string (opcional) - Ubicación/ciudad
- `address`: string (opcional) - Dirección física
- `phone`: string (opcional) - Teléfono de contacto
- `email`: string (opcional) - Email de contacto
- `logo`: string (opcional) - URL del logo
- `foundedYear`: number (opcional) - Año de fundación
- `colors`: string (opcional) - Colores institucionales
- `isActive`: boolean (default: true) - Estado activo/inactivo
- `teams`: Team[] - Relación OneToMany con equipos
- `createdAt`: Date - Fecha de creación
- `updatedAt`: Date - Fecha de actualización

### Entidad Team (Modificada)

**Ubicación**: `backend/src/teams/entities/team.entity.ts`

**Nuevos campos**:
- `clubId`: number (opcional) - ID del club al que pertenece
- `club`: Club - Relación ManyToOne con club

### Endpoints API

#### Clubes

**Base URL**: `/clubs`

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| GET | `/clubs` | Obtener todos los clubes | ✅ JWT |
| GET | `/clubs/active` | Obtener clubes activos | ✅ JWT |
| GET | `/clubs/:id` | Obtener club por ID | ✅ JWT |
| GET | `/clubs/location/:location` | Obtener clubes por ubicación | ✅ JWT |
| POST | `/clubs` | Crear nuevo club | ✅ JWT |
| PATCH | `/clubs/:id` | Actualizar club | ✅ JWT |
| PATCH | `/clubs/:id/toggle-active` | Activar/desactivar club | ✅ JWT |
| DELETE | `/clubs/:id` | Eliminar club | ✅ JWT |

#### Teams (Nuevos endpoints)

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| GET | `/teams/club/:clubId` | Obtener equipos de un club | ✅ JWT |

### DTOs

#### CreateClubDto
```typescript
{
  name: string;                // Obligatorio
  description?: string;
  location?: string;
  address?: string;
  phone?: string;
  email?: string;
  logo?: string;
  foundedYear?: number;
  colors?: string;
  isActive?: boolean;          // Default: true
}
```

#### CreateTeamDto (Modificado)
```typescript
{
  name: string;                // Obligatorio
  description?: string;
  location?: string;
  category?: string;
  sport?: string;
  clubId?: number;             // NUEVO: ID del club
  coachIds?: number[];
}
```

## 🎨 Frontend

### Servicio API

**Ubicación**: `src/services/clubService.js`

**Métodos disponibles**:
- `getAllClubs()` - Obtener todos los clubes
- `getActiveClubs()` - Obtener clubes activos
- `getClubById(clubId)` - Obtener club por ID
- `createClub(clubData)` - Crear nuevo club
- `updateClub(clubId, clubData)` - Actualizar club
- `deleteClub(clubId)` - Eliminar club
- `toggleClubActive(clubId)` - Activar/desactivar club
- `getClubTeams(clubId)` - Obtener divisiones de un club
- `createTeam(teamData)` - Crear nueva división

### Componente de Gestión

**Ubicación**: `src/components/GestionClubes.jsx`

**Características**:

#### 1. Vista de Lista de Clubes
- ✅ Tarjetas expandibles para cada club
- ✅ Información resumida: nombre, descripción, ubicación, año fundación, colores
- ✅ Contador de divisiones
- ✅ Estado activo/inactivo
- ✅ Acciones: Editar, Agregar División, Eliminar

#### 2. Crear/Editar Club
- ✅ Modal con formulario completo
- ✅ Todos los campos del club
- ✅ Validación de campos obligatorios
- ✅ Feedback visual de éxito/error

#### 3. Gestión de Divisiones
- ✅ Vista expandible de divisiones por club
- ✅ Crear nuevas divisiones asociadas al club
- ✅ Información de cada división: nombre, categoría, deporte, cantidad de CTs
- ✅ Vista en grid responsive

#### 4. Características UI/UX
- 🎨 **Diseño moderno**: Dark theme con Tailwind CSS
- 📱 **Responsive**: Funciona en mobile, tablet y desktop
- ✨ **Animaciones**: Transiciones suaves
- 🔔 **Notificaciones**: Feedback instantáneo de acciones
- 🔍 **Navegación intuitiva**: Expandir/colapsar clubes
- ⚡ **Carga eficiente**: Solo carga divisiones cuando se expande un club

## 🚀 Uso

### 1. Crear un Club

```javascript
// Ejemplo de datos para crear un club
const nuevoClub = {
  name: "Club Atlético River Plate",
  description: "Club deportivo fundado en 1901",
  location: "Buenos Aires",
  address: "Av. Figueroa Alcorta 7597",
  phone: "+54 11 4789-1200",
  email: "info@cariverplate.com.ar",
  foundedYear: 1901,
  colors: "Rojo y Blanco",
  isActive: true
};

await clubService.createClub(nuevoClub);
```

### 2. Crear una División en un Club

```javascript
// Ejemplo de división (equipo) para un club
const nuevaDivision = {
  name: "River Plate - Primera División",
  description: "Equipo principal del club",
  category: "Senior",
  sport: "futbol",
  clubId: 1  // ID del club al que pertenece
};

await clubService.createTeam(nuevaDivision);
```

### 3. Obtener Divisiones de un Club

```javascript
const divisiones = await clubService.getClubTeams(clubId);
```

## 📊 Flujo de Trabajo Típico

### Para Administradores:

1. **Crear Club**
   - Ir a "Gestión de Clubes"
   - Clic en "Nuevo Club"
   - Completar información del club
   - Guardar

2. **Agregar Divisiones**
   - Expandir el club creado
   - Clic en icono "+" del club
   - Completar información de la división
   - Guardar

3. **Gestionar Divisiones**
   - Ver lista de divisiones expandiendo el club
   - Cada división muestra: nombre, categoría, deporte, CTs asignados

4. **Editar Club**
   - Clic en icono de edición del club
   - Modificar campos
   - Guardar cambios

5. **Desactivar/Eliminar Club**
   - Desactivar: mantiene el club pero marca como inactivo
   - Eliminar: elimina permanentemente (requiere confirmación)

## 🔐 Seguridad

- ✅ Todos los endpoints protegidos con JWT
- ✅ Validación de datos en backend con class-validator
- ✅ Confirmación antes de eliminar clubes
- ✅ Manejo de errores con try-catch
- ✅ Notificaciones de error al usuario

## 📱 Integración con Onboarding

El sistema de clubes está integrado con el onboarding de usuarios:
- Los equipos ahora pueden pertenecer a un club
- Al completar el onboarding, se puede seleccionar un equipo que pertenece a un club
- La relación club-equipo es visible en todo el sistema

## 🗄️ Base de Datos

### Migraciones Automáticas

TypeORM está configurado con `synchronize: true` en desarrollo, por lo que las nuevas tablas y columnas se crearán automáticamente:

```sql
-- Nueva tabla: clubs
CREATE TABLE clubs (
  id SERIAL PRIMARY KEY,
  name VARCHAR UNIQUE NOT NULL,
  description TEXT,
  location VARCHAR,
  address VARCHAR,
  phone VARCHAR,
  email VARCHAR,
  logo VARCHAR,
  founded_year INTEGER,
  colors VARCHAR,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Modificación en tabla: teams
ALTER TABLE teams ADD COLUMN club_id INTEGER REFERENCES clubs(id);
```

## 🎯 Casos de Uso

### Caso 1: Club con Múltiples Deportes
```
Club Deportivo Morón
├── Morón Fútbol - Primera
├── Morón Fútbol - Reserva
├── Morón Básquet - Senior
└── Morón Vóley - Sub-21
```

### Caso 2: Club con Categorías
```
Club Atlético Laferrere
├── Laferrere - Sub-17
├── Laferrere - Sub-20
├── Laferrere - Primera
└── Laferrere - Femenino
```

### Caso 3: Múltiples Clubes
```
Sistema
├── Club A
│   ├── División 1
│   └── División 2
├── Club B
│   ├── División 1
│   └── División 2
└── Club C
    └── División Única
```

## 🔄 Integración con el Dashboard

Para integrar el componente en el dashboard:

```jsx
// En SportsDashboard.jsx
import GestionClubes from './GestionClubes';

// Agregar en el menú de navegación
{
  id: 'clubes',
  name: 'Clubes',
  icon: Building2,
  component: GestionClubes
}
```

## 📈 Próximas Mejoras Sugeridas

- [ ] Sistema de logos/imágenes para clubes
- [ ] Estadísticas por club (total jugadores, partidos, etc.)
- [ ] Historial de logros del club
- [ ] Galería de fotos del club
- [ ] Integración con redes sociales del club
- [ ] Calendario de eventos por club
- [ ] Gestión de instalaciones del club
- [ ] Sistema de socios del club
- [ ] Facturación y pagos por club

## 🐛 Solución de Problemas

### Error: "Club con ID X no encontrado"
- Verificar que el ID del club exista
- Verificar permisos de usuario

### Error: "Error al crear equipo"
- Verificar que el clubId sea válido
- Verificar que el nombre del equipo no esté duplicado

### Las divisiones no se muestran
- Verificar que el club tenga equipos asociados
- Verificar que la relación en la base de datos esté correcta
- Refrescar la página

## 📞 Soporte

Para dudas o problemas con el sistema de clubes, consulta este documento o contacta al equipo de desarrollo.

---

**Fecha de implementación**: Diciembre 2025
**Versión**: 1.0
**Estado**: ✅ Completado y funcional
