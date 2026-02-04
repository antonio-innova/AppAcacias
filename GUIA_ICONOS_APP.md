# 🎨 Guía para Agregar el Icono/Logo de la App

Esta guía te ayudará a configurar el icono de la aplicación "Las Acacias" en todas las plataformas (Web, Android, iOS).

## 📋 Requisitos Previos

Necesitas tener una imagen del logo/icono de la app en formato PNG con las siguientes características:
- **Formato**: PNG con fondo transparente (recomendado) o fondo sólido
- **Tamaño mínimo recomendado**: 1024x1024 píxeles
- **Forma**: Cuadrada (1:1)
- **Calidad**: Alta resolución, sin compresión

## 🚀 Pasos para Configurar el Icono

### **Paso 1: Preparar la Imagen Base**

1. Toma tu logo/imagen del colegio "Las Acacias"
2. Asegúrate de que sea cuadrada (1024x1024 px idealmente)
3. Si tiene fondo transparente, mejor
4. Guárdala como `logo-base.png` en la carpeta `public/`

### **Paso 2: Generar Todos los Tamaños Necesarios**

Necesitas crear los siguientes archivos en la carpeta `public/`:

#### **Para Web (Next.js)**
- ✅ `favicon.ico` - 32x32 px (ya existe, reemplázalo)
- ✅ `icon.png` - 512x512 px (icono principal)
- ✅ `icon-192.png` - 192x192 px (PWA)
- ✅ `icon-512.png` - 512x512 px (PWA)
- ✅ `apple-icon.png` - 180x180 px (iOS Safari)

#### **Para Android (Capacitor)**
Los iconos de Android se generan automáticamente desde `public/icon.png`, pero si quieres personalizarlos:

- `android/app/src/main/res/mipmap-mdpi/ic_launcher.png` - 48x48 px
- `android/app/src/main/res/mipmap-hdpi/ic_launcher.png` - 72x72 px
- `android/app/src/main/res/mipmap-xhdpi/ic_launcher.png` - 96x96 px
- `android/app/src/main/res/mipmap-xxhdpi/ic_launcher.png` - 144x144 px
- `android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png` - 192x192 px

#### **Para iOS (Capacitor)**
Los iconos de iOS también se generan desde `public/icon.png`, pero puedes personalizarlos en:
- `ios/App/App/Assets.xcassets/AppIcon.appiconset/`

### **Paso 3: Usar Herramientas Online (Recomendado)**

#### **Opción 1: Favicon Generator (Más Fácil)**
1. Ve a: https://realfavicongenerator.net/
2. Sube tu imagen `logo-base.png`
3. Configura las opciones:
   - ✅ Generar favicon para iOS
   - ✅ Generar favicon para Android
   - ✅ Generar iconos para PWA
4. Descarga el paquete generado
5. Extrae todos los archivos a la carpeta `public/`

#### **Opción 2: App Icon Generator**
1. Ve a: https://www.appicon.co/ o https://icon.kitchen/
2. Sube tu imagen de 1024x1024 px
3. Descarga el paquete completo
4. Copia los archivos a `public/` y a las carpetas de Android/iOS según corresponda

### **Paso 4: Generar Iconos Manualmente (Si Prefieres)**

Si tienes Photoshop, GIMP o cualquier editor de imágenes, puedes crear los iconos manualmente:

```bash
# Tamaños necesarios para public/
- favicon.ico: 32x32 px
- icon.png: 512x512 px
- icon-192.png: 192x192 px
- icon-512.png: 512x512 px
- apple-icon.png: 180x180 px
```

### **Paso 5: Verificar que los Archivos Estén en su Lugar**

Asegúrate de que estos archivos existan en `public/`:
```
public/
├── favicon.ico          ✅
├── icon.png             ✅
├── icon-192.png         ✅
├── icon-512.png         ✅
├── apple-icon.png       ✅
└── manifest.json        ✅ (ya creado)
```

### **Paso 6: Generar Iconos para Android e iOS**

#### **Para Android:**
Capacitor generará automáticamente los iconos desde `public/icon.png` cuando ejecutes:

```bash
npx cap sync android
```

O puedes usar el plugin de Capacitor:
```bash
npm install @capacitor/assets
npx capacitor-assets generate --iconPath public/icon.png --splashPath public/splash.png
```

#### **Para iOS:**
Similar a Android:
```bash
npx cap sync ios
```

O con el plugin de assets:
```bash
npx capacitor-assets generate --iconPath public/icon.png --splashPath public/splash.png
```

## 🛠️ Script Automatizado (Opcional)

He creado un script que puedes usar para generar todos los iconos automáticamente. Solo necesitas tener `logo-base.png` en `public/`:

```bash
node scripts/generar-iconos.js
```

## ✅ Verificación

### **Web:**
1. Abre la app en el navegador
2. Verifica que el favicon aparezca en la pestaña del navegador
3. En móvil, agrega a pantalla de inicio y verifica el icono

### **Android:**
1. Compila la app: `npx cap build android`
2. Instala en dispositivo
3. Verifica el icono en el launcher

### **iOS:**
1. Compila la app: `npx cap build ios`
2. Instala en dispositivo
3. Verifica el icono en el home screen

## 📱 Tamaños Específicos por Plataforma

### **Android (Adaptive Icons)**
- **Foreground**: 1024x1024 px (centrado en 432x432 px)
- **Background**: 1024x1024 px (color sólido o degradado)

### **iOS**
- **App Icon**: 1024x1024 px (requerido para App Store)
- **Home Screen**: 180x180 px (iPhone)
- **Settings**: 87x87 px
- **Notifications**: 60x60 px

## 🎨 Recomendaciones de Diseño

1. **Simplicidad**: El icono debe ser reconocible incluso en tamaños pequeños
2. **Contraste**: Asegúrate de que el logo sea visible sobre fondos claros y oscuros
3. **Colores**: Usa colores distintivos del colegio
4. **Texto**: Si incluye texto, que sea legible en 32x32 px
5. **Forma**: Evita bordes muy delgados que desaparezcan en tamaños pequeños

## 🔧 Solución de Problemas

### **El icono no aparece en el navegador:**
- Limpia la caché del navegador (Ctrl+Shift+Delete)
- Verifica que los archivos estén en `public/`
- Revisa la consola del navegador por errores 404

### **El icono no aparece en Android:**
- Ejecuta `npx cap sync android`
- Limpia el build: `cd android && ./gradlew clean`
- Reconstruye la app

### **El icono no aparece en iOS:**
- Ejecuta `npx cap sync ios`
- Limpia el build en Xcode: Product > Clean Build Folder
- Reconstruye la app

## 📚 Recursos Adicionales

- [Next.js Metadata Icons](https://nextjs.org/docs/app/api-reference/file-conventions/metadata/app-icons)
- [Capacitor Icons](https://capacitorjs.com/docs/guides/splash-screens-and-icons)
- [PWA Icons](https://web.dev/add-manifest/)

## ✨ ¡Listo!

Una vez que hayas agregado todos los iconos, tu app "Las Acacias" tendrá su logo visible en:
- ✅ Pestaña del navegador (favicon)
- ✅ Pantalla de inicio en móviles (PWA)
- ✅ Launcher de Android
- ✅ Home Screen de iOS
- ✅ App Store / Play Store (cuando publiques)

¡Tu app se verá profesional con el logo del colegio! 🎉
