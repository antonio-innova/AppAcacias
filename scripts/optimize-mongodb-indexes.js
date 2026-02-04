#!/usr/bin/env node

/**
 * Script para crear índices optimizados en MongoDB
 * Ejecutar con: node scripts/optimize-mongodb-indexes.js
 */

const { MongoClient } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://root:NQ9vaoWpiMm1lFlA@cluster0.m4fyvrj.mongodb.net/DBAcademico?retryWrites=true&w=majority';
const DB_NAME = 'DBAcademico';

async function createIndexes() {
    console.log('🔗 Conectando a MongoDB...');
    
    const client = new MongoClient(MONGODB_URI, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 10000,
        socketTimeoutMS: 30000,
    });

    try {
        await client.connect();
        const db = client.db(DB_NAME);
        
        console.log('✅ Conectado a MongoDB');
        console.log('📊 Creando índices optimizados...');

        // Índices para la colección 'estudiantes'
        const estudiantesCol = db.collection('estudiantes');
        
        // Índice compuesto para búsqueda por cédula/idU
        await estudiantesCol.createIndex(
            { idU: 1, cedula: 1 }, 
            { 
                name: 'idx_estudiantes_cedula_idU',
                background: true,
                sparse: true // Solo indexar documentos que tengan estos campos
            }
        );
        console.log('✅ Índice creado: estudiantes.idU + cedula');

        // Índice de texto para búsqueda insensible a mayúsculas
        await estudiantesCol.createIndex(
            { idU: "text", cedula: "text" },
            { 
                name: 'idx_estudiantes_text_search',
                background: true,
                default_language: 'spanish',
                caseSensitive: false
            }
        );
        console.log('✅ Índice de texto creado: estudiantes');

        // Índices para la colección 'Usuarios'
        const usuariosCol = db.collection('Usuarios');
        
        await usuariosCol.createIndex(
            { cedula: 1 }, 
            { 
                name: 'idx_usuarios_cedula',
                background: true,
                sparse: true
            }
        );
        console.log('✅ Índice creado: Usuarios.cedula');

        // Índices para la colección 'aulas'
        const aulasCol = db.collection('aulas');
        
        // Índice para búsqueda de estudiantes en aulas
        await aulasCol.createIndex(
            { 'alumnos._id': 1 }, 
            { 
                name: 'idx_aulas_alumnos_id',
                background: true,
                sparse: true
            }
        );
        console.log('✅ Índice creado: aulas.alumnos._id');

        // Índice compuesto para aulas
        await aulasCol.createIndex(
            { anio: 1, año: 1, seccion: 1 }, 
            { 
                name: 'idx_aulas_anio_seccion',
                background: true,
                sparse: true
            }
        );
        console.log('✅ Índice creado: aulas.anio + seccion');

        // Mostrar estadísticas de índices
        console.log('\n📈 Estadísticas de índices:');
        
        const estudiantesIndexes = await estudiantesCol.indexes();
        console.log(`📚 Estudiantes: ${estudiantesIndexes.length} índices`);
        
        const usuariosIndexes = await usuariosCol.indexes();
        console.log(`👥 Usuarios: ${usuariosIndexes.length} índices`);
        
        const aulasIndexes = await aulasCol.indexes();
        console.log(`🏫 Aulas: ${aulasIndexes.length} índices`);

        console.log('\n🎉 ¡Índices creados exitosamente!');
        console.log('💡 Esto debería mejorar significativamente el rendimiento de las consultas.');
        
    } catch (error) {
        console.error('❌ Error creando índices:', error);
        process.exit(1);
    } finally {
        await client.close();
        console.log('🔌 Conexión cerrada');
    }
}

// Ejecutar si es llamado directamente
if (require.main === module) {
    createIndexes().catch(console.error);
}

module.exports = { createIndexes };
