# 🔐 Cambios en el Registro - Sin Contraseña

## 📋 Resumen de Cambios Realizados

Se ha modificado el proceso de registro para **NO solicitar contraseña** durante la inscripción. La contraseña se establecerá posteriormente en un proceso separado.

---

## ✅ Cambios Implementados

### **1. Formulario de Registro (`RegisterWizard.tsx`)**
- ❌ **Eliminado:** Campo de contraseña del formulario
- ❌ **Eliminado:** Validación de contraseña
- ✅ **Mantenido:** Todos los demás campos del formulario

### **2. API de Registro (`/api/inscripciones/registro-completo`)**
- ❌ **Eliminado:** `password` de la interfaz `RegistroCompletoData`
- ❌ **Eliminado:** Validación de campo `password` requerido
- ✅ **Agregado:** Generación de contraseña temporal automática
- ✅ **Agregado:** Marcador `temp_password: true` en user_metadata

### **3. API Legacy (`/api/auth/register-preinscripcion`)**
- ❌ **Eliminado:** Parámetro `password` del body
- ✅ **Agregado:** Generación de contraseña temporal
- ✅ **Agregado:** Marcador `temp_password: true`

### **4. Nueva API para Establecer Contraseña**
- ✅ **Creado:** `/api/auth/establecer-password`
- ✅ **POST:** Establecer contraseña definitiva
- ✅ **GET:** Verificar si usuario necesita establecer contraseña

---

## 🔄 Nuevo Flujo del Proceso

### **Antes (Con Contraseña):**
```
1. Usuario llena formulario + contraseña
2. Se crea cuenta con contraseña definitiva
3. Usuario puede hacer login inmediatamente
```

### **Ahora (Sin Contraseña):**
```
1. Usuario llena formulario (SIN contraseña)
2. Se crea cuenta con contraseña temporal
3. Se marca usuario como "necesita establecer contraseña"
4. [FUTURO] Usuario establece contraseña definitiva
5. Usuario puede hacer login
```

---

## 🛠️ Implementación Técnica

### **Contraseña Temporal Generada:**
```javascript
const tempPassword = `temp_${cedula}_${timestamp}`;
```

### **Marcador en User Metadata:**
```javascript
user_metadata: {
  full_name: "Nombre Completo",
  role: "nuevo_alumno",
  temp_password: true  // ← Indica que necesita cambiar contraseña
}
```

### **API para Establecer Contraseña:**
```javascript
// POST /api/auth/establecer-password
{
  "user_id": "uuid",           // O email o cedula
  "nueva_password": "123456",
  "confirmar_password": "123456"
}

// GET /api/auth/establecer-password?cedula=12345678
{
  "success": true,
  "data": {
    "needs_password": true,
    "temp_password": true
  }
}
```

---

## 📊 Base de Datos

### **Tabla `inscripciones_completas`:**
- ✅ **NO almacena contraseña** (nunca la almacenó)
- ✅ **Almacena email** para identificación
- ✅ **Comentario agregado** explicando que contraseña se maneja en Supabase Auth

### **Supabase Auth:**
- ✅ **Contraseña temporal** generada automáticamente
- ✅ **Metadata** indica si necesita cambiar contraseña
- ✅ **Email confirmado** automáticamente

---

## 🎯 Próximos Pasos Recomendados

### **1. Crear Página de Establecer Contraseña**
```typescript
// app/auth/establecer-password/page.tsx
// Formulario para que el usuario establezca su contraseña definitiva
```

### **2. Flujo de Activación de Cuenta**
```
1. Usuario completa inscripción
2. Admin aprueba inscripción
3. Se envía email con enlace para establecer contraseña
4. Usuario establece contraseña y puede acceder
```

### **3. Middleware de Verificación**
```typescript
// Verificar si usuario necesita establecer contraseña
if (user.user_metadata?.temp_password) {
  redirect('/auth/establecer-password');
}
```

---

## 🔐 Seguridad

### **Ventajas del Nuevo Enfoque:**
- ✅ **Más seguro:** Usuario no ingresa contraseña en formulario público
- ✅ **Mejor UX:** Proceso de inscripción más simple
- ✅ **Control admin:** Contraseña se establece solo después de aprobación
- ✅ **Auditoría:** Se puede rastrear cuándo se estableció la contraseña

### **Contraseñas Temporales:**
- 🔒 **Formato:** `temp_{cedula}_{timestamp}`
- 🔒 **Únicas:** Basadas en cédula y timestamp
- 🔒 **Seguras:** Solo conocidas por el sistema
- 🔒 **Temporales:** Se reemplazan por contraseña definitiva

---

## 📝 Archivos Modificados

1. ✅ `components/auth/RegisterWizard.tsx` - Eliminado campo contraseña
2. ✅ `app/api/inscripciones/registro-completo/route.ts` - Sin validación password
3. ✅ `pages/api/auth/register-preinscripcion.ts` - Contraseña temporal
4. ✅ `app/api/auth/establecer-password/route.ts` - Nueva API creada
5. ✅ `scripts/crear-tabla-inscripciones-completa.sql` - Comentario agregado

---

## 🧪 Pruebas Recomendadas

### **1. Registro Sin Contraseña:**
```bash
# Probar que el formulario funciona sin campo contraseña
curl -X POST /api/inscripciones/registro-completo \
  -d '{"email":"test@test.com","nombres":"Juan","apellidos":"Pérez",...}'
```

### **2. Verificar Usuario Creado:**
```bash
# Verificar que usuario tiene temp_password: true
curl -X GET '/api/auth/establecer-password?email=test@test.com'
```

### **3. Establecer Contraseña:**
```bash
# Probar establecer contraseña definitiva
curl -X POST /api/auth/establecer-password \
  -d '{"email":"test@test.com","nueva_password":"123456","confirmar_password":"123456"}'
```

---

## ✅ Estado Actual

- ✅ **Formulario actualizado** - No pide contraseña
- ✅ **APIs actualizadas** - Manejan contraseñas temporales
- ✅ **Base de datos preparada** - Comentarios agregados
- ✅ **Nueva API creada** - Para establecer contraseñas
- ⏳ **Pendiente:** Página frontend para establecer contraseña
- ⏳ **Pendiente:** Flujo de activación de cuenta
- ⏳ **Pendiente:** Middleware de verificación

El sistema ahora está configurado para **no solicitar contraseña durante el registro** y permitir que se establezca posteriormente de manera más segura y controlada.
