# Fix del Sistema de Notas - Explicación

## Problema Anterior

El sistema estaba buscando las notas en colecciones separadas que no existían, cuando en realidad toda la información está anidada dentro de la colección `aulas`.

## Estructura Real de MongoDB

Basándome en las capturas de MongoDB Compass:

```
aulas/
  └── alumnos: Array[...]
      └── _id: ObjectId (del estudiante)
      └── nombre: String
      └── apellido: String
  └── asignaciones: Array[...]
      └── materia: Object
          └── id: String
          └── nombre: String
          └── codigo: String
      └── profesor: Object
      └── actividades: Array[...]
          └── nombre: String
          └── descripcion: String
          └── fecha: Date
          └── porcentaje: Number
          └── momento: Number
          └── calificaciones: Array[...]
              └── alumnoId: String (ID del estudiante)
              └── nota: Number
              └── tipoCalificacion: String
              └── observaciones: String
              └── fechaCreacion: Date
```

## Cambios Realizados

### 1. `/api/estudiante` (route.ts)

**Antes:**
- Buscaba al estudiante solo por `cedula`
- Intentaba hacer lookup con colección `materias` que no contenía la info correcta
- No accedía correctamente al array `alumnos`

**Después:**
- Busca al estudiante por `idU` (con U mayúscula) o `cedula` (con variantes)
- Busca en aulas usando el query: `'alumnos._id': estudianteId`
- Extrae las materias desde `aula.asignaciones[].materia`
- Devuelve las materias únicas del estudiante

**IMPORTANTE:** El campo de cédula en la colección `estudiantes` es `idU` (con U mayúscula), NO `idu` ni `cedula`.

### 2. `/api/actividades` (route.ts)

**Antes:**
- Buscaba en una colección `actividades` separada que no existe
- No navegaba la estructura anidada correctamente

**Después:**
- Busca el aula del estudiante: `'alumnos._id': estudianteObjId`
- Recorre el array `asignaciones` para encontrar la materia solicitada
- Para cada asignación de esa materia:
  - Recorre el array `actividades`
  - Para cada actividad, busca en `calificaciones[]`
  - Encuentra la calificación donde `alumnoId === estudianteId` (ambos como string)
  - Construye el objeto de actividad con la nota encontrada
- Calcula el promedio:
  - Si hay porcentajes: promedio ponderado
  - Si no: promedio simple
  - Convierte todas las notas a escala de 20

## Flujo de Búsqueda

1. **Buscar Estudiante:**
   - Busca en `estudiantes` por `idU` (con U mayúscula) o `cedula`
   - Si no encuentra, busca en `Usuarios`
   - Obtiene el `_id` del estudiante

2. **Buscar Aulas:**
   - Query: `{ 'alumnos._id': estudianteId }`
   - Extrae materias de `asignaciones[].materia`

3. **Buscar Actividades de una Materia:**
   - Encuentra el aula del estudiante
   - Filtra `asignaciones` por `materia.id === materiaId`
   - Para cada asignación, recorre `actividades`
   - Para cada actividad, busca en `calificaciones` donde `alumnoId === estudianteId` (string)

4. **Calcular Promedio:**
   - Convierte cada nota a escala de 20: `(nota / notaMaxima) * 20`
   - Si hay porcentajes válidos: aplica ponderación
   - Si no: calcula promedio simple

## Conversiones Importantes

- **_id a String:** Al comparar IDs en calificaciones, siempre convertir a string:
  ```typescript
  const calAlumnoId = cal.alumnoId?.toString() || '';
  return calAlumnoId === estudianteIdStr;
  ```

- **Notas a Escala 20:**
  ```typescript
  const notaEn20 = (nota / notaMaxima) * 20;
  ```

## Testing

Para probar con la cédula del error:
```
GET /api/estudiante?cedula=034174180
```

El sistema ahora:
1. ✅ Busca en `estudiantes` con variantes de cédula (con/sin ceros)
2. ✅ Encuentra las aulas del estudiante en `alumnos._id`
3. ✅ Extrae materias de `asignaciones`
4. ✅ Busca actividades dentro de `aulas.asignaciones[].actividades[]`
5. ✅ Encuentra calificaciones comparando `alumnoId` con el `_id` del estudiante
6. ✅ Calcula promedios correctamente

## Consola de Debug

Agregué logs para debug:
- `console.log('Buscando estudiante con cedula:', cedula)`
- `console.log('Estudiante encontrado:', estudianteId)`
- `console.log('Aulas encontradas:', aulas.length)`
- `console.log('Asignación encontrada para materia:', materiaId)`
- `console.log('Total de actividades encontradas:', todasLasActividades.length)`

Estos logs aparecerán en la terminal del servidor Next.js para debugging.

