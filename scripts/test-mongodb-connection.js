#!/usr/bin/env node

/**
 * Script para probar la conexión a MongoDB directamente
 * Ejecutar con: node scripts/test-mongodb-connection.js
 */

const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://root:NQ9vaoWpiMm1lFlA@cluster0.m4fyvrj.mongodb.net/DBAcademico?retryWrites=true&w=majority';
const DB_NAME = 'DBAcademico';

async function testConnection() {
    console.log('🔗 Probando conexión a MongoDB...');
    console.log('📍 URI:', MONGODB_URI.replace(/\/\/.*@/, '//***:***@')); // Ocultar credenciales
    
    const client = new MongoClient(MONGODB_URI, {
        maxPoolSize: 5,
        serverSelectionTimeoutMS: 5000,
        socketTimeoutMS: 10000,
        connectTimeoutMS: 5000,
    });

    try {
        const startTime = Date.now();
        
        console.log('⏳ Conectando...');
        await client.connect();
        const connectTime = Date.now() - startTime;
        console.log(`✅ Conectado en ${connectTime}ms`);
        
        const db = client.db(DB_NAME);
        
        // Probar ping
        const pingStart = Date.now();
        const pingResult = await db.admin().ping();
        const pingTime = Date.now() - pingStart;
        console.log(`🏓 Ping exitoso en ${pingTime}ms:`, pingResult);
        
        // Probar consulta simple
        const queryStart = Date.now();
        const collections = await db.listCollections().toArray();
        const queryTime = Date.now() - queryStart;
        console.log(`📊 Consulta de colecciones en ${queryTime}ms. Encontradas:`, collections.length);
        
        // Probar consulta a estudiantes
        const estudiantesStart = Date.now();
        const estudiantesCol = db.collection('estudiantes');
        const count = await estudiantesCol.countDocuments();
        const estudiantesTime = Date.now() - estudiantesStart;
        console.log(`👥 Conteo de estudiantes en ${estudiantesTime}ms: ${count} documentos`);
        
        // Probar búsqueda específica
        const searchStart = Date.now();
        const sample = await estudiantesCol.findOne({}, { projection: { _id: 1, idU: 1, cedula: 1 } });
        const searchTime = Date.now() - searchStart;
        console.log(`🔍 Búsqueda de muestra en ${searchTime}ms:`, sample ? 'Encontrado' : 'No encontrado');
        
        const totalTime = Date.now() - startTime;
        console.log(`🎉 ¡Todas las pruebas exitosas! Tiempo total: ${totalTime}ms`);
        
        return {
            success: true,
            connectTime,
            pingTime,
            queryTime,
            estudiantesTime,
            searchTime,
            totalTime,
            studentsCount: count
        };
        
    } catch (error) {
        const totalTime = Date.now() - startTime;
        console.error(`❌ Error después de ${totalTime}ms:`, error.message);
        console.error('🔍 Tipo de error:', error.constructor.name);
        
        if (error.message.includes('timeout')) {
            console.error('⏰ Problema de timeout - la conexión es muy lenta');
        } else if (error.message.includes('authentication')) {
            console.error('🔐 Problema de autenticación - verificar credenciales');
        } else if (error.message.includes('network')) {
            console.error('🌐 Problema de red - verificar conectividad');
        }
        
        return {
            success: false,
            error: error.message,
            errorType: error.constructor.name,
            totalTime
        };
    } finally {
        try {
            await client.close();
            console.log('🔌 Conexión cerrada');
        } catch (e) {
            console.warn('⚠️ Error cerrando conexión:', e.message);
        }
    }
}

// Ejecutar si es llamado directamente
if (require.main === module) {
    testConnection()
        .then(result => {
            if (result.success) {
                console.log('\n✅ DIAGNÓSTICO: MongoDB funciona correctamente');
                process.exit(0);
            } else {
                console.log('\n❌ DIAGNÓSTICO: Hay problemas con MongoDB');
                process.exit(1);
            }
        })
        .catch(error => {
            console.error('💥 Error fatal:', error);
            process.exit(1);
        });
}

module.exports = { testConnection };
