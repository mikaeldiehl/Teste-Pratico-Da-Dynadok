# Exemplos de Requisições - Cliente API

Este arquivo contém exemplos de requisições HTTP para testar a API.
Você pode usar ferramentas como curl, Postman, Insomnia ou a extensão REST Client do VS Code.

## Health Check

```http
GET http://localhost:3000/health
```

## Criar Cliente

```http
POST http://localhost:3000/api/clientes
Content-Type: application/json

{
  "nome": "João Silva",
  "email": "joao.silva@example.com",
  "telefone": "11999999999"
}
```

## Criar Outro Cliente

```http
POST http://localhost:3000/api/clientes
Content-Type: application/json

{
  "nome": "Maria Santos",
  "email": "maria.santos@example.com",
  "telefone": "11988888888"
}
```

## Buscar Cliente por ID

```http
GET http://localhost:3000/api/clientes/507f1f77bcf86cd799439011
```

> ⚠️ Substitua o ID pelo ID real retornado ao criar um cliente

## Listar Todos os Clientes

```http
GET http://localhost:3000/api/clientes
```

## Atualizar Cliente

```http
PUT http://localhost:3000/api/clientes/507f1f77bcf86cd799439011
Content-Type: application/json

{
  "nome": "João Pedro Silva",
  "telefone": "11977777777"
}
```

> ⚠️ Substitua o ID pelo ID real retornado ao criar um cliente

---

## Exemplos com cURL

### Criar Cliente
```bash
curl -X POST http://localhost:3000/api/clientes \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "João Silva",
    "email": "joao.silva@example.com",
    "telefone": "11999999999"
  }'
```

### Listar Clientes
```bash
curl http://localhost:3000/api/clientes
```

### Buscar Cliente por ID
```bash
curl http://localhost:3000/api/clientes/CLIENTE_ID
```

### Atualizar Cliente
```bash
curl -X PUT http://localhost:3000/api/clientes/CLIENTE_ID \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "João Pedro Silva",
    "telefone": "11977777777"
  }'
```

---

## Testes de Validação

### Criar Cliente com Email Inválido (deve falhar)
```http
POST http://localhost:3000/api/clientes
Content-Type: application/json

{
  "nome": "Teste",
  "email": "email-invalido",
  "telefone": "11999999999"
}
```

### Criar Cliente com Dados Faltando (deve falhar)
```http
POST http://localhost:3000/api/clientes
Content-Type: application/json

{
  "nome": "Teste"
}
```

### Criar Cliente com Email Duplicado (deve falhar)
```http
POST http://localhost:3000/api/clientes
Content-Type: application/json

{
  "nome": "Outro Nome",
  "email": "joao.silva@example.com",
  "telefone": "11999999998"
}
```

---

## Monitorar Mensageria

Após criar um cliente, verifique a fila no RabbitMQ Management:

1. Acesse: http://localhost:15672
2. Login: guest / guest
3. Vá em "Queues" e veja a fila "cliente_cadastrado"

## Verificar Cache Redis

```bash
# Conectar ao Redis
docker exec -it cliente-redis redis-cli

# Ver todas as chaves
KEYS *

# Ver valor de uma chave específica
GET cliente:CLIENTE_ID

# Limpar cache
FLUSHALL
```

## Logs da Aplicação

```bash
# Ver logs em tempo real
docker-compose logs -f api

# Ver últimas 100 linhas
docker-compose logs --tail=100 api
```
