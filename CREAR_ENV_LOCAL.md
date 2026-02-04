# ⚠️ IMPORTANTE: Configurar Variables de Entorno

## 📝 Crear archivo `.env.local`

Para que el módulo de notas funcione correctamente, necesitas crear un archivo llamado `.env.local` en la **raíz del proyecto**.

### Pasos:

1. **Abre tu editor de texto** (Notepad, VS Code, etc.)

2. **Copia y pega** el siguiente contenido:

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=tu_url_de_supabase_aqui
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_key_de_supabase_aqui

# MongoDB Configuration
MONGODB_URI=mongodb+srv://root:NQ9vaoWpiMm1lFlA@cluster0.m4fyvrj.mongodb.net/DBAcademico?retryWrites=true&w=majority
```

3. **Reemplaza** los valores de Supabase con tus credenciales reales:
   - `tu_url_de_supabase_aqui` → Tu URL de Supabase
   - `tu_key_de_supabase_aqui` → Tu Anon Key de Supabase

4. **Guarda el archivo** con el nombre `.env.local` en la raíz del proyecto:
   ```
   c:\Users\USUARIO\Desktop\App acacias nueva\app-escolar\.env.local
   ```

5. **Reinicia el servidor** de desarrollo:
   ```bash
   npm run dev
   ```

---

## 🔍 Verificar que el archivo existe

### En Windows:

1. Abre el **Explorador de archivos**
2. Ve a la carpeta del proyecto: `c:\Users\USUARIO\Desktop\App acacias nueva\app-escolar`
3. Activa **"Mostrar archivos ocultos"** en el menú Ver
4. Deberías ver el archivo `.env.local`

### En la terminal:

```bash
# Ver el contenido del archivo
cat .env.local

# O en PowerShell
Get-Content .env.local
```

---

## ✅ Contenido Final del Archivo

Tu archivo `.env.local` debería verse así (con tus valores reales):

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://tuproyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# MongoDB Configuration
MONGODB_URI=mongodb+srv://root:NQ9vaoWpiMm1lFlA@cluster0.m4fyvrj.mongodb.net/DBAcademico?retryWrites=true&w=majority
```

---

## 🚨 Importante

- ❌ **NO** subas este archivo a Git (ya está en `.gitignore`)
- ❌ **NO** compartas tus credenciales públicamente
- ✅ **SÍ** mantén este archivo en tu máquina local
- ✅ **SÍ** reinicia el servidor después de crear/modificar el archivo

---

## 🧪 Probar que Funciona

Después de crear el archivo:

1. Reinicia el servidor: `npm run dev`
2. Ve a: `http://localhost:3000/notas`
3. Ingresa la cédula: `034035694`
4. Si todo está bien, deberías ver los datos del estudiante

---

## 🐛 Si no Funciona

### Error: "MONGODB_URI is not defined"

**Solución:**
1. Verifica que el archivo se llama exactamente `.env.local` (con el punto al inicio)
2. Verifica que está en la raíz del proyecto
3. Reinicia el servidor completamente (Ctrl+C y luego `npm run dev`)

### Error: "Cannot connect to MongoDB"

**Solución:**
1. Verifica que tienes conexión a internet
2. Verifica que la URI de MongoDB es correcta
3. Intenta ejecutar el script de prueba: `npm run seed:mongo`

---

**¡Listo!** Una vez creado el archivo `.env.local`, el módulo de notas debería funcionar perfectamente.
