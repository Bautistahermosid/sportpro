# Guía del Sistema de Onboarding

## 📋 Descripción General

El sistema de onboarding guía a los nuevos usuarios (deportistas y entrenadores) a través de un proceso de configuración inicial de 3 pasos donde se recopila información esencial:

1. **Equipo**: Selección del equipo al que pertenece
2. **Deporte**: Disciplina deportiva que practica
3. **Posición/Rol**: Rol específico dentro del equipo (solo para deportistas)

## 🎯 Componentes del Sistema

### Frontend

#### 1. OnboardingForm Component
**Ubicación**: `src/components/OnboardingForm.jsx`

**Características**:
- ✅ 3 pasos con validación
- ✅ Diseño moderno con Tailwind CSS
- ✅ Animaciones y transiciones suaves
- ✅ Barra de progreso visual
- ✅ Iconos descriptivos para cada deporte
- ✅ Posiciones específicas según el deporte seleccionado
- ✅ Campo personalizado para "Otra" posición
- ✅ Opción de omitir para entrenadores (CT)

**Deportes Soportados**:
- ⚽ Fútbol (11 posiciones)
- 🏀 Básquet (5 posiciones)
- 🏐 Vóley (5 posiciones)
- 🤾 Handball (7 posiciones)
- 🏉 Rugby (9 posiciones)
- 🎾 Tenis
- 🏊 Natación
- 🏃 Atletismo
- 🏅 Otro

**Props**:
```javascript
{
  onComplete: (onboardingData) => void,  // Callback al completar
  userRole: 'deportista' | 'ct',         // Rol del usuario
  availableTeams: Team[]                  // Equipos disponibles
}
```

**Datos Retornados**:
```javascript
{
  teamId: number,           // ID del equipo seleccionado
  sport: string,            // Deporte (ej: 'futbol', 'basquet')
  position: string,         // Posición (ej: 'Delantero Centro')
  completedOnboarding: true
}
```

#### 2. AuthContext
**Ubicación**: `src/contexts/AuthContext.jsx`

**Mejoras Implementadas**:
- ✅ Integración con API del backend
- ✅ Llamada asíncrona a `userService.completeOnboarding()`
- ✅ Manejo de errores con fallback local
- ✅ Actualización automática del equipo seleccionado
- ✅ Persistencia en localStorage

**Funciones Clave**:
```javascript
completeOnboarding(onboardingData) // Completa el onboarding
needsOnboarding()                   // Verifica si necesita onboarding
```

#### 3. UserService
**Ubicación**: `src/services/userService.js`

**Endpoint utilizado**:
```javascript
POST /users/:userId/complete-onboarding
```

### Backend

#### 1. Users Service
**Ubicación**: `backend/src/users/users.service.ts`

**Mejoras Implementadas**:
- ✅ Acceso al repositorio de Teams
- ✅ Asociación automática del usuario con el equipo seleccionado
- ✅ Manejo especial para el rol CT (agregar a coaches del equipo)
- ✅ Validación de existencia del equipo
- ✅ Relaciones cargadas correctamente

**Lógica del método `completeOnboarding`**:
```typescript
1. Buscar usuario con relaciones de teams
2. Actualizar sport y position
3. Si se proporciona teamId:
   - Buscar equipo
   - Si es CT: agregarlo a coaches del equipo
   - Agregar equipo al usuario si no lo tiene
4. Guardar cambios
5. Retornar usuario sin contraseña
```

#### 2. Users Module
**Ubicación**: `backend/src/users/users.module.ts`

**Mejoras Implementadas**:
- ✅ Importación de la entidad Team
- ✅ Acceso al repositorio de Team en el servicio

#### 3. Complete Onboarding DTO
**Ubicación**: `backend/src/users/dto/complete-onboarding.dto.ts`

**Campos**:
```typescript
{
  teamId?: number;    // Opcional - ID del equipo
  sport?: string;     // Opcional - Deporte practicado
  position?: string;  // Opcional - Posición/rol
}
```

#### 4. User Entity
**Ubicación**: `backend/src/users/entities/user.entity.ts`

**Campos Relacionados**:
- `sport`: string - Deporte practicado
- `position`: string - Posición dentro del equipo
- `completedOnboarding`: boolean - Flag de onboarding completado
- `teams`: Relación ManyToMany con Team

## 🔄 Flujo de Onboarding

### 1. Usuario Inicia Sesión
```
Login Component → AuthContext.login() → App.jsx
```

### 2. Verificación de Onboarding
```javascript
// En App.jsx
if (needsOnboarding()) {
  return <OnboardingForm ... />;
}
```

### 3. Usuario Completa Formulario
```
Paso 1: Selecciona Equipo
   ↓
Paso 2: Selecciona Deporte
   ↓
Paso 3: Selecciona Posición (solo deportistas)
   ↓
Clic en "Completar"
```

### 4. Envío de Datos
```javascript
// OnboardingForm
onComplete({
  teamId: 1,
  sport: 'futbol',
  position: 'Delantero Centro',
  completedOnboarding: true
})
```

### 5. Procesamiento en Backend
```
POST /users/:id/complete-onboarding
   ↓
UsersService.completeOnboarding()
   ↓
1. Actualizar campos del usuario
2. Asociar usuario con equipo
3. Si es CT: agregar a coaches
4. Guardar en BD
   ↓
Retornar usuario actualizado
```

### 6. Actualización de Frontend
```
AuthContext.completeOnboarding()
   ↓
Actualizar estado local
   ↓
Guardar en localStorage
   ↓
Redirigir a Dashboard
```

## 🎨 Diseño UI/UX

### Características de Diseño:
- 🎨 **Color Scheme**: 
  - Azul para paso 1 (Equipo)
  - Verde para paso 2 (Deporte)
  - Púrpura para paso 3 (Posición)
- 📊 **Barra de Progreso**: Muestra avance visual
- ✨ **Animaciones**: Transiciones suaves entre pasos
- ✅ **Feedback Visual**: CheckCircle para selecciones
- 📱 **Responsive**: Funciona en móviles y desktop
- 🌙 **Dark Mode**: Tema oscuro por defecto

### Validaciones:
- ✅ Equipo obligatorio para avanzar
- ✅ Deporte obligatorio para avanzar
- ✅ Posición obligatoria para deportistas
- ✅ Campo personalizado validado cuando se selecciona "Otra"
- ✅ Mensajes de error claros
- ✅ Botón deshabilitado si no hay equipos

## 🧪 Casos de Uso

### Caso 1: Deportista Completa Onboarding
```javascript
Usuario: Juan Pérez (deportista)
Equipos disponibles: [Morón 1, Morón 2]

Paso 1: Selecciona "Morón 1"
Paso 2: Selecciona "Fútbol"
Paso 3: Selecciona "Delantero Centro"

Resultado:
- user.sport = 'futbol'
- user.position = 'Delantero Centro'
- user.completedOnboarding = true
- user.teams = [Morón 1]
- selectedTeam = Morón 1
```

### Caso 2: CT Completa Onboarding
```javascript
Usuario: Carlos López (ct)
Equipos disponibles: [Morón 1, Morón 2, Laferrere 1]

Paso 1: Selecciona "Morón 1"
Paso 2: Selecciona "Fútbol"
(Paso 3 se omite para CT)

Resultado:
- user.sport = 'futbol'
- user.completedOnboarding = true
- user.teams = [Morón 1]
- Morón 1.coaches incluye a Carlos López
- selectedTeam = Morón 1
```

### Caso 3: CT Omite Onboarding
```javascript
Usuario: Ana García (ct)
Clic en "Omitir y completar después"

Resultado:
- user.completedOnboarding = true
- Accede al dashboard sin configurar equipo/deporte
```

## 🔐 Seguridad

- ✅ Endpoint protegido con JWT Guard
- ✅ Validación de existencia de usuario
- ✅ Validación de existencia de equipo
- ✅ No se expone la contraseña en las respuestas
- ✅ Relaciones verificadas antes de asociar

## 📝 Notas de Implementación

### Frontend:
1. El formulario es completamente standalone
2. Maneja su propio estado interno
3. Solo comunica datos al completar
4. Responsive y accesible

### Backend:
1. Método idempotente (puede llamarse múltiples veces)
2. Transacciones implícitas de TypeORM
3. Validaciones exhaustivas
4. Manejo correcto de relaciones ManyToMany

## 🚀 Próximas Mejoras Sugeridas

- [ ] Permitir seleccionar múltiples equipos
- [ ] Agregar foto de perfil en el onboarding
- [ ] Permitir editar la información de onboarding después
- [ ] Agregar más deportes y posiciones
- [ ] Notificación al CT cuando un deportista se une a su equipo
- [ ] Analytics del proceso de onboarding (tasa de completado)

## 📞 Soporte

Si tienes dudas sobre el sistema de onboarding, consulta este documento o contacta al equipo de desarrollo.
