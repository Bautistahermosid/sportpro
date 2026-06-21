# 🎯 Ejemplos Prácticos de Widgets Personalizados

Este documento contiene ejemplos reales de widgets personalizados que puedes crear para obtener insights valiosos sobre el rendimiento de tu equipo.

---

## 📈 Análisis de Rendimiento

### 1. Evolución de Goles
**Objetivo:** Ver cómo evoluciona la capacidad goleadora del equipo

```yaml
Nombre: Evolución de Goles en la Temporada
Fuente de Datos: Datos de Rendimiento
Eje X: date
Eje Y: goles
Tipo de Gráfico: Línea 📈
Tamaño: Grande
Color: #10b981 (Verde)
```

**Insight que proporciona:** Identifica rachas goleadoras y períodos de sequía.

---

### 2. Relación Posesión vs Tiros
**Objetivo:** Entender si mayor posesión genera más oportunidades

```yaml
Nombre: Posesión vs Tiros
Fuente de Datos: Datos de Rendimiento
Eje X: date
Eje Y: posesion
Tipo de Gráfico: Área 📉
Tamaño: Grande
Color: #3b82f6 (Azul)
```

**Crear un segundo widget:**
```yaml
Nombre: Tiros por Partido
Fuente de Datos: Datos de Rendimiento
Eje X: date
Eje Y: tiros
Tipo de Gráfico: Área 📉
Tamaño: Grande
Color: #ef4444 (Rojo)
```

**Insight que proporciona:** Compara ambos gráficos para ver la correlación.

---

## ⚽ Análisis de Partidos

### 3. Rendimiento por Rival
**Objetivo:** Identificar contra qué rivales rendimos mejor

```yaml
Nombre: Goles por Rival
Fuente de Datos: Partidos Recientes
Eje X: opponent
Eje Y: goalsScored
Tipo de Gráfico: Barras 📊
Tamaño: Completo
Color: #8b5cf6 (Morado)
```

**Insight que proporciona:** Detecta patrones de rendimiento contra equipos específicos.

---

### 4. Eficiencia Defensiva
**Objetivo:** Analizar la solidez defensiva partido a partido

```yaml
Nombre: Goles Recibidos por Partido
Fuente de Datos: Partidos Recientes
Eje X: opponent
Eje Y: goalsConceded
Tipo de Gráfico: Barras 📊
Tamaño: Mediano
Color: #dc2626 (Rojo oscuro)
```

**Insight que proporciona:** Identifica partidos donde la defensa falló.

---

### 5. Distribución de Tiros
**Objetivo:** Ver la distribución de intentos de gol

```yaml
Nombre: Distribución de Tiros por Partido
Fuente de Datos: Partidos Recientes
Eje X: opponent
Eje Y: shots
Tipo de Gráfico: Circular 🥧
Tamaño: Pequeño
Color: #f59e0b (Naranja)
```

**Insight que proporciona:** Identifica en qué partidos se generaron más oportunidades.

---

## 🏟️ Análisis Táctico

### 6. Dominio por Zona
**Objetivo:** Entender dónde se concentra el juego del equipo

```yaml
Nombre: Actividad por Zona del Campo
Fuente de Datos: Zonas del Campo
Eje X: zone
Eje Y: tiempo
Tipo de Gráfico: Barras 📊
Tamaño: Mediano
Color: #14b8a6 (Turquesa)
```

**Insight que proporciona:** Detecta si el equipo es más ofensivo o defensivo.

---

### 7. Balance Táctico
**Objetivo:** Visualizar el equilibrio del equipo en el campo

```yaml
Nombre: Balance Táctico
Fuente de Datos: Zonas del Campo
Eje X: zone
Eje Y: tiempo
Tipo de Gráfico: Radar 🎯
Tamaño: Pequeño
Color: #3b82f6 (Azul)
```

**Insight que proporciona:** Muestra visualmente las fortalezas y debilidades tácticas.

---

### 8. Proporción de Zonas
**Objetivo:** Ver la distribución porcentual del tiempo en cada zona

```yaml
Nombre: Distribución del Juego
Fuente de Datos: Zonas del Campo
Eje X: zone
Eje Y: tiempo
Tipo de Gráfico: Circular 🥧
Tamaño: Mediano
Color: #f97316 (Naranja vibrante)
```

**Insight que proporciona:** Identifica el estilo de juego del equipo (ofensivo/defensivo).

---

## 📊 Estadísticas Generales

### 9. Resumen de Victorias
**Objetivo:** Vista rápida del rendimiento general

```yaml
Nombre: Resultados de la Temporada
Fuente de Datos: Estadísticas del Equipo
Eje X: matchesPlayed
Eje Y: wins
Tipo de Gráfico: Barras 📊
Tamaño: Pequeño
Color: #10b981 (Verde)
```

**Nota:** Este widget muestra un único dato, mejor usar las tarjetas de estadísticas por defecto.

---

## 🎨 Combinaciones Recomendadas de Dashboard

### Dashboard Ofensivo
Ideal para analizar la capacidad goleadora:
1. **Evolución de Goles** (Grande)
2. **Tiros por Partido** (Mediano)
3. **Goles por Rival** (Completo)
4. **Actividad en Zona de Ataque** (Pequeño)

### Dashboard Defensivo
Perfecto para analizar la solidez defensiva:
1. **Goles Recibidos** (Grande)
2. **Actividad en Zona Defensiva** (Mediano)
3. **Partidos sin Goles en Contra** (Pequeño)
4. **Balance Táctico** (Mediano)

### Dashboard Táctico
Para entrenadores que quieren analizar el estilo de juego:
1. **Balance Táctico** (Grande - Radar)
2. **Distribución del Juego** (Mediano - Circular)
3. **Posesión vs Tiros** (Grande - Área)
4. **Zonas del Campo** (Completo - Barras)

### Dashboard de Resultados
Para un análisis rápido de rendimiento:
1. **Tarjetas de Estadísticas** (Por defecto - Completo)
2. **Partidos Recientes** (Completo)
3. **Goles por Rival** (Grande)
4. **Próximos Partidos** (Mediano)

---

## 💡 Tips Pro

### 1. Usa Colores Consistentes
```
🟢 Verde (#10b981) - Métricas positivas (goles, victorias)
🔴 Rojo (#ef4444) - Alertas o problemas (goles en contra)
🔵 Azul (#3b82f6) - Métricas neutrales (posesión, pases)
🟡 Amarillo (#f59e0b) - Advertencias o datos intermedios
🟣 Morado (#8b5cf6) - Análisis tácticos
```

### 2. Combina Tipos de Gráficos
- **Línea**: Para ver tendencias temporales
- **Barras**: Para comparar entre categorías
- **Circular**: Para ver proporciones y distribuciones
- **Área**: Para enfatizar volumen de datos
- **Radar**: Para comparaciones multidimensionales

### 3. Organiza por Prioridad
1. Lo más importante arriba
2. Análisis detallados en el medio
3. Información contextual abajo

### 4. No Sobrecargues el Dashboard
- Máximo 8-10 widgets visibles
- Oculta lo que no uses frecuentemente
- Crea configuraciones para diferentes análisis

---

## 🔬 Análisis Avanzados

### Comparación Temporal
Crea múltiples widgets del mismo tipo con diferentes colores para comparar períodos:
- Goles Primer Semestre (Verde)
- Goles Segundo Semestre (Azul)

### Análisis de Eficiencia
Combina widgets de tiros y goles para calcular mentalmente la eficiencia:
- **Tiros por Partido** vs **Goles por Partido**
- Divide goles/tiros = % de eficiencia

### Detección de Patrones
Usa gráficos de línea para identificar:
- Rachas positivas (subidas)
- Períodos difíciles (bajadas)
- Consistencia (línea estable)

---

## 🎓 Casos de Estudio

### Caso 1: Equipo que no convierte
**Problema:** Muchos tiros pero pocos goles

**Widgets recomendados:**
1. Tiros por Partido (Línea)
2. Goles por Partido (Línea - mismo gráfico para comparar)
3. Eficiencia en Zona de Ataque (Barras)

**Acción:** Si los tiros son altos pero los goles bajos, trabajar la definición.

---

### Caso 2: Problemas defensivos
**Problema:** Muchos goles recibidos

**Widgets recomendados:**
1. Goles Recibidos por Rival (Barras)
2. Actividad en Zona Defensiva (Radar)
3. Balance Táctico (Circular)

**Acción:** Si el tiempo en defensa es bajo, el equipo está demasiado expuesto.

---

### Caso 3: Inconsistencia
**Problema:** Resultados irregulares

**Widgets recomendados:**
1. Evolución de Goles (Línea)
2. Partidos Recientes (Por defecto)
3. Posesión por Fecha (Área)

**Acción:** Busca patrones en los altibajos para identificar causas.

---

## 📱 Configuraciones Rápidas

### Para Antes del Partido
- Próximos Partidos (Grande)
- Historial vs Rival (Mediano)
- Estadísticas Generales (Completo)

### Para Después del Partido
- Partidos Recientes (Grande)
- Análisis del Último Partido (Mediano)
- Comparación con Objetivos (Pequeño)

### Para Análisis Semanal
- Tendencia de la Semana (Línea - Grande)
- Rendimiento por Entrenamiento (Barras - Mediano)
- Fatiga del Equipo (Área - Mediano)

---

## 🚀 Experimenta

No hay límites para las combinaciones que puedes crear. Algunas ideas para explorar:

1. **Correlaciones Interesantes:**
   - ¿Mayor posesión = más goles?
   - ¿Más tiempo en ataque = más tiros?

2. **Análisis por Contexto:**
   - Rendimiento local vs visitante
   - Rendimiento diurno vs nocturno
   - Primera vs segunda mitad

3. **Comparaciones Temporales:**
   - Mes actual vs mes anterior
   - Temporada actual vs anterior

---

**¡Crea, experimenta y descubre insights valiosos! 🎯**

