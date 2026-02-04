# 🔒 Solucionar Error de Perfil (RLS)

## ⚠️ ERROR DETECTADO

```
Error fetching profile: {}
```

**Causa**: Las políticas de seguridad (RLS) están bloqueando que el usuario lea su propio perfil.

---

## ✅ SOLUCIÓN RÁPIDA (2 minutos)

### **Paso 1: Ir a Supabase SQL Editor**

1. Ve a [Supabase Dashboard](https://supabase.com/dashboard)
2. Tu proyecto → **SQL Editor**
3. Click en **"+ New query"**

### **Paso 2: Ejecutar este SQL**

Copia y pega:

```sql
-- Eliminar políticas antiguas
DROP POLICY IF EXISTS "Users can view own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update own profile" ON public.users;
DROP POLICY IF EXISTS "Enable insert for registration" ON public.users;
DROP POLICY IF EXISTS "Users can insert own profile" ON public.users;

-- Crear nuevas políticas correctas
CREATE POLICY "Users can view own profile" 
ON public.users
FOR SELECT 
TO authenticated
USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" 
ON public.users
FOR UPDATE 
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile" 
ON public.users
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = id);

CREATE POLICY "Service role can manage all users" 
ON public.users
FOR ALL 
TO service_role
USING (true)
WITH CHECK (true);

-- Habilitar RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
```

### **Paso 3: Ejecutar**

Click en **"Run"** (▶️)

### **Paso 4: Probar de Nuevo**

1. Ve a: `http://localhost:3000/renovar-matricula`
2. Recarga la página (F5)
3. Intenta pasar al paso 2

**Debería funcionar** ✅

---

## 🚀 SOLUCIÓN ALTERNATIVA (Para Testing)

Si quieres probar rápido **sin políticas RLS** (solo para desarrollo):

```sql
-- DESHABILITAR RLS TEMPORALMENTE
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
```

**⚠️ IMPORTANTE**: Esto elimina la seguridad. Solo para testing local.

**Vuelve a habilitarlo después**:
```sql
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
```

---

## 🔍 VERIFICAR QUE FUNCIONÓ

Ejecuta esto para ver las políticas activas:

```sql
SELECT 
    policyname,
    roles,
    cmd
FROM pg_policies 
WHERE tablename = 'users';
```

Deberías ver:
- ✅ `Users can view own profile` (SELECT, authenticated)
- ✅ `Users can update own profile` (UPDATE, authenticated)
- ✅ `Users can insert own profile` (INSERT, authenticated)
- ✅ `Service role can manage all users` (ALL, service_role)

---

## 🎯 ¿QUÉ HACE ESTO?

Las políticas RLS (Row Level Security) controlan quién puede acceder a qué datos:

| Política | Permite |
|----------|---------|
| **SELECT** | Usuario ve su propio perfil |
| **UPDATE** | Usuario actualiza su propio perfil |
| **INSERT** | Usuario crea su propio perfil |
| **Service Role** | El backend puede gestionar todos los usuarios |

---

## 📱 FLUJO DESPUÉS DE ARREGLAR

1. ✅ Login exitoso
2. ✅ Redirección a renovación
3. ✅ Paso 1: Datos cargados (pre-llenados)
4. ✅ Paso 2: Selección académica
5. ✅ Paso 3: Datos de pago
6. ✅ Paso 4: Confirmación
7. ✅ Success!

---

## ⚠️ TROUBLESHOOTING

### **Error: "permission denied for table users"**

**Solución**: Ejecuta el SQL como administrador desde el SQL Editor de Supabase.

### **Aún no funciona después del SQL**

**Solución**: 
1. Cierra sesión: `http://localhost:3000/`
2. Vuelve a hacer login
3. Las cookies antiguas pueden causar problemas

### **Quiero ver el perfil en la BD**

```sql
SELECT * FROM users WHERE email = 'alumno.prueba@lasacacias.edu';
```

---

## 🎊 RESUMEN

1. ✅ Ejecuta el SQL de arriba
2. ✅ Recarga la página de renovación
3. ✅ Todo debería funcionar

**SQL listo**:
```
scripts/fix-rls-policies.sql
```

---

¡Después de esto, el error desaparecerá y podrás completar los 4 pasos! 🚀✨

