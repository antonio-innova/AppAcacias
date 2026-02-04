/**
 * Script para generar todos los iconos necesarios desde book.png
 * 
 * Requisitos:
 * - Tener una imagen base llamada 'book.png' en la carpeta public/
 * - Instalar sharp: npm install sharp
 * 
 * Uso:
 * node scripts/generar-iconos.js
 * 
 * El script genera automáticamente:
 * - favicon.ico (en public/ y app/)
 * - icon.png (512x512)
 * - icon-192.png (192x192)
 * - icon-512.png (512x512)
 * - apple-icon.png (180x180)
 */

const fs = require('fs');
const path = require('path');

// Verificar si sharp está instalado
let sharp;
try {
    sharp = require('sharp');
} catch (error) {
    console.error('❌ Error: sharp no está instalado.');
    console.log('📦 Instala sharp ejecutando: npm install sharp');
    process.exit(1);
}

const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const BASE_IMAGE = path.join(PUBLIC_DIR, 'book.png');

// Tamaños de iconos necesarios
const ICON_SIZES = {
    'favicon.ico': 32,
    'icon.png': 512,
    'icon-192.png': 192,
    'icon-512.png': 512,
    'apple-icon.png': 180,
};

// Verificar que existe la imagen base
if (!fs.existsSync(BASE_IMAGE)) {
    console.error('❌ Error: No se encontró book.png en la carpeta public/');
    console.log('📝 Por favor, asegúrate de que book.png esté en la carpeta public/');
    process.exit(1);
}

async function generarIconos() {
    console.log('🎨 Generando iconos desde book.png...\n');

    try {
        // Leer la imagen base
        const imagen = sharp(BASE_IMAGE);
        const metadata = await imagen.metadata();

        console.log(`📐 Imagen base: ${metadata.width}x${metadata.height} px`);
        
        if (metadata.width < 512 || metadata.height < 512) {
            console.warn('⚠️  Advertencia: La imagen base es menor a 512x512 px. Se recomienda usar una imagen de al menos 1024x1024 px para mejor calidad.');
        }

        // Generar cada tamaño de icono
        for (const [filename, size] of Object.entries(ICON_SIZES)) {
            const outputPath = path.join(PUBLIC_DIR, filename);
            
            try {
                if (filename === 'favicon.ico') {
                    // Para favicon.ico, generar PNG primero
                    const pngBuffer = await imagen
                        .resize(size, size, {
                            fit: 'contain',
                            background: { r: 255, g: 255, b: 255, alpha: 0 }
                        })
                        .png()
                        .toBuffer();
                    
                    // Guardar en public/ y app/ (Next.js busca favicon.ico en app/)
                    const publicFaviconPath = path.join(PUBLIC_DIR, 'favicon.ico');
                    const appFaviconPath = path.join(__dirname, '..', 'app', 'favicon.ico');
                    
                    fs.writeFileSync(publicFaviconPath, pngBuffer);
                    fs.writeFileSync(appFaviconPath, pngBuffer);
                    
                    console.log(`✅ Generado: favicon.ico (${size}x${size} px) en public/ y app/`);
                    console.log(`   ℹ️  Nota: Se guardó como PNG con extensión .ico (compatible con navegadores modernos)`);
                } else {
                    await imagen
                        .resize(size, size, {
                            fit: 'contain',
                            background: { r: 255, g: 255, b: 255, alpha: 0 }
                        })
                        .png()
                        .toFile(outputPath);
                    
                    console.log(`✅ Generado: ${filename} (${size}x${size} px)`);
                }
            } catch (error) {
                console.error(`❌ Error generando ${filename}:`, error.message);
            }
        }

        console.log('\n✨ ¡Iconos generados exitosamente!');
        console.log('\n📋 Archivos generados:');
        console.log('   ✅ favicon.ico (en public/ y app/)');
        console.log('   ✅ icon.png (512x512)');
        console.log('   ✅ icon-192.png (192x192)');
        console.log('   ✅ icon-512.png (512x512)');
        console.log('   ✅ apple-icon.png (180x180)');
        console.log('\n📋 Próximos pasos:');
        console.log('1. Verifica que todos los archivos estén en public/');
        console.log('2. Para Android: npm run iconos:sync o npx cap sync android');
        console.log('3. Para iOS: npm run iconos:sync o npx cap sync ios');
        console.log('4. Limpia la caché del navegador (Ctrl+Shift+Delete) y recarga la app');
        console.log('5. Verifica el icono en la pestaña del navegador');

    } catch (error) {
        console.error('❌ Error procesando imagen:', error.message);
        process.exit(1);
    }
}

// Ejecutar
generarIconos();
