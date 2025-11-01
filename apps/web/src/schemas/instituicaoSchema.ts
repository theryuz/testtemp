import { z } from "zod";

export const instituicaoSchema = z.object({
  id: z.string(),
  empresa: z.string().min(1, "Nome da empresa é obrigatório"),
  status: z.enum(["ativo", "inativo", ""]),
  responsavel: z.string().min(1, "Responsável é obrigatório"),
  cnpj: z
    .string()
    .min(14, "CNPJ deve conter 14 números")
    .regex(/^\d{14}$/, "CNPJ deve conter apenas números"),
  dominio: z.string().email("Domínio deve ser um e-mail válido"),

  endereco: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),
  cidade: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),
  estado: z
    .enum([
      "AC",
      "AL",
      "AP",
      "AM",
      "BA",
      "CE",
      "DF",
      "ES",
      "GO",
      "MA",
      "MT",
      "MS",
      "MG",
      "PA",
      "PB",
      "PR",
      "PE",
      "PI",
      "RJ",
      "RN",
      "RS",
      "RO",
      "RR",
      "SC",
      "SP",
      "SE",
      "TO",
    ])
    .optional(),

  cep: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined)
    .refine((cep) => !cep || /^\d{5}-?\d{3}$/.test(cep), {
      message: "CEP inválido",
    }),

  telefone: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined)
    .refine((tel) => !tel || /^(\(?\d{2}\)?\s?\d{4,5}-?\d{4})$/.test(tel), {
      message: "Telefone inválido",
    }),

  email: z
    .string()
    .email("Email deve ser válido")
    .optional()
    .transform((v) => v?.trim() || undefined),

  data_fundacao: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),
  descricao: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),
  logo_url: z
    .string()
    .url()
    .optional()
    .transform((v) => v?.trim() || undefined),

  site: z
    .string()
    .url()
    .optional()
    .transform((v) => v?.trim() || undefined),
  instagram: z
    .string()
    .url()
    .optional()
    .transform((v) => v?.trim() || undefined),
  facebook: z
    .string()
    .url()
    .optional()
    .transform((v) => v?.trim() || undefined),

  horario_inicio: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Horário de início inválido")
    .optional(),
  horario_fim: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Horário de término inválido")
    .optional(),
});

export const professorSchema = z.object({
  id: z.string(),
  nome: z.string().min(1, "Nome do professor é obrigatório"),
  email: z.string().email("E-mail deve ser válido"),
  instituicaoId: z.string(),

  cpf: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined)
    .refine(
      (cpf) => !cpf || /^\d{11}$/.test(cpf),
      "CPF deve conter 11 números"
    ),

  telefone: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined)
    .refine(
      (tel) => !tel || /^(\(?\d{2}\)?\s?\d{4,5}-?\d{4})$/.test(tel),
      "Telefone inválido"
    ),

  sexo: z.enum(["masculino", "feminino", "outro", ""]).optional(),
  data_nascimento: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),
  foto_url: z
    .string()
    .url()
    .optional()
    .transform((v) => v?.trim() || undefined),
  rg: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),

  endereco: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),
  cidade: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),
  estado: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),

  formacao: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),
  certificacoes: z.array(z.string()).optional(),
  especialidades: z.array(z.string()).optional(),
  biografia: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),
  linkedin: z
    .string()
    .url()
    .optional()
    .transform((v) => v?.trim() || undefined),

  tipo_contrato: z.enum(["CLT", "PJ", "voluntário", "outro"]).optional(),
  salario: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),

  data_entrada: z.string().optional(),
  instituicao_id: z.string().optional(),
  status: z.enum(["ativo", "inativo", "suspenso", ""]).optional(),
});

export const turmaSchema = z.object({
  id: z.string(),
  nome: z.string().min(1, "Nome da turma é obrigatório"),
  professorId: z.string().min(1, "Professor responsável é obrigatório"),
  instituicaoId: z.string(),

  horario: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),
  dia_semana: z.array(z.string()).optional(),
  turno: z.enum(["manhã", "tarde", "noite", ""]).optional(),
  local: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),

  limite_alunos: z.number().int().optional(),
  idade_minima: z.number().int().optional(),
  idade_maxima: z.number().int().optional(),

  status: z.enum(["ativa", "inativa", ""]).optional(),
  observacoes: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),
});

export const alunoSchema = z.object({
  id: z.string(),
  nome: z.string().min(1, "Nome do aluno é obrigatório"),
  turmaId: z.string().min(1, "Turma do aluno é obrigatória"),
  instituicaoId: z.string(),

  cpf: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined)
    .refine(
      (cpf) => !cpf || /^\d{11}$/.test(cpf),
      "CPF deve conter 11 números"
    ),

  rg: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),
  sexo: z.enum(["masculino", "feminino", "outro"]).optional(),
  data_nascimento: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),

  telefone: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined)
    .refine(
      (tel) => !tel || /^(\(?\d{2}\)?\s?\d{4,5}-?\d{4})$/.test(tel),
      "Telefone inválido"
    ),

  email: z
    .string()
    .email("E-mail inválido")
    .optional()
    .transform((v) => v?.trim() || undefined),

  responsavel_nome: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),
  responsavel_telefone: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined)
    .refine(
      (tel) => !tel || /^(\(?\d{2}\)?\s?\d{4,5}-?\d{4})$/.test(tel),
      "Telefone do responsável inválido"
    ),

  endereco: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),
  cidade: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),
  estado: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),
  cep: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined)
    .refine((cep) => !cep || /^\d{5}-?\d{3}$/.test(cep), {
      message: "CEP inválido",
    }),

  foto_url: z
    .string()
    .url()
    .optional()
    .transform((v) => v?.trim() || undefined),

  status: z.enum(["ativo", "inativo", "trancado"]).optional(),
  data_entrada: z.string().optional(),
  observacoes: z
    .string()
    .optional()
    .transform((v) => v?.trim() || undefined),
});

export type InstituicaoInput = z.infer<typeof instituicaoSchema>;
export type ProfessorInput = z.infer<typeof professorSchema>;
export type TurmaInput = z.infer<typeof turmaSchema>;
export type AlunoInput = z.infer<typeof alunoSchema>;
