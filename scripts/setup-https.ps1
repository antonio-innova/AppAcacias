# Script para configurar HTTPS local con mkcert
# Esto permite que la cámara funcione en móviles sin problemas

Write-Host "🔐 Configurando HTTPS local para la cámara..." -ForegroundColor Cyan

# Verificar si mkcert está instalado
$mkcertInstalled = Get-Command mkcert -ErrorAction SilentlyContinue

if (-not $mkcertInstalled) {
    Write-Host "❌ mkcert no está instalado." -ForegroundColor Red
    Write-Host ""
    Write-Host "📦 Instalando mkcert..." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Opción 1: Instalar con Chocolatey (recomendado):" -ForegroundColor Cyan
    Write-Host "  choco install mkcert" -ForegroundColor White
    Write-Host ""
    Write-Host "Opción 2: Instalar manualmente:" -ForegroundColor Cyan
    Write-Host "  1. Descarga desde: https://github.com/FiloSottile/mkcert/releases" -ForegroundColor White
    Write-Host "  2. Agrega mkcert.exe a tu PATH" -ForegroundColor White
    Write-Host ""
    Write-Host "Después de instalar, ejecuta este script nuevamente." -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ mkcert encontrado" -ForegroundColor Green

# Instalar certificado local
Write-Host ""
Write-Host "📜 Instalando certificado local..." -ForegroundColor Yellow
mkcert -install

# Crear certificados para localhost y tu IP local
Write-Host ""
Write-Host "🔑 Generando certificados..." -ForegroundColor Yellow

# Obtener IP local
$ipAddress = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -like "192.168.*" -or $_.IPAddress -like "10.*" } | Select-Object -First 1).IPAddress

if ($ipAddress) {
    Write-Host "📍 IP local detectada: $ipAddress" -ForegroundColor Cyan
    mkcert -key-file certs/key.pem -cert-file certs/cert.pem localhost 127.0.0.1 $ipAddress
} else {
    Write-Host "⚠️  No se pudo detectar IP local, usando solo localhost" -ForegroundColor Yellow
    mkcert -key-file certs/key.pem -cert-file certs/cert.pem localhost 127.0.0.1
}

Write-Host ""
Write-Host "✅ Certificados generados en la carpeta 'certs/'" -ForegroundColor Green
Write-Host ""
Write-Host "🚀 Para usar HTTPS, ejecuta:" -ForegroundColor Cyan
Write-Host "  npm run dev:https" -ForegroundColor White
Write-Host ""
Write-Host "Luego accede desde tu móvil usando:" -ForegroundColor Yellow
if ($ipAddress) {
    Write-Host "  https://$ipAddress:3000" -ForegroundColor White
}
Write-Host "  https://localhost:3000" -ForegroundColor White



# Esto permite que la cámara funcione en móviles sin problemas

Write-Host "🔐 Configurando HTTPS local para la cámara..." -ForegroundColor Cyan

# Verificar si mkcert está instalado
$mkcertInstalled = Get-Command mkcert -ErrorAction SilentlyContinue

if (-not $mkcertInstalled) {
    Write-Host "❌ mkcert no está instalado." -ForegroundColor Red
    Write-Host ""
    Write-Host "📦 Instalando mkcert..." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Opción 1: Instalar con Chocolatey (recomendado):" -ForegroundColor Cyan
    Write-Host "  choco install mkcert" -ForegroundColor White
    Write-Host ""
    Write-Host "Opción 2: Instalar manualmente:" -ForegroundColor Cyan
    Write-Host "  1. Descarga desde: https://github.com/FiloSottile/mkcert/releases" -ForegroundColor White
    Write-Host "  2. Agrega mkcert.exe a tu PATH" -ForegroundColor White
    Write-Host ""
    Write-Host "Después de instalar, ejecuta este script nuevamente." -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ mkcert encontrado" -ForegroundColor Green

# Instalar certificado local
Write-Host ""
Write-Host "📜 Instalando certificado local..." -ForegroundColor Yellow
mkcert -install

# Crear certificados para localhost y tu IP local
Write-Host ""
Write-Host "🔑 Generando certificados..." -ForegroundColor Yellow

# Obtener IP local
$ipAddress = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -like "192.168.*" -or $_.IPAddress -like "10.*" } | Select-Object -First 1).IPAddress

if ($ipAddress) {
    Write-Host "📍 IP local detectada: $ipAddress" -ForegroundColor Cyan
    mkcert -key-file certs/key.pem -cert-file certs/cert.pem localhost 127.0.0.1 $ipAddress
} else {
    Write-Host "⚠️  No se pudo detectar IP local, usando solo localhost" -ForegroundColor Yellow
    mkcert -key-file certs/key.pem -cert-file certs/cert.pem localhost 127.0.0.1
}

Write-Host ""
Write-Host "✅ Certificados generados en la carpeta 'certs/'" -ForegroundColor Green
Write-Host ""
Write-Host "🚀 Para usar HTTPS, ejecuta:" -ForegroundColor Cyan
Write-Host "  npm run dev:https" -ForegroundColor White
Write-Host ""
Write-Host "Luego accede desde tu móvil usando:" -ForegroundColor Yellow
if ($ipAddress) {
    Write-Host "  https://$ipAddress:3000" -ForegroundColor White
}
Write-Host "  https://localhost:3000" -ForegroundColor White



# Esto permite que la cámara funcione en móviles sin problemas

Write-Host "🔐 Configurando HTTPS local para la cámara..." -ForegroundColor Cyan

# Verificar si mkcert está instalado
$mkcertInstalled = Get-Command mkcert -ErrorAction SilentlyContinue

if (-not $mkcertInstalled) {
    Write-Host "❌ mkcert no está instalado." -ForegroundColor Red
    Write-Host ""
    Write-Host "📦 Instalando mkcert..." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Opción 1: Instalar con Chocolatey (recomendado):" -ForegroundColor Cyan
    Write-Host "  choco install mkcert" -ForegroundColor White
    Write-Host ""
    Write-Host "Opción 2: Instalar manualmente:" -ForegroundColor Cyan
    Write-Host "  1. Descarga desde: https://github.com/FiloSottile/mkcert/releases" -ForegroundColor White
    Write-Host "  2. Agrega mkcert.exe a tu PATH" -ForegroundColor White
    Write-Host ""
    Write-Host "Después de instalar, ejecuta este script nuevamente." -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ mkcert encontrado" -ForegroundColor Green

# Instalar certificado local
Write-Host ""
Write-Host "📜 Instalando certificado local..." -ForegroundColor Yellow
mkcert -install

# Crear certificados para localhost y tu IP local
Write-Host ""
Write-Host "🔑 Generando certificados..." -ForegroundColor Yellow

# Obtener IP local
$ipAddress = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.IPAddress -like "192.168.*" -or $_.IPAddress -like "10.*" } | Select-Object -First 1).IPAddress

if ($ipAddress) {
    Write-Host "📍 IP local detectada: $ipAddress" -ForegroundColor Cyan
    mkcert -key-file certs/key.pem -cert-file certs/cert.pem localhost 127.0.0.1 $ipAddress
} else {
    Write-Host "⚠️  No se pudo detectar IP local, usando solo localhost" -ForegroundColor Yellow
    mkcert -key-file certs/key.pem -cert-file certs/cert.pem localhost 127.0.0.1
}

Write-Host ""
Write-Host "✅ Certificados generados en la carpeta 'certs/'" -ForegroundColor Green
Write-Host ""
Write-Host "🚀 Para usar HTTPS, ejecuta:" -ForegroundColor Cyan
Write-Host "  npm run dev:https" -ForegroundColor White
Write-Host ""
Write-Host "Luego accede desde tu móvil usando:" -ForegroundColor Yellow
if ($ipAddress) {
    Write-Host "  https://$ipAddress:3000" -ForegroundColor White
}
Write-Host "  https://localhost:3000" -ForegroundColor White



