# 📦 Instalación del Plugin de Assets de Capacitor

Para generar automáticamente los iconos y splash screens para Android e iOS, puedes usar el plugin oficial de Capacitor.

## Instalación

```bash
npm install @capacitor/assets --save-dev
```

## Uso

### Generar Iconos y Splash Screens

```bash
npx capacitor-assets generate
```

Este comando buscará automáticamente:
- `public/icon.png` (1024x1024 px) para el icono
- `public/splash.png` (2732x2732 px) para el splash screen

### Generar Solo Iconos

```bash
npx capacitor-assets generate --iconPath public/icon.png
```

### Generar Solo Splash Screen

```bash
npx capacitor-assets generate --splashPath public/splash.png
```

### Especificar Rutas Personalizadas

```bash
npx capacitor-assets generate \
  --iconPath public/icon.png \
  --splashPath public/splash.png \
  --iconBackgroundColor "#ffffff" \
  --splashBackgroundColor "#f97316"
```

## Requisitos de Imágenes

### Icono
- **Tamaño**: 1024x1024 px
- **Formato**: PNG
- **Fondo**: Transparente o sólido
- **Ubicación**: `public/icon.png`

### Splash Screen
- **Tamaño**: 2732x2732 px (recomendado)
- **Formato**: PNG
- **Fondo**: Color sólido o imagen centrada
- **Ubicación**: `public/splash.png`

## Después de Generar

1. Sincroniza con las plataformas:
```bash
npx cap sync android
npx cap sync ios
```

2. Reconstruye las apps nativas

3. Verifica los iconos en los dispositivos

## Notas

- El plugin genera automáticamente todos los tamaños necesarios para Android e iOS
- Los iconos se colocan en las carpetas correctas automáticamente
- No necesitas hacer nada manualmente después de ejecutar el comando
