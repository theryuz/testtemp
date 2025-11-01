# Arquitetura Técnica - Sistema de Gestão de Artes Marciais

## 1. Arquitetura do Sistema

```mermaid
graph TD
    A[Frontend - Next.js] --> B[API Gateway - Fastify]
    B --> C[Supabase Database]
    B --> D[Supabase Auth]
    B --> E[Supabase Storage]
    F[Sistema de Pagamentos] --> B
    G[Sistema de Notificações] --> B
    
    subgraph "Camada Frontend"
        A
    end
    
    subgraph "Camada Backend"
        B
        F
        G
    end
    
    subgraph "Camada de Dados"
        C
        D
        E
    end
```

## 2. Descrição das Tecnologias

* **Frontend**: Next.js 14 + TypeScript + Tailwind CSS + Shadcn/ui

* **Backend**: Fastify + TypeScript + Prisma ORM

* **Banco de Dados**: Supabase (PostgreSQL)

* **Autenticação**: Supabase Auth + JWT

* **Storage**: Supabase Storage (fotos de perfil, materiais educacionais)

* **Pagamentos**: Stripe ou similar

* **Deploy**: Vercel (Frontend) + Railway/Render (Backend)

## 3. Definições de Rotas

| Rota                  | Propósito                                   |
| --------------------- | ------------------------------------------- |
| `/`                   | Página inicial pública                      |
| `/login`              | Autenticação de usuários                    |
| `/register`           | Cadastro de novos usuários                  |
| `/dashboard`          | Dashboard principal com seleção de contexto |
| `/profile`            | Gestão do perfil do usuário                 |
| `/profile/[userId]`   | Visualização de perfil público              |
| `/learn`              | Módulos educacionais                        |
| `/learn/[modalityId]` | Módulos específicos da modalidade           |
| `/train`              | Dashboard do aluno                          |
| `/institution`        | Gestão da instituição                       |
| `/students`           | Lista e gestão de alunos                    |
| `/classes`            | Lista e gestão de turmas                    |
| `/classes/[classId]`  | Detalhes e gestão da turma                  |
| `/attendance`         | Controle de frequência                      |
| `/evaluations`        | Sistema de avaliações                       |
| `/financial`          | Painel financeiro                           |
| `/reports`            | Centro de relatórios                        |
| `/subscription`       | Gestão de assinatura pessoal                |
| `/admin/institutions` | Painel do super administrador               |
| `/admin/modalities`   | Gestão de modalidades globais               |

## 4. Definições de API

### 4.1 APIs Principais

**Autenticação e Usuários**

```
POST /api/auth/login
POST /api/auth/register
GET /api/auth/profile
PUT /api/auth/profile
POST /api/auth/logout
```

**Instituições**

```
GET /api/institutions
POST /api/institutions
GET /api/institutions/:id
PUT /api/institutions/:id
DELETE /api/institutions/:id
```

**Modalidades**

```
GET /api/modalities
POST /api/modalities
GET /api/modalities/:id
PUT /api/modalities/:id
```

**Turmas**

```
GET /api/classes
POST /api/classes
GET /api/classes/:id
PUT /api/classes/:id
DELETE /api/classes/:id
POST /api/classes/:id/students
DELETE /api/classes/:id/students/:studentId
```

**Frequência**

```
GET /api/attendance/:classId
POST /api/attendance/:classId
PUT /api/attendance/:id
```

**Avaliações**

```
GET /api/evaluations
POST /api/evaluations
GET /api/evaluations/:id
PUT /api/evaluations/:id
DELETE /api/evaluations/:id
GET /api/evaluations/:id/results
POST /api/evaluations/:id/results
PUT /api/evaluations/results/:resultId
GET /api/evaluations/templates
POST /api/evaluations/templates
GET /api/evaluations/reports/:classId
GET /api/evaluations/student/:studentId/history
```

**Mensagens e Comunicação**

```
GET /api/messages
POST /api/messages
GET /api/messages/:conversationId
PUT /api/messages/:messageId/read
DELETE /api/messages/:messageId
GET /api/conversations
POST /api/conversations
GET /api/conversations/:id/messages
POST /api/conversations/:id/members
```

**Gamificação**

```
GET /api/gamification/badges
GET /api/gamification/user/:userId/badges
POST /api/gamification/badges/award
GET /api/gamification/rankings/:type
GET /api/gamification/leaderboard/:classId
GET /api/gamification/user/:userId/points
POST /api/gamification/points/award
GET /api/gamification/challenges
POST /api/gamification/challenges/:id/complete
```

**Notificações**

```
GET /api/notifications
POST /api/notifications
PUT /api/notifications/:id/read
DELETE /api/notifications/:id
GET /api/notifications/settings
PUT /api/notifications/settings
POST /api/notifications/subscribe
POST /api/notifications/send-push
```

### 4.2 Exemplo de API - Autenticação

**Login de usuário**

```
POST /api/auth/login
```

Request:

| Parâmetro | Tipo   | Obrigatório | Descrição        |
| --------- | ------ | ----------- | ---------------- |
| email     | string | true        | Email do usuário |
| password  | string | true        | Senha do usuário |

Response:

| Parâmetro    | Tipo   | Descrição                            |
| ------------ | ------ | ------------------------------------ |
| token        | string | JWT token de autenticação            |
| user         | object | Dados do usuário                     |
| institutions | array  | Instituições que o usuário faz parte |

Exemplo:

```json
{
  "email": "usuario@exemplo.com",
  "password": "senha123"
}
```

## 5. Arquitetura do Servidor

```mermaid
graph TD
    A[Cliente] --> B[Middleware de Autenticação]
    B --> C[Camada de Controle]
    C --> D[Camada de Serviço]
    D --> E[Camada de Repositório]
    E --> F[(Banco de Dados)]
    
    subgraph Servidor
        B
        C
        D
        E
    end
```

## 6. Modelo de Dados

### 6.1 Diagrama de Entidades

```mermaid
erDiagram
    USER ||--o{ USER_INSTITUTION : belongs_to
    USER ||--o{ USER_GRADUATION : has
    USER ||--o{ ATTENDANCE : records
    USER ||--o{ EVALUATION_RESULT : receives
    USER ||--o{ MESSAGE : sends
    USER ||--o{ USER_BADGE : earns
    USER ||--o{ NOTIFICATION : receives
    USER ||--o{ USER_POINTS : accumulates
    
    INSTITUTION ||--o{ USER_INSTITUTION : has
    INSTITUTION ||--o{ INSTITUTION_MODALITY : offers
    INSTITUTION ||--o{ CLASS : has
    
    MODALITY ||--o{ USER_GRADUATION : in
    MODALITY ||--o{ INSTITUTION_MODALITY : offered_by
    MODALITY ||--o{ CLASS : taught_in
    MODALITY ||--o{ EDUCATIONAL_MODULE : contains
    
    CLASS ||--o{ CLASS_STUDENT : enrolls
    CLASS ||--o{ ATTENDANCE : tracks
    CLASS ||--o{ EVALUATION : conducts
    
    EVALUATION ||--o{ EVALUATION_RESULT : produces
    
    EDUCATIONAL_MODULE ||--o{ LESSON : contains
    
    USER {
        uuid id PK
        string email
        string name
        string avatar_url
        integer age
        boolean profile_public
        timestamp created_at
        timestamp updated_at
    }
    
    INSTITUTION {
        uuid id PK
        string name
        string slug
        string description
        string address
        string phone
        string email
        string avatar_url
        uuid owner_id FK
        enum status
        timestamp created_at
        timestamp updated_at
    }
    
    MODALITY {
        uuid id PK
        string name
        string description
        string color
        json graduation_levels
        timestamp created_at
        timestamp updated_at
    }
    
    CLASS {
        uuid id PK
        string name
        uuid institution_id FK
        uuid modality_id FK
        uuid instructor_id FK
        json schedule
        integer max_students
        enum status
        timestamp created_at
        timestamp updated_at
    }
    
    USER_INSTITUTION {
        uuid id PK
        uuid user_id FK
        uuid institution_id FK
        enum role
        timestamp joined_at
    }
    
    USER_GRADUATION {
        uuid id PK
        uuid user_id FK
        uuid modality_id FK
        string level
        date achieved_at
        uuid institution_id FK
    }
    
    CLASS_STUDENT {
        uuid id PK
        uuid class_id FK
        uuid student_id FK
        date enrolled_at
        enum status
    }
    
    ATTENDANCE {
        uuid id PK
        uuid class_id FK
        uuid student_id FK
        date date
        boolean present
        string notes
        timestamp created_at
    }
    
    EVALUATION {
        uuid id PK
        uuid class_id FK
        uuid instructor_id FK
        string title
        string description
        date evaluation_date
        json criteria
        timestamp created_at
    }
    
    EVALUATION_RESULT {
        uuid id PK
        uuid evaluation_id FK
        uuid student_id FK
        json scores
        decimal total_score
        string feedback
        timestamp created_at
    }
    
    EDUCATIONAL_MODULE {
        uuid id PK
        uuid modality_id FK
        string title
        string description
        integer order_index
        string required_level
        timestamp created_at
    }
    
    LESSON {
        uuid id PK
        uuid module_id FK
        string title
        text content
        string video_url
        integer order_index
        timestamp created_at
    }
    
    MESSAGE {
        uuid id PK
        uuid conversation_id FK
        uuid sender_id FK
        text content
        json attachments
        boolean is_read
        timestamp created_at
    }
    
    CONVERSATION {
        uuid id PK
        string name
        enum type
        uuid class_id FK
        json participants
        timestamp created_at
    }
    
    BADGE {
        uuid id PK
        string name
        string description
        string icon_url
        string color
        enum category
        json criteria
        timestamp created_at
    }
    
    USER_BADGE {
        uuid id PK
        uuid user_id FK
        uuid badge_id FK
        timestamp earned_at
    }
    
    USER_POINTS {
        uuid id PK
        uuid user_id FK
        uuid institution_id FK
        integer total_points
        string current_level
        timestamp updated_at
    }
    
    NOTIFICATION {
        uuid id PK
        uuid user_id FK
        string title
        text content
        enum type
        json data
        boolean is_read
        timestamp created_at
    }
```

### 6.2 DDL (Data Definition Language)

**Tabela de Usuários**

```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    avatar_url TEXT,
    age INTEGER,
    profile_public BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users(email);
```

**Tabela de Instituições**

```sql
CREATE TYPE institution_status AS ENUM ('ACTIVE', 'INACTIVE', 'SUSPENDED');

CREATE TABLE institutions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    description TEXT,
    address TEXT,
    phone VARCHAR(50),
    email VARCHAR(255),
    avatar_url TEXT,
    owner_id UUID NOT NULL REFERENCES users(id),
    status institution_status DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_institutions_owner ON institutions(owner_id);
CREATE INDEX idx_institutions_slug ON institutions(slug);
```

**Tabela de Modalidades**

```sql
CREATE TABLE modalities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    color VARCHAR(7) DEFAULT '#3b82f6',
    graduation_levels JSONB NOT NULL DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_modalities_name ON modalities(name);
```

**Tabela de Turmas**

```sql
CREATE TYPE class_status AS ENUM ('ACTIVE', 'INACTIVE', 'COMPLETED');

CREATE TABLE classes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    institution_id UUID NOT NULL REFERENCES institutions(id),
    modality_id UUID NOT NULL REFERENCES modalities(id),
    instructor_id UUID NOT NULL REFERENCES users(id),
    schedule JSONB NOT NULL DEFAULT '{}',
    max_students INTEGER DEFAULT 30,
    status class_status DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_classes_institution ON classes(institution_id);
CREATE INDEX idx_classes_instructor ON classes(instructor_id);
CREATE INDEX idx_classes_modality ON classes(modality_id);
```

**Tabela de Relacionamento Usuário-Instituição**

```sql
CREATE TYPE user_role AS ENUM ('OWNER', 'ADMIN', 'INSTRUCTOR', 'STUDENT', 'FINANCIAL');

CREATE TABLE user_institutions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    institution_id UUID NOT NULL REFERENCES institutions(id),
    role user_role NOT NULL,
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, institution_id)
);

CREATE INDEX idx_user_institutions_user ON user_institutions(user_id);
CREATE INDEX idx_user_institutions_institution ON user_institutions(institution_id);
```

**Tabela de Graduações**

```sql
CREATE TABLE user_graduations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    modality_id UUID NOT NULL REFERENCES modalities(id),
    level VARCHAR(100) NOT NULL,
    achieved_at DATE NOT NULL,
    institution_id UUID NOT NULL REFERENCES institutions(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_user_graduations_user ON user_graduations(user_id);
CREATE INDEX idx_user_graduations_modality ON user_graduations(modality_id);
```

**Tabela de Conversas**

```sql
CREATE TYPE conversation_type AS ENUM ('PRIVATE', 'GROUP', 'CLASS', 'INSTITUTIONAL');

CREATE TABLE conversations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255),
    type conversation_type NOT NULL,
    class_id UUID REFERENCES classes(id),
    participants JSONB NOT NULL DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_conversations_class ON conversations(class_id);
CREATE INDEX idx_conversations_type ON conversations(type);
```

**Tabela de Mensagens**

```sql
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES conversations(id),
    sender_id UUID NOT NULL REFERENCES users(id),
    content TEXT NOT NULL,
    attachments JSONB DEFAULT '[]',
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_messages_conversation ON messages(conversation_id);
CREATE INDEX idx_messages_sender ON messages(sender_id);
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);
```

**Tabela de Badges**

```sql
CREATE TYPE badge_category AS ENUM ('FREQUENCY', 'PERFORMANCE', 'PARTICIPATION', 'GRADUATION', 'MODALITY', 'INSTITUTION');

CREATE TABLE badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    icon_url TEXT,
    color VARCHAR(7) DEFAULT '#3b82f6',
    category badge_category NOT NULL,
    criteria JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_badges_category ON badges(category);
```

**Tabela de Badges dos Usuários**

```sql
CREATE TABLE user_badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    badge_id UUID NOT NULL REFERENCES badges(id),
    earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, badge_id)
);

CREATE INDEX idx_user_badges_user ON user_badges(user_id);
CREATE INDEX idx_user_badges_badge ON user_badges(badge_id);
```

**Tabela de Pontuação dos Usuários**

```sql
CREATE TABLE user_points (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    institution_id UUID NOT NULL REFERENCES institutions(id),
    total_points INTEGER DEFAULT 0,
    current_level VARCHAR(50) DEFAULT 'Iniciante',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(user_id, institution_id)
);

CREATE INDEX idx_user_points_user ON user_points(user_id);
CREATE INDEX idx_user_points_institution ON user_points(institution_id);
CREATE INDEX idx_user_points_total ON user_points(total_points DESC);
```

**Tabela de Notificações**

```sql
CREATE TYPE notification_type AS ENUM ('MESSAGE', 'EVALUATION', 'BADGE', 'PAYMENT', 'EVENT', 'REMINDER', 'RANKING');

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    title VARCHAR(255) NOT NULL,
    content TEXT,
    type notification_type NOT NULL,
    data JSONB DEFAULT '{}',
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_type ON notifications(type);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX idx_notifications_unread ON notifications(user_id, is_read) WHERE is_read = false;
```

**Dados Iniciais**

```sql
-- Inserir modalidades padrão
INSERT INTO modalities (name, description, graduation_levels) VALUES
('Judô', 'Arte marcial japonesa focada em arremessos e imobilizações', 
 '["Branca", "Amarela", "Laranja", "Verde", "Azul", "Marrom", "Preta 1º Dan", "Preta 2º Dan"]'),
('Karatê', 'Arte marcial japonesa focada em golpes lineares', 
 '["Branca", "Amarela", "Vermelha", "Laranja", "Verde", "Roxa", "Marrom", "Preta 1º Dan"]'),
('Jiu-Jitsu', 'Arte marcial focada em luta no solo e finalizações', 
 '["Branca", "Azul", "Roxa", "Marrom", "Preta", "Coral", "Vermelha"]');

-- Inserir usuário super administrador
INSERT INTO users (email, name, profile_public) VALUES
('superadmin@meudojo.com', 'Super Administrador', false);

-- Inserir badges padrão
INSERT INTO badges (name, description, category, criteria) VALUES
('Primeira Aula', 'Participou da primeira aula', 'PARTICIPATION', '{"attendance_count": 1}'),
('Frequentador', 'Presença em 7 aulas consecutivas', 'FREQUENCY', '{"consecutive_days": 7}'),
('Dedicado', 'Presença em 15 aulas consecutivas', 'FREQUENCY', '{"consecutive_days": 15}'),
('Mestre da Frequência', 'Presença em 30 aulas consecutivas', 'FREQUENCY', '{"consecutive_days": 30}'),
('Excelente Performance', 'Nota A em 5 avaliações', 'PERFORMANCE', '{"grade_a_count": 5}'),
('Primeira Graduação', 'Primeira promoção de faixa', 'GRADUATION', '{"graduation_count": 1}'),
('Comunicativo', 'Enviou 50 mensagens', 'PARTICIPATION', '{"message_count": 50}'),
('Veterano', 'Membro há mais de 1 ano', 'PARTICIPATION', '{"membership_days": 365}');
```

