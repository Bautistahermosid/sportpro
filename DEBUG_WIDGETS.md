# 🔧 Solución de Problemas - Widgets No Visibles

## Problema: Los widgets no se ven en el dashboard

### Solución 1: Limpiar localStorage (Recomendado)

Abre la **consola del navegador** (F12) y ejecuta:

```javascript
localStorage.removeItem('dashboardWidgets');
location.reload();
```

Esto eliminará la configuración guardada y recargará la página con los widgets por defecto.

---

### Solución 2: Usar el botón "Restaurar por defecto"

1. Haz clic en el botón morado **"Widgets"** en el header del dashboard
2. En el modal que se abre, haz clic en el botón rojo **"Restaurar por defecto"** (abajo a la izquierda)
3. Cierra el modal
4. Los widgets deberían aparecer

---

### Solución 3: Ver configuración actual

Para ver qué widgets tienes configurados, ejecuta en la consola:

```javascript
console.log(JSON.parse(localStorage.getItem('dashboardWidgets')));
```

Deberías ver un array de 6 widgets por defecto:
- stats (Estadísticas)
- performance (Rendimiento del Equipo)
- radar (Métricas de Rendimiento)
- zones (Zonas del Campo)
- upcoming (Próximos Partidos)
- recent (Partidos Recientes)

---

### Solución 4: Verificar que los widgets estén visibles

Ejecuta en la consola:

```javascript
const widgets = JSON.parse(localStorage.getItem('dashboardWidgets'));
console.log('Widgets visibles:', widgets.filter(w => w.visible));
console.log('Total widgets:', widgets.length);
```

Si `widgets.filter(w => w.visible)` devuelve un array vacío, significa que todos los widgets están ocultos.

Para mostrarlos todos, ejecuta:

```javascript
const widgets = JSON.parse(localStorage.getItem('dashboardWidgets'));
const allVisible = widgets.map(w => ({ ...w, visible: true }));
localStorage.setItem('dashboardWidgets', JSON.stringify(allVisible));
location.reload();
```

---

### Solución 5: Reinstalar widgets por defecto

Si nada funciona, ejecuta este script completo en la consola:

```javascript
const defaultWidgets = [
  { id: 'stats', name: 'Estadísticas', visible: true, order: 0, size: 'full', type: 'default' },
  { id: 'performance', name: 'Rendimiento del Equipo', visible: true, order: 1, size: 'large', type: 'default' },
  { id: 'radar', name: 'Métricas de Rendimiento', visible: true, order: 2, size: 'small', type: 'default' },
  { id: 'zones', name: 'Zonas del Campo', visible: true, order: 3, size: 'medium', type: 'default' },
  { id: 'upcoming', name: 'Próximos Partidos', visible: true, order: 4, size: 'medium', type: 'default' },
  { id: 'recent', name: 'Partidos Recientes', visible: true, order: 5, size: 'full', type: 'default' },
];

localStorage.setItem('dashboardWidgets', JSON.stringify(defaultWidgets));
console.log('✅ Widgets restaurados correctamente');
location.reload();
```

---

## Verificación de Consola

Después de recargar la página, deberías ver en la consola del navegador:

```
Widgets actuales: [Array de 6 widgets]
Widgets visibles: [Array de 6 widgets]
```

Si ves estos logs, significa que los widgets se están cargando correctamente.

---

## Causas Comunes

1. **localStorage con datos antiguos**: La configuración anterior no tenía el campo `type`
2. **Widgets ocultos accidentalmente**: Todos los widgets están en `visible: false`
3. **Conflicto de versiones**: Código antiguo guardó un formato diferente
4. **Cache del navegador**: El navegador está usando código en caché

---

## Prevención

La aplicación ahora incluye:
- ✅ **Migración automática** de widgets antiguos
- ✅ **Validación** de estructura de widgets
- ✅ **Logs de debug** en la consola
- ✅ **Botón "Restaurar por defecto"** en el modal

---

## Contacto

Si el problema persiste después de probar todas las soluciones, reporta el issue con:
1. Captura de pantalla de la consola del navegador
2. Resultado de ejecutar: `console.log(localStorage.getItem('dashboardWidgets'))`
3. Versión del navegador que estás usando

