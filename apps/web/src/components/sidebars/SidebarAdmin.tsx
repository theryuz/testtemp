"use client";

import * as React from "react";
import { useState, useEffect } from "react";
import {
  Sidebar,
  SidebarContent,
  // SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

import { NavMain } from "@/components/nav-main";
import { NavSecondary } from "@/components/nav-secondary";
// import { NavUser } from "@/components/nav-user";
import { ModeToggle } from "../ui/ModeToggle";
import { Logo } from "../logo";

import {
  LayoutDashboard,
  Building,
  UserCheck,
  Users,
  GraduationCap,
  UserCog,
  LogOut,
  Crown,
  Palette,
  UserPlus,
  BookOpen,
  Award,
} from "lucide-react";

type NavItem = {
  title: string;
  url: string;
  icon: React.ElementType;
  items?: NavItem[];
};

// Check if user is GODADMIN by decoding JWT token
const getUserRole = () => {
  if (typeof window === 'undefined') return null;
  
  const token = localStorage.getItem('token');
  if (!token) return null;
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.role;
  } catch {
    return null;
  }
};

export function SidebarAdmin({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const [isGodAdmin, setIsGodAdmin] = useState(false);

  useEffect(() => {
    const role = getUserRole();
    setIsGodAdmin(role === 'GODADMIN');
  }, []);

  const data: {
    user: { name: string; email: string; avatar: string };
    navMain: NavItem[];
    navSecondary: NavItem[];
  } = {
    user: {
      name: "shadcn",
      email: "m@example.com",
      avatar: "/avatars/shadcn.jpg",
    },
    navMain: [
      {
        title: "Dashboard",
        url: "/dashboard/admin/overview",
        icon: LayoutDashboard,
      },
      ...(isGodAdmin ? [{
        title: "God Admin",
        url: "/dashboard/admin/god-admin",
        icon: Crown,
        items: [
          {
            title: "Organizações",
            url: "/dashboard/admin/god-admin",
            icon: Building,
          },
          {
            title: "Modalidades",
            url: "/dashboard/admin/god-admin/modalidades",
            icon: Palette,
          },
          {
            title: "Usuários",
            url: "/dashboard/admin/god-admin/usuarios",
            icon: UserPlus,
          },
          {
            title: "Módulos",
            url: "/dashboard/admin/god-admin/modulos",
            icon: BookOpen,
          },
          {
            title: "Badges",
            url: "/dashboard/admin/god-admin/badges",
            icon: Award,
          },
        ],
      }] : []),
      {
        title: "Instituições",
        url: "/dashboard/admin/instituicoes",
        icon: Building,
      },
      {
        title: "Professores",
        url: "/dashboard/admin/professores",
        icon: UserCheck,
      },
      { title: "Turmas", url: "/dashboard/admin/turmas", icon: GraduationCap },
      { title: "Alunos", url: "/dashboard/admin/alunos", icon: Users },
    ],
    navSecondary: [
      { title: "Perfil", url: "/dashboard/admin/perfil", icon: UserCog },
      { title: "Sair", url: "/", icon: LogOut },
    ],
  };

  return (
    <Sidebar variant="floating" collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu className="mb-4">
          <ModeToggle />
          <SidebarMenuItem>
            <div className="w-full flex justify-center items-center h-15">
              <Logo />
            </div>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:!p-1.5"
            />
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent>
        <NavMain items={data.navMain} />
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>

      {/* <SidebarFooter>
        <NavUser user={data.user} />
      </SidebarFooter> */}
    </Sidebar>
  );
}
