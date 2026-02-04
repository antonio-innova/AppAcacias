const { spawn } = require('child_process');
const https = require('https');
const fs = require('fs');
const path = require('path');

const certPath = path.join(__dirname, '../certs/cert.pem');
const keyPath = path.join(__dirname, '../certs/key.pem');

// Verificar si existen los certificados
if (!fs.existsSync(certPath) || !fs.existsSync(keyPath)) {
  console.error('❌ Certificados no encontrados. Ejecuta primero:');
  console.error('   npm run setup:https');
  process.exit(1);
}

const options = {
  key: fs.readFileSync(keyPath),
  cert: fs.readFileSync(certPath),
};

// Iniciar Next.js con HTTPS
const nextDev = spawn('npx', ['next', 'dev', '-p', '3000'], {
  stdio: 'inherit',
  shell: true,
});

// Crear servidor HTTPS proxy
const server = https.createServer(options, (req, res) => {
  // Redirigir a Next.js
  const proxy = require('http').request({
    hostname: 'localhost',
    port: 3000,
    path: req.url,
    method: req.method,
    headers: req.headers,
  }, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res);
  });

  req.pipe(proxy);
});

server.listen(3443, () => {
  console.log('');
  console.log('✅ Servidor HTTPS iniciado en:');
  console.log('   https://localhost:3443');
  console.log('');
  console.log('📱 Para acceder desde tu móvil:');
  console.log('   1. Asegúrate de estar en la misma red WiFi');
  console.log('   2. Reemplaza localhost con la IP de tu PC');
  console.log('   3. Ejemplo: https://192.168.0.241:3443');
  console.log('');
});

process.on('SIGINT', () => {
  console.log('\n🛑 Deteniendo servidor...');
  server.close();
  nextDev.kill();
  process.exit();
});



const https = require('https');
const fs = require('fs');
const path = require('path');

const certPath = path.join(__dirname, '../certs/cert.pem');
const keyPath = path.join(__dirname, '../certs/key.pem');

// Verificar si existen los certificados
if (!fs.existsSync(certPath) || !fs.existsSync(keyPath)) {
  console.error('❌ Certificados no encontrados. Ejecuta primero:');
  console.error('   npm run setup:https');
  process.exit(1);
}

const options = {
  key: fs.readFileSync(keyPath),
  cert: fs.readFileSync(certPath),
};

// Iniciar Next.js con HTTPS
const nextDev = spawn('npx', ['next', 'dev', '-p', '3000'], {
  stdio: 'inherit',
  shell: true,
});

// Crear servidor HTTPS proxy
const server = https.createServer(options, (req, res) => {
  // Redirigir a Next.js
  const proxy = require('http').request({
    hostname: 'localhost',
    port: 3000,
    path: req.url,
    method: req.method,
    headers: req.headers,
  }, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res);
  });

  req.pipe(proxy);
});

server.listen(3443, () => {
  console.log('');
  console.log('✅ Servidor HTTPS iniciado en:');
  console.log('   https://localhost:3443');
  console.log('');
  console.log('📱 Para acceder desde tu móvil:');
  console.log('   1. Asegúrate de estar en la misma red WiFi');
  console.log('   2. Reemplaza localhost con la IP de tu PC');
  console.log('   3. Ejemplo: https://192.168.0.241:3443');
  console.log('');
});

process.on('SIGINT', () => {
  console.log('\n🛑 Deteniendo servidor...');
  server.close();
  nextDev.kill();
  process.exit();
});



const https = require('https');
const fs = require('fs');
const path = require('path');

const certPath = path.join(__dirname, '../certs/cert.pem');
const keyPath = path.join(__dirname, '../certs/key.pem');

// Verificar si existen los certificados
if (!fs.existsSync(certPath) || !fs.existsSync(keyPath)) {
  console.error('❌ Certificados no encontrados. Ejecuta primero:');
  console.error('   npm run setup:https');
  process.exit(1);
}

const options = {
  key: fs.readFileSync(keyPath),
  cert: fs.readFileSync(certPath),
};

// Iniciar Next.js con HTTPS
const nextDev = spawn('npx', ['next', 'dev', '-p', '3000'], {
  stdio: 'inherit',
  shell: true,
});

// Crear servidor HTTPS proxy
const server = https.createServer(options, (req, res) => {
  // Redirigir a Next.js
  const proxy = require('http').request({
    hostname: 'localhost',
    port: 3000,
    path: req.url,
    method: req.method,
    headers: req.headers,
  }, (proxyRes) => {
    res.writeHead(proxyRes.statusCode, proxyRes.headers);
    proxyRes.pipe(res);
  });

  req.pipe(proxy);
});

server.listen(3443, () => {
  console.log('');
  console.log('✅ Servidor HTTPS iniciado en:');
  console.log('   https://localhost:3443');
  console.log('');
  console.log('📱 Para acceder desde tu móvil:');
  console.log('   1. Asegúrate de estar en la misma red WiFi');
  console.log('   2. Reemplaza localhost con la IP de tu PC');
  console.log('   3. Ejemplo: https://192.168.0.241:3443');
  console.log('');
});

process.on('SIGINT', () => {
  console.log('\n🛑 Deteniendo servidor...');
  server.close();
  nextDev.kill();
  process.exit();
});



