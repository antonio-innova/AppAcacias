# 🎯 Cómo Ver la Nueva Pantalla de Selección

## ⚠️ IMPORTANTE - SI NO VES LA PANTALLA WELCOME

### **Paso 1: Cierra Sesión**

Si ya iniciaste sesión anteriormente, el middleware te redirige directamente al dashboard. Necesitas cerrar sesión primero:

1. Ve a: `http://localhost:3000/`
2. Si estás autenticado, verás el dashboard
3. Click en tu avatar (arriba a la derecha)
4. Click en "Cerrar Sesión"

### **Paso 2: Accede a la Pantalla de Bienvenida**

Después de cerrar sesión, accede a cualquiera de estas URLs:

```
http://localhost:3000/
```

O directamente:

```
http://localhost:3000/welcome
```

### **Paso 3: Forzar Recarga (si es necesario)**

Si aún ves la página antigua, haz:

- **Windows**: `Ctrl + Shift + R` o `Ctrl + F5`
- **Mac**: `Cmd + Shift + R`

Esto forzará una recarga completa sin caché.

---

## 🔍 SOLUCIÓN RÁPIDA - CREAR USUARIO DE PRUEBA

Si no tienes un usuario y no puedes cerrar sesión, accede directamente a:

```
http://localhost:3000/welcome
```

Esto te mostrará la pantalla de selección directamente.

---

## 📱 ESTRUCTURA DE URLS

### **Pantalla de Bienvenida**:
```
http://localhost:3000/welcome
```

Desde aquí puedes elegir:

### **1. Alumno Regular**:
```
http://localhost:3000/login?type=alumno
```

### **2. Nuevo Ingreso**:
```
http://localhost:3000/register
```

### **3. Personal del Instituto**:
```
http://localhost:3000/login?type=personal
```

---

## 🐛 SI AÚN NO FUNCIONA

### **Opción 1: Borrar Cookies y Caché**

1. Abre DevTools (`F12`)
2. Ve a la pestaña "Application" o "Almacenamiento"
3. En "Cookies", elimina todas las cookies de localhost:3000
4. En "Local Storage", elimina todo
5. Recarga la página

### **Opción 2: Ventana de Incógnito**

1. Abre una ventana de incógnito/privada
2. Ve a `http://localhost:3000/welcome`
3. Deberías ver la pantalla de selección

### **Opción 3: Reiniciar el Servidor**

En el terminal, presiona:
```
Ctrl + C
```

Luego ejecuta:
```
npm run dev
```

Espera a que diga "✓ Ready" y vuelve a acceder.

---

## ✅ LO QUE DEBERÍAS VER

Cuando accedas correctamente a `/welcome`, deberías ver:

```
┌────────────────────────────────────┐
│                                    │
│            🏫                      │
│     Bienvenido a Las Acacias      │
│   Selecciona tu tipo de ingreso   │
│                                    │
│  ┌──────────────────────────┐    │
│  │  🎓  Alumno Regular    →  │    │
│  │  Selecciona esta opción...│    │
│  └──────────────────────────┘    │
│                                    │
│  ┌──────────────────────────┐    │
│  │  👤  Nuevo Ingreso      →  │    │
│  │  Preinscripción para...   │    │
│  └──────────────────────────┘    │
│                                    │
│  ┌──────────────────────────┐    │
│  │  👨‍🏫  Personal...       →  │    │
│  │  Docentes y administ...   │    │
│  └──────────────────────────┘    │
│                                    │
│  ¿Necesitas ayuda?                │
│  Contáctanos aquí                 │
└────────────────────────────────────┘
```

---

## 🎨 CARACTERÍSTICAS

- Fondo con gradiente mostaza-amarillo
- 3 cards con colores distintivos
- Efectos hover suaves
- Icons grandes y claros
- Transiciones animadas

---

## 📞 SI NADA FUNCIONA

Avísame y puedo:

1. Verificar el servidor
2. Revisar los logs
3. Hacer un reinicio completo
4. Crear una ruta de diagnóstico

---

**URL Directa para Probar**:
```
http://localhost:3000/welcome
```

¡Copia y pega esta URL en tu navegador! 🚀

