/**
 * Script para buscar una cédula específica
 */

const { MongoClient } = require('mongodb');

const MONGODB_URI = 'mongodb+srv://root:NQ9vaoWpiMm1lFlA@cluster0.m4fyvrj.mongodb.net/DBAcademico?retryWrites=true&w=majority';
const DB_NAME = 'DBAcademico';
const CEDULA_BUSCAR = '30633861';

async function buscarCedula() {
    const client = new MongoClient(MONGODB_URI);

    try {
        await client.connect();
        const db = client.db(DB_NAME);

        console.log(`\n🔍 Buscando cédula: ${CEDULA_BUSCAR}\n`);

        // Buscar en estudiantes
        const estudiantesCollection = db.collection('estudiantes');

        let estudiante = await estudiantesCollection.findOne({ cedula: CEDULA_BUSCAR });
        console.log('1. Búsqueda en estudiantes (exacta):', estudiante ? '✅ ENCONTRADO' : '❌ No encontrado');
        if (estudiante) console.log('   ', JSON.stringify(estudiante, null, 2));

        if (!estudiante) {
            estudiante = await estudiantesCollection.findOne({ cedula: `0${CEDULA_BUSCAR}` });
            console.log('2. Búsqueda en estudiantes (con 0):', estudiante ? '✅ ENCONTRADO' : '❌ No encontrado');
            if (estudiante) console.log('   ', JSON.stringify(estudiante, null, 2));
        }

        // Buscar en Usuarios
        const usuariosCollection = db.collection('Usuarios');

        let usuario = await usuariosCollection.findOne({ idU: CEDULA_BUSCAR });
        console.log('3. Búsqueda en Usuarios (exacta):', usuario ? '✅ ENCONTRADO' : '❌ No encontrado');
        if (usuario) console.log('   ', JSON.stringify(usuario, null, 2));

        if (!usuario) {
            usuario = await usuariosCollection.findOne({ idU: `0${CEDULA_BUSCAR}` });
            console.log('4. Búsqueda en Usuarios (con 0):', usuario ? '✅ ENCONTRADO' : '❌ No encontrado');
            if (usuario) console.log('   ', JSON.stringify(usuario, null, 2));
        }

        if (!estudiante && !usuario) {
            console.log('\n❌ Cédula NO encontrada en ninguna colección');
            console.log('\n💡 Intenta con una de estas cédulas que SÍ existen:\n');

            const estudiantesEjemplo = await estudiantesCollection.find({}, { projection: { cedula: 1, nombres: 1, apellidos: 1 }, limit: 5 }).toArray();
            console.log('Estudiantes:');
            estudiantesEjemplo.forEach(e => console.log(`  - ${e.cedula} (${e.nombres} ${e.apellidos})`));

            const usuariosEjemplo = await usuariosCollection.find({ tipo: 'alumno' }, { projection: { idU: 1, nombre: 1, apellido: 1 }, limit: 5 }).toArray();
            console.log('\nUsuarios:');
            usuariosEjemplo.forEach(u => console.log(`  - ${u.idU} (${u.nombre} ${u.apellido})`));
        }

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await client.close();
    }
}

buscarCedula();
