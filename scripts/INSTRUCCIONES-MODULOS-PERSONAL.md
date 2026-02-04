# 📋 Instrucciones para Implementar Módulos de Personal, Docentes e Inscripciones

## 🎯 Módulos Implementados

Este documento describe los módulos implementados y cómo configurar la base de datos.

### ✅ Módulos Completados:

1. **Gestión de Personal** (`/admin/personal`)
   - Lista de todo el personal administrativo y docente
   - Registro de nuevo personal con datos completos
   - Edición de información de personal existente
   - Búsqueda y filtrado por tipo de personal
   - Control de estado activo/inactivo

2. **Gestión de Inscripciones con Calendario** (`/admin/inscripciones`)
   - Calendario mensual interactivo
   - Programación de citas con representantes
   - Tipos de cita configurables (Tutoría, Reunión, Entrevista, etc.)
   - Estados de cita (Pendiente, Confirmada, Completada, Cancelada)
   - Vista detallada de cada cita

3. **Gestión de Alumnos** (`/admin/inscripciones-modulo/alumnos`)
   - Lista completa de alumnos inscritos
   - Creación de nuevos alumnos con datos personales y académicos
   - Edición de información de alumnos
   - Datos del representante asociado
   - Filtros por grado y sección
   - Estados: Inscrito, Activo, Retirado, Pendiente

## 🗄️ Configuración de la Base de Datos

### Paso 1: Ejecutar el Script SQL

1. Abre Supabase (https://supabase.com/)
2. Ve a tu proyecto
3. Navega a **SQL Editor**
4. Copia y pega el contenido del archivo: `scripts/crear-tablas-gestion-personal.sql`
5. Haz clic en **Run** para ejecutar el script

### Paso 2: Verificar las Tablas Creadas

El script creará las siguientes tablas:

- ✅ `personal` - Información de docentes y personal administrativo
- ✅ `alumnos` - Datos de estudiantes inscritos
- ✅ `tipos_cita` - Tipos de citas configurables
- ✅ `citas` - Programación de reuniones y citas

### Paso 3: Datos Iniciales

El script ya incluye 4 tipos de cita por defecto:
- 📘 **Tutoría** (30 min)
- 💼 **Reunión** (45 min)
- 👤 **Entrevista** (60 min)
- 📚 **Consulta Académica** (30 min)

## 🔐 Permisos y Roles

### Roles con Acceso:

**Gestión de Personal:**
- `admin` - Acceso completo
- `coordinador` - Acceso completo

**Inscripciones y Calendario:**
- `admin` - Acceso completo
- `coordinador` - Acceso completo
- `personal_cobranza` - Solo lectura

**Gestión de Alumnos:**
- `admin` - Acceso completo
- `coordinador` - Acceso completo

## 📱 Rutas Implementadas

### Gestión de Personal
```
/admin/personal                    → Lista de personal
/admin/personal/nuevo              → Registrar nuevo personal
/admin/personal/editar/[id]        → Editar personal existente
```

### Inscripciones y Citas
```
/admin/inscripciones               → Calendario de citas
/admin/inscripciones/nueva-cita    → Programar nueva cita
/admin/inscripciones/cita/[id]     → Ver detalle de cita
/admin/inscripciones/tipos-cita    → Gestionar tipos de cita
```

### Gestión de Alumnos
```
/admin/inscripciones-modulo/alumnos          → Lista de alumnos
/admin/inscripciones-modulo/alumnos/nuevo    → Registrar nuevo alumno
/admin/inscripciones-modulo/alumnos/editar/[id]  → Editar alumno
```

## 🎨 Características Principales

### ✨ Gestión de Personal
- 🔍 Búsqueda en tiempo real
- 📊 Filtros por tipo de personal
- 📝 Formularios completos con validación
- ✅ Control de estado (activo/inactivo)
- 📅 Fecha de ingreso
- 🏢 Departamento y especialidad

### ✨ Calendario de Inscripciones
- 📅 Vista mensual interactiva
- 🕒 Horarios configurables
- 👥 Asignación a personal específico
- 📋 Lista de citas del día seleccionado
- ✅ Gestión de estados (pendiente → confirmada → completada)

### ✨ Gestión de Alumnos
- 📚 Información académica completa
- 👨‍👩‍👧‍👦 Datos del representante
- 📍 Filtros por grado y sección
- 🎓 Estados de inscripción
- 📱 Datos de contacto

## 🔄 Estados y Flujos

### Estados de Personal
- ✅ **Activo** - Personal en funciones
- ❌ **Inactivo** - Personal retirado o suspendido

### Estados de Alumnos
- 📘 **Inscrito** - Alumno recientemente inscrito
- ✅ **Activo** - Alumno cursando
- 🚫 **Retirado** - Alumno retirado
- ⏳ **Pendiente** - Inscripción en proceso

### Estados de Citas
- ⏳ **Pendiente** - Cita programada, sin confirmar
- ✅ **Confirmada** - Cita confirmada por el personal
- 🎉 **Completada** - Cita realizada
- ❌ **Cancelada** - Cita cancelada

## 🚀 Próximos Pasos

1. Ejecuta el script SQL en Supabase
2. Verifica que las tablas se crearon correctamente
3. Navega a `/admin/personal` para comenzar a gestionar personal
4. Navega a `/admin/inscripciones` para gestionar citas
5. Navega a `/admin/inscripciones-modulo/alumnos` para gestionar alumnos

## ⚠️ Notas Importantes

- Asegúrate de tener los roles configurados en el enum `user_role`
- Verifica que RLS (Row Level Security) esté habilitado
- Los tipos de cita son configurables desde `/admin/inscripciones/tipos-cita`
- Puedes personalizar colores y duraciones de cada tipo de cita

## 🆘 Solución de Problemas

### Error: "relation does not exist"
→ Ejecuta el script SQL completo desde el inicio

### Error: "invalid input value for enum"
→ Verifica que los valores de enum coincidan con la base de datos

### No puedo acceder a las páginas
→ Verifica tu rol de usuario en la tabla `profiles`

## 📞 Soporte

Si encuentras algún problema, verifica:
1. Que el script SQL se ejecutó completamente
2. Que tu usuario tiene el rol correcto (`admin` o `coordinador`)
3. Que RLS está configurado correctamente
4. Los logs de Supabase para más detalles de errores

---

✅ **¡Todo listo!** Los módulos de Personal, Docentes e Inscripciones están implementados y funcionando.

