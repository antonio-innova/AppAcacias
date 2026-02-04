-- ================================================================
-- SCRIPT: Crear Usuario de Prueba para Renovación de Matrícula
-- ================================================================
-- Este script crea un usuario alumno que necesita renovar matrícula
-- para probar el flujo completo del sistema
-- ================================================================

-- PASO 1: Verificar/Crear campos necesarios en la tabla users
-- ================================================================

-- Agregar campos si no existen
ALTER TABLE users ADD COLUMN IF NOT EXISTS matricula_renovada BOOLEAN DEFAULT false;
ALTER TABLE users ADD COLUMN IF NOT EXISTS grado_actual VARCHAR(50);
ALTER TABLE users ADD COLUMN IF NOT EXISTS seccion_actual VARCHAR(10);
ALTER TABLE users ADD COLUMN IF NOT EXISTS nombres VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS apellidos VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS cedula VARCHAR(20);

-- PASO 2: Crear tabla renovaciones_matricula si no existe
-- ================================================================

CREATE TABLE IF NOT EXISTS renovaciones_matricula (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    estudiante JSONB NOT NULL,
    academico JSONB NOT NULL,
    pago JSONB NOT NULL,
    estado VARCHAR(50) DEFAULT 'pendiente',
    anio_escolar VARCHAR(20) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Foreign key (comentado por si users no existe aún)
    CONSTRAINT fk_renovaciones_user FOREIGN KEY (user_id) 
        REFERENCES users(id) ON DELETE CASCADE
);

-- Índices para mejorar rendimiento
CREATE INDEX IF NOT EXISTS idx_renovaciones_user_id ON renovaciones_matricula(user_id);
CREATE INDEX IF NOT EXISTS idx_renovaciones_estado ON renovaciones_matricula(estado);
CREATE INDEX IF NOT EXISTS idx_renovaciones_anio ON renovaciones_matricula(anio_escolar);

-- PASO 3: Insertar/Actualizar usuario de prueba
-- ================================================================

-- Primero, intentar encontrar un usuario existente para actualizar
-- Si no existe, necesitarás crearlo en Supabase Auth primero

-- Opción A: Actualizar usuario existente (reemplaza con tu user ID real)
/*
UPDATE users 
SET 
    role = 'alumno',
    nombres = 'Juan Carlos',
    apellidos = 'Pérez García',
    cedula = 'V-12345678',
    grado_actual = '2do-grado',
    seccion_actual = 'A',
    matricula_renovada = false,  -- ← ESTO ACTIVA LA RENOVACIÓN
    updated_at = NOW()
WHERE email = 'tu-email@ejemplo.com';  -- Reemplaza con el email del usuario
*/

-- Opción B: Insertar nuevo usuario (solo si ya existe en auth.users)
-- Nota: El usuario DEBE existir primero en auth.users de Supabase
/*
INSERT INTO users (
    id,
    email,
    role,
    nombres,
    apellidos,
    cedula,
    grado_actual,
    seccion_actual,
    matricula_renovada,
    created_at,
    updated_at
)
VALUES (
    '00000000-0000-0000-0000-000000000001'::uuid,  -- Reemplaza con UUID real de auth.users
    'alumno.prueba@lasacacias.edu',
    'alumno',
    'Juan Carlos',
    'Pérez García',
    'V-12345678',
    '2do-grado',
    'A',
    false,  -- ← Necesita renovar matrícula
    NOW(),
    NOW()
)
ON CONFLICT (id) DO UPDATE SET
    role = EXCLUDED.role,
    nombres = EXCLUDED.nombres,
    apellidos = EXCLUDED.apellidos,
    cedula = EXCLUDED.cedula,
    grado_actual = EXCLUDED.grado_actual,
    seccion_actual = EXCLUDED.seccion_actual,
    matricula_renovada = EXCLUDED.matricula_renovada,
    updated_at = NOW();
*/

-- PASO 4: Verificar que se creó correctamente
-- ================================================================

SELECT 
    id,
    email,
    role,
    nombres,
    apellidos,
    cedula,
    grado_actual,
    seccion_actual,
    matricula_renovada,
    created_at
FROM users 
WHERE role = 'alumno'
ORDER BY created_at DESC
LIMIT 5;

-- ================================================================
-- INSTRUCCIONES DE USO
-- ================================================================
/*

1. CREAR USUARIO EN SUPABASE AUTH:
   - Ve a Authentication > Users en Supabase Dashboard
   - Click en "Add user" → "Create new user"
   - Email: alumno.prueba@lasacacias.edu
   - Password: 123456 (o la que prefieras)
   - Click "Create user"
   - Copia el UUID del usuario creado

2. EJECUTAR ESTE SCRIPT:
   - Ve a SQL Editor en Supabase
   - Pega este script
   - Descomenta la Opción B
   - Reemplaza el UUID con el que copiaste
   - Click "Run"

3. PROBAR:
   - Ve a: http://localhost:3000/login?type=alumno
   - Email: alumno.prueba@lasacacias.edu
   - Password: 123456
   - Deberías ser redirigido automáticamente a /renovar-matricula

4. RESETEAR (para probar de nuevo):
   UPDATE users 
   SET matricula_renovada = false 
   WHERE email = 'alumno.prueba@lasacacias.edu';

*/

-- ================================================================
-- DATOS DE PRUEBA ADICIONALES
-- ================================================================

-- Si quieres crear varios usuarios de prueba:
/*
INSERT INTO users (id, email, role, nombres, apellidos, cedula, grado_actual, seccion_actual, matricula_renovada)
VALUES 
    ('UUID-1', 'alumno1@test.com', 'alumno', 'María', 'González', 'V-11111111', '1er-grado', 'A', false),
    ('UUID-2', 'alumno2@test.com', 'alumno', 'Pedro', 'Rodríguez', 'V-22222222', '3er-grado', 'B', false),
    ('UUID-3', 'alumno3@test.com', 'alumno', 'Ana', 'Martínez', 'V-33333333', '5to-grado', 'C', true);
*/

-- ================================================================

