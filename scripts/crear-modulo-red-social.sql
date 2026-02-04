-- ============================================
-- MÓDULO RED SOCIAL - TABLAS
-- ============================================

-- Tabla: posts
CREATE TABLE IF NOT EXISTS public.posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    autor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    titulo TEXT,
    contenido TEXT NOT NULL,
    imagen_url TEXT,
    video_url TEXT,
    tipo TEXT DEFAULT 'post' CHECK (tipo IN ('post', 'anuncio', 'evento')),
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla: likes_posts
CREATE TABLE IF NOT EXISTS public.likes_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
    usuario_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    fecha TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(post_id, usuario_id)
);

-- Tabla: comentarios_posts
CREATE TABLE IF NOT EXISTS public.comentarios_posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    post_id UUID NOT NULL REFERENCES public.posts(id) ON DELETE CASCADE,
    usuario_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    contenido TEXT NOT NULL,
    fecha TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla: audios_radio
CREATE TABLE IF NOT EXISTS public.audios_radio (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    titulo TEXT NOT NULL,
    descripcion TEXT,
    audio_url TEXT NOT NULL,
    caratula_url TEXT,
    duracion INTEGER, -- en segundos
    categoria TEXT, -- 'entrevista', 'debate', 'himno', 'cancion', 'programa', 'taller'
    fecha_creacion TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    creado_por UUID REFERENCES auth.users(id),
    reproducciones INTEGER DEFAULT 0
);

-- Tabla: conversaciones
CREATE TABLE IF NOT EXISTS public.conversaciones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    participante1_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    participante2_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    ultima_actividad TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(participante1_id, participante2_id)
);

-- Tabla: mensajes_chat
CREATE TABLE IF NOT EXISTS public.mensajes_chat (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    conversacion_id UUID NOT NULL REFERENCES public.conversaciones(id) ON DELETE CASCADE,
    emisor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    contenido TEXT NOT NULL,
    leido BOOLEAN DEFAULT false,
    fecha TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabla: contactos_bloqueados
CREATE TABLE IF NOT EXISTS public.contactos_bloqueados (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    usuario_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    bloqueado_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    fecha_bloqueo TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(usuario_id, bloqueado_id)
);

-- ============================================
-- ÍNDICES
-- ============================================

CREATE INDEX idx_posts_autor ON public.posts(autor_id);
CREATE INDEX idx_posts_fecha ON public.posts(fecha_creacion DESC);

CREATE INDEX idx_likes_post ON public.likes_posts(post_id);
CREATE INDEX idx_likes_usuario ON public.likes_posts(usuario_id);

CREATE INDEX idx_comentarios_post ON public.comentarios_posts(post_id);
CREATE INDEX idx_comentarios_usuario ON public.comentarios_posts(usuario_id);

CREATE INDEX idx_audios_categoria ON public.audios_radio(categoria);
CREATE INDEX idx_audios_fecha ON public.audios_radio(fecha_creacion DESC);

CREATE INDEX idx_mensajes_conversacion ON public.mensajes_chat(conversacion_id);
CREATE INDEX idx_mensajes_emisor ON public.mensajes_chat(emisor_id);
CREATE INDEX idx_mensajes_fecha ON public.mensajes_chat(fecha DESC);

CREATE INDEX idx_conversaciones_participantes ON public.conversaciones(participante1_id, participante2_id);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.likes_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.comentarios_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audios_radio ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mensajes_chat ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.contactos_bloqueados ENABLE ROW LEVEL SECURITY;

-- Políticas para posts
DROP POLICY IF EXISTS "Todos pueden ver posts" ON public.posts;
CREATE POLICY "Todos pueden ver posts"
    ON public.posts
    FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Profesores y admins pueden crear posts" ON public.posts;
CREATE POLICY "Profesores y admins pueden crear posts"
    ON public.posts
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND rol IN ('admin', 'docente', 'coordinador')
        )
    );

DROP POLICY IF EXISTS "Autores pueden actualizar sus posts" ON public.posts;
CREATE POLICY "Autores pueden actualizar sus posts"
    ON public.posts
    FOR UPDATE
    USING (auth.uid() = autor_id);

DROP POLICY IF EXISTS "Autores y admins pueden eliminar posts" ON public.posts;
CREATE POLICY "Autores y admins pueden eliminar posts"
    ON public.posts
    FOR DELETE
    USING (
        auth.uid() = autor_id 
        OR
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND rol = 'admin'
        )
    );

-- Políticas para likes
DROP POLICY IF EXISTS "Todos pueden ver likes" ON public.likes_posts;
CREATE POLICY "Todos pueden ver likes"
    ON public.likes_posts
    FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Usuarios pueden dar like" ON public.likes_posts;
CREATE POLICY "Usuarios pueden dar like"
    ON public.likes_posts
    FOR INSERT
    WITH CHECK (auth.uid() = usuario_id);

DROP POLICY IF EXISTS "Usuarios pueden quitar su like" ON public.likes_posts;
CREATE POLICY "Usuarios pueden quitar su like"
    ON public.likes_posts
    FOR DELETE
    USING (auth.uid() = usuario_id);

-- Políticas para comentarios
DROP POLICY IF EXISTS "Todos pueden ver comentarios" ON public.comentarios_posts;
CREATE POLICY "Todos pueden ver comentarios"
    ON public.comentarios_posts
    FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Usuarios pueden comentar" ON public.comentarios_posts;
CREATE POLICY "Usuarios pueden comentar"
    ON public.comentarios_posts
    FOR INSERT
    WITH CHECK (auth.uid() = usuario_id);

DROP POLICY IF EXISTS "Usuarios pueden eliminar sus comentarios" ON public.comentarios_posts;
CREATE POLICY "Usuarios pueden eliminar sus comentarios"
    ON public.comentarios_posts
    FOR DELETE
    USING (auth.uid() = usuario_id);

-- Políticas para audios
DROP POLICY IF EXISTS "Todos pueden ver audios" ON public.audios_radio;
CREATE POLICY "Todos pueden ver audios"
    ON public.audios_radio
    FOR SELECT
    USING (true);

DROP POLICY IF EXISTS "Personal puede crear audios" ON public.audios_radio;
CREATE POLICY "Personal puede crear audios"
    ON public.audios_radio
    FOR INSERT
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND rol IN ('admin', 'docente', 'coordinador')
        )
    );

DROP POLICY IF EXISTS "Personal puede actualizar audios" ON public.audios_radio;
CREATE POLICY "Personal puede actualizar audios"
    ON public.audios_radio
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND rol IN ('admin', 'docente', 'coordinador')
        )
    );

-- Políticas para conversaciones
DROP POLICY IF EXISTS "Usuarios ven sus conversaciones" ON public.conversaciones;
CREATE POLICY "Usuarios ven sus conversaciones"
    ON public.conversaciones
    FOR SELECT
    USING (auth.uid() = participante1_id OR auth.uid() = participante2_id);

DROP POLICY IF EXISTS "Usuarios pueden crear conversaciones" ON public.conversaciones;
CREATE POLICY "Usuarios pueden crear conversaciones"
    ON public.conversaciones
    FOR INSERT
    WITH CHECK (auth.uid() = participante1_id OR auth.uid() = participante2_id);

-- Políticas para mensajes
DROP POLICY IF EXISTS "Usuarios ven mensajes de sus conversaciones" ON public.mensajes_chat;
CREATE POLICY "Usuarios ven mensajes de sus conversaciones"
    ON public.mensajes_chat
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.conversaciones
            WHERE id = mensajes_chat.conversacion_id
            AND (participante1_id = auth.uid() OR participante2_id = auth.uid())
        )
    );

DROP POLICY IF EXISTS "Usuarios pueden enviar mensajes" ON public.mensajes_chat;
CREATE POLICY "Usuarios pueden enviar mensajes"
    ON public.mensajes_chat
    FOR INSERT
    WITH CHECK (auth.uid() = emisor_id);

DROP POLICY IF EXISTS "Usuarios pueden actualizar sus mensajes" ON public.mensajes_chat;
CREATE POLICY "Usuarios pueden actualizar sus mensajes"
    ON public.mensajes_chat
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.conversaciones
            WHERE id = mensajes_chat.conversacion_id
            AND (participante1_id = auth.uid() OR participante2_id = auth.uid())
        )
    );

-- Políticas para contactos bloqueados
DROP POLICY IF EXISTS "Usuarios ven sus bloqueos" ON public.contactos_bloqueados;
CREATE POLICY "Usuarios ven sus bloqueos"
    ON public.contactos_bloqueados
    FOR SELECT
    USING (auth.uid() = usuario_id);

DROP POLICY IF EXISTS "Usuarios pueden bloquear" ON public.contactos_bloqueados;
CREATE POLICY "Usuarios pueden bloquear"
    ON public.contactos_bloqueados
    FOR INSERT
    WITH CHECK (auth.uid() = usuario_id);

DROP POLICY IF EXISTS "Usuarios pueden desbloquear" ON public.contactos_bloqueados;
CREATE POLICY "Usuarios pueden desbloquear"
    ON public.contactos_bloqueados
    FOR DELETE
    USING (auth.uid() = usuario_id);

-- ============================================
-- DATOS DE EJEMPLO
-- ============================================

-- Insertar posts de ejemplo
INSERT INTO public.posts (autor_id, titulo, contenido, tipo)
SELECT 
    id,
    'Bienvenidos al Año Escolar 2025',
    'Estimados padres y apoderados, les damos la bienvenida al nuevo año escolar. Estamos emocionados de comenzar este nuevo período académico junto a ustedes.',
    'anuncio'
FROM public.users
WHERE rol = 'admin'
LIMIT 1
ON CONFLICT DO NOTHING;

-- Insertar audios de ejemplo
INSERT INTO public.audios_radio (titulo, descripcion, audio_url, categoria)
VALUES 
    ('Entrevista al Rector', 'Conversación con el rector sobre los planes del año escolar', 'https://example.com/audio1.mp3', 'entrevista'),
    ('Debate Estudiantil: Normas de Seguridad', 'Los estudiantes debaten sobre las normas de seguridad en el colegio', 'https://example.com/audio2.mp3', 'debate'),
    ('Himno del Colegio Las Acacias', 'Interpretación del himno oficial del colegio', 'https://example.com/audio3.mp3', 'himno'),
    ('Canciones de la Banda Escolar', 'Presentación musical de la banda escolar', 'https://example.com/audio4.mp3', 'cancion'),
    ('Programa Especial: Día del Estudiante', 'Programa especial celebrando el día del estudiante', 'https://example.com/audio5.mp3', 'programa'),
    ('Taller de Oratoria: Grabación Final', 'Presentación final del taller de oratoria', 'https://example.com/audio6.mp3', 'taller')
ON CONFLICT DO NOTHING;

-- ============================================
-- COMENTARIOS
-- ============================================

COMMENT ON TABLE public.posts IS 'Publicaciones de la red social del colegio';
COMMENT ON TABLE public.likes_posts IS 'Likes/Me gusta en publicaciones';
COMMENT ON TABLE public.comentarios_posts IS 'Comentarios en publicaciones';
COMMENT ON TABLE public.audios_radio IS 'Audios y podcasts de la radio escolar';
COMMENT ON TABLE public.mensajes_chat IS 'Mensajes del chat entre usuarios';
COMMENT ON TABLE public.conversaciones IS 'Conversaciones del chat';
COMMENT ON TABLE public.contactos_bloqueados IS 'Usuarios bloqueados por otros usuarios';

COMMENT ON COLUMN public.posts.tipo IS 'Tipo de publicación: post, anuncio, evento';
COMMENT ON COLUMN public.audios_radio.categoria IS 'Categoría del audio: entrevista, debate, himno, cancion, programa, taller';

