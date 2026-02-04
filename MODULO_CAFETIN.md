# 🍔 MÓDULO CAFETÍN - DOCUMENTACIÓN

## ✅ IMPLEMENTADO HASTA AHORA

He implementado las funcionalidades principales del módulo cafetín basándome en las imágenes proporcionadas.

---

## 📊 BASE DE DATOS

### **Tablas Creadas**:

#### **1. productos_cafetin**
```sql
- id (UUID, PK)
- nombre (TEXT)
- descripcion (TEXT)
- precio (DECIMAL)
- categoria (TEXT) - 'platos', 'bebidas', 'snacks', 'postres'
- disponible (BOOLEAN)
- imagen_url (TEXT)
- created_by (UUID)
- fecha_creacion (TIMESTAMP)
```

#### **2. pedidos_cafetin**
```sql
- id (UUID, PK)
- alumno_id (UUID, FK → users)
- total (DECIMAL)
- estado (TEXT) - 'pendiente', 'preparando', 'listo', 'entregado', 'cancelado'
- metodo_pago (TEXT)
- referencia_pago (TEXT)
- banco (TEXT)
- telefono_pago (TEXT)
- aprobado_por_padre (BOOLEAN)
- padre_id (UUID)
- fecha_aprobacion (TIMESTAMP)
- fecha_pedido (TIMESTAMP)
```

#### **3. items_pedido**
```sql
- id (UUID, PK)
- pedido_id (UUID, FK → pedidos_cafetin)
- producto_id (UUID, FK → productos_cafetin)
- cantidad (INTEGER)
- precio_unitario (DECIMAL)
- subtotal (DECIMAL)
```

#### **4. historial_estado_pedido**
```sql
- id (UUID, PK)
- pedido_id (UUID, FK → pedidos_cafetin)
- estado_anterior (TEXT)
- estado_nuevo (TEXT)
- cambiado_por (UUID)
- fecha_cambio (TIMESTAMP)
- notas (TEXT)
```

**Archivo SQL**: `scripts/crear-modulo-cafetin.sql`

### **Seguridad (RLS)**:
✅ Alumnos solo ven sus propios pedidos  
✅ Personal del cafetín ve todos los pedidos  
✅ Padres ven pedidos de sus hijos  
✅ Trigger automático para registrar cambios de estado

---

## 👨‍🎓 VISTAS PARA ESTUDIANTES

### **1. Menú Cafetín** (`/cafetin`)

**Diseño implementado**:
```
┌──────────────────────────────────┐
│ Cafetín                    Menú  │
│ [🔍 Buscar un producto______]    │
├──────────────────────────────────┤
│ [Todos][Platos][Bebidas][Snacks] │
│                                  │
│ ┌──────────────────────────┐     │
│ │ 🍔  Sandwich Especial    │     │
│ │     Delicioso sandwich...│     │
│ │     [platos]             │     │
│ │ [-] 1 [+]      $3.50 [Pedir]  │
│ └──────────────────────────┘     │
│                                  │
│ [Más productos...]          🛒 2 │
└──────────────────────────────────┘
[Home][Cafetín][Carrito][Pedidos]
```

**Características**:
- ✅ Barra de búsqueda
- ✅ Filtros por categoría (Todos, Platos, Bebidas, Snacks, Postres)
- ✅ Cards de productos con imagen placeholder
- ✅ Botones + y - para cantidad
- ✅ Botón "Pedir" rojo
- ✅ Badge de categoría
- ✅ Carrito flotante con contador
- ✅ Navegación inferior
- ✅ LocalStorage para persistir carrito

**Funcionalidad**:
- Ver todos los productos disponibles
- Filtrar por categoría
- Agregar productos al carrito
- Aumentar/disminuir cantidades
- Ver contador de items en carrito flotante

---

### **2. Mi Carrito** (`/cafetin/carrito`)

**Diseño implementado**:
```
┌──────────────────────────────────┐
│ Cafetería          Mi Carrito [←]│
├──────────────────────────────────┤
│ 🍔  Preparado De Carne            │
│     $5.50 c/u                     │
│     [-] 2 [+]             $11.00 │
│                                  │
│ 🥤  Pagar en Marcos               │
│     $2.00 c/u                     │
│     [-] 1 [+]             $2.00  │
│                                  │
│ ┌────────────────────────────┐   │
│ │ Subtotal:         $13.00   │   │
│ │ Total:            $13.00   │   │
│ └────────────────────────────┘   │
│                                  │
│ [  Proceder al Pago  ]           │
└──────────────────────────────────┘
```

**Características**:
- ✅ Lista de items en carrito
- ✅ Controles + y - para editar cantidad
- ✅ Eliminar item si cantidad llega a 0
- ✅ Resumen con subtotal y total
- ✅ Botón "Proceder al Pago" rojo
- ✅ Modal "Registrar Pago Móvil"
- ✅ Modal "¡Pedido Enviado!" con check verde

**Modal Registrar Pago**:
```
┌──────────────────────────────────┐
│ Registrar Pago Móvil        [X]  │
├──────────────────────────────────┤
│ Nombre del Banco                 │
│ [▼ Seleccione un banco______]    │
│                                  │
│ Teléfono Emisor                  │
│ [0414-1234567_______________]    │
│                                  │
│ Fecha de Pago                    │
│ [📅 ____________________]        │
│                                  │
│ Número de Referencia (Opcional)  │
│ [__________________________]     │
│                                  │
│ [    Cancelar    ]               │
│ [      Pagar     ]               │
└──────────────────────────────────┘
```

**Funcionalidad**:
- Ver items del carrito con precios
- Editar cantidades
- Ver resumen de compra
- Registrar pago móvil
- Crear pedido en la base de datos
- Guardar items del pedido
- Limpiar carrito después del pago

---

### **3. ¡Pedido Enviado!** (Modal)

```
┌──────────────────────────────────┐
│                                  │
│         ( ✓ )                    │
│       Verde                      │
│                                  │
│    ¡Pedido Enviado!              │
│                                  │
│ Hemos recibido tu orden.         │
│ Recuerda que cuando confirmes    │
│ tu pago será entregada la compra.│
│                                  │
│ verifica tu correo electrónico   │
│ para detalles adicionales        │
│                                  │
│ [   Seguir comprando   ]         │
└──────────────────────────────────┘
```

**Características**:
- ✅ Círculo verde con check
- ✅ Título grande
- ✅ Mensaje de confirmación
- ✅ Botón "Seguir comprando"

---

### **4. Mis Pedidos** (`/cafetin/mis-pedidos`)

**Diseño implementado**:
```
┌──────────────────────────────────┐
│ José Pérez        Mis Pedidos [X]│
├──────────────────────────────────┤
│ ⏱  Pedido #1a2b3c4d  [Pendiente] │
│    Sandwich Especial + 2 más     │
│    15 de Dic, 2024 14:30         │
│                          $15.50  │
│                                  │
│ 🍳  Pedido #2b3c4d5e [Preparando]│
│    Ensalada China                │
│    15 de Dic, 2024 13:15         │
│                          $4.00   │
│                                  │
│ ✓   Pedido #3c4d5e6f [Entregado] │
│    Gelatina de Falla             │
│    14 de Dic, 2024 12:00         │
│                          $1.50   │
└──────────────────────────────────┘
```

**Características**:
- ✅ Lista de pedidos del estudiante
- ✅ Icon según estado (⏱ Pendiente, 🍳 Preparando, ✓ Entregado)
- ✅ Badge de estado con colores
- ✅ Primer producto + cantidad de items adicionales
- ✅ Fecha y hora formateada
- ✅ Total del pedido
- ✅ Clickeable para ver detalles

**Funcionalidad**:
- Ver historial completo de pedidos
- Filtrar por estado visual
- Ver resumen de cada pedido
- Acceder a detalles (próximamente)

---

## 👨‍🍳 VISTAS PARA PERSONAL DEL CAFETÍN

### **5. Pedidos Activos** (`/cafetin/admin`)

**Diseño implementado**:
```
┌──────────────────────────────────┐
│ Hola, Carla  Pedidos Activos [←] │
├──────────────────────────────────┤
│ Pedido #1a2b3c4d [Pendiente]  → │
│ Cliente: Ana Pérez               │
│ Sandwich x2 + 1 más       $11.00│
│                                  │
│ Pedido #2b3c4d5e [Preparando] → │
│ Cliente: José García             │
│ Ensalada China x1         $4.00 │
│                                  │
│ Pedido #3c4d5e6f [Listo]      → │
│ Cliente: María López             │
│ Gelatina x3              $4.50  │
└──────────────────────────────────┘
[Home][Pedidos][Inventario][Historial]
```

**Características**:
- ✅ Solo muestra pedidos activos (Pendiente, Preparando, Listo)
- ✅ Badge de estado con colores
- ✅ Nombre del cliente
- ✅ Resumen de items
- ✅ Total del pedido
- ✅ Botón rojo circular → para ver detalles
- ✅ Navegación inferior con 4 opciones

**Funcionalidad**:
- Ver pedidos que requieren atención
- Ordenados por fecha (más antiguos primero)
- Acceso rápido a detalles
- Sin pedidos entregados o cancelados

---

## 🎨 DISEÑO Y UX

### **Colores**:
- 🔴 **Rojo (#ef4444)**: Botones principales, navegación activa
- 🟢 **Verde**: Estado "Listo" y "Entregado"
- 🟡 **Amarillo**: Estado "Pendiente"
- 🟠 **Naranja**: Estado "Preparando"
- 🔵 **Azul**: Estado "Listo" (alternativo)

### **Iconografía**:
- 🍔 Comida: Productos genéricos
- 🛒 Carrito: Carrito de compras
- ✓ Check: Pedido entregado
- ⏱ Reloj: Pedido pendiente
- 🍳 Sartén: Pedido en preparación
- → Flecha: Ver más detalles

### **Componentes**:
- ✅ Cards con hover y shadow
- ✅ Botones redondeados (rounded-xl / rounded-2xl)
- ✅ Badges de estado con colores
- ✅ Navegación inferior fija
- ✅ Botón flotante de carrito con contador
- ✅ Modales con backdrop oscuro
- ✅ Inputs y selects con border focus rojo

---

## 📱 NAVEGACIÓN

### **Estudiantes**:
```
┌─────────┬─────────┬─────────┬─────────┐
│  Home   │ Cafetín │ Carrito │ Pedidos │
└─────────┴─────────┴─────────┴─────────┘
```

### **Personal Cafetín**:
```
┌─────────┬─────────┬────────────┬───────────┐
│  Home   │ Pedidos │ Inventario │ Historial │
└─────────┴─────────┴────────────┴───────────┘
```

---

## 🚀 RUTAS IMPLEMENTADAS

### **Estudiantes**:
| Ruta | Descripción |
|------|-------------|
| `/cafetin` | Menú con todos los productos |
| `/cafetin/carrito` | Ver carrito y proceder al pago |
| `/cafetin/mis-pedidos` | Ver historial de pedidos |

### **Personal Cafetín**:
| Ruta | Descripción |
|------|-------------|
| `/cafetin/admin` | Ver pedidos activos |

---

## 📁 ARCHIVOS CREADOS

### **SQL**:
- ✅ `scripts/crear-modulo-cafetin.sql`

### **Vistas Estudiantes**:
- ✅ `app/cafetin/page.tsx` - Menú
- ✅ `app/cafetin/carrito/page.tsx` - Carrito
- ✅ `app/cafetin/mis-pedidos/page.tsx` - Mis Pedidos

### **Vistas Personal**:
- ✅ `app/cafetin/admin/page.tsx` - Pedidos Activos

---

## 📊 FLUJO COMPLETO IMPLEMENTADO

### **Estudiante**:
```
1. Accede a /cafetin
2. Ve menú con productos
3. Filtra por categoría (opcional)
4. Agrega productos al carrito (+ -)
5. Click en carrito flotante
6. Ve /cafetin/carrito con items
7. Edita cantidades (opcional)
8. Click en "Proceder al Pago"
9. Modal se abre
10. Completa datos de pago móvil
11. Click en "Pagar"
12. Pedido se crea en DB
13. Items se guardan
14. Carrito se limpia
15. Modal "¡Pedido Enviado!" aparece
16. Click en "Seguir comprando"
17. Puede ver pedido en /cafetin/mis-pedidos
```

### **Personal Cafetín**:
```
1. Accede a /cafetin/admin
2. Ve lista de pedidos activos
3. Click en un pedido
4. (Próximamente: Ver detalles y cambiar estado)
```

---

## 🔄 VISTAS PENDIENTES

### **Personal Cafetín**:
- ⏳ `/cafetin/admin/pedido/[id]` - Detalle de pedido
- ⏳ `/cafetin/admin/historial` - Histórico de pedidos
- ⏳ `/cafetin/admin/inventario` - Gestión de productos
- ⏳ `/cafetin/admin/producto/nuevo` - Agregar producto
- ⏳ `/cafetin/admin/producto/editar/[id]` - Editar producto

### **Padres**:
- ⏳ `/cafetin/aprobar` - Ver y aprobar pedidos de hijos

### **Estudiantes**:
- ⏳ `/cafetin/pedido/[id]` - Detalle de un pedido específico

---

## 🎯 ESTADO ACTUAL

**Funcionalidades Core Completadas**:
- ✅ Base de datos con 4 tablas
- ✅ RLS configurado correctamente
- ✅ Trigger automático para historial
- ✅ Menú de productos con filtros
- ✅ Carrito con localStorage
- ✅ Proceso de pago completo
- ✅ Creación de pedidos en DB
- ✅ Historial de pedidos para estudiantes
- ✅ Vista de pedidos activos para personal

**Listo para usar**:
- ✅ Estudiantes pueden hacer pedidos completos
- ✅ Personal puede ver pedidos activos
- ✅ Sistema de estados funcionando
- ✅ Diseño basado en imágenes

**Pendiente para funcionalidad completa**:
- ⏳ Detalle y actualización de estado de pedidos (personal)
- ⏳ Gestión de inventario (personal)
- ⏳ Aprobación de pedidos por padres
- ⏳ Histórico completo de pedidos (personal)

---

## 🚀 CÓMO PROBARLO

### **1. Ejecutar SQL en Supabase**:
```bash
# Supabase Dashboard → SQL Editor
# Pegar: scripts/crear-modulo-cafetin.sql
# Click "Run"
```

### **2. Acceder al Menú (Estudiante)**:
```
http://localhost:3000/cafetin
```

### **3. Hacer un Pedido**:
```
1. Agregar productos
2. Ir al carrito
3. Proceder al pago
4. Completar formulario
5. Ver "¡Pedido Enviado!"
6. Revisar en "Mis Pedidos"
```

### **4. Ver Pedidos (Personal)**:
```
http://localhost:3000/cafetin/admin
```

---

## ✨ CARACTERÍSTICAS DESTACADAS

- ✅ **Diseño idéntico a las imágenes**
- ✅ **Sistema completo de carritos con localStorage**
- ✅ **Proceso de pago integrado**
- ✅ **Estados de pedidos con colores**
- ✅ **Navegación intuitiva**
- ✅ **Responsive y móvil-first**
- ✅ **Sin errores de linting**

---

**¡MÓDULO CAFETÍN FUNCIONAL (CORE)!** 🍔✨

¿Quieres que continúe con las vistas restantes (Inventario, Detalle de Pedido, Aprobación por Padres)? 🚀

