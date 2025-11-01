export function formatarCNPJ(valor: string): string {
  valor = valor.replace(/\D/g, "").slice(0, 14);

  return valor
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

export function formatarCPF(valor: string): string {
  valor = valor.replace(/\D/g, "").slice(0, 11);

  return valor
    .replace(/^(\d{3})(\d)/, "$1.$2")
    .replace(/^(\d{3})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})\.(\d{3})(\d)/, ".$1.$2-$3");
}

export function formatarCEP(valor: string): string {
  valor = valor.replace(/\D/g, "").slice(0, 8);

  return valor.replace(/^(\d{5})(\d)/, "$1-$2");
}

export function formatarTelefone(valor: string): string {
  valor = valor.replace(/\D/g, "").slice(0, 11); // até 11 dígitos (incluindo DDD)

  if (valor.length <= 10) {
    // Ex: (13) 3456-7890
    return valor
      .replace(/^(\d{2})(\d{4})(\d{0,4})$/, "($1) $2-$3")
      .trim()
      .replace(/[-\s]+$/, ""); // remove traço ou espaço final se incompleto
  } else {
    // Ex: (13) 91234-5678
    return valor
      .replace(/^(\d{2})(\d{5})(\d{0,4})$/, "($1) $2-$3")
      .trim()
      .replace(/[-\s]+$/, "");
  }
}

export function formatarRG(valor: string): string {
  valor = valor.replace(/[^a-zA-Z0-9]/g, "").slice(0, 12);

  if (/^[a-zA-Z]{2}\d{1,9}$/.test(valor)) {
    const letras = valor.slice(0, 2).toUpperCase();
    const numeros = valor
      .slice(2)
      .replace(/(\d{2})(\d{3})(\d{0,3})/, "$1.$2.$3")
      .replace(/\.(\d{3})$/, "-$1");
    return `${letras}-${numeros}`;
  }

  if (/^[a-zA-Z]{1}\d{1,8}$/.test(valor)) {
    const letra = valor.slice(0, 1).toUpperCase();
    const numeros = valor
      .slice(1)
      .replace(/(\d{2})(\d{3})(\d{0,3})/, "$1.$2.$3")
      .replace(/\.(\d{3})$/, "-$1");
    return `${letra}-${numeros}`;
  }

  return valor
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1-$2");
}

export function formatarTelefoneComDDI(valor: string): string {
  // Remove tudo que não for número ou +
  let limpo = valor.replace(/[^\d+]/g, "");

  // Normaliza DDI escrito como 00XX para +XX
  limpo = limpo.replace(/^00(\d{1,3})/, "+$1");

  // Se não tiver +, assume número nacional
  if (!limpo.startsWith("+")) {
    limpo = "+55" + limpo; // assume DDI do Brasil
  }

  // Separa DDI
  const matchDDI = limpo.match(/^\+(\d{1,3})(\d+)/);
  if (!matchDDI) return valor;

  const ddi = matchDDI[1];
  const resto = matchDDI[2];

  // 🇧🇷 DDI 55 (Brasil)
  if (ddi === "55") {
    if (resto.length === 11) {
      // Celular com DDD
      return `+${ddi} (${resto.slice(0, 2)}) ${resto.slice(2, 7)}-${resto.slice(
        7
      )}`;
    } else if (resto.length === 10) {
      // Fixo com DDD
      return `+${ddi} (${resto.slice(0, 2)}) ${resto.slice(2, 6)}-${resto.slice(
        6
      )}`;
    } else if (resto.length === 8) {
      // Fixo sem DDD
      return `+${ddi} ${resto.slice(0, 4)}-${resto.slice(4)}`;
    }
  }

  // 🇺🇸 🇨🇦 DDI 1 (EUA/Canadá) — formato básico com código de área
  if (ddi === "1" && resto.length === 10) {
    return `+${ddi} (${resto.slice(0, 3)}) ${resto.slice(3, 6)}-${resto.slice(
      6
    )}`;
  }

  // Outros países ou formatos desconhecidos: mostra o número limpo com DDI
  return `+${ddi} ${resto}`;
}
