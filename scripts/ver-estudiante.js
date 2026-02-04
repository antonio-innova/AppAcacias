/**
 * Script para ver estructura de estudiantes
 */

const { MongoClient } = require('mongodb');

const MONGODB_URI = 'mongodb+srv://root:NQ9vaoWpiMm1lFlA@cluster0.m4fyvrj.mongodb.net/DBAcademico?retryWrites=true&w=majority';
const DB_NAME = 'DBAcademico';

async function verEstudiante() {
    const client = new MongoClient(MONGODB_URI);

    try {
        await client.connect();
        const db = client.db(DB_NAME);

        const estudiantesCollection = db.collection('estudiantes');

        const estudiante = await estudiantesCollection.findOne();

        console.log('\n📋 ESTRUCTURA DE UN ESTUDIANTE:\n');
        console.log(JSON.stringify(estudiante, null, 2));

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await client.close();
    }
}

verEstudiante();
