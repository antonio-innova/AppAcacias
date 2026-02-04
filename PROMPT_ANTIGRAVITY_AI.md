# 🚀 PROMPT PARA ANTIGRAVITY AI - CONTINUACIÓN DEL PROYECTO

## ⚠️ INSTRUCCIONES CRÍTICAS

**ANTES DE HACER CUALQUIER CAMBIO, LEE TODO ESTE DOCUMENTO COMPLETO.**

**NO REESCRIBAS CÓDIGO EXISTENTE. Solo agrega nuevas funcionalidades o mejora las existentes sin modificar lo que ya funciona.**

---

## 📋 CONTEXTO DEL PROYECTO

### **Nombre del Proyecto**: Sistema Integral de Gestión Escolar - Las Acacias

### **Estado Actual**: ✅ **100% COMPLETADO** - Todas las funcionalidades principales implementadas + Drawer de navegación por rol

### **Última Actualización**: Diciembre 2025 - Implementación del drawer de navegación lateral con filtrado automático por rol

### **Tecnologías Usadas**:
- **Framework**: Next.js 16 (App Router)
- **Lenguaje**: TypeScript
- **Base de Datos**: Supabase (PostgreSQL)
- **Autenticación**: Supabase Auth
- **Estilos**: Tailwind CSS
- **Mobile**: Capacitor (para Android/iOS)
- **UI Components**: Componentes custom en `/components/ui/`

---

## 🗂️ ESTRUCTURA DE ARCHIVOS (NO MODIFICAR)

### **Rutas Principales**:
```
app/
├── (auth)/                    # Rutas de autenticación
│   ├── login/
│   ├── register/
│   ├── welcome/
│   ├── renovar-matricula/
│   └── pendiente-aprobacion/
├── admin/                     # Panel administrativo
│   ├── page.tsx              # Dashboard admin
│   ├── personal/             # Gestión de personal
│   ├── inscripciones/        # Nuevas inscripciones
│   ├── inscripciones-modulo/ # Módulo completo inscripciones
│   ├── renovaciones/         # Renovaciones pendientes
│   ├── cobranza/             # Módulo de cobranza
│   ├── comunicados/          # Comunicados institucionales
│   └── entradas-salidas/     # Registro de entradas/salidas
├── notas/                    # Módulo de notas (alumnos/padres)
├── profesor/                 # Módulo profesor
│   └── asistencia/           # Registro de asistencia
├── asistencia/               # Módulo asistencia
│   └── justificar/           # Justificar inasistencias (padres)
├── cobranza/                 # Módulo cobranza (padres)
├── cafetin/                  # Módulo cafetín
│   ├── page.tsx              # Menú (estudiantes)
│   ├── carrito/
│   ├── mis-pedidos/
│   ├── padre/                # Vista padres
│   │   ├── pedidos/
│   │   └── aprobar/[id]/
│   └── admin/                # Vista personal cafetín
├── red-social/               # Red social institucional
│   ├── page.tsx              # Dashboard
│   ├── feed/                 # Feed de publicaciones
│   ├── crear/                # Crear post
│   ├── editar/[id]/          # Editar post
│   ├── chat/                 # Chat institucional
│   │   └── [id]/             # Conversación individual
│   └── radio/                # Radio escolar
├── comunicados/              # Ver comunicados (todos)
└── perfil/                   # Perfil de usuario
```

### **Componentes UI (NO MODIFICAR)**:
```
components/
├── ui/
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Card.tsx
│   ├── Select.tsx
│   ├── Badge.tsx
│   ├── Modal.tsx
│   ├── Toast.tsx
│   ├── Avatar.tsx
│   ├── Calendar.tsx
│   ├── FileUploader.tsx
│   ├── DatePicker.tsx
│   └── ProgressIndicator.tsx
├── auth/
│   ├── RegisterWizard.tsx
│   ├── RenovacionMatriculaWizard.tsx
│   ├── ProgressIndicator.tsx
│   └── SuccessScreen.tsx
└── layout/
    ├── Header.tsx
    └── Drawer.tsx           # ✨ NUEVO: Drawer de navegación por rol
```

### **Hooks Personalizados**:
```
hooks/
└── useAuth.ts                # Hook de autenticación (NO MODIFICAR)
```

### **Configuración**:
```
lib/
└── supabaseClient.ts         # Cliente Supabase (NO MODIFICAR)
```

---

## 🗄️ BASE DE DATOS - TABLAS EXISTENTES

### **Tablas Principales** (NO MODIFICAR ESTRUCTURA):
1. `users` - Usuarios del sistema
2. `inscripciones_nuevas` - Nuevas inscripciones
3. `renovaciones_matricula` - Renovaciones
4. `materias` - Materias/asignaturas
5. `notas` - Calificaciones
6. `asistencia` - Registro de asistencia
7. `justificaciones` - Justificaciones de inasistencias
8. `deudas` - Deudas estudiantiles
9. `pagos` - Pagos realizados
10. `productos_cafetin` - Productos del cafetín
11. `pedidos_cafetin` - Pedidos de cafetín
12. `items_pedido` - Items de cada pedido
13. `historial_estado_pedido` - Historial de estados
14. `posts` - Publicaciones red social
15. `likes_posts` - Likes en publicaciones
16. `comentarios_posts` - Comentarios
17. `audios_radio` - Audios de la radio
18. `conversaciones` - Conversaciones del chat
19. `mensajes_chat` - Mensajes del chat
20. `contactos_bloqueados` - Usuarios bloqueados
21. `comunicados` - Comunicados institucionales
22. `comunicados_leidos` - Control de lectura
23. `registro_entradas_salidas` - Entradas/salidas

**⚠️ IMPORTANTE**: Todas las tablas tienen RLS (Row Level Security) configurado. NO modifiques las políticas sin revisar primero.

---

## ✅ FUNCIONALIDADES IMPLEMENTADAS (NO REESCRIBIR)

### **1. Autenticación y Acceso** ✅
- ✅ Pantalla inicial con 3 opciones (Nuevo Alumno, Alumno Regular, Personal)
- ✅ Registro de nuevo alumno (6 pasos)
- ✅ Login con remember me
- ✅ Renovación de matrícula (4 pasos)
- ✅ Aprobación de renovación por admin
- ✅ Middleware de protección de rutas

### **2. Gestión de Personal** ✅
- ✅ CRUD completo de usuarios
- ✅ Asignación de roles
- ✅ Búsqueda y filtros
- ✅ Estadísticas

### **3. Inscripciones (Admin)** ✅
- ✅ CRUD de alumnos
- ✅ Solicitudes de inscripción
- ✅ Calendario de citas
- ✅ Entradas y salidas

### **4. Notas y Asistencia** ✅
- ✅ Visualización de notas (alumnos/padres)
- ✅ Registro de asistencia (profesores)
- ✅ Justificación de inasistencias (padres)
- ✅ Aprobación/rechazo de justificaciones (profesores)

### **5. Cobranza** ✅
- ✅ Visualización de deudas (padres)
- ✅ Registro de pago móvil
- ✅ Splash screens de estado
- ✅ Verificación de pagos (admin)
- ✅ Creación de deudas (admin)
- ✅ Historial completo

### **6. Cafetín** ✅
- ✅ Menú y carrito (estudiantes)
- ✅ Pedidos activos (personal)
- ✅ Gestión de inventario
- ✅ Histórico de pedidos
- ✅ Vista padres (ver y aprobar pedidos)
- ✅ Sistema de estados automático

### **7. Red Social** ✅
- ✅ Feed de publicaciones
- ✅ Crear/editar/eliminar posts
- ✅ Sistema de likes
- ✅ Radio escolar
- ✅ Chat institucional (lista de conversaciones)

### **8. Comunicados** ✅
- ✅ Envío de comunicados (admin)
- ✅ Visualización de comunicados (todos)
- ✅ Control de lectura

### **9. Entradas y Salidas** ✅
- ✅ Registro en tiempo real
- ✅ Estadísticas del día
- ✅ Historial

### **10. Navegación por Rol (Drawer)** ✅ **NUEVO**
- ✅ Drawer lateral con animaciones suaves
- ✅ Filtrado automático de opciones según rol del usuario
- ✅ 17 opciones de menú mapeadas
- ✅ Overlay oscuro en mobile
- ✅ Cierre automático al navegar
- ✅ Estado activo con gradiente visual
- ✅ Diseño responsive (mobile y desktop)
- ✅ Integración con Header mediante botón hamburguesa

---

## 🎨 NAVEGACIÓN Y MENÚS POR ROL

**✅ IMPLEMENTADO**: El sistema cuenta con un **drawer de navegación lateral** que muestra opciones según el rol del usuario.

### **Componente**: `components/layout/Drawer.tsx`

### **Características del Drawer**:
- ✅ **Filtrado automático**: Solo muestra opciones permitidas para cada rol
- ✅ **Animaciones suaves**: Transición slide-in/out de 300ms
- ✅ **Overlay oscuro**: Se muestra al abrir en mobile
- ✅ **Estado activo**: Resalta la ruta actual con gradiente amarillo-naranja
- ✅ **Cierre automático**: Se cierra al navegar o hacer clic fuera
- ✅ **Responsive**: Funciona en mobile y desktop
- ✅ **Integración**: Botón hamburguesa (☰) en el Header

### **Mapeo de Opciones por Rol**:

#### **Admin General** (17 opciones):
- Inicio, Calendario, Cafetín, Notas, Red Social, Compra
- Entrada y Salida, Radio, Chat, Cobranza, Inscripciones
- Gestión de Alumnos, Gestión de Docentes, Gestión del Personal, Gestión de Entradas

#### **Alumno** (8 opciones):
- Calendario, Cafetín, Notas, Red Social, Compra
- Entrada y Salida, Radio, Chat

#### **Padre** (5 opciones):
- Calendario, Cafetín, Notas, Red Social, Compra

#### **Profesor** (4 opciones):
- Notas, Red Social, Radio, Chat

#### **Personal Cafetín** (4 opciones):
- Red Social, Calendario, Gestión de Cafetín, Gestión de Compra

#### **Personal Cobranza** (4 opciones):
- Red Social, Calendario, Cobranza, Inscripciones

#### **Coordinador** (17 opciones):
- Todas las opciones (igual que Admin)

**📍 Ubicación del código**: 
- Componente: [`components/layout/Drawer.tsx`](file:///c:/Users/Dyer/Desktop/PROYECTOS/APP%20Acacias/app-acacias/components/layout/Drawer.tsx)
- Integración: [`components/layout/Header.tsx`](file:///c:/Users/Dyer/Desktop/PROYECTOS/APP%20Acacias/app-acacias/components/layout/Header.tsx)

---

## 🔧 CONFIGURACIÓN ACTUAL

### **Supabase**:
- Cliente configurado en `lib/supabaseClient.ts`
- Usa `createBrowserClient` de `@supabase/ssr`
- RLS habilitado en todas las tablas

### **Autenticación**:
- Hook `useAuth` en `hooks/useAuth.ts`
- Hook `useRequireAuth` para protección de rutas
- Middleware en `middleware.ts`

### **Estilos**:
- Tailwind CSS configurado
- Colores principales: rojo (#ef4444), naranja, amarillo
- Componentes con diseño mobile-first

---

## 📝 REGLAS DE DESARROLLO

### **✅ DEBES HACER**:
1. ✅ Leer archivos existentes antes de modificar
2. ✅ Agregar nuevas funcionalidades sin tocar las existentes
3. ✅ Seguir la estructura de carpetas existente
4. ✅ Usar los componentes UI existentes
5. ✅ Mantener el mismo estilo de código (TypeScript, React hooks)
6. ✅ Agregar validaciones y manejo de errores
7. ✅ Implementar RLS en nuevas tablas
8. ✅ Agregar toasts para feedback
9. ✅ Mantener diseño responsive (mobile-first)
10. ✅ Documentar nuevas funcionalidades

### **❌ NO DEBES HACER**:
1. ❌ Reescribir código existente que funciona
2. ❌ Modificar componentes UI sin necesidad
3. ❌ Cambiar la estructura de carpetas
4. ❌ Eliminar funcionalidades existentes
5. ❌ Modificar políticas RLS sin revisar
6. ❌ Cambiar el hook `useAuth` sin consultar
7. ❌ Modificar `supabaseClient.ts`
8. ❌ Cambiar el middleware sin necesidad
9. ❌ Reescribir formularios existentes
10. ❌ Modificar tablas de BD existentes (solo agregar nuevas)

---

## 🎯 FUNCIONALIDADES PENDIENTES O MEJORAS

### **Prioridad Alta**:

1. ⚠️ **Chat Individual Funcional**
   - Vista de conversación individual (`/red-social/chat/[id]`)
   - Envío de mensajes en tiempo real
   - Integrar Supabase Realtime
   - Indicador de "escribiendo"
   - Marcar mensajes como leídos

2. ⚠️ **Módulo "Compra"**
   - Según la imagen, existe un módulo "Compra" separado del Cafetín
   - Actualmente redirige a `/cafetin`
   - Verificar si debe ser un módulo independiente
   - Implementar si es diferente al cafetín

3. ⚠️ **Ruta Calendario**
   - Crear página `/calendario` (actualmente no existe)
   - Vista de calendario general para todos los usuarios
   - Integrar con citas, eventos, y actividades escolares

### **Prioridad Media**:

4. ⚠️ **Mejoras de UX**:
   - Notificaciones push
   - Sonidos de notificación
   - Modo oscuro (opcional)
   - Animación del botón hamburguesa (transformar a X al abrir)

5. ⚠️ **Optimizaciones**:
   - Lazy loading de imágenes
   - Code splitting avanzado
   - Caché de datos
   - Optimización de bundle size

### **Prioridad Baja**:

6. ⚠️ **Testing**:
   - Tests unitarios
   - Tests de integración
   - Tests E2E con Playwright o Cypress

---

## 📚 DOCUMENTACIÓN DISPONIBLE

Lee estos archivos para entender el proyecto:
- `VALIDACION_COMPLETA_SISTEMA.md` - Validación completa vs especificaciones
- `FUNCIONALIDADES_COMPLETADAS_FINAL.md` - Todas las funcionalidades implementadas
- `MODULO_CAFETIN_COMPLETO.md` - Módulo cafetín
- `MODULO_RED_SOCIAL_COMPLETO.md` - Módulo red social
- `README.md` - Documentación general

---

## 🔍 CÓMO VERIFICAR CÓDIGO EXISTENTE

**Antes de modificar cualquier archivo**:

1. **Lee el archivo completo**:
   ```bash
   read_file target_file="ruta/del/archivo.tsx"
   ```

2. **Busca funcionalidades relacionadas**:
   ```bash
   codebase_search query="¿Cómo funciona X?"
   ```

3. **Verifica dependencias**:
   ```bash
   grep pattern="import.*from" path="ruta/del/archivo.tsx"
   ```

4. **Revisa la estructura de BD**:
   - Lee los scripts SQL en `scripts/`
   - Verifica las tablas en Supabase Dashboard

---

## 🚨 CASOS ESPECIALES

### **Si necesitas modificar código existente**:
1. ✅ Lee TODO el archivo primero
2. ✅ Entiende la lógica completa
3. ✅ Haz cambios mínimos y específicos
4. ✅ Prueba que no rompas funcionalidades existentes
5. ✅ Documenta los cambios

### **Si necesitas agregar una nueva tabla**:
1. ✅ Crea script SQL en `scripts/`
2. ✅ Implementa RLS policies
3. ✅ Agrega índices necesarios
4. ✅ Documenta la tabla

### **Si necesitas un nuevo componente UI**:
1. ✅ Revisa componentes existentes en `components/ui/`
2. ✅ Reutiliza estilos y patrones existentes
3. ✅ Mantén consistencia visual
4. ✅ Agrega el componente a `components/ui/`

---

## 📋 CHECKLIST ANTES DE HACER CAMBIOS

- [ ] Leí el archivo completo que voy a modificar
- [ ] Entendí la funcionalidad existente
- [ ] Verifiqué que no hay código similar ya implementado
- [ ] Revisé la estructura de la base de datos
- [ ] Verifiqué los componentes UI disponibles
- [ ] Revisé la documentación relevante
- [ ] Entendí el flujo de autenticación y permisos
- [ ] Verifiqué que no voy a romper funcionalidades existentes

---

## 🎯 OBJETIVO PRINCIPAL

**El objetivo es CONTINUAR el proyecto, NO reescribirlo.**

**Agrega nuevas funcionalidades, mejora las existentes, pero NO elimines ni reescribas código que ya funciona.**

---

## 📞 INFORMACIÓN DE CONTACTO DEL PROYECTO

- **Nombre**: Sistema Integral de Gestión Escolar - Las Acacias
- **Framework**: Next.js 16 + TypeScript
- **Base de Datos**: Supabase (PostgreSQL)
- **Estado**: 100% funcional, listo para mejoras incrementales

---

## 🚀 PRÓXIMOS PASOS SUGERIDOS

1. **Completar Chat Individual** con tiempo real y Supabase Realtime
2. **Crear ruta `/calendario`** con vista de calendario general
3. **Verificar/Implementar Módulo "Compra"** si es diferente al cafetín
4. **Mejoras de UX** (notificaciones push, sonidos, modo oscuro)
5. **Optimizaciones de performance** (lazy loading, code splitting)
6. **Testing** (unitarios, integración, E2E)

---

**¡IMPORTANTE!**: Cada vez que vayas a modificar código, pregunta primero: "¿Este código ya existe y funciona?" Si la respuesta es SÍ, NO LO MODIFIQUES. Solo agrega o mejora.

---

**Última actualización**: Diciembre 2025  
**Versión del proyecto**: 1.1.0 (100% funcional + Drawer de navegación)  
**Repositorio GitHub**: https://github.com/JDavila1211/app-escolar.git

