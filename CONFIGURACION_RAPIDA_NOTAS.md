# 🚀 Configuración Rápida - Módulo de Notas MongoDB

## ⚡ Pasos Rápidos

### 1. Crear archivo `.env.local`

En la raíz del proyecto, crea un archivo llamado `.env.local` con este contenido:

```env
# Supabase Configuration (si ya lo tienes, déjalo como está)
NEXT_PUBLIC_SUPABASE_URL=tu_url_de_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_key_de_supabase

# MongoDB Configuration (AGREGAR ESTA LÍNEA)
MONGODB_URI=mongodb+srv://root:NQ9vaoWpiMm1lFlA@cluster0.m4fyvrj.mongodb.net/DBAcademico?retryWrites=true&w=majority
```

### 2. Instalar dependencias (ya hecho)

```bash
npm install mongodb
```

### 3. (Opcional) Poblar base de datos con datos de prueba

Si tu base de datos MongoDB está vacía, ejecuta:

```bash
node scripts/seed-mongodb.js
```

Este script creará:
- ✅ 1 estudiante de prueba (Cédula: 034035694)
- ✅ 1 aula (1° Año - Sección A)
- ✅ 5 materias
- ✅ 25 actividades (5 por materia)

### 4. Iniciar el servidor

```bash
npm run dev
```

### 5. Probar el módulo

1. Ve a: `http://localhost:3000/notas`
2. Ingresa la cédula: `034035694`
3. Navega por las aulas, materias y actividades

## 🎯 Flujo de Uso

```
Ingresar Cédula
    ↓
Seleccionar Aula (Año y Sección)
    ↓
Seleccionar Materia
    ↓
Ver Actividades y Notas
```

## 📱 Capturas de Pantalla del Flujo

### Paso 1: Ingresar Cédula
- Campo de texto para ingresar cédula
- Botón "Buscar Estudiante"

### Paso 2: Mis Aulas
- Cards con año y sección
- Cantidad de materias por aula
- Diseño con gradientes rojo-naranja

### Paso 3: Materias
- Botones de materias con iconos 📚
- Nombre, código y profesor
- Gradiente de fondo

### Paso 4: Actividades
- Card de promedio destacado
- Lista de actividades con:
  - Icono según tipo (📝 examen, 📚 tarea, etc.)
  - Nota con colores (verde ≥80%, amarillo 60-79%, rojo <60%)
  - Descripción y observaciones
  - Fecha y porcentaje

## 🔧 Troubleshooting

### ❌ Error: "Cannot find module 'mongodb'"
**Solución:**
```bash
npm install mongodb
```

### ❌ Error: "MONGODB_URI is not defined"
**Solución:**
1. Verifica que existe el archivo `.env.local`
2. Verifica que tiene la línea `MONGODB_URI=...`
3. Reinicia el servidor (`npm run dev`)

### ❌ Error: "Estudiante no encontrado"
**Solución:**
1. Verifica que la cédula existe en MongoDB
2. Ejecuta el script de prueba: `node scripts/seed-mongodb.js`
3. Intenta con la cédula de prueba: `034035694`

### ❌ Error de conexión a MongoDB
**Solución:**
1. Verifica que tienes internet
2. Verifica que la URI de MongoDB es correcta
3. Verifica que tu IP está en la whitelist de MongoDB Atlas

## 📊 Estructura de Datos Esperada

### Colección: `estudiantes`
```javascript
{
  _id: ObjectId,
  nombres: "Juan Carlos",
  apellidos: "Pérez García",
  cedula: "034035694" // Con o sin 0 inicial
}
```

### Colección: `aulas`
```javascript
{
  _id: ObjectId,
  nombre: "Aula 1A",
  año: "1",
  seccion: "A",
  estudiantes: [ObjectId(estudiante1), ...],
  materias: [ObjectId(materia1), ...]
}
```

### Colección: `materias`
```javascript
{
  _id: ObjectId,
  nombre: "Matemáticas",
  codigo: "MAT-101",
  profesor: "Prof. García"
}
```

### Colección: `actividades`
```javascript
{
  _id: ObjectId,
  materia: ObjectId(materia),
  estudiante: ObjectId(estudiante),
  nombre: "Examen Parcial 1",
  tipo: "examen", // examen, tarea, proyecto, exposicion, practica
  descripcion: "...",
  nota: 18.5,
  notaMaxima: 20,
  fecha: ISODate("2025-12-01"),
  fechaEntrega: ISODate("2025-12-01"),
  estado: "calificado", // pendiente, entregado, calificado
  observaciones: "Excelente trabajo",
  porcentaje: 20
}
```

## ✅ Checklist de Verificación

- [ ] Archivo `.env.local` creado con `MONGODB_URI`
- [ ] Dependencia `mongodb` instalada
- [ ] Servidor iniciado (`npm run dev`)
- [ ] Base de datos poblada (opcional)
- [ ] Probado con cédula: `034035694`
- [ ] Se muestran las aulas correctamente
- [ ] Se muestran las materias correctamente
- [ ] Se muestran las actividades correctamente
- [ ] El promedio se calcula correctamente

## 🎨 Características Visuales

- ✅ Gradientes modernos (rojo-naranja-amarillo)
- ✅ Animaciones suaves en hover
- ✅ Iconos según tipo de actividad
- ✅ Colores según rendimiento
- ✅ Diseño responsive (mobile y desktop)
- ✅ Navegación intuitiva con botones de "volver"

## 📞 Soporte

Si tienes problemas:
1. Revisa la consola del navegador (F12)
2. Revisa la consola del servidor
3. Verifica la documentación completa en `MODULO_NOTAS_MONGODB.md`

---

**¡Listo para usar!** 🎉
