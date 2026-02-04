# 👥 Módulo de Gestión de Personal

## ✅ IMPLEMENTADO

He creado un módulo completo de Gestión de Personal para administradores con todas las funcionalidades CRUD (Crear, Leer, Actualizar, Eliminar) y gestión de roles.

---

## 🎯 CARACTERÍSTICAS PRINCIPALES

### **Para Administradores**:
- ✅ Ver lista completa de usuarios
- ✅ Crear nuevos usuarios
- ✅ Editar usuarios existentes
- ✅ Eliminar usuarios
- ✅ Asignar y cambiar roles
- ✅ Búsqueda y filtros avanzados
- ✅ Estadísticas en tiempo real

---

## 📂 ARCHIVOS CREADOS

### **Páginas**:
1. ✅ `app/admin/personal/page.tsx` - Lista principal
2. ✅ `app/admin/personal/crear/page.tsx` - Crear usuario
3. ✅ `app/admin/personal/editar/[id]/page.tsx` - Editar usuario

### **API**:
4. ✅ `app/api/admin/users/create/route.ts` - Endpoint crear usuario

### **Documentación**:
5. ✅ `MODULO_GESTION_PERSONAL.md` - Este documento

---

## 🚀 ACCESO AL MÓDULO

### **URL Principal**:
```
http://localhost:3000/admin/personal
```

### **Requisitos**:
- ✅ Usuario debe estar autenticado
- ✅ Usuario debe tener rol `admin`
- ❌ Otros roles son redirigidos al dashboard

---

## 📊 PÁGINA PRINCIPAL - Lista de Usuarios

### **Características**:

#### **1. Estadísticas (Cards superiores)**:
- 👥 Total de Usuarios
- 👨‍🏫 Total de Docentes
- 🎓 Total de Alumnos
- 👤 Total de Personal

#### **2. Filtros de Búsqueda**:
- 🔍 **Búsqueda por texto**: Nombre, cédula, email
- 🏷️ **Filtro por rol**: Todos, Admin, Docente, Coordinador, Alumno, Personal

#### **3. Tabla de Usuarios**:

| Columna | Contenido |
|---------|-----------|
| Usuario | Avatar + Nombre completo + Fecha registro |
| Cédula | Cédula de identidad |
| Email | Correo electrónico |
| Rol | Badge con color según rol |
| Teléfono | Número de contacto |
| Acciones | Editar ✏️ / Eliminar 🗑️ |

#### **4. Botones de Acción**:
- ✏️ **Editar**: Abre formulario de edición
- 🗑️ **Eliminar**: Modal de confirmación

---

## ➕ CREAR NUEVO USUARIO

### **URL**:
```
http://localhost:3000/admin/personal/crear
```

### **Secciones del Formulario**:

#### **1. Cédula de Identidad** 🆔
- Campo único identificador
- Formato: V-12345678
- Obligatorio

#### **2. Datos Personales** 👤
- **Nombres** * (obligatorio)
- **Apellidos** * (obligatorio)
- Fecha de Nacimiento
- Teléfono
- Dirección (textarea)

#### **3. Datos de la Cuenta** 🔐
- **Email** * (obligatorio, único)
- **Contraseña** * (mínimo 6 caracteres)
- **Confirmar Contraseña** * (debe coincidir)
- Toggle para mostrar/ocultar contraseña

#### **4. Rol en el Sistema** 🏷️

Radio buttons con 5 opciones:

| Rol | Icon | Descripción |
|-----|------|-------------|
| **Administrador** | 👨‍💼 | Acceso total al sistema |
| **Docente** | 👨‍🏫 | Gestión de clases y alumnos |
| **Coordinador** | 📋 | Coordinación académica |
| **Personal** | 👤 | Personal administrativo |
| **Alumno** | 🎓 | Acceso a módulos estudiantiles |

### **Validaciones**:
- ✅ Email válido y único
- ✅ Contraseña mínimo 6 caracteres
- ✅ Contraseñas coinciden
- ✅ Campos obligatorios completos

### **Proceso de Creación**:
1. Usuario llena el formulario
2. Click en "✅ Crear Usuario"
3. Se crea en `auth.users` (Supabase Auth)
4. Se crea perfil en tabla `users`
5. Email se auto-confirma
6. Redirección a lista de personal
7. Toast de éxito

---

## ✏️ EDITAR USUARIO

### **URL**:
```
http://localhost:3000/admin/personal/editar/[userId]
```

### **Características**:
- ✅ Datos pre-llenados
- ✅ Email de solo lectura (no editable)
- ✅ Cambio de rol permitido
- ✅ Actualización en tiempo real

### **Campos Editables**:
- Cédula
- Nombres
- Apellidos
- Fecha de Nacimiento
- Teléfono
- Dirección
- **Rol** (se puede cambiar)

### **Campos NO Editables**:
- ❌ Email (campo único en auth)
- ❌ ID del usuario

### **Proceso de Edición**:
1. Admin accede a editar
2. Formulario se pre-llena con datos actuales
3. Admin modifica campos
4. Click en "💾 Guardar Cambios"
5. Actualización en BD
6. Toast de éxito
7. Redirección a lista

---

## 🗑️ ELIMINAR USUARIO

### **Proceso**:
1. Click en botón eliminar 🗑️
2. Modal de confirmación:
   - ⚠️ Icon de advertencia
   - "¿Eliminar Usuario?"
   - Mensaje: "Esta acción no se puede deshacer"
   - Botones: Cancelar / Eliminar
3. Si confirma: Usuario se elimina
4. Toast de éxito
5. Lista se actualiza

### **⚠️ Importante**:
- Eliminación permanente
- Se elimina de `users` tabla
- Usuario queda en `auth.users` (se puede implementar eliminación completa)
- **Recomendación**: Implementar soft delete en producción

---

## 🏷️ SISTEMA DE ROLES

### **Roles Disponibles**:

#### **1. Admin** 👨‍💼
- Acceso total
- Gestión de usuarios
- Configuración del sistema
- Todos los módulos

#### **2. Docente** 👨‍🏫
- Gestión de clases
- Ver alumnos
- Calificaciones
- Asistencia

#### **3. Coordinador** 📋
- Coordinación académica
- Reportes
- Gestión de secciones

#### **4. Personal** 👤
- Módulos administrativos
- Acceso limitado

#### **5. Alumno** 🎓
- Ver sus datos
- Calificaciones
- Horarios
- Pagos

### **Colores de Badges**:

| Rol | Color | Clase CSS |
|-----|-------|-----------|
| Admin | Morado | `bg-purple-100 text-purple-800` |
| Docente | Azul | `bg-blue-100 text-blue-800` |
| Coordinador | Verde | `bg-green-100 text-green-800` |
| Alumno | Amarillo | `bg-yellow-100 text-yellow-800` |
| Personal | Gris | `bg-gray-100 text-gray-800` |

---

## 🔒 SEGURIDAD

### **Protecciones Implementadas**:

#### **1. Autenticación**:
- ✅ Solo usuarios autenticados
- ✅ Verificación de sesión en cada request

#### **2. Autorización**:
- ✅ Solo role `admin` puede acceder
- ✅ Verificación en frontend y backend
- ✅ Redirección si no es admin

#### **3. API Endpoints**:
- ✅ Verificación de usuario actual
- ✅ Verificación de rol admin
- ✅ Service Role Key para crear usuarios
- ✅ Validaciones de datos

#### **4. Validaciones**:
- ✅ Email único
- ✅ Contraseña segura (min 6 chars)
- ✅ Datos obligatorios
- ✅ Formato de cédula

---

## 🔧 API ENDPOINTS

### **POST `/api/admin/users/create`**

**Descripción**: Crea un nuevo usuario

**Headers**:
```json
{
  "Content-Type": "application/json"
}
```

**Body**:
```json
{
  "email": "nuevo@ejemplo.com",
  "password": "contraseña123",
  "userData": {
    "nombres": "Juan",
    "apellidos": "Pérez",
    "cedula": "V-12345678",
    "telefono": "0412-1234567",
    "role": "docente",
    "direccion": "Caracas",
    "fecha_nacimiento": "1990-01-01"
  }
}
```

**Response Success** (200):
```json
{
  "success": true,
  "message": "Usuario creado exitosamente",
  "user": {
    "id": "uuid...",
    "email": "nuevo@ejemplo.com",
    "nombres": "Juan",
    ...
  }
}
```

**Response Error** (400/401/403/500):
```json
{
  "error": "Mensaje de error"
}
```

---

## 📊 FLUJO COMPLETO

```
Admin accede a /admin/personal
    ↓
Ve lista de usuarios con stats
    ↓
Puede:
├─→ Buscar usuarios
├─→ Filtrar por rol
├─→ Crear nuevo usuario
│    ├─→ Llena formulario
│    ├─→ Se crea en auth + users
│    └─→ Redirección a lista
├─→ Editar usuario existente
│    ├─→ Modifica datos/rol
│    ├─→ Actualiza en BD
│    └─→ Redirección a lista
└─→ Eliminar usuario
     ├─→ Confirma en modal
     ├─→ Elimina de BD
     └─→ Lista se actualiza
```

---

## 🎨 DISEÑO UI/UX

### **Elementos Visuales**:
- 📊 Cards de estadísticas con icons
- 🎨 Colores según rol (badges)
- 🔍 Búsqueda en tiempo real
- 📱 Responsive (mobile-first)
- ✨ Animaciones suaves
- 🎯 Icons descriptivos

### **Interacciones**:
- ✅ Hover effects en botones
- ✅ Hover en filas de tabla
- ✅ Loading states
- ✅ Toast notifications
- ✅ Modal confirmación
- ✅ Transiciones suaves

---

## 🧪 CÓMO PROBAR

### **Paso 1: Asegúrate de ser Admin**

En Supabase:
```sql
UPDATE users 
SET role = 'admin' 
WHERE email = 'tu-email@ejemplo.com';
```

### **Paso 2: Accede al Módulo**
```
http://localhost:3000/admin/personal
```

### **Paso 3: Crear Usuario de Prueba**

1. Click en "➕ Crear Usuario"
2. Llena el formulario:
   - Cédula: V-11111111
   - Nombres: María
   - Apellidos: González
   - Email: maria@ejemplo.com
   - Contraseña: 123456
   - Rol: Docente
3. Click en "✅ Crear Usuario"
4. Deberías ver el nuevo usuario en la lista

### **Paso 4: Editar Usuario**

1. Click en ✏️ del usuario creado
2. Cambia el rol a "Coordinador"
3. Click en "💾 Guardar Cambios"
4. Verifica que el badge cambió de color

### **Paso 5: Eliminar Usuario**

1. Click en 🗑️
2. Confirma en el modal
3. Usuario desaparece de la lista

---

## 📱 RESPONSIVE

### **Mobile** (<768px):
- ✅ Grid de 1 columna en stats
- ✅ Tabla con scroll horizontal
- ✅ Formulario single column
- ✅ Stack de botones

### **Tablet** (768px-1024px):
- ✅ Grid de 2 columnas en stats
- ✅ Formulario 2 columnas
- ✅ Tabla responsive

### **Desktop** (>1024px):
- ✅ Grid de 4 columnas en stats
- ✅ Tabla full width
- ✅ Formulario optimizado

---

## 🚀 PRÓXIMAS MEJORAS (Sugeridas)

### **Funcionalidades**:
1. 📧 Enviar email de bienvenida al crear usuario
2. 🔑 Resetear contraseña
3. 📥 Exportar lista a Excel/CSV
4. 📊 Gráficas de usuarios por rol
5. 🔍 Búsqueda avanzada con múltiples filtros
6. 📋 Historial de cambios de rol
7. 🔒 Soft delete (archivo de usuarios)
8. 👥 Asignación de permisos granulares
9. 📱 Bulk actions (editar varios a la vez)
10. 🔔 Notificaciones al usuario

### **Seguridad**:
1. 🔐 2FA (autenticación de dos factores)
2. 📝 Audit log (registro de cambios)
3. ⏰ Límite de intentos de login
4. 🔒 Políticas de contraseña más robustas

---

## 📊 ESTRUCTURA DE DATOS

### **Tabla `users`**:

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY REFERENCES auth.users(id),
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(50) DEFAULT 'estudiante',
    nombres VARCHAR(100),
    apellidos VARCHAR(100),
    cedula VARCHAR(20),
    telefono VARCHAR(20),
    direccion TEXT,
    fecha_nacimiento DATE,
    matricula_renovada BOOLEAN DEFAULT false,
    renovacion_aprobada BOOLEAN DEFAULT NULL,
    grado_actual VARCHAR(50),
    seccion_actual VARCHAR(10),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## 🎊 RESUMEN

**Módulo completo de Gestión de Personal** ✅  
**CRUD completo** ✅  
**Sistema de roles** ✅  
**Búsqueda y filtros** ✅  
**Seguridad implementada** ✅  
**UI/UX profesional** ✅  
**Responsive design** ✅  
**Documentación completa** ✅  

---

## 🔗 NAVEGACIÓN

### **Desde el Dashboard**:
```
Dashboard → Admin → Gestión de Personal
```

### **URLs Importantes**:
- Lista: `/admin/personal`
- Crear: `/admin/personal/crear`
- Editar: `/admin/personal/editar/[id]`
- API: `/api/admin/users/create`

---

**¡Todo listo para gestionar personal!** Accede como admin y comienza a administrar usuarios. 🚀✨

