# 👤 Crear Usuario de Prueba para Renovación de Matrícula

## ✅ OPCIONES DISPONIBLES

Tienes **3 formas** de crear el usuario de prueba:

---

## 🚀 OPCIÓN 1: Con un Click (Más Fácil)

### **Paso 1: Configurar Service Role Key**

Agrega esta variable a tu archivo `.env.local`:

```env
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key_aquí
```

**¿Dónde encontrarla?**
1. Ve a tu proyecto en [Supabase Dashboard](https://supabase.com/dashboard)
2. Settings → API
3. Copia el **service_role key** (Secret)
4. Pégala en `.env.local`

### **Paso 2: Reiniciar el Servidor**

```bash
# Detén el servidor (Ctrl + C)
# Luego reinicia:
npm run dev
```

### **Paso 3: Acceder a la Herramienta**

Ve a:
```
http://localhost:3000/debug/crear-usuario
```

### **Paso 4: Click en el Botón**

1. Click en **"✨ Crear Usuario de Prueba"**
2. Espera unos segundos
3. ¡Listo! Verás las credenciales

### **Paso 5: Probar**

Click en **"🚀 Ir al Login y Probar"** o ve manualmente a:
```
http://localhost:3000/login?type=alumno
```

**Credenciales**:
- Email: `alumno.prueba@lasacacias.edu`
- Password: `123456`

---

## 📝 OPCIÓN 2: Ejecutar SQL Manual

### **Paso 1: Crear Usuario en Auth**

1. Ve a tu proyecto en [Supabase Dashboard](https://supabase.com/dashboard)
2. **Authentication** → **Users** → **Add user**
3. Llena los datos:
   - Email: `alumno.prueba@lasacacias.edu`
   - Password: `123456`
   - ✓ Auto Confirm User
4. Click **Create user**
5. **Copia el UUID** del usuario creado

### **Paso 2: Ejecutar SQL**

1. Ve a **SQL Editor**
2. Abre el archivo `scripts/crear-usuario-renovacion.sql`
3. Copia todo el contenido
4. Pega en el SQL Editor
5. **Descomenta la Opción B** (líneas 59-81)
6. **Reemplaza el UUID** con el que copiaste
7. Click **Run**

### **Paso 3: Verificar**

Ejecuta esto para verificar:

```sql
SELECT 
    id,
    email,
    role,
    nombres,
    apellidos,
    cedula,
    grado_actual,
    seccion_actual,
    matricula_renovada
FROM users 
WHERE email = 'alumno.prueba@lasacacias.edu';
```

Deberías ver:
- ✅ `matricula_renovada = false` ← Esto es lo importante

---

## 🔧 OPCIÓN 3: Via API (cURL/Postman)

### **Requisito Previo**:
Asegúrate de que `SUPABASE_SERVICE_ROLE_KEY` esté en `.env.local`

### **Crear Usuario**:

```bash
curl -X POST http://localhost:3000/api/debug/crear-usuario-prueba
```

### **Resetear Usuario** (para probar de nuevo):

```bash
curl -X PUT http://localhost:3000/api/debug/crear-usuario-prueba
```

---

## ✅ VERIFICAR QUE FUNCIONA

### **1. Iniciar Sesión**:

```
http://localhost:3000/login?type=alumno
```

**Credenciales**:
- Email: `alumno.prueba@lasacacias.edu`
- Password: `123456`

### **2. Observar Redirección Automática**:

Después de iniciar sesión, deberías ser redirigido automáticamente a:
```
http://localhost:3000/renovar-matricula
```

### **3. Completar el Wizard**:

Verás 4 pasos:
1. 👤 **Datos del Estudiante** (pre-llenados)
2. 📚 **Selección Académica** (elige grado y sección)
3. 💳 **Datos de Pago** (llena referencia y monto)
4. ✅ **Confirmación** (revisa y confirma)

---

## 🔄 PROBAR DE NUEVO

Si ya completaste la renovación y quieres probar de nuevo:

### **Método 1: Con la Herramienta**

1. Ve a: `http://localhost:3000/debug/crear-usuario`
2. Click en **"🔄 Resetear Usuario"**

### **Método 2: SQL Manual**

```sql
UPDATE users 
SET matricula_renovada = false 
WHERE email = 'alumno.prueba@lasacacias.edu';

DELETE FROM renovaciones_matricula 
WHERE user_id = (
    SELECT id FROM users 
    WHERE email = 'alumno.prueba@lasacacias.edu'
);
```

---

## 📊 DATOS DEL USUARIO DE PRUEBA

```json
{
  "email": "alumno.prueba@lasacacias.edu",
  "password": "123456",
  "role": "alumno",
  "nombres": "Juan Carlos",
  "apellidos": "Pérez García",
  "cedula": "V-12345678",
  "grado_actual": "2do-grado",
  "seccion_actual": "A",
  "matricula_renovada": false  ← CLAVE
}
```

---

## ⚠️ TROUBLESHOOTING

### **Error: "Service role key not found"**

**Solución**:
1. Verifica que `.env.local` tenga `SUPABASE_SERVICE_ROLE_KEY`
2. Reinicia el servidor
3. NO uses el anon key, usa el **service_role key**

### **Error: "User already registered"**

**Solución**:
El usuario ya existe. La herramienta lo actualizará automáticamente.

Si prefieres empezar de cero:
1. Ve a **Authentication → Users** en Supabase
2. Busca `alumno.prueba@lasacacias.edu`
3. Elimínalo
4. Vuelve a crear

### **Error: "Table users doesn't exist"**

**Solución**:
Crea la tabla `users` con este SQL:

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(50) DEFAULT 'estudiante',
    nombres VARCHAR(100),
    apellidos VARCHAR(100),
    cedula VARCHAR(20),
    grado_actual VARCHAR(50),
    seccion_actual VARCHAR(10),
    matricula_renovada BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### **Error: "Cannot read properties of null"**

**Solución**:
El servidor puede no tener acceso a las cookies. Asegúrate de:
1. Estar en `http://localhost:3000` (no otra IP)
2. No usar modo incógnito la primera vez
3. Tener cookies habilitadas

---

## 📱 ACCESO RÁPIDO

### **Herramienta de Creación**:
```
http://localhost:3000/debug/crear-usuario
```

### **Diagnóstico General**:
```
http://localhost:3000/diagnostico
```

### **Login Directo**:
```
http://localhost:3000/login?type=alumno
```

### **Renovación Directa** (debe estar autenticado):
```
http://localhost:3000/renovar-matricula
```

---

## 🎯 FLUJO COMPLETO

```
1. Crear usuario
   ↓
2. http://localhost:3000/debug/crear-usuario
   → Click "Crear Usuario"
   ↓
3. http://localhost:3000/login?type=alumno
   → Email: alumno.prueba@lasacacias.edu
   → Password: 123456
   ↓
4. Sistema detecta: necesita renovar
   → Redirige automáticamente
   ↓
5. http://localhost:3000/renovar-matricula
   → Completa 4 pasos
   ↓
6. Pantalla de éxito
   → "¡Renovación Exitosa!"
   ↓
7. Dashboard normal
```

---

## 📂 ARCHIVOS RELACIONADOS

1. **Herramienta Web**: `app/debug/crear-usuario/page.tsx`
2. **API Endpoint**: `app/api/debug/crear-usuario-prueba/route.ts`
3. **Script SQL**: `scripts/crear-usuario-renovacion.sql`
4. **Documentación**: `SISTEMA_RENOVACION_MATRICULA.md`

---

## 🎊 RESUMEN

**Opción más fácil**: 
```
http://localhost:3000/debug/crear-usuario
→ Click "Crear Usuario"
→ Click "Ir al Login y Probar"
```

**Credenciales**:
```
Email: alumno.prueba@lasacacias.edu
Password: 123456
```

**Comportamiento esperado**:
- ✅ Login exitoso
- ✅ Redirección automática a renovación
- ✅ Wizard de 4 pasos
- ✅ Pantalla de éxito
- ✅ Acceso al dashboard

---

¡Listo para probar! 🚀✨

