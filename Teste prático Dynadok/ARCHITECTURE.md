# Arquitetura do Sistema

## Visão Geral

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENTE (HTTP)                          │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                    PRESENTATION LAYER                           │
│  ┌────────────────┐  ┌──────────────┐  ┌───────────────────┐  │
│  │  Controllers   │  │   Routes     │  │   Middlewares     │  │
│  │  - Cliente     │  │  - /clientes │  │  - ErrorHandler   │  │
│  └────────────────┘  └──────────────┘  └───────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                   APPLICATION LAYER                             │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                    USE CASES                            │   │
│  │  • CriarClienteUseCase                                  │   │
│  │  • AtualizarClienteUseCase                              │   │
│  │  • BuscarClienteUseCase                                 │   │
│  │  • ListarClientesUseCase                                │   │
│  └─────────────────────────────────────────────────────────┘   │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                      DOMAIN LAYER                               │
│  ┌──────────────────┐           ┌─────────────────────────┐    │
│  │   Entities       │           │   Repository Interfaces │    │
│  │  • BaseEntity    │           │  • IBaseRepository      │    │
│  │  • Cliente       │           │  • IClienteRepository   │    │
│  │    - validate()  │           │                         │    │
│  └──────────────────┘           └─────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                  INFRASTRUCTURE LAYER                           │
│                                                                 │
│  ┌───────────────────┐  ┌──────────────┐  ┌────────────────┐  │
│  │  Repositories     │  │   Cache      │  │   Messaging    │  │
│  │  • BaseRepository │  │ • Redis      │  │  • RabbitMQ    │  │
│  │  • ClienteRepo    │  │ • CacheServ  │  │  • Publisher   │  │
│  └─────────┬─────────┘  └──────────────┘  │  • Consumer    │  │
│            │                               └────────────────┘  │
│            ▼                                                    │
│  ┌───────────────────┐  ┌──────────────┐                      │
│  │   Database        │  │   Logger     │                      │
│  │  • MongoDB        │  │  • Winston   │                      │
│  │  • Connection     │  └──────────────┘                      │
│  └───────────────────┘                                         │
└─────────────────────────────────────────────────────────────────┘
```

## Fluxo de Dados

### 1. Criar Cliente

```
Cliente HTTP
    │
    ▼
[POST /api/clientes]
    │
    ▼
ClienteController.criar()
    │
    ├──▶ CriarClienteUseCase.execute()
    │        │
    │        ├──▶ Cliente.validate() (Domain)
    │        │
    │        ├──▶ ClienteRepository.findByEmail() (Check)
    │        │        │
    │        │        ▼
    │        │    [MongoDB Query]
    │        │
    │        ├──▶ ClienteRepository.create()
    │        │        │
    │        │        ▼
    │        │    [MongoDB Insert]
    │        │
    │        ▼
    │    Cliente criado
    │
    ├──▶ MessageBroker.publishClienteCadastrado()
    │        │
    │        ▼
    │    [RabbitMQ Queue]
    │        │
    │        ▼
    │    ClienteConsumer.process()
    │        │
    │        ▼
    │    [Logger - Evento processado]
    │
    ▼
[Response 201] Cliente + ID
```

### 2. Buscar Cliente (com Cache)

```
Cliente HTTP
    │
    ▼
[GET /api/clientes/:id]
    │
    ▼
ClienteController.buscar()
    │
    ├──▶ CacheService.get(key)
    │        │
    │        ├──▶ [Redis GET]
    │        │
    │        ├──▶ Cache HIT?
    │        │     │
    │        │     ├─ SIM ──▶ Return cached data
    │        │     │
    │        │     └─ NÃO ──▶ Continue
    │        │
    │        ▼
    ├──▶ BuscarClienteUseCase.execute()
    │        │
    │        ├──▶ ClienteRepository.findById()
    │        │        │
    │        │        ▼
    │        │    [MongoDB Query]
    │        │
    │        ▼
    │    Cliente encontrado
    │
    ├──▶ CacheService.set(key, data, ttl)
    │        │
    │        ▼
    │    [Redis SET EX 3600]
    │
    ▼
[Response 200] Cliente
```

### 3. Atualizar Cliente

```
Cliente HTTP
    │
    ▼
[PUT /api/clientes/:id]
    │
    ▼
ClienteController.atualizar()
    │
    ├──▶ AtualizarClienteUseCase.execute()
    │        │
    │        ├──▶ ClienteRepository.findById()
    │        │        │
    │        │        ▼
    │        │    [MongoDB Query]
    │        │
    │        ├──▶ Cliente.validate() (novo dados)
    │        │
    │        ├──▶ ClienteRepository.update()
    │        │        │
    │        │        ▼
    │        │    [MongoDB Update]
    │        │
    │        ▼
    │    Cliente atualizado
    │
    ├──▶ CacheService.del(key) (Invalidate)
    │        │
    │        ▼
    │    [Redis DEL]
    │
    ▼
[Response 200] Cliente atualizado
```

## Camadas e Responsabilidades

### 📊 Presentation Layer
- **Responsabilidade**: Interface com o mundo externo
- **Componentes**: Controllers, Routes, Middlewares
- **Não conhece**: Detalhes de implementação da infraestrutura

### 💼 Application Layer
- **Responsabilidade**: Orquestração de casos de uso
- **Componentes**: Use Cases
- **Não conhece**: HTTP, Database específico, Cache específico

### 🎯 Domain Layer
- **Responsabilidade**: Regras de negócio
- **Componentes**: Entities, Repository Interfaces
- **Não conhece**: Nada sobre infraestrutura ou apresentação

### 🔧 Infrastructure Layer
- **Responsabilidade**: Implementações técnicas
- **Componentes**: Repositories, Cache, Messaging, Database
- **Implementa**: Interfaces definidas no Domain

## Princípios SOLID Aplicados

### Single Responsibility (S)
- Cada classe tem uma única responsabilidade
- `Cliente` → validação de dados
- `ClienteRepository` → persistência
- `CacheService` → cache
- `MessageBroker` → mensageria

### Open/Closed (O)
- `BaseEntity` e `BaseRepository` são genéricos
- Novos tipos podem ser adicionados sem modificar código existente
- Use cases podem ser estendidos

### Liskov Substitution (L)
- Qualquer implementação de `IClienteRepository` pode substituir outra
- `ClienteRepository` extends `BaseRepository`

### Interface Segregation (I)
- Interfaces específicas: `IClienteRepository`, `IBaseRepository`
- Clientes não dependem de métodos que não usam

### Dependency Inversion (D)
- Use cases dependem de interfaces, não de implementações
- Controllers recebem dependências via construtor (DI)

## Stack Tecnológica

```
┌──────────────────────────────────────────┐
│          TypeScript + Node.js            │
├──────────────────────────────────────────┤
│  Framework: Express.js                   │
│  Testing: Jest                           │
│  Logging: Winston                        │
└──────────────────────────────────────────┘

┌──────────────────────────────────────────┐
│         Serviços (Docker)                │
├──────────────────────────────────────────┤
│  Database: MongoDB 7                     │
│  Cache: Redis 7                          │
│  Message Broker: RabbitMQ 3              │
└──────────────────────────────────────────┘
```

## Escalabilidade

### Horizontal
- API pode ter múltiplas instâncias
- Load balancer distribuirá requisições
- Cache compartilhado (Redis)
- Mensageria desacoplada (RabbitMQ)

### Vertical
- Aumentar recursos de containers individuais
- Configurável via docker-compose

### Performance
- **Cache Redis**: Reduz carga no MongoDB
- **Mensageria Assíncrona**: Processamento não-bloqueante
- **Índices MongoDB**: Busca rápida por email/id
- **Connection Pooling**: Reutilização de conexões

## Observabilidade

### Logs
- Winston com formato JSON estruturado
- Níveis: debug, info, warn, error
- Contexto completo em cada log

### Monitoramento
- Health check endpoint
- RabbitMQ Management UI
- Docker stats para recursos

### Métricas (Futuro)
- Prometheus + Grafana
- APM (Application Performance Monitoring)
- Distributed Tracing
