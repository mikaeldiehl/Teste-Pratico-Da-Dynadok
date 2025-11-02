# Cliente Service

API REST para gerenciamento de clientes desenvolvida com Clean Architecture, SOLID e TypeScript.

## Estrutura do Projeto

Este projeto implementa uma arquitetura em camadas seguindo os princípios de Clean Architecture:

- **Domain**: Entidades e regras de negócio
- **Application**: Casos de uso (use cases)
- **Infrastructure**: Implementações técnicas (repositórios, cache, mensageria)
- **Presentation**: Controllers e rotas HTTP

## Tecnologias

- Node.js + TypeScript
- MongoDB
- Redis
- RabbitMQ
- Express.js
- Jest (testes)
- Docker

## Como Executar

### Usando Docker (Recomendado)

```bash
# Dar permissão ao script
chmod +x start.sh

# Executar
./start.sh
```

Ou manualmente:

```bash
docker-compose up -d
```

### Localmente

```bash
# Instalar dependências
npm install

# Iniciar serviços (MongoDB, Redis, RabbitMQ)
docker-compose up -d mongodb redis rabbitmq

# Executar em modo dev
npm run dev
```

## Testes

```bash
npm test
```

## Documentação Completa

Veja [README.md](README.md) para documentação completa.
