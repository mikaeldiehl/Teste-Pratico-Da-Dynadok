# Cliente Service - API de Cadastro e Consulta de Clientes

[![Node.js](https://img.shields.io/badge/Node.js-20.x-green.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue.svg)](https://www.typescriptlang.org/)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue.svg)](https://www.docker.com/)

API REST para gerenciamento de clientes, desenvolvida com Clean Architecture, SOLID e práticas modernas de desenvolvimento.

## 🏗️ Arquitetura

O projeto segue os princípios de **Clean Architecture**, organizando o código em camadas bem definidas:

```
src/
├── domain/                     # Camada de Domínio (Entidades e Interfaces)
│   ├── entities/
│   │   ├── BaseEntity.ts       # Entidade base genérica
│   │   └── Cliente.ts          # Entidade Cliente com validação
│   └── repositories/
│       ├── IBaseRepository.ts  # Interface de repositório base
│       └── IClienteRepository.ts
│
├── application/                # Camada de Aplicação (Use Cases)
│   └── usecases/
│       ├── CriarClienteUseCase.ts
│       ├── AtualizarClienteUseCase.ts
│       ├── BuscarClienteUseCase.ts
│       └── ListarClientesUseCase.ts
│
├── infrastructure/             # Camada de Infraestrutura
│   ├── database/
│   │   └── DatabaseConnection.ts
│   ├── repositories/
│   │   ├── BaseRepository.ts   # Implementação genérica do repositório
│   │   └── ClienteRepository.ts
│   ├── cache/
│   │   └── CacheService.ts     # Serviço de cache Redis
│   ├── messaging/
│   │   ├── MessageBroker.ts    # RabbitMQ Producer
│   │   └── ClienteConsumer.ts  # RabbitMQ Consumer
│   └── logger/
│       └── logger.ts           # Winston Logger
│
├── presentation/               # Camada de Apresentação
│   ├── controllers/
│   │   └── ClienteController.ts
│   ├── routes/
│   │   └── clienteRoutes.ts
│   └── middlewares/
│       └── errorHandler.ts
│
└── index.ts                    # Entry point
```

### Princípios SOLID Aplicados

- **S**ingle Responsibility Principle: Cada classe tem uma única responsabilidade
- **O**pen/Closed Principle: Código aberto para extensão, fechado para modificação
- **L**iskov Substitution Principle: Uso de interfaces e herança adequada
- **I**nterface Segregation Principle: Interfaces específicas e coesas
- **D**ependency Inversion Principle: Dependência de abstrações, não de implementações concretas

## 🚀 Tecnologias

- **Node.js 20** com **TypeScript**
- **Express.js** - Framework web
- **MongoDB** - Banco de dados NoSQL
- **Redis** - Cache em memória
- **RabbitMQ** - Message broker para mensageria
- **Docker & Docker Compose** - Containerização
- **Jest** - Testes unitários
- **Winston** - Logging estruturado

## 📋 Pré-requisitos

- Docker e Docker Compose instalados
- Node.js 20+ (para desenvolvimento local)
- npm ou yarn

## 🐳 Execução com Docker (Recomendado)

### 1. Clone o repositório

```bash
git clone <repository-url>
cd cliente-service
```

### 2. Crie o arquivo .env

```bash
cp .env.example .env
```

### 3. Inicie todos os serviços

```bash
docker-compose up -d
```

Este comando irá iniciar:
- **API** na porta `3000`
- **MongoDB** na porta `27017`
- **Redis** na porta `6379`
- **RabbitMQ** na porta `5672` (Management UI na `15672`)

### 4. Verifique os logs

```bash
docker-compose logs -f api
```

### 5. Acesse a API

- **API Health Check**: http://localhost:3000/health
- **RabbitMQ Management**: http://localhost:15672 (guest/guest)

## 💻 Execução Local (Desenvolvimento)

### 1. Instale as dependências

```bash
npm install
```

### 2. Inicie os serviços de infraestrutura

```bash
docker-compose up -d mongodb redis rabbitmq
```

### 3. Configure o .env para localhost

```env
NODE_ENV=development
PORT=3000
MONGO_URI=mongodb://localhost:27017/clientes_db
REDIS_HOST=localhost
REDIS_PORT=6379
RABBITMQ_URL=amqp://localhost:5672
RABBITMQ_QUEUE=cliente_cadastrado
```

### 4. Execute em modo de desenvolvimento

```bash
npm run dev
```

## 🧪 Testes

### Executar todos os testes

```bash
npm test
```

### Executar testes em modo watch

```bash
npm run test:watch
```

### Gerar relatório de cobertura

```bash
npm run test:coverage
```

## 📡 Endpoints da API

### Health Check

```http
GET /health
```

### Criar Cliente

```http
POST /api/clientes
Content-Type: application/json

{
  "nome": "João Silva",
  "email": "joao@example.com",
  "telefone": "11999999999"
}
```

**Resposta:** `201 Created`

```json
{
  "id": "507f1f77bcf86cd799439011",
  "nome": "João Silva",
  "email": "joao@example.com",
  "telefone": "11999999999",
  "createdAt": "2025-11-01T10:00:00.000Z",
  "updatedAt": "2025-11-01T10:00:00.000Z"
}
```

### Buscar Cliente por ID

```http
GET /api/clientes/:id
```

**Resposta:** `200 OK`

```json
{
  "id": "507f1f77bcf86cd799439011",
  "nome": "João Silva",
  "email": "joao@example.com",
  "telefone": "11999999999",
  "createdAt": "2025-11-01T10:00:00.000Z",
  "updatedAt": "2025-11-01T10:00:00.000Z"
}
```

> ℹ️ **Cache**: Este endpoint utiliza Redis para cache. A primeira consulta busca do MongoDB, as seguintes retornam do cache (TTL de 1 hora).

### Atualizar Cliente

```http
PUT /api/clientes/:id
Content-Type: application/json

{
  "nome": "João Pedro Silva",
  "telefone": "11988888888"
}
```

**Resposta:** `200 OK`

### Listar Todos os Clientes

```http
GET /api/clientes
```

**Resposta:** `200 OK`

```json
[
  {
    "id": "507f1f77bcf86cd799439011",
    "nome": "João Silva",
    "email": "joao@example.com",
    "telefone": "11999999999",
    "createdAt": "2025-11-01T10:00:00.000Z",
    "updatedAt": "2025-11-01T10:00:00.000Z"
  }
]
```

## 📨 Mensageria (RabbitMQ)

Quando um cliente é criado, um evento é publicado na fila `cliente_cadastrado`. Um consumer processa esses eventos e registra nos logs.

### Estrutura do Evento

```json
{
  "id": "507f1f77bcf86cd799439011",
  "nome": "João Silva",
  "email": "joao@example.com",
  "telefone": "11999999999",
  "timestamp": "2025-11-01T10:00:00.000Z"
}
```

### Monitorar Filas

Acesse: http://localhost:15672

## 🔧 Build e Deploy

### Build da aplicação

```bash
npm run build
```

### Build da imagem Docker

```bash
docker build -t cliente-service:latest .
```

## 🛠️ Scripts Disponíveis

- `npm run build` - Compila o TypeScript
- `npm start` - Inicia a aplicação compilada
- `npm run dev` - Modo desenvolvimento com hot-reload
- `npm test` - Executa testes
- `npm run test:watch` - Testes em modo watch
- `npm run test:coverage` - Relatório de cobertura

## 📊 Monitoramento e Logs

A aplicação utiliza **Winston** para logging estruturado. Logs incluem:

- Requisições HTTP
- Operações de banco de dados
- Eventos de cache
- Mensagens RabbitMQ
- Erros e exceções

## 🔐 Segurança

- **Helmet.js** - Headers de segurança HTTP
- **CORS** - Configurado para controle de acesso
- Validação de dados de entrada
- Tratamento centralizado de erros

## 🎯 Funcionalidades Implementadas

✅ CRUD completo de clientes  
✅ Validação de entidades no domínio  
✅ Cache com Redis nas consultas  
✅ Mensageria com RabbitMQ  
✅ Clean Architecture com separação de camadas  
✅ Princípios SOLID  
✅ Entidade base genérica (BaseEntity)  
✅ Repositório base genérico (BaseRepository)  
✅ Testes unitários  
✅ Docker e Docker Compose  
✅ Logging estruturado  
✅ Health check endpoint  
✅ Graceful shutdown  

## 📝 Próximos Passos (Melhorias Futuras)

- [ ] Implementar paginação na listagem
- [ ] Adicionar autenticação JWT
- [ ] Implementar rate limiting
- [ ] Adicionar testes de integração
- [ ] Configurar CI/CD pipeline
- [ ] Adicionar documentação Swagger/OpenAPI
- [ ] Implementar soft delete
- [ ] Adicionar métricas com Prometheus

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT.

## 👨‍💻 Autor

Desenvolvido como teste técnico demonstrando boas práticas de desenvolvimento, Clean Architecture e SOLID.

---

**⚡ Made with TypeScript, Clean Architecture and SOLID principles**
