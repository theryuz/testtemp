# Documento de Requisitos do Produto - Sistema de Gestão de Artes Marciais

## 1. Visão Geral do Produto

Sistema completo de gestão para instituições de artes marciais que integra perfis de usuários, gestão educacional, controle de frequência, avaliações e administração financeira. A plataforma oferece uma experiência personalizada baseada no papel do usuário e graduação nas modalidades praticadas.

O sistema resolve problemas de gestão fragmentada em academias de artes marciais, oferecendo uma solução unificada para proprietários, administradores, instrutores e alunos.

## 2. Funcionalidades Principais

### 2.1 Papéis de Usuário

| Papel | Método de Registro | Permissões Principais |
|-------|-------------------|----------------------|
| Super Administrador | Acesso direto do sistema | Criar instituições, atribuir proprietários, gerenciar módulos educacionais globais |
| Proprietário | Atribuído pelo Super Admin | Controle total da instituição, nomear administradores |
| Administrador | Nomeado pelo Proprietário | Gestão de alunos, turmas, financeiro, relatórios da instituição |
| Instrutor | Cadastrado pelo Administrador | Gestão de turmas específicas, controle de frequência, avaliações |
| Aluno | Cadastro próprio ou pelo Administrador | Acesso a treinos, módulos educacionais, gestão de assinatura |

### 2.2 Módulos Funcionais

O sistema é organizado em módulos principais acessíveis através de uma sidebar contextual:

1. **Seleção de Contexto**: Seletores de instituição e modalidade que filtram todo o conteúdo
2. **Perfil do Usuário**: Gestão de perfil público/privado com graduações e afiliações
3. **Aprender**: Módulos educacionais teóricos progressivos por modalidade
4. **Treinar**: Dashboard do aluno com frequência, notas e informações da turma
5. **Gestão da Instituição**: Administração completa da instituição
6. **Gestão de Alunos**: Lista e administração de alunos por contexto
7. **Gestão de Turmas**: Criação e administração de turmas e matrículas
8. **Financeiro**: Controle de pagamentos e assinaturas
9. **Relatórios**: Geração de relatórios de frequência, notas e pagamentos
10. **Comunicação**: Sistema de mensagens interno e notificações
11. **Gamificação**: Badges, rankings e sistema de conquistas
12. **Minha Assinatura**: Gestão pessoal de planos e pagamentos

### 2.3 Detalhes das Páginas

| Página | Módulo | Descrição da Funcionalidade |
|--------|--------|-----------------------------|
| Dashboard Principal | Seleção de Contexto | Seletores de instituição e modalidade, navegação contextual |
| Perfil do Usuário | Gestão de Perfil | Editar foto, dados pessoais, configurar visibilidade pública/privada, gerenciar graduações por modalidade |
| Módulos Educacionais | Aprender | Visualizar aulas teóricas organizadas por módulos, desbloqueio progressivo baseado em graduação |
| Dashboard do Aluno | Treinar | Frequência de presença, notas de avaliações, informações da turma, cronograma de treinos |
| Administração | Instituição | Dados da instituição, configurações, gestão de modalidades oferecidas |
| Lista de Alunos | Alunos | Visualizar e gerenciar alunos (filtrado por permissão), adicionar novos alunos, editar informações |
| Lista de Turmas | Turmas | Criar novas turmas, gerenciar turmas existentes, adicionar/remover alunos das turmas |
| Painel Financeiro | Financeiro | Controle de pagamentos, status de assinaturas, relatórios financeiros |
| Centro de Relatórios | Relatórios | Gerar e baixar relatórios de frequência, notas, pagamentos por período |
| Gestão de Assinatura | Minha Assinatura | Visualizar plano atual, histórico de pagamentos, alterar plano |
| Controle de Frequência | Ferramentas do Instrutor | Marcar presença/falta dos alunos, visualizar histórico de frequência |
| Sistema de Avaliação | Ferramentas do Instrutor | Criar avaliações personalizadas, definir critérios e pesos, atribuir notas por escala, gerar relatórios de progresso, integração com graduação |
| Central de Mensagens | Comunicação | Chat em tempo real, mensagens privadas e grupos, histórico de conversas, anexos de arquivos |
| Dashboard de Gamificação | Gamificação | Visualizar badges conquistados, rankings da turma/instituição, progresso de desafios, pontuação acumulada |
| Centro de Notificações | Comunicação | Configurar preferências de notificação, visualizar histórico, gerenciar lembretes automáticos |

## 3. Fluxos Principais

### Fluxo do Super Administrador
1. Acessa painel global → Cria nova instituição → Atribui proprietário → Gerencia módulos educacionais globais

### Fluxo do Proprietário/Administrador
1. Seleciona instituição → Configura dados da instituição → Cria modalidades → Cadastra instrutores → Cria turmas → Matricula alunos

### Fluxo do Instrutor
1. Seleciona instituição → Seleciona modalidade → Acessa suas turmas → Controla frequência → Aplica avaliações → Gera relatórios

### Fluxo do Aluno
1. Seleciona instituição → Seleciona modalidade → Acessa dashboard de treino → Estuda módulos educacionais → Gerencia assinatura

```mermaid
graph TD
    A[Login] --> B[Seleção de Instituição]
    B --> C[Seleção de Modalidade]
    C --> D{Papel do Usuário}
    
    D -->|Super Admin| E[Painel Global]
    D -->|Proprietário/Admin| F[Gestão da Instituição]
    D -->|Instrutor| G[Gestão de Turmas]
    D -->|Aluno| H[Dashboard de Treino]
    
    F --> I[Alunos]
    F --> J[Turmas]
    F --> K[Financeiro]
    F --> L[Relatórios]
    
    G --> M[Controle de Frequência]
    G --> N[Sistema de Avaliação]
    G --> I
    
    H --> O[Módulos Educacionais]
    H --> P[Minha Assinatura]
```

## 3.1 Sistema de Avaliação do Instrutor

### Funcionalidades Principais

**Criação de Avaliações Personalizadas:**
- Interface para criar avaliações específicas por turma e modalidade
- Tipos de avaliação: Técnica, Física, Teórica, Comportamental
- Sistema de critérios configuráveis com pesos personalizados
- Templates de avaliação reutilizáveis por modalidade

**Escalas de Avaliação:**
- Numérica (0-10 com decimais)
- Conceitual (A, B, C, D, F)
- Graduação específica (Branca, Amarela, Verde, etc.)
- Personalizada por critério

**Dashboard de Performance:**
- Gráficos de progresso individual por aluno
- Métricas comparativas da turma
- Alertas automáticos para baixo desempenho
- Histórico completo de avaliações

**Relatórios e Exportação:**
- Relatórios individuais em PDF
- Relatórios consolidados da turma
- Gráficos de evolução temporal
- Exportação para planilhas

**Integração com Sistema de Graduação:**
- Critérios automáticos para promoção
- Sugestões de graduação baseadas em performance
- Histórico de graduações por aluno

### Fluxo de Avaliação

```mermaid
graph TD
    A[Instrutor acessa Sistema] --> B[Seleciona Turma]
    B --> C[Cria Nova Avaliação]
    C --> D[Define Critérios e Pesos]
    D --> E[Aplica Avaliação aos Alunos]
    E --> F[Registra Notas por Critério]
    F --> G[Sistema Calcula Nota Final]
    G --> H[Gera Feedback Automático]
    H --> I[Notifica Alunos]
    I --> J[Atualiza Dashboard]
    J --> K[Verifica Critérios de Graduação]
```

## 3.2 Sistema de Comunicação & Engajamento

### Sistema de Mensagens Interno

**Funcionalidades Principais:**
- Chat em tempo real entre instrutores e alunos
- Mensagens privadas individuais
- Grupos de conversa por turma
- Histórico completo de conversas
- Status de leitura e entrega das mensagens
- Anexos de arquivos, imagens e documentos
- Moderação de conteúdo por administradores
- Busca avançada no histórico de mensagens

**Tipos de Conversas:**
- **Privadas**: Entre instrutor e aluno individual
- **Grupos de Turma**: Todos os alunos de uma turma específica
- **Administrativas**: Entre administradores e instrutores
- **Institucionais**: Avisos gerais da instituição

### Sistema de Gamificação

**Badges e Conquistas:**
- **Frequência**: Badges por presença consecutiva (7, 15, 30 dias)
- **Performance**: Conquistas por notas altas em avaliações
- **Participação**: Badges por engajamento em atividades
- **Graduação**: Conquistas especiais por promoções de faixa
- **Modalidade**: Badges específicos por arte marcial praticada
- **Instituição**: Conquistas personalizadas pela academia

**Sistema de Rankings:**
- Rankings semanais por turma
- Rankings mensais por instituição
- Rankings anuais por modalidade
- Classificação por pontuação total
- Rankings de frequência
- Rankings de performance em avaliações

**Sistema de Pontuação:**
- **Presença**: +10 pontos por aula
- **Avaliações**: +50 pontos por nota A, +30 por B, +10 por C
- **Participação**: +5 pontos por mensagem em grupo
- **Graduação**: +500 pontos por promoção
- **Desafios**: Pontuação variável por desafio completado

**Níveis de Usuário:**
- **Iniciante**: 0-500 pontos
- **Praticante**: 501-1500 pontos
- **Dedicado**: 1501-3000 pontos
- **Experiente**: 3001-5000 pontos
- **Mestre**: 5000+ pontos

### Sistema de Notificações

**Tipos de Notificações:**
- **Lembretes de Treino**: 1 hora antes da aula
- **Novas Mensagens**: Notificação imediata
- **Avaliações**: Alertas de novas avaliações e resultados
- **Badges**: Notificação de conquistas desbloqueadas
- **Pagamentos**: Lembretes de mensalidades pendentes
- **Eventos**: Avisos de competições e workshops
- **Rankings**: Atualizações de posição nos rankings

**Canais de Notificação:**
- Notificações web (browser)
- Push notifications (mobile app)
- Email (configurável)
- SMS (opcional, para lembretes críticos)

**Configurações Personalizáveis:**
- Horários permitidos para notificações
- Tipos de notificação por canal
- Frequência de lembretes
- Modo silencioso por período

### Fluxos de Comunicação

```mermaid
graph TD
    A[Usuário acessa Sistema] --> B{Tipo de Comunicação}
    
    B -->|Mensagem| C[Seleciona Destinatário]
    B -->|Notificação| D[Sistema Automático]
    B -->|Gamificação| E[Ação do Usuário]
    
    C --> F[Envia Mensagem]
    F --> G[Notifica Destinatário]
    G --> H[Atualiza Histórico]
    
    D --> I[Verifica Configurações]
    I --> J[Envia Notificação]
    J --> K[Registra Entrega]
    
    E --> L[Calcula Pontuação]
    L --> M[Verifica Badges]
    M --> N[Atualiza Rankings]
    N --> O[Notifica Conquistas]
```

## 4. Design da Interface

### 4.1 Estilo de Design

- **Cores Primárias**: Azul escuro (#1e3a8a) e laranja (#f97316)
- **Cores Secundárias**: Cinza claro (#f8fafc) e branco (#ffffff)
- **Estilo de Botões**: Arredondados com sombra sutil
- **Fonte**: Inter, tamanhos 14px (corpo), 18px (títulos), 24px (cabeçalhos)
- **Layout**: Sidebar fixa à esquerda, conteúdo principal responsivo
- **Ícones**: Lucide React com estilo minimalista

### 4.2 Visão Geral do Design das Páginas

| Página | Módulo | Elementos de UI |
|--------|--------|----------------|
| Dashboard Principal | Seleção de Contexto | Header com seletores dropdown, sidebar com navegação modular, cards de resumo |
| Perfil do Usuário | Gestão de Perfil | Upload de foto circular, formulário em duas colunas, toggle público/privado, badges de graduação |
| Módulos Educacionais | Aprender | Cards de módulos com progresso, vídeos incorporados, sistema de desbloqueio visual |
| Dashboard do Aluno | Treinar | Gráficos de frequência, tabela de notas, card de informações da turma, calendário de treinos |
| Lista de Alunos | Alunos | Tabela com filtros, modal de edição, botões de ação, indicadores de status |
| Lista de Turmas | Turmas | Grid de cards de turmas, modal de criação/edição, drag-and-drop para alunos |
| Painel Financeiro | Financeiro | Dashboard com métricas, tabela de pagamentos, gráficos de receita |
| Controle de Frequência | Ferramentas do Instrutor | Lista de alunos com checkboxes, calendário, histórico de presenças |
| Sistema de Avaliação | Ferramentas do Instrutor | Formulário de criação com critérios dinâmicos, tabela de notas, gráficos de performance, modal de feedback |
| Dashboard de Performance | Sistema de Avaliação | Cards de métricas, gráficos de linha temporal, alertas coloridos, tabela de rankings |
| Central de Mensagens | Comunicação | Interface de chat em tempo real, lista de conversas, área de anexos, indicadores de status |
| Dashboard de Gamificação | Gamificação | Grid de badges conquistados, tabela de rankings animada, barra de progresso de nível, cards de desafios |
| Centro de Notificações | Comunicação | Lista de notificações com filtros, toggles de configuração, preview de mensagens |

### 4.3 Responsividade

Design desktop-first com adaptação para tablets e mobile. Sidebar colapsável em telas menores, navegação por tabs em dispositivos móveis, otimização para touch em formulários e controles.

## 5. Sugestões de Funcionalidades Adicionais

### 5.1 Recursos Avançados de Comunicação

**Integração com Redes Sociais:**
- Compartilhamento de conquistas no Instagram/Facebook
- Stories automáticos de graduações e badges
- Integração com WhatsApp para lembretes

**Comunicação Avançada:**
- Videochamadas para aulas online
- Transmissão ao vivo de eventos
- Gravação de mensagens de voz

### 5.2 Recursos Avançados

**Aplicativo Mobile:**
- App nativo para alunos e instrutores
- Check-in por QR Code nas aulas
- Notificações offline
- Sincronização automática

**Integração com Wearables:**
- Monitoramento de frequência cardíaca
- Contagem de calorias queimadas
- Análise de intensidade do treino
- Métricas de recuperação

**Sistema de Eventos:**
- Calendário de competições
- Inscrições em torneios
- Gestão de graduações/exames
- Workshops e seminários

### 5.3 Analytics e Inteligência

**Dashboard Executivo:**
- KPIs da instituição
- Análise de retenção de alunos
- Previsão de receita
- Relatórios de crescimento

**Inteligência Artificial:**
- Sugestões personalizadas de treino
- Predição de evasão de alunos
- Otimização de horários de turmas
- Análise de padrões de frequência

### 5.4 Expansão do Negócio

**E-commerce Integrado:**
- Loja de equipamentos
- Uniformes personalizados
- Suplementos e acessórios
- Sistema de afiliados

**Plataforma Multi-tenant:**
- Franquias conectadas
- Compartilhamento de recursos educacionais
- Transferência de alunos entre unidades
- Relatórios consolidados da rede

**API Pública:**
- Integração com outros sistemas
- Marketplace de aplicações
- Webhooks para automações
- SDK para desenvolvedores