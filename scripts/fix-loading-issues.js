const fs = require('fs');
const path = require('path');

// Función recursiva para obtener todos los archivos .tsx
function getAllTsxFiles(dir, fileList = []) {
    const files = fs.readdirSync(dir);
    
    files.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        
        if (stat.isDirectory()) {
            getAllTsxFiles(filePath, fileList);
        } else if (file.endsWith('.tsx')) {
            fileList.push(filePath);
        }
    });
    
    return fileList;
}

// Función para corregir el contenido de un archivo
function fixLoadingIssues(content) {
    let fixed = content;
    
    // 1. Eliminar bloque de loading completo (más permisivo)
    const patterns = [
        // Patrón 1: authLoading || loading
        /if \(authLoading \|\| loading\) \{[\s\S]*?return \([\s\S]*?<div className="[^"]*min-h-screen[^"]*"[\s\S]*?<\/div>[\s\S]*?\);[\s\S]*?\}/g,
        // Patrón 2: solo authLoading
        /if \(authLoading\) \{[\s\S]*?return \([\s\S]*?<div className="[^"]*min-h-screen[^"]*"[\s\S]*?<\/div>[\s\S]*?\);[\s\S]*?\}/g,
    ];
    
    patterns.forEach(pattern => {
        fixed = fixed.replace(pattern, '');
    });
    
    return fixed;
}

// Directorio app/
const appDir = path.join(process.cwd(), 'app');
const files = getAllTsxFiles(appDir);

let fixedCount = 0;
let errorCount = 0;

console.log(`📝 Encontrados ${files.length} archivos para revisar...\n`);

files.forEach(file => {
    try {
        const content = fs.readFileSync(file, 'utf8');
        
        // Solo procesar si tiene el patrón problemático
        if (content.includes('if (authLoading || loading)') || 
            (content.includes('if (authLoading)') && content.includes('animate-spin'))) {
            
            const fixedContent = fixLoadingIssues(content);
            
            if (content !== fixedContent) {
                fs.writeFileSync(file, fixedContent, 'utf8');
                console.log(`✅ Corregido: ${path.relative(process.cwd(), file)}`);
                fixedCount++;
            }
        }
    } catch (error) {
        console.error(`❌ Error en ${path.relative(process.cwd(), file)}:`, error.message);
        errorCount++;
    }
});

console.log(`\n🎉 Proceso completado:`);
console.log(`   - ${fixedCount} archivos corregidos`);
console.log(`   - ${errorCount} errores`);
console.log(`   - ${files.length - fixedCount - errorCount} archivos sin cambios`);



// Función recursiva para obtener todos los archivos .tsx
function getAllTsxFiles(dir, fileList = []) {
    const files = fs.readdirSync(dir);
    
    files.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        
        if (stat.isDirectory()) {
            getAllTsxFiles(filePath, fileList);
        } else if (file.endsWith('.tsx')) {
            fileList.push(filePath);
        }
    });
    
    return fileList;
}

// Función para corregir el contenido de un archivo
function fixLoadingIssues(content) {
    let fixed = content;
    
    // 1. Eliminar bloque de loading completo (más permisivo)
    const patterns = [
        // Patrón 1: authLoading || loading
        /if \(authLoading \|\| loading\) \{[\s\S]*?return \([\s\S]*?<div className="[^"]*min-h-screen[^"]*"[\s\S]*?<\/div>[\s\S]*?\);[\s\S]*?\}/g,
        // Patrón 2: solo authLoading
        /if \(authLoading\) \{[\s\S]*?return \([\s\S]*?<div className="[^"]*min-h-screen[^"]*"[\s\S]*?<\/div>[\s\S]*?\);[\s\S]*?\}/g,
    ];
    
    patterns.forEach(pattern => {
        fixed = fixed.replace(pattern, '');
    });
    
    return fixed;
}

// Directorio app/
const appDir = path.join(process.cwd(), 'app');
const files = getAllTsxFiles(appDir);

let fixedCount = 0;
let errorCount = 0;

console.log(`📝 Encontrados ${files.length} archivos para revisar...\n`);

files.forEach(file => {
    try {
        const content = fs.readFileSync(file, 'utf8');
        
        // Solo procesar si tiene el patrón problemático
        if (content.includes('if (authLoading || loading)') || 
            (content.includes('if (authLoading)') && content.includes('animate-spin'))) {
            
            const fixedContent = fixLoadingIssues(content);
            
            if (content !== fixedContent) {
                fs.writeFileSync(file, fixedContent, 'utf8');
                console.log(`✅ Corregido: ${path.relative(process.cwd(), file)}`);
                fixedCount++;
            }
        }
    } catch (error) {
        console.error(`❌ Error en ${path.relative(process.cwd(), file)}:`, error.message);
        errorCount++;
    }
});

console.log(`\n🎉 Proceso completado:`);
console.log(`   - ${fixedCount} archivos corregidos`);
console.log(`   - ${errorCount} errores`);
console.log(`   - ${files.length - fixedCount - errorCount} archivos sin cambios`);



// Función recursiva para obtener todos los archivos .tsx
function getAllTsxFiles(dir, fileList = []) {
    const files = fs.readdirSync(dir);
    
    files.forEach(file => {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        
        if (stat.isDirectory()) {
            getAllTsxFiles(filePath, fileList);
        } else if (file.endsWith('.tsx')) {
            fileList.push(filePath);
        }
    });
    
    return fileList;
}

// Función para corregir el contenido de un archivo
function fixLoadingIssues(content) {
    let fixed = content;
    
    // 1. Eliminar bloque de loading completo (más permisivo)
    const patterns = [
        // Patrón 1: authLoading || loading
        /if \(authLoading \|\| loading\) \{[\s\S]*?return \([\s\S]*?<div className="[^"]*min-h-screen[^"]*"[\s\S]*?<\/div>[\s\S]*?\);[\s\S]*?\}/g,
        // Patrón 2: solo authLoading
        /if \(authLoading\) \{[\s\S]*?return \([\s\S]*?<div className="[^"]*min-h-screen[^"]*"[\s\S]*?<\/div>[\s\S]*?\);[\s\S]*?\}/g,
    ];
    
    patterns.forEach(pattern => {
        fixed = fixed.replace(pattern, '');
    });
    
    return fixed;
}

// Directorio app/
const appDir = path.join(process.cwd(), 'app');
const files = getAllTsxFiles(appDir);

let fixedCount = 0;
let errorCount = 0;

console.log(`📝 Encontrados ${files.length} archivos para revisar...\n`);

files.forEach(file => {
    try {
        const content = fs.readFileSync(file, 'utf8');
        
        // Solo procesar si tiene el patrón problemático
        if (content.includes('if (authLoading || loading)') || 
            (content.includes('if (authLoading)') && content.includes('animate-spin'))) {
            
            const fixedContent = fixLoadingIssues(content);
            
            if (content !== fixedContent) {
                fs.writeFileSync(file, fixedContent, 'utf8');
                console.log(`✅ Corregido: ${path.relative(process.cwd(), file)}`);
                fixedCount++;
            }
        }
    } catch (error) {
        console.error(`❌ Error en ${path.relative(process.cwd(), file)}:`, error.message);
        errorCount++;
    }
});

console.log(`\n🎉 Proceso completado:`);
console.log(`   - ${fixedCount} archivos corregidos`);
console.log(`   - ${errorCount} errores`);
console.log(`   - ${files.length - fixedCount - errorCount} archivos sin cambios`);

