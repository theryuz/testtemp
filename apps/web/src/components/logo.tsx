"use client";

import Image from "next/image";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

type LogoProps = {
  width?: number;
  height?: number;
  className?: string;
};

export function Logo({ width = 100, height = 100, className }: LogoProps) {
  const { theme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return null;

  const currentTheme = theme === "system" ? resolvedTheme : theme;

  const logoSrc =
    currentTheme === "dark"
      ? "/images/logos/logo-dark.svg"
      : "/images/logos/logo-light.svg";

  return (
    <div
      className={`relative ${className}`}
      style={{ width: `${width}px`, height: `${height}px` }}
    >
      <Image
        src={logoSrc}
        alt="Logo"
        fill
        priority
        style={{ objectFit: "contain" }}
      />
    </div>
  );
}
