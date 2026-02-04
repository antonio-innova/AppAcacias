# Configurar IP Local para Desarrollo Móvil

## Problema
Cuando ejecutas la app en un dispositivo móvil o emulador, `localhost` se refiere al dispositivo mismo, no a tu máquina de desarrollo. Por eso necesitas usar la IP local de tu máquina.

## Solución

### 1. Encontrar tu IP local

**Windows:**
```bash
ipconfig
```
Busca "Dirección IPv4" (ejemplo: `192.168.0.241`)

**Mac/Linux:**
```bash
ifconfig
```
Busca "inet" en la interfaz activa (ejemplo: `192.168.0.241`)

### 2. Actualizar la configuración

#### Opción A: Usar variable de entorno (Recomendado)

Crea un archivo `.env.local` en la raíz del proyecto:
```
NEXT_PUBLIC_API_URL=http://TU_IP_LOCAL:3000
```

Ejemplo:
```
NEXT_PUBLIC_API_URL=http://192.168.0.241:3000
```

#### Opción B: Actualizar manualmente

1. **Actualizar `capacitor.config.json`:**
```json
{
  "server": {
    "url": "http://TU_IP_LOCAL:3000",
    "cleartext": true
  }
}
```

2. **Actualizar `lib/apiConfig.ts`:**
Cambia la IP en la función `getApiUrl()`:
```typescript
return 'http://TU_IP_LOCAL:3000';
```

### 3. Reiniciar el servidor

Después de cambiar la IP:
```bash
npm run dev
```

### 4. Sincronizar Capacitor

```bash
npx cap sync android
```

## Notas Importantes

- **Asegúrate de que tu dispositivo móvil/emulador esté en la misma red WiFi que tu máquina**
- **Si cambias de red WiFi, necesitarás actualizar la IP**
- **Para producción, despliega en Vercel/Netlify y actualiza `NEXT_PUBLIC_API_URL` con la URL de producción**

## Verificar que funciona

1. Ejecuta `npm run dev` en tu máquina
2. Abre la app en el emulador/dispositivo
3. Debería conectarse automáticamente a `http://TU_IP_LOCAL:3000`



## Problema
Cuando ejecutas la app en un dispositivo móvil o emulador, `localhost` se refiere al dispositivo mismo, no a tu máquina de desarrollo. Por eso necesitas usar la IP local de tu máquina.

## Solución

### 1. Encontrar tu IP local

**Windows:**
```bash
ipconfig
```
Busca "Dirección IPv4" (ejemplo: `192.168.0.241`)

**Mac/Linux:**
```bash
ifconfig
```
Busca "inet" en la interfaz activa (ejemplo: `192.168.0.241`)

### 2. Actualizar la configuración

#### Opción A: Usar variable de entorno (Recomendado)

Crea un archivo `.env.local` en la raíz del proyecto:
```
NEXT_PUBLIC_API_URL=http://TU_IP_LOCAL:3000
```

Ejemplo:
```
NEXT_PUBLIC_API_URL=http://192.168.0.241:3000
```

#### Opción B: Actualizar manualmente

1. **Actualizar `capacitor.config.json`:**
```json
{
  "server": {
    "url": "http://TU_IP_LOCAL:3000",
    "cleartext": true
  }
}
```

2. **Actualizar `lib/apiConfig.ts`:**
Cambia la IP en la función `getApiUrl()`:
```typescript
return 'http://TU_IP_LOCAL:3000';
```

### 3. Reiniciar el servidor

Después de cambiar la IP:
```bash
npm run dev
```

### 4. Sincronizar Capacitor

```bash
npx cap sync android
```

## Notas Importantes

- **Asegúrate de que tu dispositivo móvil/emulador esté en la misma red WiFi que tu máquina**
- **Si cambias de red WiFi, necesitarás actualizar la IP**
- **Para producción, despliega en Vercel/Netlify y actualiza `NEXT_PUBLIC_API_URL` con la URL de producción**

## Verificar que funciona

1. Ejecuta `npm run dev` en tu máquina
2. Abre la app en el emulador/dispositivo
3. Debería conectarse automáticamente a `http://TU_IP_LOCAL:3000`


