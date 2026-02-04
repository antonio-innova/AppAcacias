/**
 * Script simple para listar cédulas de usuarios
 */

const { MongoClient } = require('mongodb');

const MONGODB_URI = 'mongodb+srv://root:NQ9vaoWpiMm1lFlA@cluster0.m4fyvrj.mongodb.net/DBAcademico?retryWrites=true&w=majority';
const DB_NAME = 'DBAcademico';

async function listarCedulas() {
    const client = new MongoClient(MONGODB_URI);

    try {
        await client.connect();
        const db = client.db(DB_NAME);

        const usuariosCollection = db.collection('Usuarios');

        const usuarios = await usuariosCollection.find(
            { tipo: 'alumno' }, // Solo alumnos
            {
                projection: { idU: 1, nombre: 1, apellido: 1 },
                limit: 20
            }
        ).toArray();

        console.log('\n📋 CÉDULAS DE ALUMNOS DISPONIBLES:\n');
        usuarios.forEach((usr, index) => {
            console.log(`${index + 1}. ${usr.idU} - ${usr.nombre} ${usr.apellido}`);
        });

        console.log('\n💡 Usa cualquiera de estas cédulas para probar el módulo de notas\n');

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await client.close();
    }
}

listarCedulas();
