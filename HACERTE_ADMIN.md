# 👨‍💼 Convertirte en Administrador

## 🎯 PASOS RÁPIDOS

### **Paso 1: Ir a Supabase**

1. Ve a [Supabase Dashboard](https://supabase.com/dashboard)
2. Selecciona tu proyecto
3. Click en **SQL Editor**
4. Click en **"+ New query"**

### **Paso 2: Ejecutar este SQL**

Copia y pega:

```sql
UPDATE public.users 
SET role = 'admin' 
WHERE email = 'jdavila@iutcm.edu.ve';
```

Click en **"Run"** (▶️)

### **Paso 3: Verificar**

Ejecuta esto para confirmar:

```sql
SELECT email, role FROM public.users 
WHERE email = 'jdavila@iutcm.edu.ve';
```

Deberías ver:
```
email: jdavila@iutcm.edu.ve
role: admin
```

### **Paso 4: Cerrar Sesión y Volver a Iniciar**

1. En la app, cierra sesión (Click en tu avatar → Cerrar Sesión)
2. Ve a: `http://localhost:3000/login`
3. Inicia sesión con `jdavila@iutcm.edu.ve`

### **Paso 5: Ver el Menú Admin**

Después de iniciar sesión:
- ✅ Verás **"⚙️ Admin"** en el header
- ✅ Click en "Admin"
- ✅ Verás el dashboard con 4 módulos
- ✅ Click en **"👥 Gestión de Personal"**

---

## 🚀 ACCESO DIRECTO

Una vez que seas admin, accede directamente a:

**Dashboard Admin**:
```
http://localhost:3000/admin
```

**Gestión de Personal**:
```
http://localhost:3000/admin/personal
```

---

## ⚠️ SI NO TIENES USUARIO EN LA TABLA

Si el UPDATE no funciona (0 rows affected), significa que no tienes perfil en `users`.

### **Solución**:

1. **Obtener tu UUID de auth**:
```sql
SELECT id, email FROM auth.users 
WHERE email = 'jdavila@iutcm.edu.ve';
```

2. **Copiar el UUID**

3. **Insertar en users**:
```sql
INSERT INTO public.users (
    id,
    email,
    role,
    nombres,
    apellidos
)
VALUES (
    'TU-UUID-AQUI',  -- Pega el UUID aquí
    'jdavila@iutcm.edu.ve',
    'admin',
    'Admin',
    'User'
);
```

---

## 📋 RESUMEN

1. ✅ Ejecuta SQL en Supabase
2. ✅ Cierra sesión en la app
3. ✅ Vuelve a iniciar sesión
4. ✅ Verás menú "⚙️ Admin"
5. ✅ Accede a Gestión de Personal

---

**SQL Listo**:
```
scripts/hacer-admin.sql
```

**¡Después de esto verás el módulo de admin!** 🚀✨

