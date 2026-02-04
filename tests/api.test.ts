import { createMocks } from 'node-mocks-http';
import handleCreateAlumno from '../pages/api/alumnos/create';
import handleUploadSign from '../pages/api/upload/sign';
import handleCreatePago from '../pages/api/pagos/create';

// Mock Supabase client
jest.mock('../lib/supabaseClient', () => ({
    getServiceSupabase: jest.fn(() => ({
        auth: {
            getUser: jest.fn().mockResolvedValue({ data: { user: { id: 'test-user-id' } }, error: null }),
        },
        from: jest.fn(() => ({
            select: jest.fn().mockReturnThis(),
            insert: jest.fn().mockReturnThis(),
            eq: jest.fn().mockReturnThis(),
            single: jest.fn().mockResolvedValue({ data: { id: 'test-id', role: 'nuevo_alumno' }, error: null }),
        })),
        storage: {
            from: jest.fn(() => ({
                createSignedUploadUrl: jest.fn().mockResolvedValue({ data: { signedUrl: 'http://fake.url' }, error: null }),
            })),
        },
    })),
}));

describe('API Routes', () => {
    test('POST /api/alumnos/create should create alumno and inscripcion', async () => {
        const { req, res } = createMocks({
            method: 'POST',
            body: {
                nombres: 'Juan',
                apellidos: 'Perez',
                fecha_nacimiento: '2010-01-01',
                grado_actual: '5to Grado',
                anio_escolar: '2024-2025',
            },
            headers: {
                authorization: 'Bearer fake-token',
            },
        });

        await handleCreateAlumno(req, res);

        expect(res._getStatusCode()).toBe(200);
        expect(JSON.parse(res._getData())).toHaveProperty('alumno');
        expect(JSON.parse(res._getData())).toHaveProperty('inscripcion');
    });

    test('POST /api/upload/sign should return signed URL', async () => {
        const { req, res } = createMocks({
            method: 'POST',
            body: {
                fileName: 'doc.pdf',
                fileType: 'application/pdf',
            },
            headers: {
                authorization: 'Bearer fake-token',
            },
        });

        await handleUploadSign(req, res);

        expect(res._getStatusCode()).toBe(200);
        expect(JSON.parse(res._getData())).toHaveProperty('signedUrl');
    });
});
