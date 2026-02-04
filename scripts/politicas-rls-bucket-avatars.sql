-- ============================================
-- POLÍTICAS RLS PARA EL BUCKET 'avatars'
-- ============================================
-- IMPORTANTE: Ejecuta este script DESPUÉS de crear el bucket 'avatars'
-- en Supabase Dashboard > Storage
-- ============================================

-- Eliminar políticas existentes si las hay (opcional, para evitar duplicados)
DROP POLICY IF EXISTS "Users can upload own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own avatar" ON storage.objects;
DROP POLICY IF EXISTS "Public can view avatars" ON storage.objects;

-- ============================================
-- POLÍTICA 1: Permitir subir avatares
-- ============================================
-- Los usuarios autenticados pueden subir archivos en su propia carpeta
-- La carpeta debe coincidir con su user_id
CREATE POLICY "Users can upload own avatar"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'avatars' AND
    auth.uid()::text = (storage.foldername(name))[1]
);

-- ============================================
-- POLÍTICA 2: Permitir actualizar avatares
-- ============================================
-- Los usuarios pueden actualizar sus propios avatares
CREATE POLICY "Users can update own avatar"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
    bucket_id = 'avatars' AND
    auth.uid()::text = (storage.foldername(name))[1]
)
WITH CHECK (
    bucket_id = 'avatars' AND
    auth.uid()::text = (storage.foldername(name))[1]
);

-- ============================================
-- POLÍTICA 3: Permitir eliminar avatares
-- ============================================
-- Los usuarios pueden eliminar sus propios avatares
CREATE POLICY "Users can delete own avatar"
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'avatars' AND
    auth.uid()::text = (storage.foldername(name))[1]
);

-- ============================================
-- POLÍTICA 4: Permitir lectura pública
-- ============================================
-- Cualquiera puede ver (leer) los avatares
-- Esto es necesario para mostrar las fotos en la aplicación
CREATE POLICY "Public can view avatars"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'avatars');

-- ============================================
-- VERIFICACIÓN
-- ============================================
-- Para verificar que las políticas se crearon correctamente:
-- SELECT * FROM pg_policies WHERE tablename = 'objects' AND policyname LIKE '%avatar%';
-- ============================================















