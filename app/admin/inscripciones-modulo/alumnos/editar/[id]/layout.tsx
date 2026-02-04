// Layout Server Component para generar parámetros estáticos
export async function generateStaticParams() {
  // Retornar array vacío - las rutas se manejarán dinámicamente en el cliente
  return [];
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

