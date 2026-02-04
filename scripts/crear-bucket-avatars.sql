-- ============================================
-- CREAR BUCKET DE AVATARES EN SUPABASE STORAGE
-- ============================================
-- IMPORTANTE: Los buckets de Storage NO se pueden crear con SQL
-- Debes crearlo manualmente desde el Dashboard de Supabase
-- ============================================

-- ============================================
-- PASOS DETALLADOS PARA CREAR EL BUCKET:
-- ============================================
-- 
-- 1. Abre tu navegador y ve a: https://supabase.com/dashboard
-- 
-- 2. Selecciona tu proyecto "app-acacias" (o el nombre de tu proyecto)
-- 
-- 3. En el menú lateral izquierdo, busca y haz click en "Storage"
-- 
-- 4. En la parte superior, verás un botón "New bucket" - haz click
-- 
-- 5. Completa el formulario con estos valores:
--    ┌─────────────────────────────────────┐
--    │ Name: avatars                       │
--    │ Public bucket: ✅ (marcar)          │
--    │ File size limit: 5                  │
--    │ Allowed MIME types: image/*         │
--    └─────────────────────────────────────┘
-- 
-- 6. Haz click en "Create bucket"
-- 
-- 7. ¡Listo! El bucket está creado y listo para usar
-- ============================================

-- ============================================
-- POLÍTICAS RLS PARA EL BUCKET (OBLIGATORIO)
-- ============================================
-- IMPORTANTE: Después de crear el bucket, ejecuta estas políticas
-- en el SQL Editor de Supabase para permitir subir y leer avatares
-- ============================================

-- 1. Permitir a usuarios autenticados subir sus propios avatares
CREATE POLICY "Users can upload own avatar"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
    bucket_id = 'avatars' AND
    auth.uid()::text = (storage.foldername(name))[1]
);

-- 2. Permitir a usuarios autenticados actualizar sus propios avatares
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

-- 3. Permitir a usuarios autenticados eliminar sus propios avatares
CREATE POLICY "Users can delete own avatar"
ON storage.objects
FOR DELETE
TO authenticated
USING (
    bucket_id = 'avatars' AND
    auth.uid()::text = (storage.foldername(name))[1]
);

-- 4. Permitir lectura pública de avatares (para mostrar las fotos)
CREATE POLICY "Public can view avatars"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'avatars');

-- ============================================
-- NOTAS:
-- ============================================
-- - Estas políticas permiten que cualquier usuario autenticado
--   suba, actualice y elimine archivos en su propia carpeta
--   (identificada por su user_id)
-- 
-- - Cualquiera puede ver (leer) los avatares (público)
-- 
-- - Si quieres restringir más, puedes cambiar la última política
--   para que solo usuarios autenticados puedan ver avatares:
--   TO authenticated en lugar de TO public
-- ============================================

