# 🍔 Instrucciones de Setup - Módulo Cafetín

## 📋 Pasos para Crear las Tablas

### 1. Abrir Supabase SQL Editor

1. Ve a tu proyecto en Supabase: `https://supabase.com/dashboard/project/xdahffwuzptbphfbykza`
2. En el menú lateral, haz clic en **"SQL Editor"**
3. Haz clic en **"New query"**

### 2. Ejecutar el Script SQL

1. Abre el archivo `scripts/setup-cafetin-completo.sql` de este proyecto
2. Copia todo el contenido del archivo
3. Pégalo en el editor SQL de Supabase
4. Haz clic en **"Run"** o presiona `Ctrl + Enter`

### 3. Verificar las Tablas Creadas

Ejecuta esta consulta para verificar que las tablas se crearon correctamente:

```sql
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public' 
AND (table_name LIKE '%cafetin%' OR table_name LIKE '%pedido%')
ORDER BY table_name;
```

Deberías ver:
- ✅ `productos_cafetin`
- ✅ `pedidos_cafetin`
- ✅ `items_pedido`
- ✅ `historial_estado_pedido`

### 4. Verificar Datos de Ejemplo

El script incluye productos de ejemplo. Para verificar:

```sql
SELECT * FROM public.productos_cafetin;
```

Deberías ver 9 productos de ejemplo (sandwiches, jugos, ensaladas, etc.)

---

## 📊 Estructura de las Tablas

### **productos_cafetin**
| Columna | Tipo | Descripción |
|---------|------|-------------|
| id | UUID | Identificador único |
| nombre | TEXT | Nombre del producto |
| descripcion | TEXT | Descripción del producto |
| precio | DECIMAL(10,2) | Precio en dólares |
| categoria | TEXT | platos, bebidas, snacks, postres |
| disponible | BOOLEAN | Si está disponible o no |
| imagen_url | TEXT | URL o base64 de la imagen |
| stock | INTEGER | Cantidad en inventario |
| created_at | TIMESTAMPTZ | Fecha de creación |
| updated_at | TIMESTAMPTZ | Fecha de actualización |

### **pedidos_cafetin**
| Columna | Tipo | Descripción |
|---------|------|-------------|
| id | UUID | Identificador único |
| alumno_id | UUID | ID del estudiante que hizo el pedido |
| total | DECIMAL(10,2) | Total del pedido |
| estado | TEXT | pendiente, preparando, listo, entregado, cancelado |
| metodo_pago | TEXT | pago_movil, efectivo, transferencia |
| referencia_pago | TEXT | Número de referencia del pago |
| banco | TEXT | Banco usado para el pago |
| telefono_pago | TEXT | Teléfono del pago móvil |
| fecha_pago | DATE | Fecha del pago |
| aprobado_por_padre | BOOLEAN | Si el padre aprobó el pedido |
| padre_id | UUID | ID del padre/representante |
| fecha_pedido | TIMESTAMPTZ | Fecha del pedido |
| updated_at | TIMESTAMPTZ | Última actualización |

### **items_pedido**
| Columna | Tipo | Descripción |
|---------|------|-------------|
| id | UUID | Identificador único |
| pedido_id | UUID | ID del pedido |
| producto_id | UUID | ID del producto |
| cantidad | INTEGER | Cantidad solicitada |
| precio_unitario | DECIMAL(10,2) | Precio unitario |
| subtotal | DECIMAL(10,2) | Subtotal (cantidad × precio) |
| created_at | TIMESTAMPTZ | Fecha de creación |

### **historial_estado_pedido**
| Columna | Tipo | Descripción |
|---------|------|-------------|
| id | UUID | Identificador único |
| pedido_id | UUID | ID del pedido |
| estado_anterior | TEXT | Estado previo |
| estado_nuevo | TEXT | Nuevo estado |
| cambiado_por | UUID | Usuario que cambió el estado |
| fecha_cambio | TIMESTAMPTZ | Fecha del cambio |
| notas | TEXT | Notas adicionales |

---

## 🔒 Seguridad (RLS)

Las políticas de Row Level Security están configuradas para:

✅ **Estudiantes:**
- Ver productos disponibles
- Crear sus propios pedidos
- Ver solo sus propios pedidos

✅ **Personal/Admin:**
- Ver y gestionar todos los productos
- Ver y actualizar todos los pedidos
- Ver historial completo

✅ **Padres:**
- Ver pedidos de sus hijos
- Aprobar/rechazar pedidos de sus hijos

---

## 🚀 Funcionalidades Implementadas

### 👨‍🎓 Para Estudiantes:
- ✅ `/cafetin` - Ver menú y agregar al carrito
- ✅ `/cafetin/carrito` - Ver carrito y proceder al pago
- ✅ `/cafetin/mis-pedidos` - Ver historial de pedidos

### 👨‍🍳 Para Administradores:
- ✅ `/cafetin/admin/pedidos` - Gestor de Compras (pedidos activos)
- ✅ `/cafetin/admin/pedidos/[id]` - Detalle y cambio de estado
- ✅ `/cafetin/admin/inventario` - Gestor de Inventario
- ✅ `/cafetin/admin/producto/nuevo` - Añadir producto
- ✅ `/cafetin/admin/historial` - Historial completo

### 🎨 Características:
- ✅ Diseño fiel a Figma
- ✅ Imágenes en base64
- ✅ Pago móvil con formulario completo
- ✅ Modal de confirmación con check verde
- ✅ Bottom navigation en todas las páginas
- ✅ Filtros por categoría y estado
- ✅ Buscadores
- ✅ Persistencia del carrito en localStorage

---

## ⚠️ Notas Importantes

1. **Imágenes en Base64**: Los productos pueden tener imágenes en formato base64 o URL
2. **Stock**: Se añadió campo `stock` para gestión de inventario (opcional)
3. **Trigger Automático**: Los cambios de estado se registran automáticamente en el historial
4. **Actualización Automática**: El campo `updated_at` se actualiza automáticamente

---

## 🧪 Pruebas

Después de ejecutar el script, puedes probar:

1. **Como Estudiante:**
   - Navega a `/cafetin`
   - Agrega productos al carrito
   - Ve al carrito y procede al pago
   - Verifica tu pedido en "Mis Pedidos"

2. **Como Admin:**
   - Ve a "Gestor de Compras" desde el hamburger menu
   - Verás los pedidos activos
   - Haz clic en un pedido para ver detalles
   - Cambia el estado del pedido
   - Ve al "Gestor de Inventario"
   - Agrega un nuevo producto

---

## 📞 Soporte

Si encuentras algún error al ejecutar el script:
1. Verifica que tienes permisos de admin en Supabase
2. Revisa si las tablas ya existen (puedes borrarlas primero si es necesario)
3. Revisa los logs de error en Supabase para más detalles

