/**
 * Script de diagnóstico para MongoDB
 * Muestra las colecciones disponibles y algunos datos de ejemplo
 */

const { MongoClient } = require('mongodb');

const MONGODB_URI = 'mongodb+srv://root:NQ9vaoWpiMm1lFlA@cluster0.m4fyvrj.mongodb.net/DBAcademico?retryWrites=true&w=majority';
const DB_NAME = 'DBAcademico';

async function diagnosticar() {
    const client = new MongoClient(MONGODB_URI);

    try {
        await client.connect();
        console.log('✅ Conectado a MongoDB\n');

        const db = client.db(DB_NAME);

        // Listar todas las colecciones
        const collections = await db.listCollections().toArray();
        console.log('📚 Colecciones disponibles:');
        collections.forEach(col => console.log(`  - ${col.name}`));
        console.log('');

        // Verificar colección estudiantes
        console.log('👥 Colección: estudiantes');
        const estudiantesCollection = db.collection('estudiantes');
        const countEstudiantes = await estudiantesCollection.countDocuments();
        console.log(`  Total de documentos: ${countEstudiantes}`);

        if (countEstudiantes > 0) {
            const ejemploEstudiante = await estudiantesCollection.findOne();
            console.log('  Ejemplo de documento:');
            console.log('  ', JSON.stringify(ejemploEstudiante, null, 2));

            // Listar primeras 5 cédulas
            const estudiantes = await estudiantesCollection.find({}, {
                projection: { cedula: 1, nombres: 1, apellidos: 1, nombre: 1, apellido: 1 }
            }).limit(5).toArray();

            console.log('\n  Primeras 5 cédulas:');
            estudiantes.forEach(est => {
                const nombre = est.nombres || est.nombre || 'N/A';
                const apellido = est.apellidos || est.apellido || 'N/A';
                console.log(`    - ${est.cedula} (${nombre} ${apellido})`);
            });
        }
        console.log('');

        // Verificar colección Usuarios
        console.log('👥 Colección: Usuarios');
        const usuariosCollection = db.collection('Usuarios');
        const countUsuarios = await usuariosCollection.countDocuments();
        console.log(`  Total de documentos: ${countUsuarios}`);

        if (countUsuarios > 0) {
            const ejemploUsuario = await usuariosCollection.findOne();
            console.log('  Ejemplo de documento:');
            console.log('  ', JSON.stringify(ejemploUsuario, null, 2));

            // Listar primeras 5 cédulas
            const usuarios = await usuariosCollection.find({}, {
                projection: { cedula: 1, nombres: 1, apellidos: 1, nombre: 1, apellido: 1 }
            }).limit(5).toArray();

            console.log('\n  Primeras 5 cédulas:');
            usuarios.forEach(usr => {
                const nombre = usr.nombres || usr.nombre || 'N/A';
                const apellido = usr.apellidos || usr.apellido || 'N/A';
                console.log(`    - ${usr.cedula} (${nombre} ${apellido})`);
            });
        }
        console.log('');

        // Verificar colección aulas
        console.log('🏫 Colección: aulas');
        const aulasCollection = db.collection('aulas');
        const countAulas = await aulasCollection.countDocuments();
        console.log(`  Total de documentos: ${countAulas}`);

        if (countAulas > 0) {
            const ejemploAula = await aulasCollection.findOne();
            console.log('  Ejemplo de documento:');
            console.log('  ', JSON.stringify(ejemploAula, null, 2));

            // Listar aulas
            const aulas = await aulasCollection.find({}, {
                projection: { nombre: 1, anio: 1, año: 1, seccion: 1, alumnos: 1, estudiantes: 1 }
            }).limit(3).toArray();

            console.log('\n  Primeras 3 aulas:');
            aulas.forEach(aula => {
                const año = aula.anio || aula.año || 'N/A';
                const alumnos = aula.alumnos || aula.estudiantes || [];
                console.log(`    - ${aula.nombre} (${año}° - ${aula.seccion}) - ${alumnos.length} alumnos`);
            });
        }
        console.log('');

        // Verificar colección materias
        console.log('📖 Colección: materias');
        const materiasCollection = db.collection('materias');
        const countMaterias = await materiasCollection.countDocuments();
        console.log(`  Total de documentos: ${countMaterias}`);

        if (countMaterias > 0) {
            const materias = await materiasCollection.find({}, {
                projection: { nombre: 1, codigo: 1 }
            }).limit(5).toArray();

            console.log('  Primeras 5 materias:');
            materias.forEach(mat => {
                console.log(`    - ${mat.nombre} (${mat.codigo || 'N/A'})`);
            });
        }
        console.log('');

        // Verificar colección asignaciones
        console.log('📋 Colección: asignaciones');
        const asignacionesCollection = db.collection('asignaciones');
        const countAsignaciones = await asignacionesCollection.countDocuments();
        console.log(`  Total de documentos: ${countAsignaciones}`);

        if (countAsignaciones > 0) {
            const ejemploAsignacion = await asignacionesCollection.findOne();
            console.log('  Ejemplo de documento:');
            console.log('  ', JSON.stringify(ejemploAsignacion, null, 2));
        }
        console.log('');

        console.log('✅ Diagnóstico completado');
        console.log('\n💡 Usa una de las cédulas listadas arriba para probar el módulo de notas');

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await client.close();
        console.log('\n👋 Conexión cerrada');
    }
}

// Ejecutar
diagnosticar();
