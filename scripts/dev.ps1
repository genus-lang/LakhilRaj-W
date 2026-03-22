# Development Scripts (PowerShell)

# Setup - Run once after cloning
function Setup {
    Write-Host "🚀 Setting up development environment..." -ForegroundColor Green
    
    # Install dependencies
    pnpm install
    
    # Copy environment files
    Copy-Item .env.example .env
    Copy-Item packages\frontend\.env.example packages\frontend\.env
    Copy-Item packages\backend\.env.example packages\backend\.env
    Copy-Item packages\worker\.env.example packages\worker\.env
    
    Write-Host "✅ Setup complete!" -ForegroundColor Green
    Write-Host "📝 Don't forget to update your .env files with actual values" -ForegroundColor Yellow
}

# Start development
function Dev {
    Write-Host "🔧 Starting development servers..." -ForegroundColor Green
    pnpm dev
}

# Build all packages
function Build {
    Write-Host "📦 Building all packages..." -ForegroundColor Green
    pnpm build
}

# Clean all build artifacts and dependencies
function Clean {
    Write-Host "🧹 Cleaning build artifacts and dependencies..." -ForegroundColor Green
    pnpm clean
    Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
    Remove-Item -Recurse -Force packages\*\node_modules -ErrorAction SilentlyContinue
    Remove-Item -Recurse -Force packages\*\.next -ErrorAction SilentlyContinue
    Remove-Item -Recurse -Force packages\*\dist -ErrorAction SilentlyContinue
    Write-Host "✅ Clean complete!" -ForegroundColor Green
}

# Fresh install
function Fresh {
    Clean
    Write-Host "📥 Fresh install..." -ForegroundColor Green
    pnpm install
}

# Database commands
function DB-Setup {
    Write-Host "🗄️  Setting up database..." -ForegroundColor Green
    docker-compose up -d postgres redis
    Set-Location packages\backend
    pnpm prisma:generate
    pnpm prisma:migrate
    Set-Location ..\..
}

function DB-Reset {
    Write-Host "⚠️  Resetting database..." -ForegroundColor Yellow
    Set-Location packages\backend
    pnpm prisma migrate reset --force
    Set-Location ..\..
}

function DB-Studio {
    Write-Host "🎨 Opening Prisma Studio..." -ForegroundColor Green
    Set-Location packages\backend
    pnpm prisma:studio
}

# Docker commands
function Docker-Dev {
    Write-Host "🐳 Starting Docker development environment..." -ForegroundColor Green
    docker-compose up --build
}

function Docker-Prod {
    Write-Host "🐳 Starting Docker production environment..." -ForegroundColor Green
    docker-compose -f docker-compose.prod.yml up --build -d
}

function Docker-Stop {
    Write-Host "🛑 Stopping Docker containers..." -ForegroundColor Yellow
    docker-compose down
}

function Docker-Logs {
    docker-compose logs -f
}

# Linting and formatting
function Lint {
    Write-Host "🔍 Running linters..." -ForegroundColor Green
    pnpm lint
}

function Format {
    Write-Host "✨ Formatting code..." -ForegroundColor Green
    pnpm format
}

# Type checking
function Type-Check {
    Write-Host "🔎 Type checking..." -ForegroundColor Green
    pnpm type-check
}

# Help
function Show-Help {
    Write-Host @"
Available commands (PowerShell):

  Setup              - Initial project setup
  Dev                - Start development servers
  Build              - Build all packages
  Clean              - Clean build artifacts
  Fresh              - Clean install

Database:
  DB-Setup           - Setup database with Docker
  DB-Reset           - Reset database
  DB-Studio          - Open Prisma Studio

Docker:
  Docker-Dev         - Start Docker dev environment
  Docker-Prod        - Start Docker prod environment
  Docker-Stop        - Stop Docker containers
  Docker-Logs        - View Docker logs

Code Quality:
  Lint               - Run linters
  Format             - Format code
  Type-Check         - Type checking

Usage:
  . .\scripts\dev.ps1  (dot-source to load functions)
  Setup                (run any function)
"@
}

# Show help by default
Show-Help
