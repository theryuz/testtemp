"use client";

import React, { ReactNode } from "react";
import { MartialArtsProvider, useMartialArts } from "@/contexts/MartialArtsContext";
import { ContextSelector } from "@/components/ContextSelector";
import { MartialArtsSidebar } from "@/components/sidebars/MartialArtsSidebar";

interface MartialArtsLayoutProps {
  children: ReactNode;
  userRole?: string;
}

// Componente interno que usa o contexto
function MartialArtsLayoutContent({ children, userRole }: MartialArtsLayoutProps) {
  const { effectiveRole, userRole: contextUserRole } = useMartialArts();
  
  // Usar effectiveRole do contexto ou fallback para userRole passado
  const finalRole = effectiveRole || contextUserRole || userRole || "STUDENT";

  return (
    <div className="flex min-h-screen h-full bg-gray-50 dark:bg-gray-900">
      {/* Sidebar */}
      <MartialArtsSidebar userRole={finalRole} />

      {/* Conteúdo Principal */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Seletor de Contexto */}
        <ContextSelector />

        {/* Área de Conteúdo */}
        <main className="flex-1 overflow-y-auto p-6 w-full">{children}</main>
      </div>
    </div>
  );
}

export function MartialArtsLayout({
  children,
  userRole,
}: MartialArtsLayoutProps) {
  return (
    <MartialArtsProvider>
      <MartialArtsLayoutContent userRole={userRole}>
        {children}
      </MartialArtsLayoutContent>
    </MartialArtsProvider>
  );
}
