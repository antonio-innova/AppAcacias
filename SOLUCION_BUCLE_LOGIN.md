# 🔧 Solución al Bucle de Redirección en Login

## ✅ Cambios Realizados

He arreglado el problema del bucle de redirección haciendo los siguientes cambios:

### 1. **Middleware actualizado** (`middleware.ts`)
- Corregido el manejo de cookies de Supabase siguiendo las mejores prácticas de `@supabase/ssr`
- El middleware ahora devuelve correctamente el objeto `supabaseResponse` con las cookies necesarias
- Mejorada la lógica de redirección para evitar bucles

### 2. **Cliente de Supabase mejorado** (`lib/supabaseClient.ts`)
- Ahora usa `createBrowserClient` de `@supabase/ssr` en lugar del cliente legacy
- Esto asegura que las cookies se manejen correctamente en el navegador

### 3. **Login mejorado** (`app/(auth)/login/page.tsx`)
- Agrega verificación de sesión antes de redirigir
- Logs de debugging para identificar problemas
- Timeout para asegurar que las cookies se escriban antes de redirigir

### 4. **Herramientas de debugging añadidas**
- **Página de test**: `/test-auth` - Para verificar el estado de autenticación
- **API de debug**: `/api/debug/auth` - Para ver información detallada de la sesión

---

## 🚀 Pasos para Solucionar el Problema

### Paso 1: Verificar Variables de Entorno

Asegúrate de tener un archivo `.env.local` en la raíz del proyecto con:

```bash
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key
```

**¿Dónde conseguir estas variables?**
1. Ve a tu proyecto en Supabase: https://supabase.com/dashboard
2. Ve a Settings > API
3. Copia:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (¡mantén esto secreto!)

### Paso 2: Reiniciar el Servidor

```bash
# Detén el servidor (Ctrl+C)
# Luego reinicia:
npm run dev
```

**IMPORTANTE**: Next.js solo lee las variables de entorno al iniciar, por eso debes reiniciar.

### Paso 3: Verificar que la Base de Datos Tenga Usuarios

Antes de intentar hacer login, asegúrate de que:

1. **El trigger está activo** en Supabase:
   ```sql
   -- Ejecuta esto en Supabase SQL Editor
   SELECT * FROM pg_trigger WHERE tgname = 'on_auth_user_created';
   ```

2. **Crea un usuario de prueba**:
   - Ve a Authentication > Users en Supabase Dashboard
   - O ejecuta el SQL:
   ```sql
   -- En Supabase SQL Editor
   SELECT * FROM auth.users;
   ```

### Paso 4: Probar el Login

1. Ve a http://localhost:3000/login
2. Intenta hacer login con un usuario existente
3. Si funciona, deberías ser redirigido a `/`

### Paso 5: Si Aún Hay Problemas - Usar la Página de Test

1. Ve a: http://localhost:3000/test-auth
2. Verás información detallada sobre:
   - Estado de la sesión
   - Datos del usuario
   - Cookies presentes
   - Configuración de variables de entorno

3. **Interpretación de resultados**:

   ✅ **Todo bien si ves**:
   ```json
   {
     "session": { "exists": true },
     "user": { "exists": true, "email": "tu@email.com" },
     "cookies": 3
   }
   ```

   ❌ **Hay un problema si ves**:
   ```json
   {
     "session": { "exists": false },
     "user": { "exists": false },
     "cookies": 0
   }
   ```

---

## 🔍 Diagnóstico de Problemas Comunes

### Problema 1: "Invalid API key"
**Causa**: Variables de entorno incorrectas
**Solución**: 
- Revisa `.env.local`
- Asegúrate de que no haya espacios extra
- Reinicia el servidor

### Problema 2: Cookies no se guardan
**Causa**: Problema con el dominio o CORS
**Solución**:
```typescript
// capacitor.config.json - Asegúrate de que esté así:
{
  "server": {
    "url": "http://localhost:3000", // Cambia a localhost en desarrollo
    "cleartext": true
  }
}
```

### Problema 3: Session existe pero middleware redirige
**Causa**: Middleware no lee las cookies correctamente
**Solución**: Ya está corregido en los cambios, pero verifica que el archivo `middleware.ts` tenga los cambios.

### Problema 4: "User not found"
**Causa**: El usuario no existe en Supabase
**Solución**:
1. Ve a Supabase Dashboard > Authentication > Users
2. Crea un usuario manualmente
3. O usa el wizard de registro en `/register`

---

## 🧪 Comando de Verificación Rápida

Ejecuta esto en la consola del navegador (DevTools > Console) estando en cualquier página de la app:

```javascript
// Verificar sesión
await window.supabase?.auth.getSession().then(r => console.log('Session:', r.data.session ? 'EXISTS ✅' : 'NOT FOUND ❌'));

// Verificar cookies
console.log('Cookies:', document.cookie.split(';').filter(c => c.includes('supabase')));

// Verificar variables de entorno
console.log('Supabase URL:', process.env.NEXT_PUBLIC_SUPABASE_URL ? 'SET ✅' : 'MISSING ❌');
```

---

## 📝 Checklist de Verificación

Antes de contactar por más ayuda, verifica:

- [ ] Archivo `.env.local` existe y tiene las 3 variables
- [ ] Reiniciaste el servidor después de crear/editar `.env.local`
- [ ] Las URLs en Supabase Dashboard coinciden con las del `.env.local`
- [ ] Existe al menos un usuario en Authentication > Users en Supabase
- [ ] La tabla `profiles` existe en la base de datos
- [ ] El trigger `on_auth_user_created` está activo
- [ ] Limpiaste las cookies del navegador (DevTools > Application > Cookies > Clear All)
- [ ] Probaste en modo incógnito

---

## 🆘 Si Nada Funciona

1. **Limpia todo**:
```bash
# Detén el servidor
# Limpia cache de Next.js
rm -rf .next
# Limpia node_modules
rm -rf node_modules
npm install
npm run dev
```

2. **Limpia cookies del navegador**:
   - DevTools (F12) > Application > Storage > Clear site data

3. **Verifica los logs**:
   - Busca errores en la consola del navegador
   - Busca errores en la terminal donde corre `npm run dev`
   - Revisa el archivo `error.log` si existe

4. **Crea un usuario de prueba manualmente en Supabase**:
   - Dashboard > Authentication > Add user
   - Email: test@test.com
   - Password: Test123!@#
   - Auto confirm: YES

5. **Prueba con ese usuario**

---

## 🎯 Próximos Pasos Después de Arreglar

Una vez que el login funcione:

1. **Implementar logout**:
   - Agregar botón de logout en el layout
   - Limpiar sesión correctamente

2. **Proteger rutas adicionales**:
   - Agregar verificación de roles
   - Crear un hook `useRequireAuth()`

3. **Mejorar UX**:
   - Agregar loading states
   - Mostrar errores más amigables
   - Guardar última ruta visitada para redirección

---

## 📚 Recursos Adicionales

- [Supabase Auth Docs](https://supabase.com/docs/guides/auth)
- [Next.js Middleware](https://nextjs.org/docs/app/building-your-application/routing/middleware)
- [Supabase SSR Package](https://supabase.com/docs/guides/auth/server-side/creating-a-client)

---

**¿Funcionó?** Si el problema persiste, revisa la página `/test-auth` y comparte los resultados para un diagnóstico más específico.

