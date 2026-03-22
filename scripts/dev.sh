# Development Scripts

# Setup - Run once after cloning
setup() {
    echo "🚀 Setting up development environment..."
    
    # Install dependencies
    pnpm install
    
    # Copy environment files
    cp .env.example .env
    cp packages/frontend/.env.example packages/frontend/.env
    cp packages/backend/.env.example packages/backend/.env
    cp packages/worker/.env.example packages/worker/.env
    
    echo "✅ Setup complete!"
    echo "📝 Don't forget to update your .env files with actual values"
}

# Start development
dev() {
    echo "🔧 Starting development servers..."
    pnpm dev
}

# Build all packages
build() {
    echo "📦 Building all packages..."
    pnpm build
}

# Clean all build artifacts and dependencies
clean() {
    echo "🧹 Cleaning build artifacts and dependencies..."
    pnpm clean
    rm -rf node_modules
    rm -rf packages/*/node_modules
    rm -rf packages/*/.next
    rm -rf packages/*/dist
    echo "✅ Clean complete!"
}

# Fresh install
fresh() {
    clean
    echo "📥 Fresh install..."
    pnpm install
}

# Database commands
db-setup() {
    echo "🗄️  Setting up database..."
    docker-compose up -d postgres redis
    cd packages/backend
    pnpm prisma:generate
    pnpm prisma:migrate
    cd ../..
}

db-reset() {
    echo "⚠️  Resetting database..."
    cd packages/backend
    pnpm prisma migrate reset --force
    cd ../..
}

db-studio() {
    echo "🎨 Opening Prisma Studio..."
    cd packages/backend
    pnpm prisma:studio
}

# Docker commands
docker-dev() {
    echo "🐳 Starting Docker development environment..."
    docker-compose up --build
}

docker-prod() {
    echo "🐳 Starting Docker production environment..."
    docker-compose -f docker-compose.prod.yml up --build -d
}

docker-stop() {
    echo "🛑 Stopping Docker containers..."
    docker-compose down
}

docker-logs() {
    docker-compose logs -f
}

# Linting and formatting
lint() {
    echo "🔍 Running linters..."
    pnpm lint
}

format() {
    echo "✨ Formatting code..."
    pnpm format
}

# Type checking
type-check() {
    echo "🔎 Type checking..."
    pnpm type-check
}

# Git helpers
git-clean-branches() {
    echo "🌿 Cleaning merged branches..."
    git branch --merged | grep -v "\*" | grep -v "main" | grep -v "develop" | xargs -n 1 git branch -d
}

# Help
help() {
    echo "Available commands:"
    echo ""
    echo "  setup              - Initial project setup"
    echo "  dev                - Start development servers"
    echo "  build              - Build all packages"
    echo "  clean              - Clean build artifacts"
    echo "  fresh              - Clean install"
    echo ""
    echo "Database:"
    echo "  db-setup           - Setup database with Docker"
    echo "  db-reset           - Reset database"
    echo "  db-studio          - Open Prisma Studio"
    echo ""
    echo "Docker:"
    echo "  docker-dev         - Start Docker dev environment"
    echo "  docker-prod        - Start Docker prod environment"
    echo "  docker-stop        - Stop Docker containers"
    echo "  docker-logs        - View Docker logs"
    echo ""
    echo "Code Quality:"
    echo "  lint               - Run linters"
    echo "  format             - Format code"
    echo "  type-check         - Type checking"
    echo ""
    echo "Git:"
    echo "  git-clean-branches - Clean merged branches"
}

# Execute command
case "$1" in
    setup) setup ;;
    dev) dev ;;
    build) build ;;
    clean) clean ;;
    fresh) fresh ;;
    db-setup) db-setup ;;
    db-reset) db-reset ;;
    db-studio) db-studio ;;
    docker-dev) docker-dev ;;
    docker-prod) docker-prod ;;
    docker-stop) docker-stop ;;
    docker-logs) docker-logs ;;
    lint) lint ;;
    format) format ;;
    type-check) type-check ;;
    git-clean-branches) git-clean-branches ;;
    help|*) help ;;
esac
