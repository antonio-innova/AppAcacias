// Layout Server Component para generar parámetros estáticos
export async function generateStaticParams() {
  return [];
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

