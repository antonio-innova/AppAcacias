import { createClient } from '@supabase/supabase-js';
import { createBrowserClient } from '@supabase/ssr';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables');
}

// Client-side safe client (uses Anon Key with SSR support)
// Use this in client components
let supabaseInstance: ReturnType<typeof createBrowserClient> | undefined;

export const supabase = (() => {
    if (typeof window === 'undefined') {
        // En el servidor siempre creamos una nueva instancia
        return createBrowserClient(supabaseUrl, supabaseAnonKey);
    }

    // En el cliente usamos singleton
    if (!supabaseInstance) {
        supabaseInstance = createBrowserClient(supabaseUrl, supabaseAnonKey);
    }
    return supabaseInstance;
})();

// Legacy client for backwards compatibility
// Alias to the same instance to prevent multiple clients
export const supabaseLegacy = supabase;

// Server-side admin client (uses Service Role Key) - ONLY use in server-side contexts (API routes, getStaticProps, etc.)
export const getServiceSupabase = () => {
    if (!supabaseServiceKey) {
        throw new Error('Missing SUPABASE_SERVICE_ROLE_KEY');
    }
    return createClient(supabaseUrl, supabaseServiceKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false,
        },
    });
};
