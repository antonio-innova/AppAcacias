# 📖 Guía de Uso - App Acacias

## 🚀 Inicio Rápido

### Para Usuarios Nuevos

1. **Acceder a la aplicación**
   ```
   http://localhost:3000
   ```

2. **Registrarse como nuevo alumno**
   - Click en "Nuevo Alumno (Inscripción)"
   - Completa el wizard de 4 pasos
   - Tu rol inicial será "nuevo_alumno"

3. **Esperar aprobación**
   - Un administrador debe cambiar tu rol
   - Recibirás acceso a los módulos según tu rol

### Para Usuarios Existentes

1. **Iniciar Sesión**
   ```
   http://localhost:3000/login
   ```

2. **Seleccionar tipo de usuario**
   - "Alumno Regular / Representante"
   - "Personal / Administrativo"

3. **Ingresar credenciales**
   - Marca "Recordar mi correo" para autocompletar en el futuro
   - Click en "Iniciar Sesión"

---

## 👤 Navegación del Usuario

### Header Global

El header aparece en todas las páginas (excepto login/register) y contiene:

**Navegación Principal** (barra superior):
- 🏠 **Inicio**: Vista de módulos disponibles
- 🍔 **Cafetín**: Menú y pedidos
- 💰 **Pagos**: Registro de pagos y cobranza
- 📚 **Académico**: Notas y asistencia
- 📢 **Social**: Comunidad y noticias
- ⚙️ **Admin**: Gestión (solo administradores)

**Menú de Usuario** (avatar en la esquina superior derecha):
- 👤 Mi Perfil
- 🔍 Test de Auth (debugging)
- 🚪 Cerrar Sesión

---

## 🎭 Roles y Permisos

### 🔴 Admin
**Puede**:
- ✅ Ver y gestionar todos los usuarios
- ✅ Cambiar roles de usuarios
- ✅ Acceder a todos los módulos
- ✅ Ver todos los pagos
- ✅ Gestionar productos del cafetín
- ✅ Ver información académica de todos

**Páginas exclusivas**:
- `/admin/users`: Gestión de usuarios

### 🟡 Profesor
**Puede**:
- ✅ Ver y registrar notas
- ✅ Ver y registrar asistencia
- ✅ Ver información de todos los alumnos
- ✅ Crear publicaciones sociales
- ✅ Usar el cafetín

**Restricciones**:
- ❌ No puede gestionar usuarios
- ❌ No puede ver todos los pagos

### 🟢 Estudiante
**Puede**:
- ✅ Ver sus propias notas
- ✅ Ver su propia asistencia
- ✅ Registrar pagos
- ✅ Hacer pedidos en el cafetín
- ✅ Ver y crear publicaciones sociales

**Restricciones**:
- ❌ No puede ver información de otros estudiantes
- ❌ No puede gestionar nada administrativo

### 🔵 Representante
**Puede**:
- ✅ Ver notas de sus hijos/representados
- ✅ Ver asistencia de sus hijos/representados
- ✅ Registrar pagos
- ✅ Ver publicaciones sociales

**Restricciones**:
- ❌ No puede usar el cafetín
- ❌ No puede crear publicaciones

### ⚪ Nuevo Alumno
**Puede**:
- ✅ Completar su inscripción
- ✅ Ver su perfil

**Restricciones**:
- ❌ No tiene acceso a otros módulos hasta que un admin cambie su rol

---

## 📚 Módulos Detallados

### 🍔 Cafetín

**Funcionalidad**:
1. **Ver Menú**: Lista de productos disponibles con precios
2. **Agregar al Carrito**: Click en "Agregar"
3. **Ver Carrito**: Muestra en la parte inferior con total
4. **Confirmar Pedido**: Click en "Confirmar Pedido"
5. **Estado del Pedido**: Pendiente → Preparando → Listo → Entregado

**Características**:
- Carrito guardado en localStorage
- Contador de items en el ícono 🛒
- Total actualizado en tiempo real
- Opción de limpiar carrito

**Roles permitidos**: Todos excepto Nuevo Alumno

---

### 💰 Pagos

**Funcionalidad**:
1. **Registrar Pago**:
   - Click en "Registrar Pago"
   - Completar formulario:
     - Monto
     - Método de pago (Transferencia/Pago Móvil)
     - Referencia/Número de comprobante
     - Concepto (Mensualidad, Inscripción, etc.)
   - Adjuntar comprobante (opcional)
   - Enviar

2. **Ver Historial**:
   - Lista de todos tus pagos
   - Estados: Pendiente, Verificado, Rechazado
   - Fecha, monto, método

**Características**:
- Notificación al registrar pago
- Filtrado por estado
- Vista de admin ve todos los pagos

**Roles permitidos**: Estudiante, Representante, Admin

---

### 📚 Académico

**Funcionalidad**:
1. **Ver Notas**:
   - Tab "Notas / Calificaciones"
   - Lista de materias
   - Notas por lapso
   - Observaciones del profesor

2. **Ver Asistencia**:
   - Tab "Asistencia"
   - Fecha, materia, estado
   - Estados: Presente, Ausente, Justificado

**Características**:
- Tabs para alternar entre notas y asistencia
- Badges de color según estado
- Vista filtrada según rol

**Roles permitidos**: Todos los autenticados

---

### 📢 Social

**Funcionalidad**:
1. **Ver Publicaciones**:
   - Feed de publicaciones más recientes
   - Autor, fecha, contenido
   - Imágenes (si hay)
   - Contador de likes

2. **Crear Publicación**:
   - Input en la parte superior
   - "¿Qué está pasando en la escuela?"
   - Click en "Publicar"

**Características**:
- Avatar del autor
- Timestamp relativo
- Likes (visual, funcionalidad pendiente)
- Comentarios (preparado, pendiente)

**Roles permitidos**: Todos excepto Nuevo Alumno

---

### ⚙️ Admin

**Funcionalidad**:
1. **Gestión de Usuarios**:
   - Lista completa de usuarios
   - Ver nombre, email, rol actual
   - Cambiar rol desde dropdown
   - Actualización inmediata

**Características**:
- Tabla con todos los usuarios
- Select para cambiar roles
- Notificación al actualizar

**Roles permitidos**: Solo Admin

---

### 👤 Mi Perfil

**Funcionalidad**:
1. **Ver Información**:
   - Avatar
   - Nombre completo
   - Email
   - Rol
   - Fecha de registro

2. **Editar Perfil**:
   - Click en "Editar Perfil"
   - Cambiar nombre completo
   - Guardar cambios

3. **Seguridad**:
   - Cambiar contraseña (preparado)

**Características**:
- Sidebar con avatar grande
- Badge de rol con color
- Estadísticas de cuenta
- Panel especial para admins

**Roles permitidos**: Todos

---

## 🔐 Seguridad y Privacidad

### Datos Personales
- ✅ Cada usuario solo ve su información
- ✅ Profesores y admins ven información según permisos
- ✅ RLS (Row Level Security) habilitado en todas las tablas

### Sesiones
- ✅ JWT tokens con expiración
- ✅ Refresh automático de tokens
- ✅ Logout limpia completamente la sesión
- ✅ Cookies HttpOnly para mayor seguridad

### Archivos
- ✅ Documentos en bucket privado
- ✅ URLs firmadas con expiración
- ✅ Validación de tipos de archivo
- ✅ Límite de tamaño (10MB)

---

## 🐛 Resolución de Problemas Comunes

### No puedo hacer login
1. ✅ Verifica que tus credenciales sean correctas
2. ✅ Verifica que el usuario exista en Supabase
3. ✅ Ve a `/test-auth` para diagnosticar
4. ✅ Limpia cookies del navegador
5. ✅ Revisa `SOLUCION_BUCLE_LOGIN.md`

### No veo el módulo de Admin
- Solo los usuarios con rol "admin" ven este módulo
- Contacta a un administrador para cambiar tu rol

### Mi carrito del cafetín se borró
- El carrito se guarda en localStorage del navegador
- Si cambias de dispositivo o navegador, el carrito no se transfiere
- Solución: Confirma el pedido antes de cambiar de dispositivo

### No puedo subir archivos
- Verifica que el archivo sea PDF, JPG o PNG
- Verifica que sea menor a 10MB
- Verifica que tengas permisos

### Las notas no aparecen
- Primero verifica que las tablas académicas existan en la BD
- Ejecuta el SQL en `db/migrations/002_academic.sql` (si existe)
- Contacta a tu profesor o administrador

---

## 💡 Tips y Trucos

### Para Usuarios

1. **Marca "Recordar mi correo"** para login más rápido
2. **Usa el header** para navegación rápida entre módulos
3. **Revisa tu perfil** regularmente para mantener información actualizada
4. **El carrito se guarda** automáticamente en el cafetín
5. **Los badges de color** indican el estado (verde=bueno, rojo=atención)

### Para Administradores

1. **Página `/test-auth`** es útil para diagnosticar problemas de usuarios
2. **Cambios de rol** son inmediatos
3. **Script `npm run check`** valida la configuración
4. **Logs del navegador** (F12) muestran errores detallados
5. **Revisa Supabase Dashboard** para ver datos raw

### Para Desarrolladores

1. **Hook `useAuth`** para obtener usuario actual en cualquier componente
2. **Hook `useRequireAuth`** para proteger páginas por rol
3. **`withRoleProtection`** para proteger API routes
4. **Middleware** maneja protección global de rutas
5. **Toast component** para notificaciones consistentes

---

## 📱 Uso Móvil (Capacitor)

### En Desarrollo
```bash
# Configurar server URL
# Edita capacitor.config.json:
{
  "server": {
    "url": "http://localhost:3000",
    "cleartext": true
  }
}

# Sincronizar
npm run sync

# Abrir en Android Studio / Xcode
npx cap open android
npx cap open ios
```

### En Producción
```bash
# Build de producción
npm run build

# Copiar a carpeta public
npm run export

# Sincronizar
npm run sync

# Construir APK/IPA
# (desde Android Studio o Xcode)
```

---

## 🎓 Recursos Adicionales

### Documentación
- 📖 `README.md`: Configuración inicial
- 🔧 `SOLUCION_BUCLE_LOGIN.md`: Problemas de autenticación
- ✨ `NUEVAS_FUNCIONALIDADES.md`: Características recientes
- 📝 `GUIA_DE_USO.md`: Este documento

### Herramientas de Debug
- 🔍 `/test-auth`: Estado de autenticación
- ⚙️ `npm run check`: Validar configuración
- 🌐 Supabase Dashboard: Ver datos
- 🛠️ Browser DevTools: Console y Network

### Soporte
- 💬 Issues en el repositorio
- 📧 Contactar al administrador del sistema
- 📚 Documentación de Supabase
- 📘 Documentación de Next.js

---

## 🎯 Próximos Pasos

### Para Nuevos Usuarios
1. ✅ Completa tu perfil
2. ✅ Explora cada módulo
3. ✅ Familiarízate con la navegación
4. ✅ Configura "Recordar mi correo"

### Para Administradores
1. ✅ Revisa y actualiza roles de usuarios
2. ✅ Verifica que las tablas académicas existan
3. ✅ Configura productos del cafetín
4. ✅ Monitorea pagos pendientes

### Para Desarrolladores
1. ✅ Completa las funcionalidades pendientes (ver TODO)
2. ✅ Implementa cambio de avatar
3. ✅ Implementa recuperación de contraseña
4. ✅ Agrega tests unitarios
5. ✅ Optimiza performance

---

**¿Preguntas?** Revisa la documentación o contacta al equipo de desarrollo.

¡Bienvenido a Las Acacias! 🏫✨


