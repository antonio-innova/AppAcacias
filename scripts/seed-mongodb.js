/**
 * Script de ejemplo para poblar MongoDB con datos de prueba
 * 
 * IMPORTANTE: Este script es solo un ejemplo.
 * Ejecutar solo si necesitas datos de prueba en MongoDB.
 * 
 * Para ejecutar:
 * 1. Asegúrate de tener la variable MONGODB_URI en .env.local
 * 2. Ejecuta: node scripts/seed-mongodb.js
 */

const { MongoClient, ObjectId } = require('mongodb');

const MONGODB_URI = 'mongodb+srv://root:NQ9vaoWpiMm1lFlA@cluster0.m4fyvrj.mongodb.net/DBAcademico?retryWrites=true&w=majority';
const DB_NAME = 'DBAcademico';

async function seedDatabase() {
    const client = new MongoClient(MONGODB_URI);

    try {
        await client.connect();
        console.log('✅ Conectado a MongoDB');

        const db = client.db(DB_NAME);

        // 1. Crear estudiante de prueba
        const estudiantesCollection = db.collection('estudiantes');

        const estudiante = await estudiantesCollection.findOne({ cedula: '034035694' });
        let estudianteId;

        if (!estudiante) {
            const resultEstudiante = await estudiantesCollection.insertOne({
                nombres: 'Juan Carlos',
                apellidos: 'Pérez García',
                cedula: '034035694',
                fechaNacimiento: new Date('2010-05-15'),
                email: 'juan.perez@example.com',
                telefono: '04121234567',
                createdAt: new Date()
            });
            estudianteId = resultEstudiante.insertedId;
            console.log('✅ Estudiante creado:', estudianteId);
        } else {
            estudianteId = estudiante._id;
            console.log('ℹ️  Estudiante ya existe:', estudianteId);
        }

        // 2. Crear materias de prueba
        const materiasCollection = db.collection('materias');

        const materias = [
            { nombre: 'Matemáticas', codigo: 'MAT-101', profesor: 'Prof. García López' },
            { nombre: 'Lengua y Literatura', codigo: 'LEN-101', profesor: 'Prof. María Rodríguez' },
            { nombre: 'Ciencias Naturales', codigo: 'CIE-101', profesor: 'Prof. Carlos Martínez' },
            { nombre: 'Historia de Venezuela', codigo: 'HIS-101', profesor: 'Prof. Ana Fernández' },
            { nombre: 'Inglés', codigo: 'ING-101', profesor: 'Prof. Robert Smith' }
        ];

        const materiasIds = [];
        for (const materia of materias) {
            const existingMateria = await materiasCollection.findOne({ codigo: materia.codigo });
            if (!existingMateria) {
                const result = await materiasCollection.insertOne({
                    ...materia,
                    createdAt: new Date()
                });
                materiasIds.push(result.insertedId);
                console.log(`✅ Materia creada: ${materia.nombre}`);
            } else {
                materiasIds.push(existingMateria._id);
                console.log(`ℹ️  Materia ya existe: ${materia.nombre}`);
            }
        }

        // 3. Crear aula de prueba
        const aulasCollection = db.collection('aulas');

        const aula = await aulasCollection.findOne({ nombre: 'Aula 1A' });
        let aulaId;

        if (!aula) {
            const resultAula = await aulasCollection.insertOne({
                nombre: 'Aula 1A',
                año: '1',
                seccion: 'A',
                estudiantes: [estudianteId],
                materias: materiasIds,
                capacidad: 30,
                createdAt: new Date()
            });
            aulaId = resultAula.insertedId;
            console.log('✅ Aula creada:', aulaId);
        } else {
            aulaId = aula._id;
            // Actualizar estudiantes y materias si no están
            await aulasCollection.updateOne(
                { _id: aulaId },
                {
                    $addToSet: {
                        estudiantes: estudianteId,
                        materias: { $each: materiasIds }
                    }
                }
            );
            console.log('ℹ️  Aula ya existe, actualizada:', aulaId);
        }

        // 4. Crear actividades de prueba para cada materia
        const actividadesCollection = db.collection('actividades');

        const tiposActividades = ['examen', 'tarea', 'proyecto', 'exposicion', 'practica'];

        for (let i = 0; i < materiasIds.length; i++) {
            const materiaId = materiasIds[i];
            const materia = materias[i];

            // Crear 5 actividades por materia
            for (let j = 0; j < 5; j++) {
                const tipo = tiposActividades[j % tiposActividades.length];
                const nota = 10 + Math.random() * 10; // Nota entre 10 y 20
                const notaMaxima = 20;

                const existingActividad = await actividadesCollection.findOne({
                    materia: materiaId,
                    estudiante: estudianteId,
                    nombre: `${tipo.charAt(0).toUpperCase() + tipo.slice(1)} ${j + 1}`
                });

                if (!existingActividad) {
                    await actividadesCollection.insertOne({
                        materia: materiaId,
                        estudiante: estudianteId,
                        nombre: `${tipo.charAt(0).toUpperCase() + tipo.slice(1)} ${j + 1}`,
                        tipo: tipo,
                        descripcion: `Descripción de ${tipo} ${j + 1} de ${materia.nombre}`,
                        nota: parseFloat(nota.toFixed(1)),
                        notaMaxima: notaMaxima,
                        fecha: new Date(2025, 11, 1 + j), // Diciembre 2025
                        fechaEntrega: new Date(2025, 11, 1 + j),
                        estado: 'calificado',
                        observaciones: nota >= 16 ? 'Excelente trabajo' : nota >= 12 ? 'Buen trabajo' : 'Necesita mejorar',
                        porcentaje: 20, // 20% cada actividad
                        createdAt: new Date()
                    });
                    console.log(`✅ Actividad creada: ${tipo} ${j + 1} - ${materia.nombre}`);
                }
            }
        }

        console.log('\n🎉 Base de datos poblada exitosamente!');
        console.log('\n📋 Resumen:');
        console.log(`- Estudiante: Juan Carlos Pérez García (${estudianteId})`);
        console.log(`- Cédula: 034035694`);
        console.log(`- Aulas: 1 (1° Año - Sección A)`);
        console.log(`- Materias: ${materiasIds.length}`);
        console.log(`- Actividades: ${materiasIds.length * 5} (5 por materia)`);
        console.log('\n✅ Puedes probar el módulo de notas con la cédula: 034035694');

    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await client.close();
        console.log('\n👋 Conexión cerrada');
    }
}

// Ejecutar solo si se llama directamente
if (require.main === module) {
    seedDatabase();
}

module.exports = { seedDatabase };
