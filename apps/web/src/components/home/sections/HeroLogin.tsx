"use client";

import Image from "next/image";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import LayoutContainer from "@/components/LayoutContainer";
import { ModalLogin } from "@/components/ModalLogin";

export default function HeroLogin() {
  const [showLogin, setShowLogin] = useState(false);

  return (
    <section className="w-full bg-red-600 py-8 px-8 flex items-center justify-between">
      <LayoutContainer className="flex items-center justify-between w-full">
        <Image
          src="/images/logos/logo-black-white.svg"
          alt="Aluno de Judô"
          width={150}
          height={150}
        />

        <Button
          onClick={() => setShowLogin(true)}
          className="bg-white text-black text-lg px-10 hover:bg-red-800"
        >
          LOGIN
        </Button>
      </LayoutContainer>

      <ModalLogin isOpen={showLogin} onClose={() => setShowLogin(false)} />
    </section>
  );
}
