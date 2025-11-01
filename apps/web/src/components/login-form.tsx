"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";

export function LoginForm({ className = "" }: { className?: string }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) {
      setError("Email e senha são obrigatórios");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("http://localhost:3333/sessions/password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        // Armazenar token no localStorage ou cookie
        localStorage.setItem("token", data.token);
        
        // Redirecionar baseado na role do usuário
        try {
          // Decodificar o token para obter a role
          const payload = JSON.parse(atob(data.token.split('.')[1]));
          const userRole = payload.role;
          
          // Redirecionar baseado na role
          if (userRole === 'GODADMIN') {
            router.push("/dashboard/admin/god-admin");
          } else {
            router.push("/dashboard/martial-arts");
          }
        } catch (error) {
          console.error('Erro ao decodificar token:', error);
          // Fallback para dashboard padrão
          router.push("/dashboard/martial-arts");
        }
      } else {
        const errorData = await response.json();
        setError(errorData.message || "Email ou senha inválidos");
      }
    } catch (error) {
      console.error("Erro ao fazer login:", error);
      setError("Erro de conexão. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };

  /* -----------------------------------

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || "Erro desconhecido");
      }

      // ✅ Login bem-sucedido
      console.log("Login feito com sucesso!");
      // aqui você pode redirecionar, fechar modal etc.
    } catch (err: any) {
      setError(err.message || "Erro inesperado. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  };
  -------------------------- */

  return (
    <div
      className={`grid md:grid-cols-2 w-full
        max-w-4xl mx-auto overflow-hidden bg-slate-200
         text-black rounded-xl shadow-lg min-h-[500px]
          ${className}`}
    >
      {/* FORMULÁRIO */}
      <form
        /* onSubmit={handleSubmit} */
        className="p-8 md:p-10 flex flex-col 
        justify-center gap-6"
      >
        <div className="items-center justify-center flex">
          <Image
            src="/images/logos/logo-light.svg"
            alt="Logo Vermelha e Preta"
            width={200}
            height={200}
            className="justify-center items-center"
          />
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-bold">Bem-vindo de volta!</h1>
        </div>

        <div className="grid gap-4">
          <div className="grid gap-1">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seuemail@exemplo.com"
              required
              className="border-gray-300
               focus-visible:ring-red-600"
            />
          </div>

          <div className="grid gap-1">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">Senha</Label>
              <a
                href="#"
                className="text-sm underline-offset-2 hover:underline"
              >
                Esqueceu sua senha?
              </a>
            </div>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required
              className="border-gray-300 focus-visible:ring-red-600"
            />
          </div>
          <Button
            type="submit"
            className="w-full bg-red-600 hover:bg-red-700"
            disabled={isLoading}
            onClick={handleLogin}
          >
            {isLoading ? "Entrando..." : "Entrar"}
          </Button>
          {error && (
            <p className="text-sm text-red-600 text-center mt-2">{error}</p>
          )}
        </div>
        
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            Não tem uma conta?{" "}
            <Link href="/cadastro" className="text-red-600 hover:underline font-medium">
              Criar conta
            </Link>
          </p>
        </div>
      </form>

      {/* IMAGEM */}
      <div className="relative hidden md:block w-full h-full overflow-hidden rounded-r-xl">
        <Image
          src="/luta5.png"
          alt="Imagem de judô"
          fill
          className="object-cover bg-red-600"
        />
      </div>
      <p className="text-center bg-slate-200 text-xs text-muted-foreground mt-4">
        Ao continuar, você concorda com nossos{" "}
        <a href="#" className="underline underline-offset-2 hover:text-primary">
          Termos de Serviço
        </a>{" "}
        e{" "}
        <a href="#" className="underline underline-offset-2 hover:text-primary">
          Política de Privacidade
        </a>
        .
      </p>
    </div>
  );
}
