# 🔧 Solución: Pantalla Negra en la App Móvil

## ✅ Configuración Actualizada

He actualizado `capacitor.config.json` para que apunte a tu servidor de producción:
- **URL**: `https://ap-pacacias.vercel.app`
- **Cleartext**: `false` (HTTPS habilitado)
- **Allow Navigation**: Configurado para Vercel y Supabase

## 🔍 Pasos para Solucionar

### 1️⃣ **Reconstruir y Sincronizar**

```bash
# Construir el proyecto
npm run build

# Sincronizar con Android
npx cap sync android
```

### 2️⃣ **Verificar que el Servidor Esté Accesible**

Abre en tu navegador móvil:
```
https://ap-pacacias.vercel.app
```

Si no carga, el problema está en el servidor, no en la app.

### 3️⃣ **Verificar Logs en Android Studio**

1. Abre Android Studio
2. Conecta tu dispositivo
3. Ejecuta la app
4. Abre **Logcat** (parte inferior de Android Studio)
5. Busca errores que contengan:
   - `ERR_CONNECTION_REFUSED`
   - `ERR_CLEARTEXT_NOT_PERMITTED`
   - `CORS`
   - `Network`

### 4️⃣ **Verificar Permisos de Red en el Dispositivo**

1. Ve a **Configuración** → **Apps** → **Las Acacias**
2. Verifica que tenga permisos de **Internet** habilitados
3. Si está deshabilitado, habilítalo

### 5️⃣ **Probar con Chrome DevTools Remoto**

1. Conecta tu dispositivo por USB
2. En Chrome, ve a `chrome://inspect`
3. Encuentra tu dispositivo y haz clic en **Inspect**
4. Ve a la pestaña **Console** para ver errores
5. Ve a la pestaña **Network** para ver peticiones fallidas

## 🐛 Problemas Comunes

### Error: "ERR_CONNECTION_REFUSED"
**Causa**: El servidor no está accesible o la URL es incorrecta

**Solución**:
1. Verifica que `https://ap-pacacias.vercel.app` esté funcionando
2. Verifica que no haya firewall bloqueando
3. Prueba desde otro dispositivo/red

### Error: "ERR_CLEARTEXT_NOT_PERMITTED"
**Causa**: Android bloquea HTTP (pero estamos usando HTTPS)

**Solución**: Ya está configurado con `cleartext: false` para HTTPS

### Pantalla Negra sin Errores
**Causa**: El servidor responde pero hay problemas de CORS o la app no puede cargar recursos

**Solución**:
1. Verifica CORS en Vercel
2. Verifica que los recursos estáticos estén disponibles
3. Revisa la consola del navegador (Chrome DevTools remoto)

## 🔄 Alternativa: Modo Standalone (Sin Servidor)

Si quieres que la app funcione sin conexión a internet, necesitas hacer un export estático:

### Opción A: Export Estático (Sin API Routes)

1. **Modificar `next.config.mjs`**:
```javascript
const nextConfig = {
  output: 'export', // Esto deshabilita API routes
  images: {
    unoptimized: true,
  },
}
```

2. **Eliminar `server.url` de `capacitor.config.json`**:
```json
{
  "appId": "com.acacias.app",
  "appName": "Las Acacias",
  "webDir": "out",  // Cambiar de "public" a "out"
  // Eliminar la sección "server"
}
```

3. **Build y Sync**:
```bash
npm run build
npx cap sync android
```

**⚠️ Limitación**: Esto deshabilitará todas las API routes. Solo funcionará con Supabase directamente desde el cliente.

### Opción B: Mantener Modo Servidor (Recomendado)

Mantén la configuración actual y asegúrate de que:
- ✅ El servidor esté accesible
- ✅ CORS esté configurado en Vercel
- ✅ Los permisos de red estén habilitados

## 📱 Verificación Rápida

Ejecuta estos comandos para verificar:

```bash
# 1. Verificar que el servidor responde
curl https://ap-pacacias.vercel.app

# 2. Verificar configuración de Capacitor
cat capacitor.config.json

# 3. Sincronizar de nuevo
npx cap sync android
```

## 🎯 Próximos Pasos

1. ✅ Ejecuta `npx cap sync android` (ya hecho)
2. ✅ Reconstruye la app en Android Studio
3. ✅ Verifica los logs en Logcat
4. ✅ Prueba desde Chrome DevTools remoto
5. ✅ Verifica que el servidor esté accesible

Si después de estos pasos sigue en negro, comparte los logs de Logcat o Chrome DevTools para diagnosticar mejor.
