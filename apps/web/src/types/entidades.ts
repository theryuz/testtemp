// src/types.ts (ou src/types/entidades.ts)
//  📘 Define o tipo do professor que será usada na aplicação
export interface Professor {
  id: string;
  nome: string;
  email: string;
  instituicaoId: string;

  cpf?: string;
  telefone?: string;
  sexo?: "masculino" | "feminino" | "outro" | "";
  data_nascimento?: string;
  foto_url?: string;
  rg?: string;
  endereco?: string;
  cidade?: string;
  estado?: string;
  cep?: string;

  formacao?: string;
  certificacoes?: string[];
  especialidades?: string[];
  biografia?: string;
  linkedin?: string;

  tipo_contrato?: "CLT" | "PJ" | "voluntário" | "outro";
  salario?: string;

  data_entrada?: string;
  status?: "ativo" | "inativo" | "suspenso" | "";
  turmas?: Turma[];
}

// 📘 Define o tipo da turma que será usada na aplicação
export interface Turma {
  id: string;
  nome: string;
  professorId: string;
  instituicaoId: string;

  horario?: string;
  dia_semana?: string[];
  turno?: "manhã" | "tarde" | "noite" | "";
  local?: string;

  limite_alunos?: number;
  idade_minima?: number;
  idade_maxima?: number;

  status?: "ativa" | "inativa" | "";
  observacoes?: string;
  alunos?: Aluno[];
}

//📘 Define o tipo do aluno que será usada na aplicação
export interface Aluno {
  id: string;
  nome: string;
  turmaId: string;
  instituicaoId: string;

  cpf?: string;
  rg?: string;
  sexo?: "masculino" | "feminino" | "outro";
  data_nascimento?: string;

  telefone?: string;
  email?: string;

  responsavel_nome?: string;
  responsavel_telefone?: string;

  endereco?: string;
  cidade?: string;
  estado?: string;
  cep?: string;

  foto_url?: string;

  status?: "ativo" | "inativo" | "trancado";
  data_entrada?: string;
  observacoes?: string;
}

// 📘 Define o tipo da instituição que será usada na aplicação
export interface Instituicao {
  id: string;
  empresa: string;
  status: "ativo" | "inativo";
  responsavel: string;
  cnpj: string;
  dominio: string;

  endereco?: string;
  cidade?: string;
  estado?: string;
  cep?: string;

  telefone?: string;
  email?: string;

  data_fundacao?: string;
  descricao?: string;
  logo_url?: string;

  site?: string;
  instagram?: string;
  facebook?: string;

  horario_inicio?: string;
  horario_fim?: string;

  professores?: Professor[];
  turmas?: Turma[];
  alunos?: Aluno[];
}
