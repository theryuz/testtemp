# Correções de Endpoints da API

## Resumo

Este documento detalha as correções implementadas nos endpoints da API e componentes frontend para resolver erros "Internal server error" e padronizar o tratamento de erros.

## Problemas Identificados e Correções

### 1. Erro no Endpoint `GET /admin/organizations/:id`

**Problema:**

- Campo `teams` no `_count` do Prisma estava incorreto
- O modelo Organization tem relação `Team` (maiúsculo), não `teams`
- Schema de resposta Zod esperava `teams` mas recebia `Team`

**Correção:**

- Arquivo: `apps/api/src/http/routes/admin/get-organization-admin.ts`
- Alteração na linha 94: `teams: true` → `Team: true`
- Alteração na linha 44: `teams: z.number()` → `Team: z.number()`

**Status:** ✅ Corrigido e testado

### 2. Implementação de Interceptador de API

**Problema:**

- Tratamento de erros inconsistente nos componentes frontend
- Código duplicado para chamadas de API
- Falta de padronização no tratamento de tokens de autenticação

**Correção:**

- Criado: `apps/web/src/lib/api-interceptor.ts`
- Funcionalidades implementadas:
  - Tratamento centralizado de erros HTTP
  - Adição automática de token de autenticação
  - Timeout configurável para requisições
  - Mensagens de erro padronizadas por código de status
  - Utilitários para construção de URLs
  - Constantes para endpoints da API

**Status:** ✅ Implementado

### 3. Atualização dos Componentes Frontend

**Componentes Atualizados:**

#### ViewOrganizationModal.tsx

- Substituído fetch manual por `safeApiCall`
- Removido código duplicado de tratamento de token
- Melhorado tratamento de erros
- **Status:** ✅ Atualizado

#### EditOrganizationModal.tsx

- Substituído fetch manual por `safeApiCall`
- Simplificado tratamento de erros
- Removido código duplicado
- **Status:** ✅ Atualizado

#### ResetPasswordModal.tsx

- Substituído fetch manual por `safeApiCall`
- Padronizado tratamento de erros
- **Status:** ✅ Atualizado

## Endpoints Testados e Funcionais

### ✅ Endpoints Corrigidos

1. **GET /admin/organizations/:id**
   - Status: Funcionando corretamente
   - Teste: Retorna dados da organização com contadores corretos

2. **PUT /admin/organizations/:id**
   - Status: Funcionando corretamente
   - Teste: Atualiza organização com sucesso

3. **POST /admin/users/:id/reset-password**
   - Status: Funcionando corretamente
   - Teste: Validação de segurança funcionando (não permite reset da própria senha)

### 🔄 Endpoints para Validação Futura

1. **PUT /admin/institutions/:id/modalities**
   - Usado no EditOrganizationModal
   - Precisa ser testado com dados reais

2. **GET /admin/institutions/:id/modalities**
   - Usado no ViewOrganizationModal
   - Precisa ser testado com dados reais

## Testes Implementados

### Testes Unitários

1. **ViewOrganizationModal.test.tsx**
   - Testa carregamento de dados
   - Testa tratamento de erros
   - Testa interações do usuário
   - **Status:** ✅ Implementado

2. **api-interceptor.test.ts**
   - Testa chamadas de API bem-sucedidas
   - Testa tratamento de diferentes códigos de erro
   - Testa timeout e erros de rede
   - Testa construção de URLs
   - **Status:** ✅ Implementado

## Melhorias Implementadas

### 1. Tratamento de Erros Padronizado

- **401 Unauthorized:** "Sessão expirada. Faça login novamente."
- **403 Forbidden:** "Você não tem permissão para realizar esta ação."
- **404 Not Found:** "Recurso não encontrado."
- **422 Unprocessable Entity:** "Dados inválidos fornecidos."
- **429 Too Many Requests:** "Muitas tentativas. Tente novamente mais tarde."
- **500 Internal Server Error:** "Erro interno do servidor. Tente novamente mais tarde."
- **502/503/504:** "Serviço temporariamente indisponível. Tente novamente mais tarde."

### 2. Funcionalidades do Interceptador

- ✅ Timeout configurável (padrão: 10 segundos)
- ✅ Adição automática de token de autenticação
- ✅ Headers padrão configuráveis
- ✅ Tratamento de AbortController para cancelamento
- ✅ Logging de erros para debug
- ✅ Utilitário para toast automático de erros

### 3. Constantes de Endpoints

```typescript
export const API_ENDPOINTS = {
  // Auth
  LOGIN: "/auth/login",
  LOGOUT: "/auth/logout",
  PROFILE: "/auth/profile",

  // Admin - Organizations
  ADMIN_ORGANIZATIONS: "/admin/organizations",
  ADMIN_ORGANIZATION: (id: string) => `/admin/organizations/${id}`,

  // Admin - Users
  ADMIN_USERS: "/admin/users",
  ADMIN_USER_RESET_PASSWORD: (id: string) =>
    `/admin/users/${id}/reset-password`,
  ADMIN_USER_INSTITUTIONS: (id: string) => `/admin/users/${id}/institutions`,

  // Admin - Institutions
  ADMIN_INSTITUTIONS: "/admin/institutions",
  ADMIN_INSTITUTION_MODALITIES: (id: string) =>
    `/admin/institutions/${id}/modalities`,

  // Admin - Modalities
  ADMIN_USER_MODALITIES: (userId: string) =>
    `/admin/users/${userId}/modalities`,
  ADMIN_CONTEXTUAL_ROLES: "/admin/contextual-roles",
} as const;
```

## Próximos Passos

### 1. Validação Adicional

- [ ] Testar todos os endpoints com dados reais
- [ ] Validar funcionamento em ambiente de produção
- [ ] Testar cenários de erro de rede

### 2. Expansão dos Testes

- [ ] Adicionar testes para EditOrganizationModal
- [ ] Adicionar testes para ResetPasswordModal
- [ ] Implementar testes de integração E2E

### 3. Melhorias Futuras

- [ ] Implementar retry automático para falhas temporárias
- [ ] Adicionar cache para requisições GET
- [ ] Implementar interceptador de resposta para refresh de token
- [ ] Adicionar métricas de performance das APIs

## Conclusão

As correções implementadas resolveram o problema principal do "Internal server error" no ViewOrganizationModal e estabeleceram uma base sólida para o tratamento de erros em toda a aplicação. O interceptador de API centraliza o tratamento de erros e simplifica o código dos componentes, tornando a aplicação mais robusta e maintível.

**Status Geral:** ✅ Problema principal resolvido, melhorias implementadas, testes criados