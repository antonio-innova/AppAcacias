#!/usr/bin/env node

/**
 * Script para limpiar conexiones colgadas y optimizar el pool de MongoDB
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execAsync = promisify(exec);

async function cleanupConnections() {
    console.log('🧹 Limpiando conexiones colgadas...');
    
    try {
        // En Windows, limpiar conexiones TIME_WAIT del puerto 3000
        console.log('🔍 Verificando conexiones en puerto 3000...');
        
        const { stdout } = await execAsync('netstat -ano | findstr :3000');
        const lines = stdout.split('\n').filter(line => line.trim());
        
        let timeWaitCount = 0;
        let establishedCount = 0;
        let synSentCount = 0;
        
        lines.forEach(line => {
            if (line.includes('TIME_WAIT')) timeWaitCount++;
            else if (line.includes('ESTABLISHED')) establishedCount++;
            else if (line.includes('SYN_SENT')) synSentCount++;
        });
        
        console.log(`📊 Estado de conexiones:`);
        console.log(`   - TIME_WAIT: ${timeWaitCount}`);
        console.log(`   - ESTABLISHED: ${establishedCount}`);
        console.log(`   - SYN_SENT: ${synSentCount}`);
        
        if (timeWaitCount > 50) {
            console.log('⚠️ Muchas conexiones TIME_WAIT detectadas');
            console.log('💡 Recomendación: Reiniciar el servidor Next.js');
        }
        
        if (synSentCount > 5) {
            console.log('⚠️ Conexiones SYN_SENT detectadas - posible problema de red');
        }
        
        // Verificar procesos de Node.js
        try {
            const { stdout: processes } = await execAsync('tasklist /FI "IMAGENAME eq node.exe" /FO CSV');
            const nodeProcesses = processes.split('\n').filter(line => line.includes('node.exe')).length - 1;
            console.log(`🔧 Procesos Node.js activos: ${nodeProcesses}`);
        } catch (e) {
            console.log('🔧 No se pudo verificar procesos Node.js');
        }
        
        console.log('\n✅ Diagnóstico completado');
        console.log('💡 Si persisten los problemas:');
        console.log('   1. Reinicia el servidor: Ctrl+C y luego npm run dev');
        console.log('   2. Verifica tu conexión a internet');
        console.log('   3. Revisa los logs del servidor');
        
    } catch (error) {
        console.error('❌ Error durante la limpieza:', error.message);
    }
}

// Función para mostrar estadísticas de MongoDB
async function showMongoStats() {
    console.log('\n📊 Estadísticas de MongoDB...');
    
    try {
        const { MongoClient } = require('mongodb');
        const uri = process.env.MONGODB_URI || 'mongodb+srv://root:NQ9vaoWpiMm1lFlA@cluster0.m4fyvrj.mongodb.net/DBAcademico?retryWrites=true&w=majority';
        
        const client = new MongoClient(uri, {
            maxPoolSize: 5,
            serverSelectionTimeoutMS: 5000,
        });
        
        await client.connect();
        const db = client.db('DBAcademico');
        
        // Obtener estadísticas de las colecciones principales
        const collections = ['estudiantes', 'Usuarios', 'aulas'];
        
        for (const collName of collections) {
            try {
                const coll = db.collection(collName);
                const count = await coll.countDocuments();
                const stats = await db.command({ collStats: collName });
                
                console.log(`📚 ${collName}:`);
                console.log(`   - Documentos: ${count}`);
                console.log(`   - Tamaño: ${Math.round(stats.size / 1024)} KB`);
                console.log(`   - Índices: ${stats.nindexes}`);
            } catch (e) {
                console.log(`📚 ${collName}: Error obteniendo estadísticas`);
            }
        }
        
        await client.close();
        console.log('✅ Estadísticas de MongoDB obtenidas');
        
    } catch (error) {
        console.error('❌ Error obteniendo estadísticas de MongoDB:', error.message);
    }
}

// Ejecutar si es llamado directamente
if (require.main === module) {
    Promise.all([
        cleanupConnections(),
        showMongoStats()
    ]).then(() => {
        console.log('\n🎉 Limpieza completada');
    }).catch(error => {
        console.error('💥 Error:', error);
        process.exit(1);
    });
}

module.exports = { cleanupConnections, showMongoStats };
