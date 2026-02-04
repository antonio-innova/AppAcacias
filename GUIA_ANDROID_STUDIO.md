# 📱 Guía para Lanzar en Android Studio

## 🎯 Estrategia de Desarrollo

Para desarrollar con Capacitor, **NO necesitamos hacer build estático**. En su lugar, usamos el servidor de desarrollo de Next.js que ya está corriendo.

## ✅ Pasos para Lanzar en Android Studio

### 1️⃣ **Asegúrate de que el servidor esté corriendo**

En una terminal (que ya tienes abierta):
```bash
npm run dev
```

Verifica que esté corriendo en:
- **Local**: http://localhost:3000
- **Network**: http://192.168.0.158:3000 ← Esta es la que usa Android

### 2️⃣ **Sincronizar el proyecto con Capacitor**

Abre una NUEVA terminal (PowerShell) en el directorio del proyecto y ejecuta:

```powershell
npx cap sync android
```

Esto:
- ✅ Copia la configuración al proyecto Android
- ✅ Instala los plugins de Capacitor
- ✅ Actualiza el código nativo

### 3️⃣ **Abrir Android Studio**

Ejecuta:
```powershell
npx cap open android
```

O manualmente:
1. Abre Android Studio
2. File → Open
3. Navega a: `C:\Users\Dyer\Desktop\PROYECTOS\APP Acacias\app-acacias\android`
4. Click en "OK"

### 4️⃣ **Esperar a que Gradle sincronice**

Android Studio mostrará:
- "Gradle: Sync in progress..."
- Esto puede tomar 2-5 minutos la primera vez
- Descargará dependencias necesarias

### 5️⃣ **Configurar dispositivo**

Opción A: **Usar emulador**
1. Click en "Device Manager" (ícono de teléfono)
2. Create Device → Pixel 6 (recomendado)
3. Download System Image (Android 13 o superior)
4. Finish

Opción B: **Usar dispositivo físico**
1. Conecta tu teléfono Android con USB
2. Habilita "Opciones de desarrollo" en el teléfono:
   - Ir a Ajustes → Acerca del teléfono
   - Toca 7 veces en "Número de compilación"
3. Habilita "Depuración USB"
4. Acepta el prompt en el teléfono

### 6️⃣ **Ejecutar la app**

1. Selecciona tu dispositivo en el dropdown superior
2. Click en el botón verde **"Run"** (▶️) o presiona `Shift+F10`
3. La app se instalará y abrirá automáticamente

## 🔧 Configuración Actual

### `capacitor.config.json`:
```json
{
  "appId": "com.acacias.app",
  "appName": "acacias",
  "webDir": "out",
  "server": {
    "url": "http://192.168.0.158:3000",
    "cleartext": true
  }
}
```

**Explicación**:
- `url`: La app móvil se conecta a tu servidor de desarrollo
- `cleartext: true`: Permite HTTP (no HTTPS) en desarrollo
- Esto significa que puedes hacer cambios en el código y verlos inmediatamente

## 🎨 Flujo de Desarrollo

### Modo Desarrollo (Actual):
```
Tu Código → Next.js Dev Server → Android App
   ↓           (Live Reload)         ↓
 Editas      Actualiza           Ve cambios
 archivo     automático          instantáneos
```

**Ventajas**:
- ✅ Hot reload instantáneo
- ✅ Puedes usar API routes
- ✅ Debugging en tiempo real
- ✅ No necesitas recompilar cada vez

**Requisitos**:
- ⚠️ Tu PC y teléfono deben estar en la misma red WiFi
- ⚠️ El servidor Next.js debe estar corriendo

### Modo Producción (Futuro):
Para crear un APK independiente:
1. Deshabilitar el `server.url` en capacitor.config.json
2. Hacer build estático (sin API routes)
3. Build desde Android Studio
4. Firmar el APK

## 🐛 Problemas Comunes

### Error: "net::ERR_CONNECTION_REFUSED"
**Causa**: El servidor Next.js no está corriendo o la IP es incorrecta

**Solución**:
1. Verifica que `npm run dev` esté corriendo
2. Verifica la IP en la salida del servidor
3. Actualiza `capacitor.config.json` con la IP correcta
4. Ejecuta `npx cap sync android` de nuevo

### Error: "Cleartext HTTP traffic not permitted"
**Causa**: Android bloquea HTTP por defecto

**Solución**: Ya está configurado con `cleartext: true`, pero si falla:
1. Abre `android/app/src/main/AndroidManifest.xml`
2. Agrega en `<application>`:
   ```xml
   android:usesCleartextTraffic="true"
   ```

### Error: "Gradle sync failed"
**Causa**: Problemas con dependencias o configuración de Android

**Solución**:
1. File → Invalidate Caches → Invalidate and Restart
2. O en terminal dentro de `android/`:
   ```bash
   .\gradlew clean
   .\gradlew build
   ```

### La app se ve en blanco
**Causa**: Ruta incorrecta o servidor no accesible

**Solución**:
1. Abre Chrome DevTools en la app:
   - En Chrome desktop: `chrome://inspect`
   - Click en "inspect" bajo tu dispositivo
2. Verifica errores en la consola
3. Verifica que `http://192.168.0.158:3000` sea accesible desde el navegador del teléfono

## 📊 Checklist Antes de Ejecutar

- [ ] Servidor Next.js corriendo (`npm run dev`)
- [ ] IP correcta en `capacitor.config.json`
- [ ] PC y teléfono en la misma WiFi
- [ ] `npx cap sync android` ejecutado
- [ ] Android Studio abierto con el proyecto
- [ ] Gradle sincronizado exitosamente
- [ ] Dispositivo/emulador seleccionado
- [ ] Permisos de desarrollo habilitados (si es dispositivo físico)

## 🚀 Comandos Rápidos

```powershell
# Sincronizar cambios
npx cap sync android

# Abrir Android Studio
npx cap open android

# Ver logs en tiempo real
npx cap run android

# Copiar archivos web
npx cap copy android

# Actualizar plugins
npx cap update android
```

## 💡 Tips Pro

1. **Live Reload Automático**: Los cambios en tu código se reflejan automáticamente en la app
2. **Chrome DevTools**: Puedes debuggear la app como si fuera una web
3. **Hot Reload CSS**: Cambios de estilos se ven instantáneamente
4. **Network Tab**: Verifica las llamadas a la API desde DevTools
5. **Console Logs**: Aparecen tanto en terminal como en Chrome DevTools

## 📱 Después de la Primera Ejecución

Una vez que la app esté instalada en tu dispositivo:
- No necesitas abrirla desde Android Studio cada vez
- Solo asegúrate de que el servidor esté corriendo
- Abre la app desde el teléfono directamente
- Los cambios se reflejarán automáticamente

## 🎓 Siguiente Nivel

### Para hacer un APK de prueba:
```powershell
# En Android Studio:
# Build → Build Bundle(s) / APK(s) → Build APK(s)
# El APK estará en: android/app/build/outputs/apk/debug/
```

### Para hacer un APK de producción:
1. Generar keystore para firma
2. Configurar en `android/app/build.gradle`
3. Build → Generate Signed Bundle / APK
4. Subir a Play Console

---

**¿Listo para empezar?** Ejecuta:
```powershell
npx cap sync android
npx cap open android
```

¡Y a desarrollar! 🚀


