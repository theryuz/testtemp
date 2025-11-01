"use client";

import { useRouter, usePathname } from "next/navigation";
import { useRef, ReactNode } from "react";
import { Button } from "./ui/button";

interface BotaoVoltarProps {
  tipoUsuario: "admin" | "professor" | "aluno";
  variant?:
    | "default"
    | "secondary"
    | "destructive"
    | "outline"
    | "ghost"
    | "link"; // se quiser tipar com as variants possíveis do shadcn
  className?: string;
  children?: ReactNode;
}

export default function BotaoVoltar({
  tipoUsuario,
  variant = "default",
  className,
  children = "Voltar",
}: BotaoVoltarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const jaRedirecionou = useRef(false);

  const handleVoltar = () => {
    jaRedirecionou.current = false;
    const rotaAtual = pathname;

    router.back();

    setTimeout(() => {
      if (jaRedirecionou.current || window.location.pathname !== rotaAtual)
        return;

      jaRedirecionou.current = true;

      switch (tipoUsuario) {
        case "admin":
          router.push("/dashboard/admin");
          break;
        case "professor":
          router.push("/dashboard/professor");
          break;
        case "aluno":
          router.push("/dashboard/aluno");
          break;
        default:
          router.push("/");
      }
    }, 300);
  };

  return (
    <Button onClick={handleVoltar} variant={variant} className={className}>
      {children}
    </Button>
  );
}
