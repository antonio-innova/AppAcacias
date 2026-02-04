# 🚨 DIAGNÓSTICO: Problema de Datos y Menú

## 🔍 PROBLEMAS IDENTIFICADOS

### 1. **Menú Hamburguesa NO Aparece**
- El botón 🍔 existe pero el Drawer no se renderiza
- Posible conflicto de z-index o estado

### 2. **Datos NO Cargan en Ninguna Página**
- Cafetín: "No hay productos disponibles"
- Inscripciones: "Cargando datos..." infinito
- Red Social: "Sin publicaciones"
- Todas las páginas están vacías

### 3. **Autenticación Funciona Pero Datos No**
- Debug muestra: User ID, Email, Role = admin ✅
- Pero las consultas a BD fallan ❌

## 🛠️ SOLUCIONES INMEDIATAS

### **PASO 1: Verificar Conexión a Base de Datos**

Crear endpoint de diagnóstico:

```typescript
// app/api/debug/database/route.ts
export async function GET() {
    try {
        // Test Supabase
        const { data: profiles, error: supabaseError } = await supabase
            .from('profiles')
            .select('count')
            .limit(1);

        // Test MongoDB  
        const mongoClient = await connectToMongoDB();
        const mongoTest = await mongoClient.db('test').collection('test').findOne({});

        return Response.json({
            supabase: {
                connected: !supabaseError,
                error: supabaseError?.message,
                profilesCount: profiles?.length || 0
            },
            mongodb: {
                connected: !!mongoClient,
                testData: !!mongoTest
            }
        });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
}
```

### **PASO 2: Arreglar Menú Hamburguesa**

El problema está en el z-index del Drawer:

```typescript
// components/layout/Drawer.tsx - línea 87
<aside className={`
    fixed top-0 left-0 h-full w-72 bg-white shadow-2xl z-[9999]  // ← Cambiar z-50 a z-[9999]
    transform transition-transform duration-300 ease-in-out
    ${isOpen ? 'translate-x-0' : '-translate-x-full'}
    flex flex-col
`}>
```

### **PASO 3: Forzar Recarga de Datos**

Agregar botón de "Recargar Datos" en cada página:

```typescript
const handleForceReload = async () => {
    console.log('🔄 Forzando recarga de datos...');
    setLoading(true);
    try {
        await fetchData(); // Función específica de cada página
    } catch (error) {
        console.error('❌ Error al recargar:', error);
    } finally {
        setLoading(false);
    }
};
```

### **PASO 4: Verificar Variables de Entorno**

Verificar que estas variables estén configuradas:

```bash
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
MONGODB_URI=
```

## 🚀 IMPLEMENTACIÓN RÁPIDA

### 1. **Crear Página de Diagnóstico**
- `/debug/database` - Para verificar conexiones
- `/debug/auth` - Para verificar autenticación  
- `/debug/data` - Para probar consultas

### 2. **Agregar Logs de Debug**
```typescript
console.log('🔍 Fetching data from:', tableName);
console.log('🔍 Query params:', params);
console.log('🔍 Response:', data);
console.log('❌ Error:', error);
```

### 3. **Implementar Fallbacks**
```typescript
// Si Supabase falla, usar datos mock
const fallbackData = [
    { id: 1, nombre: "Producto Test", precio: 10.00 }
];

if (error || !data) {
    console.warn('⚠️ Usando datos de fallback');
    setProductos(fallbackData);
}
```

## 🎯 PRIORIDADES

1. **CRÍTICO**: Arreglar menú hamburguesa (z-index)
2. **CRÍTICO**: Verificar conexión a BD
3. **ALTO**: Agregar logs de debug
4. **MEDIO**: Implementar fallbacks

## 🔧 COMANDOS PARA PROBAR

```bash
# Verificar servidor
curl http://localhost:3000/api/health

# Verificar BD
curl http://localhost:3000/api/debug/database

# Verificar productos
curl http://localhost:3000/api/cafetin/products
```

## ⚡ SOLUCIÓN TEMPORAL

Si nada funciona, crear datos mock:

```typescript
// lib/mockData.ts
export const mockProductos = [
    { id: '1', nombre: 'Arepa', precio: 2.50, disponible: true },
    { id: '2', nombre: 'Empanada', precio: 1.50, disponible: true },
];

export const mockPosts = [
    { id: '1', contenido: 'Post de prueba', autor: 'Admin', fecha: new Date() }
];
```

Usar en páginas mientras se arregla la BD:

```typescript
useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
        setProductos(mockProductos);
        setLoading(false);
    } else {
        fetchProductos();
    }
}, []);
```

