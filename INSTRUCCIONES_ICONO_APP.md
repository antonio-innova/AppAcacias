# 🎨 Instrucciones Rápidas: Agregar Icono de la App

## ⚡ Pasos Rápidos (5 minutos)

### 1️⃣ **Preparar tu Logo**
- Toma el logo del colegio "Las Acacias"
- Asegúrate de que sea cuadrada (idealmente 1024x1024 px)
- Guárdala como `logo-base.png` en la carpeta `public/`

### 2️⃣ **Generar Iconos Automáticamente**

**Opción A: Usar Herramienta Online (Más Fácil)**
1. Ve a: https://realfavicongenerator.net/
2. Sube tu `logo-base.png`
3. Descarga el paquete generado
4. Copia todos los archivos a la carpeta `public/`

**Opción B: Usar Script (Requiere Node.js)**
```bash
# Instalar dependencia
npm install sharp

# Ejecutar script
node scripts/generar-iconos.js
```

### 3️⃣ **Verificar Archivos en public/**

Asegúrate de tener estos archivos:
```
public/
├── favicon.ico          ✅
├── icon.png             ✅ (512x512 px)
├── icon-192.png         ✅
├── icon-512.png         ✅
├── apple-icon.png       ✅
└── manifest.json        ✅ (ya está creado)
```

### 4️⃣ **Generar Iconos para Android e iOS**

```bash
# Instalar plugin de Capacitor Assets (opcional pero recomendado)
npm install @capacitor/assets --save-dev

# Generar iconos automáticamente
npx capacitor-assets generate

# Sincronizar con plataformas
npx cap sync android
npx cap sync ios
```

### 5️⃣ **Verificar**

- **Web**: Abre la app en el navegador y verifica el favicon en la pestaña
- **Android**: Compila y verifica el icono en el launcher
- **iOS**: Compila y verifica el icono en el home screen

## 🎯 Archivos Necesarios

| Archivo | Tamaño | Ubicación | Uso |
|---------|--------|-----------|-----|
| `favicon.ico` | 32x32 | `public/` | Pestaña del navegador |
| `icon.png` | 512x512 | `public/` | Icono principal |
| `icon-192.png` | 192x192 | `public/` | PWA móvil |
| `icon-512.png` | 512x512 | `public/` | PWA móvil |
| `apple-icon.png` | 180x180 | `public/` | iOS Safari |

## ✅ Configuración Completada

Ya he configurado:
- ✅ Metadata de iconos en `app/layout.tsx`
- ✅ Manifest.json para PWA
- ✅ Configuración en `capacitor.config.json`
- ✅ Scripts de generación automática

**Solo necesitas agregar tu logo y generar los iconos!** 🚀

## 📚 Documentación Completa

Para más detalles, consulta: `GUIA_ICONOS_APP.md`
