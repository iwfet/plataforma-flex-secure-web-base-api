# Sistema de Autenticação e Autorização Completo - NestJS com TypeORM e JWT

Este projeto implementa um sistema de autenticação e autorização completo em NestJS com TypeORM e JWT, incluindo gerenciamento de usuários, papéis, telas, permissões e suporte para múltiplos dispositivos.

## Características

- 🔐 **Autenticação JWT**
    - Login/Registro de usuários
    - Refresh tokens
    - Blacklisting de tokens
    - Expiração automática
    - Suporte a múltiplos dispositivos

- 👤 **Gerenciamento de Usuários**
    - CRUD completo
    - Senhas criptografadas com bcrypt
    - Status ativo/inativo
    - Flag de administrador

- 👥 **Sistema de Papéis**
    - Cada usuário possui um papel
    - Papéis definem permissões de acesso
    - Gerenciamento flexível de permissões
    - **NOVO**: Módulo dedicado para atribuição de papéis a usuários

- 🖥️ **Telas e Endpoints**
    - Telas mapeiam funcionalidades do sistema
    - Endpoints específicos por tela
    - Controle granular de permissões por método HTTP
    - Documentação integrada de endpoints
    - Estrutura hierárquica (telas e subtelas)

- 📱 **Gerenciamento de Dispositivos**
    - Suporte para login em vários dispositivos
    - Revogação por dispositivo específico
    - Rastreamento de atividade
    - Detecção de dispositivos suspeitos

- 🔑 **Redefinição de Senha**
    - Tokens de redefinição seguros
    - Expiração automática
    - Limite de tentativas por dia
    - Envio de emails personalizados

- 🔄 **Cache de Permissões**
    - Cache automático para melhor performance
    - Invalidação inteligente de cache
    - Tempo de expiração configurável

## Estrutura do Projeto

O projeto segue uma estrutura modular, onde cada entidade tem seu próprio módulo com:
- Entidade (Entity)
- Modelo (Model)
- Fábrica (Factory)
- Repositório (Repository)
- Serviço (Service)
- Controlador (Controller)

### Módulos Principais

- `auth` - Autenticação e autorização
- `usuarios` - Gerenciamento de usuários
- `papeis` - Gerenciamento de papéis
- `telas` - Gerenciamento de telas
- `endpoint-telas` - Associação de endpoints a telas com suporte a métodos HTTP
- `refresh-tokens` - Gerenciamento de refresh tokens
- `password-reset` - Funcionalidade de reset de senha
- `device-sessions` - Gerenciamento de sessões de dispositivos
- `usuario-papel-gerenciamento` - **NOVO**: Módulo para gerenciar atribuições de papéis a usuários

## Controle de Acesso Avançado

### Proteção por Método HTTP

Os endpoints são protegidos não apenas pelo caminho, mas também pelo método HTTP:

```typescript
// Em EndpointTelaEntity
export enum HttpMethod {
    GET = 'GET',
    POST = 'POST',
    PUT = 'PUT',
    PATCH = 'PATCH',
    DELETE = 'DELETE'
}

@Column({
    type: 'enum',
    enum: HttpMethod,
    nullable: true
})
method: HttpMethod;

@Column({ nullable: true })
description: string;
```

Isso permite controle de acesso granular onde, por exemplo, um usuário pode ter permissão para fazer `GET` em um recurso, mas não `POST`, `PUT` ou `DELETE`.

### Proteção de Rotas

O sistema usa dois guardas principais:

- `JwtAuthGuard`: Valida o token JWT e injeta o usuário no request
- `PermissionsGuard`: Verifica se o usuário tem permissão para acessar o endpoint

```typescript
// Exemplo de proteção de rota
@UseGuards(JwtAuthGuard)
@Controller('usuarios')
export class UsuariosController {
    // ...
}
```

### Decoradores

- `@Public()`: Marca uma rota como pública (não requer autenticação)
- `@AllowAccess()`: Permite acesso sem verificar permissões específicas

```typescript
// Rota pública
@Public()
@Post('login')
async login(@Body() loginDto: LoginDto) {
    // ...
}

// Rota que precisa apenas de autenticação mas ignora permissões
@AllowAccess()
@UseGuards(JwtAuthGuard)
@Get('profile')
getProfile(@Request() req) {
    return req.user;
}
```

## Pré-requisitos

- Node.js (v18+)
- PostgreSQL
- Redis (para cache)
- Servidor SMTP para envio de emails (opcional)

## Instalação

1. Clone o repositório
```bash
git clone https://github.com/seu-usuario/seu-repositorio.git
cd seu-repositorio
```

2. Instale as dependências
```bash
npm install
```

3. Configure o arquivo `.env` com suas informações
```bash
# Banco de dados
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nome_do_banco
DB_USER=usuario
DB_PASSWORD=senha

# JWT
JWT_SECRET=sua_chave_secreta_muito_segura
ACCESS_TOKEN_EXPIRATION=20m

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# SMTP (opcional, para envio de emails de redefinição de senha)
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_REMETENTE=sistema@example.com
EMAIL_ERRO_DESTINATARIO=erros@example.com

# Servidor
SERVER_PORT=5000
SERVER_HOST=0.0.0.0
```

4. Execute o seed para criar dados iniciais
```bash
npm run seed
```

5. Inicie o servidor
```bash
npm run start:dev
```

## Usuários Iniciais

O seed cria os seguintes usuários para teste:

| Email | Senha | Papel | Admin |
|-------|-------|-------|-------|
| admin@sistema.com | admin123 | Administrador | Sim |
| operador@sistema.com | operador123 | Operador | Não |
| visualizador@sistema.com | visualizador123 | Visualizador | Não |

## APIs Disponíveis

### Autenticação

- `POST /api/v1/auth/login` - Login
- `POST /api/v1/auth/register` - Registro de novo usuário
- `POST /api/v1/auth/refresh` - Renovar token
- `POST /api/v1/auth/logout` - Logout
- `GET /api/v1/auth/profile` - Obter perfil do usuário
- `POST /api/v1/auth/password-reset/request` - Solicitar redefinição de senha
- `POST /api/v1/auth/password-reset/reset` - Redefinir senha
- `GET /api/v1/auth/password-reset/verify/:token` - Verificar token de redefinição
- `DELETE /api/v1/auth/device/:deviceId` - Revogar acesso de um dispositivo

### Usuários

- `GET /api/v1/usuarios` - Listar usuários
- `GET /api/v1/usuarios/:id` - Obter usuário
- `POST /api/v1/usuarios` - Criar usuário
- `PATCH /api/v1/usuarios/:id` - Atualizar usuário
- `DELETE /api/v1/usuarios/:id` - Remover usuário
- `POST /api/v1/usuarios/:id/change-password` - Alterar senha

### Papéis

- `GET /api/v1/papeis` - Listar papéis
- `GET /api/v1/papeis/:id` - Obter papel
- `POST /api/v1/papeis` - Criar papel
- `PATCH /api/v1/papeis/:id` - Atualizar papel
- `DELETE /api/v1/papeis/:id` - Remover papel
- `POST /api/v1/papeis/:id/telas/:telaId` - Adicionar permissão
- `DELETE /api/v1/papeis/:id/telas/:telaId` - Remover permissão
- `GET /api/v1/papeis/:id/permissoes` - Listar permissões

### Gerenciamento de Atribuição de Papéis (NOVO)

- `POST /api/v1/usuario-papel/:usuarioId/papel/:papelId` - Atribuir papel a um usuário por parâmetros
- `POST /api/v1/usuario-papel/atribuir` - Atribuir papel a um usuário por corpo da requisição
- `DELETE /api/v1/usuario-papel/:usuarioId/papel` - Remover papel de um usuário
- `GET /api/v1/usuario-papel/usuarios/:papelId` - Listar usuários com determinado papel
- `GET /api/v1/usuario-papel/papel/:usuarioId` - Buscar o papel de um usuário específico
- `GET /api/v1/usuario-papel` - Listar todas as atribuições de papéis

### Telas

- `GET /api/v1/telas` - Listar telas
- `GET /api/v1/telas/:id` - Obter tela
- `POST /api/v1/telas` - Criar tela
- `PATCH /api/v1/telas/:id` - Atualizar tela
- `DELETE /api/v1/telas/:id` - Remover tela
- `POST /api/v1/telas/:id/endpoints` - Adicionar endpoint
- `DELETE /api/v1/telas/:id/endpoints/:endpointId` - Remover endpoint
- `GET /api/v1/telas/:id/endpoints` - Listar endpoints (opcionalmente filtrados por método HTTP)
- `GET /api/v1/telas/endpoints/methods` - Listar métodos HTTP disponíveis
- `GET /api/v1/telas/:id/subtelas` - Listar subtelas
- `PATCH /api/v1/telas/:id/mover-para/:novoPaiId` - Mover tela para outro pai
- `POST /api/v1/telas/:id/reordenar-subtelas` - Reordenar subtelas

### Sessões de Dispositivos

- `GET /api/v1/device-sessions` - Listar dispositivos ativos
- `GET /api/v1/device-sessions/all` - Listar todos os dispositivos
- `DELETE /api/v1/device-sessions/:deviceId` - Revogar dispositivo

## Exemplos de Uso

### Login

```typescript
// Requisição
const response = await fetch('http://localhost:5000/api/v1/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'admin@sistema.com',
    senha: 'admin123',
    deviceName: 'Meu Celular',
    plataforma: 'Android'
  })
});

// Resposta
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "7f58a9e7c8d...",
  "user": {
    "id": 1,
    "email": "admin@sistema.com",
    "nomeUsuario": "Administrador",
    "admin": true,
    "papel": "Administrador",
    "telasPermitidas": [
      {
        "id": 1,
        "nomeTela": "Dashboard",
        "path": "/dashboard",
        "descricao": "Painel principal",
        "ativo": true,
        "ordem": 1,
        "icone": "dashboard",
        "subtelas": []
      },
      // ... outras telas
    ]
  },
  "deviceId": "a1b2c3d4e5f6..."
}
```

### Adicionar Endpoint com Método e Descrição

```typescript
// Requisição
const response = await fetch('http://localhost:5000/api/v1/telas/1/endpoints', {
  method: 'POST',
  headers: { 
    'Content-Type': 'application/json',
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  },
  body: JSON.stringify({
    endpoint: '/api/v1/custom-endpoint',
    method: 'GET',
    description: 'Endpoint personalizado para busca de dados'
  })
});

// Resposta
{
  "id": 25,
  "endpoint": "/api/v1/custom-endpoint",
  "telaId": 1,
  "method": "GET",
  "description": "Endpoint personalizado para busca de dados"
}
```

### Atribuir Papel a um Usuário (NOVO)

```typescript
// Requisição via parâmetros de URL
const response = await fetch('http://localhost:5000/api/v1/usuario-papel/1/papel/2', {
  method: 'POST',
  headers: { 
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  }
});

// OU via corpo da requisição
const response = await fetch('http://localhost:5000/api/v1/usuario-papel/atribuir', {
  method: 'POST',
  headers: { 
    'Content-Type': 'application/json',
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  },
  body: JSON.stringify({
    usuarioId: 1,
    papelId: 2
  })
});

// Resposta
{
  "id": 1,
  "usuarioId": 1,
  "papelId": 2,
  "nomeUsuario": "Administrador",
  "nomePapel": "Operador"
}
```

### Listar Usuários por Papel (NOVO)

```typescript
// Requisição
const response = await fetch('http://localhost:5000/api/v1/usuario-papel/usuarios/1', {
  method: 'GET',
  headers: { 
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...'
  }
});

// Resposta
[
  {
    "id": 1,
    "usuarioId": 1,
    "papelId": 1,
    "nomeUsuario": "Administrador",
    "nomePapel": "Administrador"
  },
  {
    "id": 4,
    "usuarioId": 4,
    "papelId": 1,
    "nomeUsuario": "João Silva",
    "nomePapel": "Administrador"
  }
]
```

## Personalizando e Estendendo

O sistema foi projetado para ser facilmente extensível. Algumas sugestões de personalizações:

1. **Autenticação Multi-fator**
    - Adicione um módulo para OTP (One-Time Password)
    - Integre com Google Authenticator ou SMS

2. **Políticas de Senha**
    - Implemente validadores para exigir senhas fortes
    - Adicione histórico de senhas para evitar reutilização

3. **Auditoria**
    - Crie um módulo para registrar todas as ações sensíveis
    - Implemente alertas para atividades suspeitas

4. **Integração com Provedores Externos**
    - Adicione login com Google, Facebook, etc.
    - Implemente SAML para SSO corporativo

5. **Controles de Permissão Adicionais**
    - Implemente permissões baseadas em recursos
    - Adicione suporte para permissões temporárias

## Segurança

O sistema implementa várias medidas de segurança:

- Senhas armazenadas com hash bcrypt
- Tokens JWT com expiração curta
- Refresh tokens para renovação segura
- Proteção contra ataques de força bruta
- Cache de permissões com invalidação inteligente
- Controle granular por método HTTP
- Revogar sessões de dispositivos suspeitos

## Contribuição

Contribuições são bem-vindas! Por favor, siga estes passos:

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -am 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Crie um Pull Request

## Licença

Este projeto está licenciado sob a licença MIT - veja o arquivo LICENSE para detalhes.