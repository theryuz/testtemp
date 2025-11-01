"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Loader2 } from "lucide-react";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Só redireciona se não for uma página do God Admin
    if (!pathname.startsWith("/dashboard/admin/god-admin")) {
      router.replace("/dashboard/martial-arts");
    }
  }, [router, pathname]);

  // Se for uma página do God Admin, renderiza o conteúdo
  if (pathname.startsWith("/dashboard/admin/god-admin")) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="">{children}</div>
      </div>
    );
  }

  // Para outras páginas admin, mostra o redirecionamento
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
        <p className="text-muted-foreground">
          Redirecionando para o novo sistema...
        </p>
      </div>
    </div>
  );
}
