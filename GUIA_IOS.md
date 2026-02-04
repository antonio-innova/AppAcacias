# 📱 Guía para Convertir tu App a iOS

## ✅ Requisitos Previos

1. **macOS**: Necesitas una Mac con macOS instalado (iOS solo se puede desarrollar en Mac)
2. **Xcode**: Instala Xcode desde la App Store (gratis, pero ocupa ~15GB)
3. **CocoaPods**: Se instala automáticamente con Xcode, pero puedes verificar:
   ```bash
   pod --version
   ```

## 🚀 Pasos para Configurar iOS

### 1️⃣ **Asegúrate de que el servidor esté corriendo**

En una terminal, ejecuta:
```bash
npm run dev
```

Verifica que esté corriendo en:
- **Local**: http://localhost:3000
- **Network**: http://192.168.0.241:3000 ← Esta es la que usa iOS

### 2️⃣ **Construir y Sincronizar con iOS**

Ejecuta el siguiente comando para construir la app y sincronizar con iOS:

```bash
npm run sync:ios
```

O manualmente:
```bash
npm run build
npx cap sync ios
```

Esto:
- ✅ Construye tu aplicación Next.js
- ✅ Copia los archivos al proyecto iOS
- ✅ Instala los plugins de Capacitor
- ✅ Actualiza el código nativo

### 3️⃣ **Abrir en Xcode**

Ejecuta:
```bash
npm run open:ios
```

O manualmente:
```bash
npx cap open ios
```

Esto abrirá Xcode con tu proyecto.

### 4️⃣ **Configurar el Proyecto en Xcode**

#### A. **Configurar el Bundle Identifier**

1. En Xcode, selecciona el proyecto "App" en el navegador izquierdo
2. Selecciona el target "App"
3. Ve a la pestaña "Signing & Capabilities"
4. Cambia el **Bundle Identifier** a algo único (ej: `com.tuempresa.acacias`)
5. Selecciona tu **Team** (necesitas una cuenta de Apple Developer, puede ser gratuita)

#### B. **Configurar Permisos de Cámara**

Los permisos ya están configurados en `Info.plist`:
- ✅ `NSCameraUsageDescription` - Para escanear códigos QR
- ✅ `NSPhotoLibraryUsageDescription` - Para seleccionar fotos

### 5️⃣ **Seleccionar un Dispositivo**

En la barra superior de Xcode:
- Selecciona un **simulador** (ej: iPhone 15 Pro) o un **dispositivo físico** conectado

### 6️⃣ **Ejecutar la App**

1. Presiona el botón **▶️ Play** en la esquina superior izquierda
2. O presiona `Cmd + R`

La app se compilará y se ejecutará en el simulador o dispositivo.

## 📋 Notas Importantes

### **Desarrollo con Servidor Local**

Tu app está configurada para usar el servidor de desarrollo de Next.js:
- **URL**: `http://192.168.0.241:3000`
- **Configuración**: `capacitor.config.json`

Esto significa que:
- ✅ No necesitas reconstruir la app cada vez que cambies código
- ✅ Los cambios se reflejan automáticamente al recargar
- ⚠️ **Asegúrate de que el servidor esté corriendo** cuando uses la app

### **Cambiar la IP del Servidor**

Si tu IP cambia, actualiza `capacitor.config.json`:

```json
{
  "server": {
    "url": "http://TU_NUEVA_IP:3000",
    "cleartext": true
  }
}
```

Luego ejecuta:
```bash
npx cap sync ios
```

### **Permisos de Cámara**

Los permisos de cámara están configurados en:
- `ios/App/App/Info.plist`

Si necesitas agregar más permisos, edita ese archivo.

## 🐛 Solución de Problemas

### **Error: "No signing certificate found"**

1. Ve a Xcode → Preferences → Accounts
2. Agrega tu cuenta de Apple ID
3. Selecciona un Team en Signing & Capabilities

### **Error: "Module not found"**

Ejecuta:
```bash
cd ios/App
pod install
cd ../..
```

### **La app muestra pantalla en blanco**

1. Verifica que el servidor Next.js esté corriendo
2. Verifica la IP en `capacitor.config.json`
3. Revisa la consola de Xcode para ver errores

### **La cámara no funciona**

1. Verifica que los permisos estén en `Info.plist`
2. Verifica que el plugin esté instalado: `@capacitor-community/barcode-scanner`
3. Ejecuta: `npx cap sync ios`

## 📦 Publicar en App Store (Futuro)

Cuando estés listo para publicar:

1. **Crear un App ID** en [Apple Developer Portal](https://developer.apple.com)
2. **Configurar Certificados** de distribución
3. **Archivar la app** en Xcode (Product → Archive)
4. **Subir a App Store Connect**

## ✅ Checklist

- [ ] Xcode instalado
- [ ] Proyecto sincronizado (`npm run sync:ios`)
- [ ] Bundle Identifier configurado
- [ ] Team seleccionado en Signing
- [ ] Permisos de cámara en Info.plist
- [ ] Servidor Next.js corriendo
- [ ] App ejecutándose en simulador/dispositivo

---

**¿Necesitas ayuda?** Revisa los logs de Xcode (View → Debug Area → Activate Console) para ver errores específicos.




## ✅ Requisitos Previos

1. **macOS**: Necesitas una Mac con macOS instalado (iOS solo se puede desarrollar en Mac)
2. **Xcode**: Instala Xcode desde la App Store (gratis, pero ocupa ~15GB)
3. **CocoaPods**: Se instala automáticamente con Xcode, pero puedes verificar:
   ```bash
   pod --version
   ```

## 🚀 Pasos para Configurar iOS

### 1️⃣ **Asegúrate de que el servidor esté corriendo**

En una terminal, ejecuta:
```bash
npm run dev
```

Verifica que esté corriendo en:
- **Local**: http://localhost:3000
- **Network**: http://192.168.0.241:3000 ← Esta es la que usa iOS

### 2️⃣ **Construir y Sincronizar con iOS**

Ejecuta el siguiente comando para construir la app y sincronizar con iOS:

```bash
npm run sync:ios
```

O manualmente:
```bash
npm run build
npx cap sync ios
```

Esto:
- ✅ Construye tu aplicación Next.js
- ✅ Copia los archivos al proyecto iOS
- ✅ Instala los plugins de Capacitor
- ✅ Actualiza el código nativo

### 3️⃣ **Abrir en Xcode**

Ejecuta:
```bash
npm run open:ios
```

O manualmente:
```bash
npx cap open ios
```

Esto abrirá Xcode con tu proyecto.

### 4️⃣ **Configurar el Proyecto en Xcode**

#### A. **Configurar el Bundle Identifier**

1. En Xcode, selecciona el proyecto "App" en el navegador izquierdo
2. Selecciona el target "App"
3. Ve a la pestaña "Signing & Capabilities"
4. Cambia el **Bundle Identifier** a algo único (ej: `com.tuempresa.acacias`)
5. Selecciona tu **Team** (necesitas una cuenta de Apple Developer, puede ser gratuita)

#### B. **Configurar Permisos de Cámara**

Los permisos ya están configurados en `Info.plist`:
- ✅ `NSCameraUsageDescription` - Para escanear códigos QR
- ✅ `NSPhotoLibraryUsageDescription` - Para seleccionar fotos

### 5️⃣ **Seleccionar un Dispositivo**

En la barra superior de Xcode:
- Selecciona un **simulador** (ej: iPhone 15 Pro) o un **dispositivo físico** conectado

### 6️⃣ **Ejecutar la App**

1. Presiona el botón **▶️ Play** en la esquina superior izquierda
2. O presiona `Cmd + R`

La app se compilará y se ejecutará en el simulador o dispositivo.

## 📋 Notas Importantes

### **Desarrollo con Servidor Local**

Tu app está configurada para usar el servidor de desarrollo de Next.js:
- **URL**: `http://192.168.0.241:3000`
- **Configuración**: `capacitor.config.json`

Esto significa que:
- ✅ No necesitas reconstruir la app cada vez que cambies código
- ✅ Los cambios se reflejan automáticamente al recargar
- ⚠️ **Asegúrate de que el servidor esté corriendo** cuando uses la app

### **Cambiar la IP del Servidor**

Si tu IP cambia, actualiza `capacitor.config.json`:

```json
{
  "server": {
    "url": "http://TU_NUEVA_IP:3000",
    "cleartext": true
  }
}
```

Luego ejecuta:
```bash
npx cap sync ios
```

### **Permisos de Cámara**

Los permisos de cámara están configurados en:
- `ios/App/App/Info.plist`

Si necesitas agregar más permisos, edita ese archivo.

## 🐛 Solución de Problemas

### **Error: "No signing certificate found"**

1. Ve a Xcode → Preferences → Accounts
2. Agrega tu cuenta de Apple ID
3. Selecciona un Team en Signing & Capabilities

### **Error: "Module not found"**

Ejecuta:
```bash
cd ios/App
pod install
cd ../..
```

### **La app muestra pantalla en blanco**

1. Verifica que el servidor Next.js esté corriendo
2. Verifica la IP en `capacitor.config.json`
3. Revisa la consola de Xcode para ver errores

### **La cámara no funciona**

1. Verifica que los permisos estén en `Info.plist`
2. Verifica que el plugin esté instalado: `@capacitor-community/barcode-scanner`
3. Ejecuta: `npx cap sync ios`

## 📦 Publicar en App Store (Futuro)

Cuando estés listo para publicar:

1. **Crear un App ID** en [Apple Developer Portal](https://developer.apple.com)
2. **Configurar Certificados** de distribución
3. **Archivar la app** en Xcode (Product → Archive)
4. **Subir a App Store Connect**

## ✅ Checklist

- [ ] Xcode instalado
- [ ] Proyecto sincronizado (`npm run sync:ios`)
- [ ] Bundle Identifier configurado
- [ ] Team seleccionado en Signing
- [ ] Permisos de cámara en Info.plist
- [ ] Servidor Next.js corriendo
- [ ] App ejecutándose en simulador/dispositivo

---

**¿Necesitas ayuda?** Revisa los logs de Xcode (View → Debug Area → Activate Console) para ver errores específicos.




## ✅ Requisitos Previos

1. **macOS**: Necesitas una Mac con macOS instalado (iOS solo se puede desarrollar en Mac)
2. **Xcode**: Instala Xcode desde la App Store (gratis, pero ocupa ~15GB)
3. **CocoaPods**: Se instala automáticamente con Xcode, pero puedes verificar:
   ```bash
   pod --version
   ```

## 🚀 Pasos para Configurar iOS

### 1️⃣ **Asegúrate de que el servidor esté corriendo**

En una terminal, ejecuta:
```bash
npm run dev
```

Verifica que esté corriendo en:
- **Local**: http://localhost:3000
- **Network**: http://192.168.0.241:3000 ← Esta es la que usa iOS

### 2️⃣ **Construir y Sincronizar con iOS**

Ejecuta el siguiente comando para construir la app y sincronizar con iOS:

```bash
npm run sync:ios
```

O manualmente:
```bash
npm run build
npx cap sync ios
```

Esto:
- ✅ Construye tu aplicación Next.js
- ✅ Copia los archivos al proyecto iOS
- ✅ Instala los plugins de Capacitor
- ✅ Actualiza el código nativo

### 3️⃣ **Abrir en Xcode**

Ejecuta:
```bash
npm run open:ios
```

O manualmente:
```bash
npx cap open ios
```

Esto abrirá Xcode con tu proyecto.

### 4️⃣ **Configurar el Proyecto en Xcode**

#### A. **Configurar el Bundle Identifier**

1. En Xcode, selecciona el proyecto "App" en el navegador izquierdo
2. Selecciona el target "App"
3. Ve a la pestaña "Signing & Capabilities"
4. Cambia el **Bundle Identifier** a algo único (ej: `com.tuempresa.acacias`)
5. Selecciona tu **Team** (necesitas una cuenta de Apple Developer, puede ser gratuita)

#### B. **Configurar Permisos de Cámara**

Los permisos ya están configurados en `Info.plist`:
- ✅ `NSCameraUsageDescription` - Para escanear códigos QR
- ✅ `NSPhotoLibraryUsageDescription` - Para seleccionar fotos

### 5️⃣ **Seleccionar un Dispositivo**

En la barra superior de Xcode:
- Selecciona un **simulador** (ej: iPhone 15 Pro) o un **dispositivo físico** conectado

### 6️⃣ **Ejecutar la App**

1. Presiona el botón **▶️ Play** en la esquina superior izquierda
2. O presiona `Cmd + R`

La app se compilará y se ejecutará en el simulador o dispositivo.

## 📋 Notas Importantes

### **Desarrollo con Servidor Local**

Tu app está configurada para usar el servidor de desarrollo de Next.js:
- **URL**: `http://192.168.0.241:3000`
- **Configuración**: `capacitor.config.json`

Esto significa que:
- ✅ No necesitas reconstruir la app cada vez que cambies código
- ✅ Los cambios se reflejan automáticamente al recargar
- ⚠️ **Asegúrate de que el servidor esté corriendo** cuando uses la app

### **Cambiar la IP del Servidor**

Si tu IP cambia, actualiza `capacitor.config.json`:

```json
{
  "server": {
    "url": "http://TU_NUEVA_IP:3000",
    "cleartext": true
  }
}
```

Luego ejecuta:
```bash
npx cap sync ios
```

### **Permisos de Cámara**

Los permisos de cámara están configurados en:
- `ios/App/App/Info.plist`

Si necesitas agregar más permisos, edita ese archivo.

## 🐛 Solución de Problemas

### **Error: "No signing certificate found"**

1. Ve a Xcode → Preferences → Accounts
2. Agrega tu cuenta de Apple ID
3. Selecciona un Team en Signing & Capabilities

### **Error: "Module not found"**

Ejecuta:
```bash
cd ios/App
pod install
cd ../..
```

### **La app muestra pantalla en blanco**

1. Verifica que el servidor Next.js esté corriendo
2. Verifica la IP en `capacitor.config.json`
3. Revisa la consola de Xcode para ver errores

### **La cámara no funciona**

1. Verifica que los permisos estén en `Info.plist`
2. Verifica que el plugin esté instalado: `@capacitor-community/barcode-scanner`
3. Ejecuta: `npx cap sync ios`

## 📦 Publicar en App Store (Futuro)

Cuando estés listo para publicar:

1. **Crear un App ID** en [Apple Developer Portal](https://developer.apple.com)
2. **Configurar Certificados** de distribución
3. **Archivar la app** en Xcode (Product → Archive)
4. **Subir a App Store Connect**

## ✅ Checklist

- [ ] Xcode instalado
- [ ] Proyecto sincronizado (`npm run sync:ios`)
- [ ] Bundle Identifier configurado
- [ ] Team seleccionado en Signing
- [ ] Permisos de cámara en Info.plist
- [ ] Servidor Next.js corriendo
- [ ] App ejecutándose en simulador/dispositivo

---

**¿Necesitas ayuda?** Revisa los logs de Xcode (View → Debug Area → Activate Console) para ver errores específicos.



