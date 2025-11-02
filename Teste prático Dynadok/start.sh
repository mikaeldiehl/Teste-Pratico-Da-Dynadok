#!/bin/bash

echo "🚀 Iniciando Cliente Service..."

# Verifica se Docker está instalado
if ! command -v docker &> /dev/null; then
    echo "❌ Docker não está instalado. Por favor, instale o Docker primeiro."
    exit 1
fi

# Verifica se Docker Compose está instalado
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose não está instalado. Por favor, instale o Docker Compose primeiro."
    exit 1
fi

# Cria arquivo .env se não existir
if [ ! -f .env ]; then
    echo "📝 Criando arquivo .env..."
    cp .env.example .env
fi

# Para e remove containers antigos
echo "🧹 Limpando containers antigos..."
docker-compose down

# Build e start dos containers
echo "🐳 Construindo e iniciando containers..."
docker-compose up -d --build

# Aguarda serviços estarem prontos
echo "⏳ Aguardando serviços iniciarem..."
sleep 10

# Verifica status dos containers
echo "📊 Status dos serviços:"
docker-compose ps

echo ""
echo "✅ Cliente Service está rodando!"
echo ""
echo "🔗 URLs disponíveis:"
echo "   - API: http://localhost:3000"
echo "   - Health Check: http://localhost:3000/health"
echo "   - RabbitMQ Management: http://localhost:15672 (guest/guest)"
echo ""
echo "📋 Comandos úteis:"
echo "   - Ver logs: docker-compose logs -f api"
echo "   - Parar: docker-compose down"
echo "   - Rebuild: docker-compose up -d --build"
echo ""
