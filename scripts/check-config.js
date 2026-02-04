#!/usr/bin/env node

/**
 * Script de verificación de configuración para App Acacias
 * Ejecutar con: node scripts/check-config.js
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Verificando configuración de App Acacias...\n');

let hasErrors = false;
const warnings = [];

// 1. Verificar archivo .env.local
console.log('📋 Verificando archivo .env.local...');
const envPath = path.join(process.cwd(), '.env.local');

if (!fs.existsSync(envPath)) {
    console.error('❌ ERROR: Archivo .env.local no encontrado');
    console.log('   📝 Crea uno usando .env.local.example como referencia');
    hasErrors = true;
} else {
    console.log('✅ Archivo .env.local existe');
    
    // Leer contenido
    const envContent = fs.readFileSync(envPath, 'utf8');
    
    // Verificar variables requeridas
    const requiredVars = [
        'NEXT_PUBLIC_SUPABASE_URL',
        'NEXT_PUBLIC_SUPABASE_ANON_KEY',
        'SUPABASE_SERVICE_ROLE_KEY'
    ];
    
    console.log('\n🔑 Verificando variables de entorno:');
    requiredVars.forEach(varName => {
        const regex = new RegExp(`${varName}=(.+)`, 'i');
        const match = envContent.match(regex);
        
        if (!match || !match[1] || match[1].includes('your-') || match[1].includes('tu-')) {
            console.error(`❌ ${varName}: No configurada o usa valor placeholder`);
            hasErrors = true;
        } else {
            const value = match[1].trim();
            if (varName.includes('URL')) {
                if (!value.startsWith('http')) {
                    console.error(`❌ ${varName}: Debe ser una URL válida`);
                    hasErrors = true;
                } else {
                    console.log(`✅ ${varName}: ${value.substring(0, 30)}...`);
                }
            } else {
                console.log(`✅ ${varName}: ${value.substring(0, 20)}...`);
            }
        }
    });
}

// 2. Verificar archivos críticos
console.log('\n📂 Verificando archivos críticos:');
const criticalFiles = [
    'middleware.ts',
    'lib/supabaseClient.ts',
    'app/(auth)/login/page.tsx',
    'db/migrations/001_init.sql'
];

criticalFiles.forEach(file => {
    const filePath = path.join(process.cwd(), file);
    if (fs.existsSync(filePath)) {
        console.log(`✅ ${file}`);
    } else {
        console.error(`❌ ${file} - NO ENCONTRADO`);
        hasErrors = true;
    }
});

// 3. Verificar package.json
console.log('\n📦 Verificando dependencias:');
const packageJsonPath = path.join(process.cwd(), 'package.json');
if (fs.existsSync(packageJsonPath)) {
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    const dependencies = { ...packageJson.dependencies, ...packageJson.devDependencies };
    
    const requiredDeps = {
        '@supabase/ssr': '^0.8.0',
        '@supabase/supabase-js': '^2.86.0',
        'next': '16.0.6'
    };
    
    Object.entries(requiredDeps).forEach(([dep, minVersion]) => {
        if (dependencies[dep]) {
            console.log(`✅ ${dep}: ${dependencies[dep]}`);
        } else {
            console.error(`❌ ${dep}: NO INSTALADO (requerido: ${minVersion})`);
            hasErrors = true;
        }
    });
} else {
    console.error('❌ package.json no encontrado');
    hasErrors = true;
}

// 4. Verificar capacitor.config.json
console.log('\n📱 Verificando configuración de Capacitor:');
const capacitorConfigPath = path.join(process.cwd(), 'capacitor.config.json');
if (fs.existsSync(capacitorConfigPath)) {
    const capacitorConfig = JSON.parse(fs.readFileSync(capacitorConfigPath, 'utf8'));
    console.log(`✅ App ID: ${capacitorConfig.appId}`);
    console.log(`✅ App Name: ${capacitorConfig.appName}`);
    
    if (capacitorConfig.server?.url) {
        if (capacitorConfig.server.url.includes('192.168')) {
            warnings.push('⚠️  Capacitor está configurado con IP local. Cámbialo a localhost para desarrollo.');
        }
        console.log(`ℹ️  Server URL: ${capacitorConfig.server.url}`);
    }
} else {
    warnings.push('⚠️  capacitor.config.json no encontrado (solo necesario para mobile)');
}

// 5. Verificar migración de base de datos
console.log('\n🗄️  Verificando migración de base de datos:');
const migrationPath = path.join(process.cwd(), 'db/migrations/001_init.sql');
if (fs.existsSync(migrationPath)) {
    const migrationContent = fs.readFileSync(migrationPath, 'utf8');
    
    const requiredTables = [
        'profiles',
        'alumnos',
        'inscripciones',
        'documentos',
        'pagos',
        'cafetin_items',
        'cafetin_pedidos',
        'publicaciones'
    ];
    
    console.log('📋 Verificando tablas en migración:');
    requiredTables.forEach(table => {
        if (migrationContent.includes(`create table public.${table}`)) {
            console.log(`✅ Tabla '${table}' definida`);
        } else {
            console.error(`❌ Tabla '${table}' NO ENCONTRADA en migración`);
            hasErrors = true;
        }
    });
    
    // Verificar tablas académicas (que sabemos que faltan)
    const academicTables = ['notas', 'asistencias', 'materias'];
    console.log('\n⚠️  Tablas académicas (pueden no estar creadas):');
    academicTables.forEach(table => {
        if (migrationContent.includes(`create table public.${table}`)) {
            console.log(`✅ Tabla '${table}' definida`);
        } else {
            warnings.push(`⚠️  Tabla '${table}' no está en la migración (necesaria para módulo académico)`);
        }
    });
}

// 6. Verificar permisos de archivos
console.log('\n🔐 Verificando permisos:');
try {
    const testFile = path.join(process.cwd(), '.next-test');
    fs.writeFileSync(testFile, 'test');
    fs.unlinkSync(testFile);
    console.log('✅ Permisos de escritura: OK');
} catch (error) {
    console.error('❌ Sin permisos de escritura en el directorio');
    hasErrors = true;
}

// Resumen final
console.log('\n' + '='.repeat(60));
console.log('📊 RESUMEN DE VERIFICACIÓN\n');

if (warnings.length > 0) {
    console.log('⚠️  ADVERTENCIAS:');
    warnings.forEach(w => console.log(`   ${w}`));
    console.log('');
}

if (hasErrors) {
    console.log('❌ SE ENCONTRARON ERRORES CRÍTICOS');
    console.log('\n📖 Revisa SOLUCION_BUCLE_LOGIN.md para más detalles\n');
    console.log('🔧 Pasos sugeridos:');
    console.log('   1. Crea/corrige el archivo .env.local');
    console.log('   2. Ejecuta: npm install');
    console.log('   3. Reinicia el servidor: npm run dev');
    console.log('   4. Prueba accediendo a http://localhost:3000/test-auth\n');
    process.exit(1);
} else {
    console.log('✅ CONFIGURACIÓN BÁSICA CORRECTA');
    console.log('\n🚀 Próximos pasos:');
    console.log('   1. Asegúrate de que Supabase esté configurado correctamente');
    console.log('   2. Ejecuta la migración en Supabase SQL Editor');
    console.log('   3. Crea un usuario de prueba en Supabase Dashboard');
    console.log('   4. Inicia el servidor: npm run dev');
    console.log('   5. Accede a http://localhost:3000/login');
    console.log('   6. Si hay problemas, revisa http://localhost:3000/test-auth\n');
    process.exit(0);
}

