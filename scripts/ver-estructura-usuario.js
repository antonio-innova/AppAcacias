/**
 * Script para ver la estructura de un usuario
 */

const { MongoClient } = require('mongodb');

const MONGODB_URI = 'mongodb+srv://root:NQ9vaoWpiMm1lFlA@cluster0.m4fyvrj.mongodb.net/DBAcademico?retryWrites=true&w=majority';
const DB_NAME = 'DBAcademico';

async function verEstructura() {
    const client = new MongoClient(MONGODB_URI);

    try {
        await client.connect();
        const db = client.db(DB_NAME);

        const usuariosCollection = db.collection('Usuarios');

        const usuario = await usuariosCollection.findOne({ tipo: 'alumno' });

        console.log('\n📋 ESTRUCTURA DE UN USUARIO:\n');
        console.log(JSON.stringify(usuario, null, 2));

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await client.close();
    }
}

verEstructura();
