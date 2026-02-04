# 🗄️ Crear Tabla USERS en Supabase

## ⚠️ ERROR DETECTADO

```
Could not find the table 'public.users' in the schema cache
```

**Solución**: Necesitas crear la tabla `users` en Supabase.

---

## 📋 PASOS PARA CREAR LA TABLA

### **Paso 1: Abrir Supabase Dashboard**

1. Ve a [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Selecciona tu proyecto "app-acacias"
3. En el menú lateral, busca **SQL Editor**

### **Paso 2: Abrir SQL Editor**

1. Click en **SQL Editor** (icono de código)
2. Click en **"+ New query"**

### **Paso 3: Copiar el SQL**

Abre el archivo:
```
scripts/crear-tabla-users.sql
```

O copia este SQL directamente:

```sql
-- Crear tabla users
CREATE TABLE IF NOT EXISTS public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(50) DEFAULT 'estudiante',
    
    -- Datos personales
    nombres VARCHAR(100),
    apellidos VARCHAR(100),
    cedula VARCHAR(20),
    telefono VARCHAR(20),
    direccion TEXT,
    fecha_nacimiento DATE,
    
    -- Datos académicos
    grado_actual VARCHAR(50),
    seccion_actual VARCHAR(10),
    anio_escolar VARCHAR(20),
    
    -- Estado de matrícula
    matricula_renovada BOOLEAN DEFAULT false,
    
    -- Timestamps
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Crear índices
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);
CREATE INDEX IF NOT EXISTS idx_users_cedula ON public.users(cedula);
CREATE INDEX IF NOT EXISTS idx_users_matricula_renovada ON public.users(matricula_renovada);

-- Habilitar RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Políticas de seguridad
CREATE POLICY "Users can view own profile" 
ON public.users FOR SELECT 
USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
ON public.users FOR UPDATE 
USING (auth.uid() = id);

CREATE POLICY "Enable insert for registration" 
ON public.users FOR INSERT 
WITH CHECK (true);

-- Función para updated_at automático
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger
DROP TRIGGER IF EXISTS set_updated_at ON public.users;
CREATE TRIGGER set_updated_at
    BEFORE UPDATE ON public.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();
```

### **Paso 4: Ejecutar el SQL**

1. Pega todo el SQL en el editor
2. Click en el botón **"Run"** (▶️) o presiona `Ctrl + Enter`
3. Espera a que termine (debería tomar 1-2 segundos)

### **Paso 5: Verificar que se creó**

Ejecuta este SQL para verificar:

```sql
SELECT * FROM public.users LIMIT 1;
```

Deberías ver:
- ✅ La consulta funciona (aunque esté vacía)
- ✅ No hay error "table does not exist"

---

## ✅ DESPUÉS DE CREAR LA TABLA

### **Ahora sí puedes crear el usuario de prueba**:

Ve a:
```
http://localhost:3000/debug/crear-usuario
```

Click en **"✨ Crear Usuario de Prueba"**

Debería funcionar sin errores.

---

## 🎯 ESTRUCTURA DE LA TABLA CREADA

La tabla `users` tiene estos campos:

| Campo | Tipo | Descripción |
|-------|------|-------------|
| `id` | UUID | ID del usuario (FK a auth.users) |
| `email` | VARCHAR | Email único |
| `role` | VARCHAR | Rol (alumno, docente, admin) |
| `nombres` | VARCHAR | Nombres del usuario |
| `apellidos` | VARCHAR | Apellidos |
| `cedula` | VARCHAR | Cédula de identidad |
| `telefono` | VARCHAR | Teléfono de contacto |
| `direccion` | TEXT | Dirección completa |
| `fecha_nacimiento` | DATE | Fecha de nacimiento |
| `grado_actual` | VARCHAR | Grado académico actual |
| `seccion_actual` | VARCHAR | Sección (A, B, C) |
| `anio_escolar` | VARCHAR | Año escolar |
| **`matricula_renovada`** | BOOLEAN | **✨ Campo clave para renovación** |
| `created_at` | TIMESTAMP | Fecha de creación |
| `updated_at` | TIMESTAMP | Última actualización |

---

## 🔒 SEGURIDAD CONFIGURADA

La tabla tiene **Row Level Security (RLS)** habilitado:

1. ✅ Los usuarios solo pueden ver su propio perfil
2. ✅ Los usuarios solo pueden actualizar su propio perfil
3. ✅ Cualquiera puede insertar (para registro)

---

## 📊 VISUALIZACIÓN EN SUPABASE

Después de crear la tabla, puedes verla en:

**Table Editor**:
```
Dashboard → Table Editor → public.users
```

Verás una interfaz visual con todas las columnas.

---

## 🔄 SI YA TENÍAS UNA TABLA USERS

Si ya tenías una tabla `users` pero le faltan campos, puedes agregar los faltantes:

```sql
-- Agregar campos si no existen
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS matricula_renovada BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS grado_actual VARCHAR(50),
ADD COLUMN IF NOT EXISTS seccion_actual VARCHAR(10),
ADD COLUMN IF NOT EXISTS anio_escolar VARCHAR(20),
ADD COLUMN IF NOT EXISTS nombres VARCHAR(100),
ADD COLUMN IF NOT EXISTS apellidos VARCHAR(100),
ADD COLUMN IF NOT EXISTS cedula VARCHAR(20);
```

---

## ⚠️ TROUBLESHOOTING

### **Error: "permission denied for schema public"**

**Solución**: Asegúrate de que tu usuario de Supabase tiene permisos.
Ejecuta como administrador o desde el SQL Editor de Supabase.

### **Error: "relation auth.users does not exist"**

**Solución**: Esto es raro. Verifica que estés en el proyecto correcto.
La tabla `auth.users` siempre existe en Supabase.

### **Error: "policy already exists"**

**Solución**: Ignóralo, significa que ya se ejecutó antes.
O elimina las políticas existentes:

```sql
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
DROP POLICY IF EXISTS "Enable insert for registration" ON public.users;
```

Luego vuelve a ejecutar el script completo.

---

## 🎊 RESUMEN

1. ✅ Abre Supabase Dashboard
2. ✅ Ve a SQL Editor
3. ✅ Copia el SQL de `scripts/crear-tabla-users.sql`
4. ✅ Ejecuta (Run)
5. ✅ Verifica que funcionó
6. ✅ Ve a `http://localhost:3000/debug/crear-usuario`
7. ✅ Crea el usuario de prueba
8. ✅ ¡Prueba el login!

---

**Archivo SQL listo para copiar**:
```
scripts/crear-tabla-users.sql
```

**Dashboard de Supabase**:
```
https://supabase.com/dashboard
```

¡Después de esto, el error desaparecerá! 🚀✨

