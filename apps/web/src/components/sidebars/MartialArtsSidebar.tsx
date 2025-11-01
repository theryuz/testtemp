"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  User,
  BookOpen,
  Dumbbell,
  Building2,
  Users,
  GraduationCap,
  CreditCard,
  BarChart3,
  MessageCircle,
  Trophy,
  Bell,
  Calendar,
  ClipboardList,
  Star,
  Book,
  Crown,
  Palette,
  UserPlus,
  Award,
  Settings,
} from "lucide-react";
import { useMartialArts } from "@/contexts/MartialArtsContext";
import { usePermissions } from "@/hooks/usePermissions";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface SidebarItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  href: string;
  badge?: string | number;
  roles: string[];
  requiresModality?: boolean;
}

const sidebarItems: SidebarItem[] = [
  {
    id: "profile",
    label: "Meu Perfil",
    icon: User,
    href: "/dashboard/martial-arts/profile",
    roles: ["OWNER", "ADMIN", "INSTRUCTOR", "STUDENT", "FINANCIAL"],
  },
  {
    id: "learn",
    label: "Aprender",
    icon: BookOpen,
    href: "/dashboard/martial-arts/learn",
    roles: ["STUDENT", "INSTRUCTOR"],
    requiresModality: true,
  },
  {
    id: "train",
    label: "Treinar",
    icon: Dumbbell,
    href: "/dashboard/martial-arts/train",
    roles: ["STUDENT"],
  },
  {
    id: "institution",
    label: "Gestão da Instituição",
    icon: Building2,
    href: "/dashboard/martial-arts/institution",
    roles: ["OWNER", "ADMIN"],
  },
  {
    id: "students",
    label: "Gestão de Alunos",
    icon: Users,
    href: "/dashboard/martial-arts/students",
    roles: ["OWNER", "ADMIN", "INSTRUCTOR"],
  },
  {
    id: "classes",
    label: "Gestão de Turmas",
    icon: GraduationCap,
    href: "/dashboard/martial-arts/classes",
    roles: ["OWNER", "ADMIN", "INSTRUCTOR"],
  },
  {
    id: "attendance",
    label: "Controle de Frequência",
    icon: Calendar,
    href: "/dashboard/martial-arts/attendance",
    roles: ["INSTRUCTOR", "ADMIN"],
  },
  {
    id: "evaluations",
    label: "Sistema de Avaliação",
    icon: ClipboardList,
    href: "/dashboard/martial-arts/evaluations",
    roles: ["INSTRUCTOR", "ADMIN"],
  },
  {
    id: "financial",
    label: "Financeiro",
    icon: CreditCard,
    href: "/dashboard/martial-arts/financial",
    roles: ["OWNER", "ADMIN", "FINANCIAL"],
  },
  {
    id: "reports",
    label: "Relatórios",
    icon: BarChart3,
    href: "/dashboard/martial-arts/reports",
    roles: ["OWNER", "ADMIN", "INSTRUCTOR"],
  },
  {
    id: "communication",
    label: "Comunicação",
    icon: MessageCircle,
    href: "/dashboard/martial-arts/communication",
    roles: ["OWNER", "ADMIN", "INSTRUCTOR", "STUDENT"],
  },

  {
    id: "notifications",
    label: "Notificações",
    icon: Bell,
    href: "/dashboard/martial-arts/notifications",
    roles: ["OWNER", "ADMIN", "INSTRUCTOR", "STUDENT"],
  },
  {
    id: "subscription",
    label: "Minha Assinatura",
    icon: Star,
    href: "/dashboard/martial-arts/subscription",
    roles: ["STUDENT"],
  },
  {
    id: "educational",
    label: "Módulos Educacionais",
    icon: Book,
    href: "/dashboard/martial-arts/educational",
    roles: ["OWNER", "ADMIN", "INSTRUCTOR", "STUDENT"],
    requiresModality: true,
  },
  {
    id: "evaluations-new",
    label: "Avaliações",
    icon: ClipboardList,
    href: "/dashboard/martial-arts/evaluations-new",
    roles: ["OWNER", "ADMIN", "INSTRUCTOR", "STUDENT"],
    requiresModality: true,
  },
  {
    id: "chat",
    label: "Chat",
    icon: MessageCircle,
    href: "/dashboard/martial-arts/chat",
    roles: ["OWNER", "ADMIN", "INSTRUCTOR", "STUDENT"],
    requiresModality: false,
  },
  {
    id: "gamification-new",
    label: "Gamificação",
    icon: Trophy,
    href: "/dashboard/martial-arts/gamification",
    roles: ["ADMIN", "OWNER", "INSTRUCTOR", "STUDENT"],
    requiresModality: false,
  },
];

// Itens administrativos específicos para GODADMIN
const godAdminItems: SidebarItem[] = [
  {
    id: "god-admin-organizations",
    label: "Gerenciar Organizações",
    icon: Building2,
    href: "/dashboard/admin/god-admin",
    roles: ["GODADMIN"],
  },
  {
    id: "god-admin-modalities",
    label: "Gerenciar Modalidades",
    icon: Palette,
    href: "/dashboard/admin/god-admin/modalidades",
    roles: ["GODADMIN"],
  },
  {
    id: "god-admin-users",
    label: "Gerenciar Usuários",
    icon: UserPlus,
    href: "/dashboard/admin/god-admin/usuarios",
    roles: ["GODADMIN"],
  },
  {
    id: "god-admin-modules",
    label: "Módulos Educacionais",
    icon: Book,
    href: "/dashboard/admin/god-admin/modulos",
    roles: ["GODADMIN"],
  },
  {
    id: "god-admin-badges",
    label: "Gerenciar Badges",
    icon: Award,
    href: "/dashboard/admin/god-admin/badges",
    roles: ["GODADMIN"],
  },
  {
    id: "god-admin-settings",
    label: "Configurações Globais",
    icon: Settings,
    href: "/dashboard/admin/god-admin/settings",
    roles: ["GODADMIN"],
  },
];

interface MartialArtsSidebarProps {
  userRole?: string;
  className?: string;
}

export function MartialArtsSidebar({
  userRole = "STUDENT",
  className,
}: MartialArtsSidebarProps) {
  const pathname = usePathname();
  const { selectedInstitution, selectedModality } = useMartialArts();
  const { currentRole, hasPermission, isGodAdmin } = usePermissions();

  // Usar o role atual do contexto ou fallback para o prop
  const effectiveRole = currentRole || userRole;

  // Combinar itens regulares com itens administrativos para GODADMIN
  const allItems = isGodAdmin()
    ? [...sidebarItems, ...godAdminItems]
    : sidebarItems;

  // Filtrar itens baseado no papel do usuário e contexto usando o hook de permissões
  const visibleItems = allItems.filter((item) => {
    // Usar o hook de permissões para verificar acesso
    return hasPermission({
      roles: item.roles as ('GODADMIN' | 'OWNER' | 'ADMIN' | 'INSTRUCTOR' | 'FINANCIAL' | 'STUDENT')[],
      requiresModality: item.requiresModality,
      requiresInstitution: true
    });
  });

  // Separar itens regulares dos administrativos para GODADMIN
  const regularItems = visibleItems.filter(
    (item) => !godAdminItems.some((godItem) => godItem.id === item.id)
  );
  const adminItems = visibleItems.filter((item) =>
    godAdminItems.some((godItem) => godItem.id === item.id)
  );

  return (
    <div
      className={cn(
        "flex flex-col w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 h-full",
        className
      )}
    >
      {/* Header da Sidebar */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-900 dark:text-white">
              Meu Dojo
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {selectedInstitution?.name || "Selecione uma instituição"}
            </p>
          </div>
        </div>
      </div>

      {/* Navegação */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {/* Itens regulares */}
        {regularItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.id}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                isActive
                  ? "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                  : "text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
              )}
            >
              <Icon className="h-5 w-5" />
              <span className="flex-1">{item.label}</span>
              {item.badge && (
                <Badge variant="secondary" className="text-xs">
                  {item.badge}
                </Badge>
              )}
            </Link>
          );
        })}

        {/* Seção administrativa para GODADMIN */}
        {isGodAdmin() && adminItems.length > 0 && (
          <>
            <div className="pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-2 px-3 py-2 mb-2">
                <Crown className="h-4 w-4 text-yellow-600 dark:text-yellow-400" />
                <span className="text-xs font-semibold text-gray-600 dark:text-gray-400 uppercase tracking-wider">
                  Administração Global
                </span>
              </div>
              {adminItems.map((item) => {
                const isActive = pathname === item.href;
                const Icon = item.icon;

                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-300"
                        : "text-gray-700 hover:bg-yellow-50 dark:text-gray-300 dark:hover:bg-yellow-900/20"
                    )}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="flex-1">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </nav>

      {/* Footer da Sidebar */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400">
          <div className="w-2 h-2 bg-green-500 rounded-full" />
          <span>Papel Ativo: {effectiveRole}</span>
        </div>
        {selectedModality && (
          <div className="flex items-center gap-2 mt-2 text-xs text-gray-500">
            <div
              className="w-2 h-2 rounded-full"
              style={{ backgroundColor: selectedModality.color }}
            />
            <span>{selectedModality.name}</span>
            {selectedModality.userRole && selectedModality.userRole !== userRole && (
              <span className="text-blue-600 font-medium">
                ({selectedModality.userRole} nesta modalidade)
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
