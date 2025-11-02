# Guia de CI/CD

## Pipeline Configurado

O projeto inclui um exemplo de pipeline CI/CD usando GitHub Actions.

### O que o pipeline faz:

1. **Testes Automatizados**
   - Executa em Node.js 18 e 20
   - Inicia serviços necessários (MongoDB, Redis, RabbitMQ)
   - Roda todos os testes unitários
   - Gera relatório de cobertura

2. **Build**
   - Compila o TypeScript
   - Constrói imagem Docker
   - Valida a imagem criada

3. **Quality Gates**
   - Linting do código
   - Verificação de tipos TypeScript
   - Cobertura de testes

### Como Usar

O pipeline é executado automaticamente em:
- Push para branches `main` ou `develop`
- Pull Requests para essas branches

### Arquivo de Configuração

`.github/workflows/ci.yml`

### Adicionar ao seu GitHub

1. Crie o diretório `.github/workflows/`
2. Adicione o arquivo `ci.yml`
3. Faça commit e push
4. O pipeline será executado automaticamente

### Melhorias Possíveis

- Adicionar deploy automático
- Integração com Docker Hub/ECR
- Testes de integração
- Análise de segurança (Snyk, SonarQube)
- Deploy em ambientes staging/production

## Exemplo de Deploy com Docker

```bash
# Build
docker build -t cliente-service:latest .

# Tag para registry
docker tag cliente-service:latest your-registry/cliente-service:latest

# Push
docker push your-registry/cliente-service:latest

# Deploy (exemplo Kubernetes)
kubectl apply -f k8s/deployment.yml
```

## Ambientes

- **Development**: docker-compose local
- **Staging**: Deploy automático em branch develop
- **Production**: Deploy manual/aprovação em main
