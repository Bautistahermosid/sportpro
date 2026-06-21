# 📊 Widgets Personalizados - Guía de Usuario

## 🎯 Descripción General

El dashboard ahora incluye un sistema completo de widgets editables y personalizables que te permite:
- ✅ Activar/Desactivar widgets
- 🔄 Reordenar widgets con drag & drop
- 📏 Cambiar el tamaño de cada widget
- ➕ Crear widgets personalizados con datos cruzados
- 🎨 Personalizar gráficos con diferentes tipos y colores
- 💾 Persistencia automática de configuración

---

## 🚀 Funcionalidades Principales

### 1. **Gestión de Widgets**

#### Acceso al Panel de Configuración
1. En el dashboard, haz clic en el botón morado **"Widgets"** en el header
2. Se abrirá el modal de configuración de widgets

#### Activar/Desactivar Widgets
- Cada widget tiene un botón de **Visible/Oculto**
- Los widgets ocultos no se mostrarán en el dashboard pero se pueden reactivar en cualquier momento
- Los widgets por defecto incluyen:
  - 📊 **Estadísticas**: 4 tarjetas con métricas clave del equipo
  - 📈 **Rendimiento del Equipo**: Gráfico de área con posesión y tiros
  - 🎯 **Métricas de Rendimiento**: Gráfico radar con métricas del equipo
  - 🏟️ **Zonas del Campo**: Distribución de tiempo por zona
  - ⚽ **Próximos Partidos**: Lista de partidos programados
  - 🏆 **Partidos Recientes**: Historial de resultados

### 2. **Reordenar Widgets (Drag & Drop)**

#### Cómo Reordenar
1. En el modal de configuración, **arrastra** cualquier widget usando el icono de agarre (≡)
2. **Suelta** el widget en la posición deseada
3. El orden se actualiza automáticamente en el dashboard
4. Los cambios se guardan automáticamente en tu navegador

#### Indicadores Visuales
- Icono **GripVertical** (≡): Indica que el widget es arrastrable
- **Borde azul**: Widget visible y activo
- **Borde gris/opaco**: Widget oculto

### 3. **Cambiar Tamaño de Widgets**

#### Tamaños Disponibles
- 🔹 **Pequeño**: 1 columna (ideal para métricas simples)
- 🔹 **Mediano**: 2 columnas (gráficos estándar)
- 🔹 **Grande**: 3 columnas (análisis detallados)
- 🔹 **Completo**: 4 columnas (tablas y listados extensos)

#### Cómo Cambiar el Tamaño
1. En el modal de configuración, cada widget tiene un selector desplegable
2. Selecciona el tamaño deseado
3. El cambio se aplica inmediatamente en el dashboard

---

## ✨ Widgets Personalizados

### 🎨 Crear un Widget Personalizado

#### Paso 1: Abrir el Creador
1. En el modal de configuración, haz clic en **"Crear Widget Personalizado"**
2. Se abrirá el formulario de creación

#### Paso 2: Configurar el Widget

**Campos Obligatorios (*)**

1. **Nombre del Widget** *
   - Ej: "Análisis de Goles por Partido"
   - Ej: "Evolución de Posesión"
   - Ej: "Eficiencia por Zona"

2. **Fuente de Datos** *
   - **Datos de Rendimiento**: Posesión, tiros, goles por fecha
   - **Partidos Recientes**: Información de partidos jugados
   - **Zonas del Campo**: Tiempo y actividad por zona
   - **Estadísticas del Equipo**: Métricas generales del equipo

3. **Eje X (Categorías)** *
   - Selecciona el campo que quieres usar como categorías
   - Ejemplos: date, opponent, zone

4. **Eje Y (Valores)** *
   - Selecciona el campo numérico para visualizar
   - Ejemplos: goles, posesion, tiros, tiempo

**Campos Opcionales**

5. **Tipo de Gráfico**
   - 📈 **Línea**: Ideal para tendencias temporales
   - 📊 **Barras**: Comparaciones entre categorías
   - 📉 **Área**: Tendencias con énfasis en volumen
   - 🥧 **Circular**: Proporciones y distribuciones
   - 🎯 **Radar**: Comparación multidimensional

6. **Tamaño del Widget**
   - Pequeño, Mediano, Grande, o Completo

7. **Color del Gráfico**
   - Selector visual de color
   - O ingresa un código hexadecimal (ej: #3b82f6)

#### Paso 3: Crear y Visualizar
1. Haz clic en **"Crear Widget"**
2. El widget se agregará automáticamente al dashboard
3. Aparecerá con una etiqueta morada **"Personalizado"**

---

## 📊 Ejemplos de Widgets Personalizados

### Ejemplo 1: Tendencia de Goles
```
Nombre: Goles por Partido
Fuente: Datos de Rendimiento
Eje X: date
Eje Y: goles
Tipo: Línea
Tamaño: Grande
Color: #10b981 (verde)
```

### Ejemplo 2: Distribución de Tiros
```
Nombre: Eficiencia de Tiros
Fuente: Partidos Recientes
Eje X: opponent
Eje Y: shots
Tipo: Barras
Tamaño: Mediano
Color: #f59e0b (naranja)
```

### Ejemplo 3: Análisis por Zonas
```
Nombre: Actividad por Zona
Fuente: Zonas del Campo
Eje X: zone
Eje Y: tiempo
Tipo: Circular
Tamaño: Pequeño
Color: #8b5cf6 (morado)
```

---

## 🛠️ Gestión de Widgets Personalizados

### Editar un Widget
- Los widgets personalizados se pueden **ocultar/mostrar** como cualquier otro widget
- Puedes cambiar su **tamaño** desde el modal de configuración
- Para modificar el contenido, elimina y crea uno nuevo

### Eliminar un Widget Personalizado
1. En el modal de configuración, localiza el widget personalizado
2. Haz clic en el icono de **papelera** (🗑️) a la derecha
3. Confirma la eliminación

### Restaurar Configuración Por Defecto
1. En el modal de configuración, haz clic en **"Restaurar por defecto"** (botón rojo)
2. Esto eliminará TODOS los widgets personalizados
3. Restaurará todos los widgets originales a su estado inicial

---

## 💾 Persistencia de Datos

### Almacenamiento Local
- Toda la configuración se guarda automáticamente en **localStorage**
- Los cambios persisten entre sesiones del navegador
- Cada usuario tiene su propia configuración

### Sincronización
- Los datos se guardan al:
  - Cambiar visibilidad de un widget
  - Reordenar widgets
  - Cambiar tamaño de un widget
  - Crear o eliminar un widget personalizado

---

## 🎓 Mejores Prácticas

### Organización del Dashboard
1. **Prioriza información clave**: Coloca las métricas más importantes arriba
2. **Agrupa por categoría**: Estadísticas juntas, gráficos juntos
3. **Usa tamaños apropiados**: 
   - Grande/Completo para análisis detallados
   - Pequeño/Mediano para métricas rápidas

### Creación de Widgets Personalizados
1. **Nombres descriptivos**: Usa nombres claros que indiquen qué muestra el widget
2. **Colores significativos**: 
   - Verde: Positivo/Éxito
   - Rojo: Alertas/Problemas
   - Azul: Neutral/Información
3. **Tipo de gráfico apropiado**:
   - **Línea/Área**: Para datos temporales
   - **Barras**: Para comparaciones
   - **Circular**: Para proporciones
   - **Radar**: Para métricas múltiples

### Performance
- Evita tener demasiados widgets visibles (máximo 8-10 recomendado)
- Oculta widgets que no uses frecuentemente
- Los widgets ocultos no consumen recursos de renderizado

---

## 🔍 Fuentes de Datos Disponibles

### 1. Datos de Rendimiento (`performanceData`)
**Campos disponibles:**
- `date`: Fecha del partido/entrenamiento
- `posesion`: Porcentaje de posesión
- `tiros`: Cantidad de tiros
- `goles`: Goles marcados

**Casos de uso:**
- Análisis de tendencias temporales
- Evolución del rendimiento
- Correlación entre métricas

### 2. Partidos Recientes (`recentMatches`)
**Campos disponibles:**
- `opponent`: Nombre del rival
- `result`: Resultado del partido
- `date`: Fecha del partido
- `possession`: Posesión en el partido
- `shots`: Tiros en el partido
- `goalsScored`: Goles marcados (calculado)
- `goalsConceded`: Goles recibidos (calculado)

**Casos de uso:**
- Análisis de resultados por rival
- Comparación de rendimiento entre partidos
- Estadísticas de goles

### 3. Zonas del Campo (`teamZones`)
**Campos disponibles:**
- `zone`: Nombre de la zona (Defensa, Mediocampo, Ataque, etc.)
- `tiempo`: Tiempo o actividad en la zona

**Casos de uso:**
- Distribución de actividad en el campo
- Análisis táctico por zonas
- Patrones de juego

### 4. Estadísticas del Equipo (`stats`)
**Campos disponibles:**
- `matchesPlayed`: Partidos jugados
- `wins`: Victorias
- `draws`: Empates
- `losses`: Derrotas
- `goalsFor`: Goles a favor
- `goalsAgainst`: Goles en contra
- `points`: Puntos en la liga

**Casos de uso:**
- Vista general del rendimiento
- Análisis de consistencia
- Comparación de métricas clave

---

## 🐛 Resolución de Problemas

### El widget no se crea
- ✅ Verifica que todos los campos obligatorios (*) estén completados
- ✅ Asegúrate de seleccionar una fuente de datos válida
- ✅ Confirma que los campos X e Y sean diferentes

### Los datos no se muestran
- ✅ Verifica que la fuente de datos tenga información disponible
- ✅ Algunos datos solo están disponibles después de conectar la API
- ✅ Intenta con otra fuente de datos para confirmar

### Los cambios no se guardan
- ✅ Verifica que el localStorage esté habilitado en tu navegador
- ✅ Limpia la caché del navegador si es necesario
- ✅ Intenta en modo incógnito para descartar extensiones

### El dashboard se ve desordenado
- ✅ Usa el botón "Restaurar por defecto" para empezar de nuevo
- ✅ Oculta widgets que no uses
- ✅ Reorganiza los widgets por prioridad

---

## 🎯 Atajos de Teclado (Futuro)

_Próximamente se agregarán atajos de teclado para una gestión más rápida_

---

## 📞 Soporte

Si tienes problemas o sugerencias:
- Contacta al equipo de desarrollo
- Revisa esta documentación
- Experimenta con diferentes configuraciones

---

## 🔄 Actualizaciones Futuras

**Próximas funcionalidades planeadas:**
- [ ] Exportar/Importar configuración de dashboard
- [ ] Compartir widgets personalizados con el equipo
- [ ] Más fuentes de datos (biometría, objetivos, entrenamientos)
- [ ] Widgets con múltiples series de datos
- [ ] Filtros dinámicos por fecha
- [ ] Alarmas y notificaciones basadas en datos
- [ ] Widgets interactivos con drill-down
- [ ] Temas de color para widgets

---

**¡Disfruta personalizando tu dashboard!** 🎉

