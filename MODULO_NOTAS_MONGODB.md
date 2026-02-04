# 📚 Módulo de Notas - Integración con MongoDB

## 🎯 Descripción

El módulo de notas ahora está integrado con **MongoDB** para obtener las calificaciones y actividades de los estudiantes desde la base de datos académica.

## 🔧 Configuración

### 1. Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto con la siguiente configuración:

```env
# Supabase Configuration (existente)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key

# MongoDB Configuration (NUEVO)
MONGODB_URI=mongodb+srv://root:NQ9vaoWpiMm1lFlA@cluster0.m4fyvrj.mongodb.net/DBAcademico?retryWrites=true&w=majority
```

### 2. Instalación de Dependencias

```bash
npm install mongodb
```

## 📁 Estructura de la Base de Datos MongoDB

### Colección: `estudiantes`

```json
{
  "_id": ObjectId,
  "nombres": "Juan",
  "apellidos": "Pérez",
  "cedula": "034035694" // o "34035694" (con o sin 0 inicial)
}
```

### Colección: `aulas`

```json
{
  "_id": ObjectId,
  "nombre": "Aula 1A",
  "año": "1",
  "seccion": "A",
  "estudiantes": [ObjectId, ObjectId, ...], // Array de IDs de estudiantes
  "materias": [ObjectId, ObjectId, ...] // Array de IDs de materias
}
```

### Colección: `materias`

```json
{
  "_id": ObjectId,
  "nombre": "Matemáticas",
  "codigo": "MAT-101",
  "profesor": "Prof. García"
}
```

### Colección: `actividades`

```json
{
  "_id": ObjectId,
  "materia": ObjectId, // ID de la materia
  "estudiante": ObjectId, // ID del estudiante
  "nombre": "Examen Parcial 1",
  "tipo": "examen", // 'tarea', 'examen', 'proyecto', 'exposicion', 'practica'
  "descripcion": "Examen de los temas 1-5",
  "nota": 18.5,
  "notaMaxima": 20,
  "fecha": ISODate("2025-12-01"),
  "fechaEntrega": ISODate("2025-12-01"),
  "estado": "calificado", // 'pendiente', 'entregado', 'calificado'
  "observaciones": "Excelente trabajo",
  "porcentaje": 30 // Porcentaje de la nota final
}
```

## 🚀 Flujo de Navegación

### Paso 1: Ingresar Cédula
- El usuario ingresa su cédula (con o sin 0 inicial)
- El sistema busca en MongoDB con ambas variantes

### Paso 2: Seleccionar Aula
- Se muestran todas las aulas donde está inscrito el estudiante
- Cada aula muestra: Año, Sección y cantidad de materias

### Paso 3: Seleccionar Materia
- Se muestran todas las materias del aula seleccionada
- Cada materia muestra: Nombre, Código y Profesor

### Paso 4: Ver Actividades
- Se muestran todas las actividades de la materia
- Se calcula y muestra el promedio
- Cada actividad muestra:
  - Nombre y tipo (con icono)
  - Descripción
  - Fecha y fecha de entrega
  - Nota (con colores según rendimiento)
  - Observaciones del profesor
  - Porcentaje de la nota final

## 🎨 Características del Diseño

### Colores por Rendimiento
- **Verde** (≥80%): Excelente
- **Amarillo** (60-79%): Bueno
- **Rojo** (<60%): Necesita mejorar

### Iconos por Tipo de Actividad
- 📝 Examen
- 📚 Tarea
- 🎯 Proyecto
- 🎤 Exposición
- ⚗️ Práctica
- 📄 Otros

### Animaciones
- Hover effects en cards
- Transiciones suaves
- Scale en botones
- Gradientes animados

## 📡 API Routes Creadas

### 1. `/api/estudiante`
**GET** - Buscar estudiante por cédula

**Query Params:**
- `cedula`: Cédula del estudiante

**Response:**
```json
{
  "estudiante": {
    "_id": "...",
    "nombres": "Juan",
    "apellidos": "Pérez",
    "cedula": "034035694"
  },
  "aulas": [
    {
      "_id": "...",
      "nombre": "Aula 1A",
      "año": "1",
      "seccion": "A",
      "materias": [...]
    }
  ]
}
```

### 2. `/api/actividades`
**GET** - Obtener actividades de una materia

**Query Params:**
- `materiaId`: ID de la materia
- `estudianteId`: ID del estudiante

**Response:**
```json
{
  "actividades": [...],
  "promedio": "18.50",
  "totalActividades": 10,
  "actividadesCalificadas": 8
}
```

## 🔍 Validaciones Implementadas

1. **Búsqueda de Cédula**: Intenta con y sin 0 inicial automáticamente
2. **Manejo de Errores**: Mensajes claros para el usuario
3. **Estados de Carga**: Spinners mientras carga datos
4. **Navegación**: Botones para volver atrás en cada paso
5. **Responsive**: Funciona en mobile y desktop

## 📝 Archivos Creados/Modificados

### Nuevos Archivos:
1. `lib/mongoClient.ts` - Cliente de MongoDB con conexión cacheada
2. `app/api/estudiante/route.ts` - API para buscar estudiante
3. `app/api/actividades/route.ts` - API para obtener actividades

### Archivos Modificados:
1. `app/notas/page.tsx` - Nueva interfaz con navegación por pasos

## 🧪 Pruebas

### Cédula de Prueba:
```
034035694
```

### Verificar que:
1. ✅ Se encuentra el estudiante
2. ✅ Se muestran las aulas
3. ✅ Se muestran las materias al seleccionar un aula
4. ✅ Se muestran las actividades al seleccionar una materia
5. ✅ Se calcula correctamente el promedio
6. ✅ Los colores cambian según la nota
7. ✅ La navegación hacia atrás funciona

## 🐛 Troubleshooting

### Error: "Cannot find module 'mongodb'"
```bash
npm install mongodb
```

### Error: "MONGODB_URI is not defined"
Verifica que el archivo `.env.local` existe y tiene la variable `MONGODB_URI`

### Error: "Estudiante no encontrado"
- Verifica que la cédula existe en la colección `estudiantes`
- Intenta con y sin el 0 inicial

### Error de conexión a MongoDB
- Verifica que la URI de MongoDB es correcta
- Verifica que tienes acceso a internet
- Verifica que la IP está en la whitelist de MongoDB Atlas

## 🔐 Seguridad

- La URI de MongoDB está en variables de entorno (no en el código)
- Las consultas usan ObjectId para prevenir inyección
- Los errores no exponen información sensible al usuario

## 📚 Próximas Mejoras

1. ⚠️ Caché de datos para mejorar rendimiento
2. ⚠️ Filtros por lapso/período
3. ⚠️ Exportar notas a PDF
4. ⚠️ Gráficos de rendimiento
5. ⚠️ Comparación con promedio del aula
6. ⚠️ Notificaciones de nuevas notas

---

**Última actualización**: Diciembre 2025  
**Versión**: 1.0.0  
**Estado**: ✅ Funcional y probado
