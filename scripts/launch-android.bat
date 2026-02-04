@echo off
echo ================================================
echo   LANZANDO APP ACACIAS EN ANDROID STUDIO
echo ================================================
echo.

echo [1/4] Verificando configuracion...
if not exist "capacitor.config.json" (
    echo ERROR: capacitor.config.json no encontrado
    exit /b 1
)
echo OK - Configuracion encontrada
echo.

echo [2/4] Construyendo aplicacion Next.js...
echo Esto puede tomar unos minutos...
call npm run build
if errorlevel 1 (
    echo ERROR: Build de Next.js fallo
    exit /b 1
)
echo OK - Build completado
echo.

echo [3/4] Sincronizando con Capacitor...
call npx cap sync android
if errorlevel 1 (
    echo ERROR: Sincronizacion con Capacitor fallo
    exit /b 1
)
echo OK - Sincronizacion completada
echo.

echo [4/4] Abriendo Android Studio...
call npx cap open android
if errorlevel 1 (
    echo ADVERTENCIA: No se pudo abrir Android Studio automaticamente
    echo Por favor abre Android Studio manualmente y abre el proyecto:
    echo %CD%\android
    pause
    exit /b 1
)

echo.
echo ================================================
echo   PROYECTO LISTO EN ANDROID STUDIO
echo ================================================
echo.
echo PROXIMOS PASOS:
echo 1. En Android Studio, espera a que Gradle sincronice
echo 2. Conecta tu dispositivo Android o inicia un emulador
echo 3. Click en el boton "Run" (triangulo verde)
echo.
echo NOTA: La app se conectara a http://192.168.0.158:3000
echo Asegurate de que el servidor Next.js este corriendo!
echo.
pause


