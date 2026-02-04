# Las Acacias - School Management App

This project is a Next.js application with Capacitor for mobile deployment and Supabase for the backend.

## Environment Variables

Create a `.env.local` file with the following keys:

```bash
NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key # KEEP SECRET! Only for server-side.
```

## Setup

1.  **Install dependencies**:
    ```bash
    npm install
    ```

2.  **Configure Environment Variables**:
    - Copy `.env.local.example` to `.env.local`
    - Fill in your Supabase credentials (get them from Supabase Dashboard > Settings > API):
    ```bash
    NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
    NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
    SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
    ```

3.  **Database Setup**:
    - Go to your Supabase project's SQL Editor.
    - Run the script located in `db/migrations/001_init.sql`.
    - This will create all necessary tables, enums, and RLS policies.

4.  **Storage Buckets**:
    - Create a private bucket named `documentos`.
    - Create a public bucket named `public-assets` (for cafeteria images, etc.).

5.  **Verify Configuration**:
    ```bash
    npm run check
    ```
    This will verify that all files and environment variables are correctly configured.

6.  **Run Development Server**:
    ```bash
    npm run dev
    ```

7.  **Test Authentication** (if you have login issues):
    - Navigate to `http://localhost:3000/test-auth`
    - This page will show you the authentication status and help diagnose issues

## Troubleshooting Login Issues

If you're experiencing a login redirect loop:

1. **Check environment variables**: Make sure `.env.local` exists and has valid Supabase credentials
2. **Restart the dev server**: Next.js only reads env vars on startup
3. **Clear browser cookies**: DevTools > Application > Cookies > Clear all
4. **Visit the test page**: `http://localhost:3000/test-auth` to see detailed auth status
5. **Read the detailed guide**: See `SOLUCION_BUCLE_LOGIN.md` for comprehensive troubleshooting

Common issues:
- ❌ Missing or incorrect environment variables
- ❌ Supabase project URL or keys are wrong
- ❌ Browser cookies blocked
- ❌ User doesn't exist in Supabase Authentication

## Features

### Authentication & Authorization
- 🔐 **Login/Register**: Multi-step registration wizard for new students
- 👤 **User Roles**: Admin, Teacher, Student, Parent, New Student
- 🔒 **Protected Routes**: Middleware-based route protection
- 💾 **Remember Me**: Save email for faster login
- 🔄 **Session Persistence**: Automatic session refresh
- 📍 **Smart Redirects**: Return to last visited page after login

### User Interface
- 🎨 **Global Header**: Sticky navigation with user menu
- 📱 **Responsive Design**: Mobile-first with adaptive navigation
- 🖼️ **Avatar Support**: User profile pictures with fallbacks
- 🎭 **Role Badges**: Color-coded role indicators
- 🔔 **Toast Notifications**: User feedback for actions
- 💫 **Loading States**: Skeleton screens and spinners

### Modules
- 🍔 **Cafeteria**: Menu browsing, cart, and orders
- 💰 **Payments**: Payment registration and history
- 📚 **Academic**: Grades and attendance tracking
- 📢 **Social**: News feed and community posts
- ⚙️ **Admin Panel**: User management (admin-only)
- 👤 **Profile**: User profile editing

### Developer Tools
- 🧪 **Auth Testing**: `/test-auth` page for debugging
- 🔍 **Config Check**: `npm run check` for setup validation
- 📝 **TypeScript**: Full type safety
- 🪝 **Custom Hooks**: Reusable auth logic with `useAuth`
- 🎯 **API Protection**: Role-based API route guards

## Security & Privacy (GDPR/COPPA)

-   **Minors' Data**: This application handles data of minors. Ensure that:
    -   Consent is obtained from parents/guardians (Representantes).
    -   Data retention policies are defined and adhered to.
    -   Backups are encrypted and stored securely.
-   **RLS**: Row Level Security is enabled on all tables.
    -   `profiles`: Users see their own. Admins see all.
    -   `alumnos`: Parents see their children. Staff see all.
    -   `documentos`: Owners see their own. Staff see all.
-   **File Uploads**:
    -   Max size: 10MB.
    -   Allowed types: PDF, JPEG, PNG.
    -   Files are stored in private buckets and accessed via signed URLs.

## Project Structure

-   `app/`: Next.js 13+ App Router pages and layouts
    -   `(auth)/`: Authentication pages (login, register)
    -   `layout.tsx`: Root layout with global header
    -   `page.tsx`: Home page with module cards
-   `components/`: React components
    -   `ui/`: Reusable UI components (Button, Card, Input, etc.)
    -   `layout/`: Layout components (Header)
    -   `auth/`: Authentication-specific components
-   `hooks/`: Custom React hooks
    -   `useAuth.ts`: Authentication hook with user state
    -   `useCafetin.ts`: Cafeteria cart management
-   `lib/`: Utility functions and clients
    -   `supabaseClient.ts`: Supabase client configuration
    -   `authMiddleware.ts`: API route protection
-   `pages/api/`: Backend API routes
-   `db/migrations/`: SQL migration files
-   `middleware.ts`: Next.js middleware for route protection
