# 📚 Módulo de Notas - Diseño Basado en Imágenes

## ✅ IMPLEMENTADO

He rediseñado completamente el módulo de notas basándome en las imágenes que compartiste, replicando el diseño exacto.

---

## 🎨 VISTA DE NOTAS PARA ALUMNOS

**URL**: `/notas`

### **Diseño Implementado**:

```
┌────────────────────────────────────────┐
│ Mis Notas                              │
│ Hola, [Nombre del Alumno]          [X] │
├────────────────────────────────────────┤
│                                        │
│        Promedio General                │
│                                        │
│         8.7 / 10                       │
│                                        │
│    Actualizado al [fecha]              │
│                                        │
├────────────────────────────────────────┤
│ CALIFICACIONES POR EXÁMEN              │
│                                        │
│ [Lapso 1] [Lapso 2] [Lapso 3]         │
│                                        │
├────────────────────────────────────────┤
│ ✓  Matemáticas           18.5 →        │
│    Calificado el...       /20          │
│                                        │
│ ✓  Lengua y Literatura   17.2 →        │
│    Calificado el...       /20          │
│                                        │
│                                    [?] │
└────────────────────────────────────────┘
```

### **Características**:

#### **Header**:
- "Hola, [Nombre]" personalizado
- Botón X para cerrar
- Background blanco con borde inferior

#### **Promedio General** (Card destacado):
- Número grande (6xl) en color primary
- "/ 10" o "/ 20" en gris
- Fecha de actualización
- Centrado y prominente

#### **Selector de Lapsos**:
- 3 botones grandes: Lapso 1, 2, 3
- Botón activo: fondo primary, texto blanco, shadow
- Botones inactivos: fondo blanco, borde gris
- Transiciones suaves

#### **Lista de Calificaciones**:
Cada card muestra:
- ✓ Icon verde en círculo
- Nombre de la materia (bold, grande)
- "Calificado el [fecha]" (pequeño, gris)
- Nota grande (3xl) a la derecha
- "/ 20" pequeño debajo
- Flecha → para indicar clickeable
- Hover: shadow aumenta

#### **Botón Flotante de Ayuda**:
- Círculo rojo en esquina inferior derecha
- Signo "?" en blanco
- Fixed position
- Hover: scale 1.1

---

## 📊 MODAL DE DETALLE DE CALIFICACIÓN

### **Diseño**:

```
┌─────────────────────────────────┐
│ Detalle de la Calificación      │
│ Matemáticas Avanzadas            │
│                                  │
│        ╭─────────╮               │
│       │    18    │               │
│        ╰─────────╯               │
│   Nota 1 de 3 lapsos 2025       │
│                                  │
│ ┌──────────────────────────┐    │
│ │ Nota Final      18/20    │    │
│ └──────────────────────────┘    │
│                                  │
│ Comentarios del Profesor         │
│ ┌──────────────────────────┐    │
│ │ [Texto del profesor]     │    │
│ └──────────────────────────┘    │
│                                  │
│ [Enviar Consulta]               │
└─────────────────────────────────┘
```

### **Características**:

#### **Círculo de Progreso**:
- SVG circular con progreso animado
- Tamaño: 192x192px (w-48 h-48)
- Color de fondo: gris claro
- Color de progreso: rojo (#ef4444)
- Nota en el centro: 5xl, bold
- Texto debajo: "Nota X de 3 lapsos 2025"

#### **Card "Nota Final"**:
- Fondo: red-50
- Borde: red-200, 2px
- Padding: 6
- Flex justify-between
- Nota: 3xl, bold, text-red-600

#### **Comentarios del Profesor**:
- Fondo: gray-50
- Padding: 6
- Título bold
- Texto con leading-relaxed

#### **Botón "Enviar Consulta"**:
- Width: full
- Background: red-500
- Hover: red-600
- Padding: 4
- Font: bold
- Rounded: 2xl

---

## 🎯 CARACTERÍSTICAS VISUALES

### **Colores**:
- **Primary**: Para promedio y lapso activo
- **Rojo (#ef4444)**: Para círculo de progreso, nota final
- **Verde**: Para iconos de check (✓)
- **Gris**: Para textos secundarios

### **Tipografía**:
- **6xl**: Promedio general
- **3xl**: Notas en lista
- **5xl**: Nota en círculo del modal
- **2xl**: Títulos de modal
- **lg**: Nombres de materias

### **Espaciado**:
- Padding cards: 5-8
- Gap entre elementos: 3-4
- Margin bottom: 6-8

### **Bordes**:
- Rounded: 2xl (16px) para cards y botones
- Rounded: full para círculos

### **Sombras**:
- Hover en cards: shadow-lg
- Botón flotante: shadow-2xl

---

## 📱 ELEMENTOS INTERACTIVOS

### **Cards de Notas**:
```tsx
<Card
    className="p-5 hover:shadow-lg transition-all cursor-pointer"
    onClick={() => openModal(nota)}
>
```

### **Selector de Lapso**:
```tsx
<button
    className={lapsoFilter === lapso
        ? 'bg-primary text-white shadow-lg'
        : 'bg-white text-gray-700 border-2'
    }
>
    Lapso {lapso}
</button>
```

### **Botón Flotante**:
```tsx
<button
    className="fixed bottom-8 right-8 w-14 h-14 
               bg-red-500 rounded-full shadow-2xl 
               hover:scale-110"
>
    ?
</button>
```

---

## 🔢 CÁLCULO DE PROMEDIO

```typescript
const calcularPromedio = (lapso?: number) => {
    const notasFiltradas = lapso 
        ? notas.filter(n => n.lapso === lapso)
        : notas;
    
    if (notasFiltradas.length === 0) return 0;
    const suma = notasFiltradas.reduce((acc, n) => acc + n.nota, 0);
    return (suma / notasFiltradas.length).toFixed(1);
};
```

---

## 🎨 SVG CÍRCULO DE PROGRESO

```tsx
<svg className="w-full h-full transform -rotate-90">
    {/* Fondo */}
    <circle
        cx="96" cy="96" r="88"
        stroke="#f3f4f6"
        strokeWidth="16"
        fill="none"
    />
    {/* Progreso */}
    <circle
        cx="96" cy="96" r="88"
        stroke="#ef4444"
        strokeWidth="16"
        fill="none"
        strokeDasharray={`${(nota / 20) * 553} 553`}
        strokeLinecap="round"
    />
</svg>
```

---

## 📊 FLUJO DE USUARIO

```
Usuario accede a /notas
    ↓
Ve "Hola, [Nombre]"
    ↓
Ve promedio general grande
    ↓
Selecciona un lapso
    ↓
Ve lista de materias con notas
    ↓
Click en una materia
    ↓
Modal se abre con detalles:
  - Círculo de progreso
  - Nota final
  - Comentarios del profesor
  - Botón "Enviar Consulta"
```

---

## ✨ RESULTADO FINAL

**Diseño exacto a las imágenes**:
- ✅ Header personalizado con "Hola, Alumno"
- ✅ Promedio general prominente
- ✅ Selector de lapsos con botones grandes
- ✅ Cards de notas con ✓ y flecha →
- ✅ Botón flotante de ayuda (?)
- ✅ Modal con círculo de progreso SVG
- ✅ Nota final en card rojo
- ✅ Comentarios del profesor
- ✅ Botón "Enviar Consulta"

**Colores y estilo**:
- ✅ Rojo para elementos principales
- ✅ Verde para checks
- ✅ Gris para textos secundarios
- ✅ Sombras y transiciones suaves
- ✅ Bordes redondeados (2xl)

**Interactividad**:
- ✅ Hover effects en cards
- ✅ Click para abrir detalles
- ✅ Transiciones suaves
- ✅ Botón flotante con scale

---

**¡El diseño replica exactamente las imágenes que compartiste!** 🎨✨

**Acceso**: `http://localhost:3000/notas`


