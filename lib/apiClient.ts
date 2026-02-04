// Cliente API optimizado con manejo de errores y timeouts
interface ApiOptions {
  timeout?: number;
  retries?: number;
  cache?: boolean;
  cacheKey?: string;
}

// Cache simple en memoria
const cache = new Map<string, { data: any; timestamp: number }>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutos

// Función para corregir URLs problemáticas
function fixUrl(url: string): string {
  // Si la URL contiene una IP incorrecta, corregirla
  if (url.includes('192.168.0.241:3000')) {
    url = url.replace('192.168.0.241:3000', '192.168.0.245:3000');
    console.log('🔧 [API] URL corregida:', url);
  }
  
  // Si estamos en el navegador y la URL es relativa, asegurar que use la IP correcta
  if (typeof window !== 'undefined' && url.startsWith('/')) {
    const currentHost = window.location.host;
    if (currentHost.includes('192.168.0.241')) {
      // Estamos en la IP incorrecta, usar la correcta
      url = `http://192.168.0.245:3000${url}`;
      console.log('🔧 [API] URL absoluta corregida:', url);
    } else if (currentHost.includes('192.168.0.245') || currentHost.includes('localhost')) {
      // Usar la URL relativa normal
      return url;
    }
  }
  
  return url;
}

export async function apiFetch(
  url: string,
  options: RequestInit & ApiOptions = {}
): Promise<Response> {
  const {
    timeout = 30000,
    retries = 2,
    cache: useCache = false,
    cacheKey,
    ...fetchOptions
  } = options;

  // Corregir URL si es necesario
  url = fixUrl(url);

  // Verificar cache
  if (useCache && cacheKey) {
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
      console.log(`[apiClient] Cache hit para ${cacheKey}`);
      return new Response(JSON.stringify(cached.data), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
  }

  let lastError: Error = new Error('Error desconocido en la petición');
  
  for (let attempt = 0; attempt <= retries; attempt++) {
    let timeoutId: NodeJS.Timeout | null = null;
    
    try {
      console.log(`[apiClient] Intento ${attempt + 1}/${retries + 1} para: ${url}`);
      
      // Crear AbortController para timeout
      const controller = new AbortController();
      
      // Configurar timeout
      timeoutId = setTimeout(() => {
        controller.abort();
      }, timeout);

      const response = await fetch(url, {
        ...fetchOptions,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...fetchOptions.headers,
        },
      });

      // Limpiar timeout si la petición fue exitosa
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }

      // Si la respuesta no es ok, lanzar error
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      console.log(`[apiClient] ✅ Éxito en intento ${attempt + 1}: ${response.status}`);
      return response;
      
    } catch (error: any) {
      // Limpiar timeout en caso de error
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }

      // Log del error para debugging
      console.error(`[apiClient] Intento ${attempt + 1}/${retries + 1} falló:`, {
        endpoint: url,
        error: error.name || error.message || 'Error desconocido',
        errorType: error.constructor.name,
        timeout: timeout,
        stack: error.stack?.substring(0, 200),
        fullError: error
      });

      // Mejorar mensaje de error para AbortError
      if (error.name === 'AbortError' || error.message?.includes('aborted')) {
        lastError = new Error(`La petición tardó demasiado (timeout: ${timeout}ms). Por favor, intenta nuevamente.`);
        lastError.name = 'AbortError';
      } else {
        lastError = error instanceof Error ? error : new Error(String(error));
      }

      // Si es el último intento o es un error de aborto, lanzar el error
      if (attempt === retries || error.name === 'AbortError' || lastError.name === 'AbortError') {
        break;
      }

      // Esperar antes de reintentar (exponential backoff)
      await new Promise((resolve) =>
        setTimeout(resolve, Math.min(1000 * Math.pow(2, attempt), 5000))
      );
    }
  }

  throw lastError;
}

export async function apiJson<T = any>(
  url: string,
  options: RequestInit & ApiOptions = {}
): Promise<T> {
  const response = await apiFetch(url, options);
  const data = await response.json();
  
  // Guardar en cache si está habilitado
  if (options.cache && options.cacheKey) {
    cache.set(options.cacheKey, {
      data,
      timestamp: Date.now(),
    });
  }
  
  return data;
}

// Función para limpiar cache
export function clearApiCache(key?: string) {
  if (key) {
    cache.delete(key);
  } else {
    cache.clear();
  }
}