# 📋 PROMPT PARA ANTIGRAVITY AI (COPY-PASTE)

---

## ⚠️ INSTRUCCIONES CRÍTICAS

**NO REESCRIBAS CÓDIGO EXISTENTE. Solo agrega nuevas funcionalidades o mejora las existentes sin modificar lo que ya funciona.**

---

## 📋 CONTEXTO DEL PROYECTO

**Proyecto**: Sistema Integral de Gestión Escolar - Las Acacias  
**Estado**: ✅ 100% COMPLETADO - Todas las funcionalidades principales implementadas  
**Stack**: Next.js 16 (App Router) + TypeScript + Supabase + Tailwind CSS + Capacitor

---

## 🗂️ ESTRUCTURA PRINCIPAL (NO MODIFICAR)

```
app/
├── (auth)/              # Login, register, welcome, renovar-matricula
├── admin/               # Panel admin completo
├── notas/               # Módulo notas (alumnos/padres)
├── profesor/            # Módulo profesor (asistencia)
├── asistencia/          # Justificar inasistencias
├── cobranza/            # Módulo cobranza
├── cafetin/             # Módulo cafetín (estudiantes, padres, admin)
├── red-social/          # Red social, chat, radio
└── comunicados/         # Comunicados institucionales

components/
├── ui/                  # Componentes UI reutilizables (NO MODIFICAR)
├── auth/                # Wizards de registro/renovación
└── layout/              # Header global

hooks/
└── useAuth.ts           # Hook de autenticación (NO MODIFICAR)

lib/
└── supabaseClient.ts    # Cliente Supabase (NO MODIFICAR)
```

---

## 🗄️ BASE DE DATOS

**23 tablas** con RLS configurado. NO modifiques políticas RLS sin revisar primero.

**Tablas principales**: users, inscripciones_nuevas, renovaciones_matricula, materias, notas, asistencia, justificaciones, deudas, pagos, productos_cafetin, pedidos_cafetin, posts, likes_posts, comentarios_posts, audios_radio, conversaciones, mensajes_chat, comunicados, registro_entradas_salidas, etc.

---

## ✅ FUNCIONALIDADES IMPLEMENTADAS (NO REESCRIBIR)

✅ Autenticación completa (3 perfiles, registro 6 pasos, renovación)  
✅ Gestión de personal (CRUD completo)  
✅ Inscripciones admin (CRUD alumnos, citas, solicitudes)  
✅ Notas y asistencia (visualización, registro, justificaciones)  
✅ Cobranza (deudas, pagos, verificación admin)  
✅ Cafetín (menú, carrito, pedidos, inventario, aprobación padres)  
✅ Red social (feed, crear/editar posts, likes, radio)  
✅ Chat (lista de conversaciones)  
✅ Comunicados (envío admin, visualización usuarios)  
✅ Entradas/salidas (registro tiempo real)

---

## 🎨 MENÚS POR ROL (IMPORTANTE - BASADO EN IMAGEN)

**El sistema debe mostrar diferentes menús según el rol**:

### **Menú Completo (Admin General)**:
Calendario, Cafetín, Notas, Red Social, Compra, Entrada y Salida, Radio, Chat, Cobranza, Inscripciones, Gestión de Alumnos, Gestión de Docentes

### **Menú Alumno**:
Calendario, Cafetín, Notas, Red Social, Compra, Entrada y Salida, Radio, Chat  
(Oculta: Cobranza, Inscripciones, Gestión de Alumnos, Gestión de Docentes)

### **Menú Personal Cafetín**:
Red Social, Calendario, Gestión de Cafetín, Gestión de Compra

### **Menú Cobranza**:
Red Social, Calendario, Cobranza, Inscripciones

**⚠️ TAREA PENDIENTE**: Implementar menú lateral/drawer que muestre opciones según rol, basándose en la imagen proporcionada.

---

## 📝 REGLAS DE DESARROLLO

### ✅ DEBES:
1. Leer archivos existentes ANTES de modificar
2. Agregar nuevas funcionalidades sin tocar las existentes
3. Seguir estructura de carpetas existente
4. Usar componentes UI existentes
5. Mantener estilo de código (TypeScript, React hooks)
6. Agregar validaciones y manejo de errores
7. Implementar RLS en nuevas tablas
8. Agregar toasts para feedback
9. Mantener diseño responsive (mobile-first)

### ❌ NO DEBES:
1. Reescribir código existente que funciona
2. Modificar componentes UI sin necesidad
3. Cambiar estructura de carpetas
4. Eliminar funcionalidades existentes
5. Modificar políticas RLS sin revisar
6. Cambiar hook useAuth sin consultar
7. Modificar supabaseClient.ts
8. Cambiar middleware sin necesidad
9. Reescribir formularios existentes
10. Modificar tablas de BD existentes (solo agregar nuevas)

---

## 🎯 FUNCIONALIDADES PENDIENTES

### Prioridad Alta:
1. **Menú Lateral/Drawer por Rol** - Implementar menú que muestre opciones según rol (basado en imagen)
2. **Chat Individual Funcional** - Vista de conversación individual con tiempo real
3. **Módulo "Compra"** - Verificar si es diferente al cafetín o implementar si falta

### Prioridad Media:
4. Mejoras de UX (notificaciones push, sonidos)
5. Optimizaciones (lazy loading, code splitting)

---

## 🔍 ANTES DE MODIFICAR CUALQUIER ARCHIVO

1. **Lee el archivo completo primero**: `read_file target_file="ruta/archivo.tsx"`
2. **Busca funcionalidades relacionadas**: `codebase_search query="¿Cómo funciona X?"`
3. **Verifica dependencias**: `grep pattern="import" path="ruta/archivo.tsx"`
4. **Revisa estructura de BD**: Lee scripts SQL en `scripts/`

---

## 📚 DOCUMENTACIÓN DISPONIBLE

Lee estos archivos para entender el proyecto:
- `VALIDACION_COMPLETA_SISTEMA.md` - Validación completa
- `FUNCIONALIDADES_COMPLETADAS_FINAL.md` - Todas las funcionalidades
- `PROMPT_ANTIGRAVITY_AI.md` - Documentación completa detallada

---

## 🚨 CHECKLIST ANTES DE CAMBIOS

- [ ] Leí el archivo completo que voy a modificar
- [ ] Entendí la funcionalidad existente
- [ ] Verifiqué que no hay código similar ya implementado
- [ ] Revisé la estructura de la base de datos
- [ ] Verifiqué los componentes UI disponibles
- [ ] Entendí el flujo de autenticación y permisos
- [ ] Verifiqué que no voy a romper funcionalidades existentes

---

## 🎯 OBJETIVO PRINCIPAL

**CONTINUAR el proyecto, NO reescribirlo.**

**Agrega nuevas funcionalidades, mejora las existentes, pero NO elimines ni reescribas código que ya funciona.**

**Cada vez que vayas a modificar código, pregunta primero: "¿Este código ya existe y funciona?" Si la respuesta es SÍ, NO LO MODIFIQUES. Solo agrega o mejora.**

---

**Última actualización**: Diciembre 2025  
**Versión**: 1.0.0 (100% funcional)

