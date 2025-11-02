# Troubleshooting Guide

## Problemas Comuns e Soluções

### 1. Erro ao iniciar containers Docker

**Problema**: Containers não iniciam ou falham no health check

**Solução**:
```bash
# Limpar tudo e reiniciar
docker-compose down -v
docker-compose up -d --build

# Ver logs específicos
docker-compose logs mongodb
docker-compose logs redis
docker-compose logs rabbitmq
docker-compose logs api
```

### 2. Porta já em uso

**Problema**: `Error: bind: address already in use`

**Solução**:
```bash
# Verificar o que está usando a porta
sudo lsof -i :3000
sudo lsof -i :27017
sudo lsof -i :6379
sudo lsof -i :5672

# Matar processo (substitua PID)
kill -9 PID

# Ou mudar a porta no docker-compose.yml
```

### 3. MongoDB não conecta

**Problema**: `MongoServerError: connect ECONNREFUSED`

**Solução**:
```bash
# Verificar status
docker-compose ps

# Reiniciar MongoDB
docker-compose restart mongodb

# Ver logs
docker-compose logs mongodb

# Testar conexão manualmente
docker exec -it cliente-mongodb mongosh
```

### 4. Redis não conecta

**Problema**: `Error: Redis connection failed`

**Solução**:
```bash
# Verificar Redis
docker exec -it cliente-redis redis-cli ping
# Deve retornar: PONG

# Reiniciar Redis
docker-compose restart redis
```

### 5. RabbitMQ não conecta

**Problema**: `Error: AMQP connection failed`

**Solução**:
```bash
# Verificar RabbitMQ
docker-compose logs rabbitmq

# Reiniciar RabbitMQ
docker-compose restart rabbitmq

# Acessar Management UI
# http://localhost:15672 (guest/guest)
```

### 6. API não responde

**Problema**: Timeout ou erro 502/503

**Solução**:
```bash
# Ver logs da API
docker-compose logs -f api

# Reiniciar API
docker-compose restart api

# Verificar se está rodando
curl http://localhost:3000/health
```

### 7. Testes falhando

**Problema**: Testes não passam

**Solução**:
```bash
# Limpar node_modules e reinstalar
rm -rf node_modules package-lock.json
npm install

# Executar testes com mais informações
npm test -- --verbose

# Executar teste específico
npm test -- Cliente.test.ts
```

### 8. TypeScript errors

**Problema**: Erros de compilação TypeScript

**Solução**:
```bash
# Limpar build anterior
rm -rf dist

# Recompilar
npm run build

# Verificar tsconfig
cat tsconfig.json
```

### 9. Dependências não instaladas

**Problema**: `Cannot find module 'express'` ou similar

**Solução**:
```bash
# Instalar todas as dependências
npm install

# Ou reinstalar
npm ci
```

### 10. Permissão negada no start.sh

**Problema**: `Permission denied: ./start.sh`

**Solução**:
```bash
chmod +x start.sh
./start.sh
```

## Comandos Úteis de Debug

### Ver todos os containers
```bash
docker ps -a
```

### Ver uso de recursos
```bash
docker stats
```

### Entrar em um container
```bash
docker exec -it cliente-api sh
docker exec -it cliente-mongodb mongosh
docker exec -it cliente-redis redis-cli
```

### Verificar rede Docker
```bash
docker network ls
docker network inspect teste-técnico-dynadok_cliente-network
```

### Limpar tudo do Docker
```bash
# ⚠️ CUIDADO: Remove TODOS os containers, imagens, volumes
docker system prune -a --volumes
```

### Verificar volumes
```bash
docker volume ls
docker volume inspect teste-técnico-dynadok_mongodb_data
```

## Variáveis de Ambiente

Se tiver problemas com variáveis de ambiente:

1. Verifique se o arquivo `.env` existe
2. Verifique se as variáveis estão corretas
3. Reinicie os containers após mudar o `.env`

```bash
# Ver variáveis em uso
docker-compose config
```

## Performance

### API está lenta

1. Verificar logs de erro
2. Verificar conexões com MongoDB/Redis/RabbitMQ
3. Verificar uso de memória/CPU: `docker stats`
4. Verificar índices no MongoDB

### Memória insuficiente

```bash
# Aumentar memória do Docker Desktop
# Settings > Resources > Memory > Aplicar

# Ou limitar recursos no docker-compose.yml
services:
  api:
    deploy:
      resources:
        limits:
          memory: 512M
```

## Cache não funcionando

```bash
# Verificar se Redis está funcionando
docker exec -it cliente-redis redis-cli

# Listar todas as chaves
KEYS *

# Ver uma chave específica
GET cliente:CLIENTE_ID

# Limpar cache
FLUSHALL
```

## Mensageria não funcionando

```bash
# Ver filas no RabbitMQ
# http://localhost:15672

# Ver logs do consumer
docker-compose logs -f api | grep "Processando evento"

# Reenviar mensagem manualmente no Management UI
```

## Logs Estruturados

Para ver logs mais detalhados:

1. Altere `NODE_ENV` para `development` no `.env`
2. Reinicie a aplicação
3. Logs incluirão mais detalhes de debug

## Ainda com problemas?

1. Verifique o README.md
2. Veja os logs: `docker-compose logs`
3. Verifique issues similares no GitHub
4. Rode os testes: `npm test`

## Resetar Ambiente Completamente

```bash
# Parar tudo
docker-compose down -v

# Limpar node_modules
rm -rf node_modules package-lock.json

# Reinstalar
npm install

# Rebuild tudo
docker-compose up -d --build

# Aguardar e testar
sleep 10
curl http://localhost:3000/health
```
