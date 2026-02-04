# 📋 Flujo Completo de Inscripción - Las Acacias

## 🎯 Nuevo Flujo de 6 Pasos

Basado en la imagen de referencia, he implementado el siguiente flujo:

### **Paso 1: Datos Personales del Estudiante** 👤
- Nombres *
- Apellidos *
- Cédula
- Fecha de Nacimiento *
- Teléfono *
- Dirección de Habitación *
- **Credenciales de Acceso**:
  - Correo Electrónico *
  - Contraseña *

### **Paso 2: Datos Académicos** 📚
- Grado a Cursar *
- Sección
- Año Escolar * (ej: 2025-2026)
- Escuela o Lugar de Procedencia
- Promedio de Procedencia
- ¿Repitió algún grado? * (Sí/No)

### **Paso 3: Datos del Tutor/Representante** 👨‍👩‍👧
- Relación con el Estudiante * (Padre/Madre/Tutor/etc.)
- Nombres *
- Apellidos *
- Cédula de Identidad *
- Teléfono *
- Correo Electrónico *
- Ocupación
- Dirección de Habitación *

### **Paso 4: Carga de Documentos** 📄

Lista de documentos requeridos:

1. ✅ Partida de Nacimiento *
2. ✅ Cédula del Estudiante (si aplica)
3. ✅ Foto tipo Carnet del Estudiante *
4. ✅ Constancia de Estudios *
5. ✅ Cédula del Representante *
6. ✅ Comprobante de Domicilio

**Formatos aceptados**: PDF, JPG, PNG  
**Tamaño máximo**: 10MB por archivo

**Características**:
- Drag & Drop para cada documento
- Preview del archivo subido (nombre y tamaño)
- Indicador visual de documentos subidos vs pendientes
- Warning con lista de requisitos

### **Paso 5: Resumen y Confirmación** ✅

Vista organizada en 4 secciones:

1. **📋 Datos Personales**
   - Nombres completos
   - Cédula
   - Fecha de nacimiento
   - Teléfono
   - Dirección
   - Email

2. **📚 Datos Académicos**
   - Grado y sección
   - Año escolar
   - Escuela de procedencia
   - Promedio
   - ¿Repitió grado?

3. **👨‍👩‍👧 Datos del Tutor**
   - Relación
   - Nombres completos
   - Cédula
   - Teléfono
   - Email
   - Ocupación
   - Dirección

4. **📄 Documentos Adjuntos**
   - Lista con checkmarks verdes (✓) de documentos subidos
   - Advertencias (⚠️) de documentos faltantes

**Info adicional**:
- Tiempo de procesamiento: 24-48 horas
- Información sobre el siguiente paso

### **Paso 6: Agendar Cita** 📅

**Funcionalidad**:
- Calendario interactivo para seleccionar fecha
- Selector de horario disponible
- Confirmación visual de la cita agendada
- Información sobre la reunión de inscripción

**Horarios disponibles**:
- Mañana: 8:00 AM - 12:00 PM
- Tarde: 2:00 PM - 5:00 PM

**¿Qué incluye la cita?**
- Entrevista con el coordinador académico
- Recorrido por las instalaciones
- Entrega de documentación física (si es necesaria)
- Resolución de dudas

### **Pantalla Final: ¡Inscripción Exitosa!** 🎉

**Success Screen con**:
- Animación de confetti 🎉
- Mensaje de éxito
- Resumen de la cita agendada
- Información de contacto
- Próximos pasos:
  - 📧 Revisa tu correo
  - ⏱️ Procesamiento en 24-48h
  - 📱 Te contactaremos
  - 📅 Recuerda tu cita

**Botón**: "Ir al Login" para acceder al sistema

---

## 🎨 Elementos Visuales por Paso

### Headers de cada paso:
- Emoji grande característico
- Título del paso
- Descripción breve

### Cards informativos:
- **Azul** (ℹ️): Información adicional
- **Amarillo** (⚠️): Advertencias y requisitos
- **Verde** (✓): Confirmaciones
- **Rojo** (✗): Errores o faltantes

### Progress Indicator:
- Barra de progreso animada
- 6 dots con números
- Check marks (✓) en pasos completados
- Escala del dot actual
- Labels bajo cada paso

---

## 📊 Validaciones

### Campos Obligatorios (*):
- Validación on-submit
- No permite avanzar si faltan campos requeridos
- Mensajes de error contextuales

### Formato de Datos:
- Email: Validación de formato válido
- Teléfono: Formato sugerido (0414-1234567)
- Cédula: Formato venezolano (V-12345678)
- Fecha: Date picker nativo
- Promedio: Número entre 0-20

### Archivos:
- Tipos permitidos: .pdf, .jpg, .jpeg, .png
- Tamaño máximo: 10MB
- Preview antes de subir
- Opción de cambiar archivo

---

## 🔄 Navegación

### Botones:
- **"Volver"**: En el header (va a login)
- **"Atrás"**: Botón gris, regresa al paso anterior
- **"Continuar"**: Botón rojo, avanza al siguiente paso
- **"Finalizar Inscripción"**: En el paso 5, procesa todo

### Estados:
- Loading spinner en botones cuando procesa
- Deshabilitado mientras carga
- Feedback visual en todos los cambios

---

## 💾 Persistencia de Datos

### LocalStorage:
- Auto-save del progreso cada paso
- Si el usuario cierra y vuelve, recupera datos
- Clave: `acacias_inscripcion_draft`

### Después de Enviar:
- Limpia el draft de localStorage
- Guarda en Supabase:
  - Perfil del estudiante
  - Registro en tabla `inscripciones`
  - Documentos en Storage
  - Cita agendada

---

## 🎯 Integración con Backend

### API Calls:

1. **POST /api/auth/register-preinscripcion**
   - Crea usuario auth
   - Crea perfil
   - Crea registro de alumno
   - Crea inscripción

2. **POST /api/upload/documentos**
   - Sube cada documento a Supabase Storage
   - Crea registros en tabla `documentos`

3. **POST /api/citas/agendar**
   - Registra la cita en calendario
   - Envía emails de confirmación

### Respuestas:
- Success: Muestra pantalla de éxito
- Error: Muestra mensaje específico
- Loading: Spinner en botón

---

## 📱 Responsive Design

### Mobile (< 768px):
- Inputs full-width
- Grids de 1 columna
- Botones apilados verticalmente
- Progress dots más compactos
- Emojis y textos optimizados

### Tablet/Desktop (≥ 768px):
- Grids de 2 columnas
- Max-width: 2xl (672px)
- Mejor espaciado
- Progress dots más separados

---

## 🎨 Paleta de Colores

```css
--primary: #D4A017 (Mustard)
--accent-red: #D64545 (Botones principales)
--gray-50: #F9FAFB (Fondos de inputs)
--gray-200: #E5E7EB (Bordes)
--blue-50/200: Info cards
--yellow-50/200: Warning cards
--green-50/100: Success states
--red-50/200: Error states
```

---

## 🚀 Próximos Pasos de Implementación

### Falta por hacer:

1. **Calendario interactivo** (Paso 6):
   - Integrar librería de calendario
   - Mostrar días disponibles
   - Bloques de horarios
   - Confirmación visual

2. **Upload múltiple de archivos**:
   - Función para subir cada documento
   - Progress bar individual
   - Manejo de errores por archivo

3. **Auto-save**:
   - Hook para guardar en localStorage
   - Función de recuperación
   - Limpiar al completar

4. **Emails**:
   - Template de confirmación
   - Recordatorio de cita
   - Notificación a admin

5. **Panel Admin**:
   - Ver inscripciones pendientes
   - Aprobar/Rechazar
   - Gestionar citas

---

## ✨ Características Especiales

### Micro-interacciones:
- Buttons con scale al presionar
- Progress bar animada
- Confetti en success
- Checkmarks animados
- Transitions suaves

### Accesibilidad:
- Labels en todos los inputs
- Contraste adecuado
- Focus rings visibles
- Keyboard navigation
- Screen reader friendly

### UX:
- Progress siempre visible
- Feedback inmediato
- Error messages claros
- Success celebrations
- Información contextual

---

## 📝 Datos que se Guardan en BD

### Tabla `profiles`:
```sql
- id (UUID)
- email
- full_name
- role (nuevo_alumno)
- created_at
```

### Tabla `alumnos`:
```sql
- id (UUID)
- profile_id
- nombres
- apellidos
- cedula
- fecha_nacimiento
- telefono
- direccion
- created_at
```

### Tabla `inscripciones`:
```sql
- id (UUID)
- alumno_id
- anio_escolar
- grado_solicitado
- status (pendiente)
- datos_personales (JSONB)
- datos_academicos (JSONB)
- datos_tutor (JSONB)
- fecha_cita
- hora_cita
- created_at
```

### Tabla `documentos`:
```sql
- id (UUID)
- inscripcion_id
- tipo_documento
- nombre_archivo
- ruta_storage
- tipo_mime
- tamano_bytes
- created_at
```

---

¡El flujo está completo y listo para implementar! 🎉

**Tiempo estimado de completación total**: 30-45 minutos
**Pasos actuales implementados**: 1, 2, 3 completos
**Pendientes**: 4 (documentos múltiples), 6 (calendario), auto-save


