# Quick setup script for the monorepo

Write-Host "🚀 Setting up NGO E-Commerce Monorepo..." -ForegroundColor Cyan
Write-Host ""

# Check if git is initialized
if (!(Test-Path ".git")) {
    Write-Host "📦 Initializing Git repository..." -ForegroundColor Yellow
    git init
    Write-Host "✓ Git initialized" -ForegroundColor Green
} else {
    Write-Host "✓ Git already initialized" -ForegroundColor Green
}

# Check if there are any commits
$hasCommits = $true
try {
    git rev-parse HEAD 2>$null | Out-Null
} catch {
    $hasCommits = $false
}

if (!$hasCommits) {
    Write-Host ""
    Write-Host "📝 Creating initial commit..." -ForegroundColor Yellow
    git add .
    try {
        git commit -m "Initial commit: NGO E-Commerce monorepo setup"
        Write-Host "✓ Initial commit created" -ForegroundColor Green
    } catch {
        Write-Host "⚠️  Could not create commit. Please configure git:" -ForegroundColor Red
        Write-Host "   git config user.email 'you@example.com'" -ForegroundColor Yellow
        Write-Host "   git config user.name 'Your Name'" -ForegroundColor Yellow
        exit 1
    }
} else {
    Write-Host "✓ Repository has commits" -ForegroundColor Green
}

# Install dependencies
Write-Host ""
Write-Host "📦 Installing dependencies..." -ForegroundColor Yellow
if (Get-Command pnpm -ErrorAction SilentlyContinue) {
    pnpm install
    Write-Host "✓ Dependencies installed" -ForegroundColor Green
} else {
    Write-Host "⚠️  pnpm not found. Please install pnpm:" -ForegroundColor Red
    Write-Host "   npm install -g pnpm" -ForegroundColor Yellow
    exit 1
}

# Generate Prisma client
Write-Host ""
Write-Host "🔨 Generating Prisma client..." -ForegroundColor Yellow
Push-Location packages/backend
pnpm prisma:generate
Pop-Location
Write-Host "✓ Prisma client generated" -ForegroundColor Green

# Install Git hooks
Write-Host ""
Write-Host "🪝 Installing Git hooks..." -ForegroundColor Yellow
.\scripts\install-hooks.ps1
Write-Host "✓ Git hooks installed" -ForegroundColor Green

Write-Host ""
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Copy .env.example files and configure environment variables"
Write-Host "  2. Run 'docker-compose up -d' to start databases"
Write-Host "  3. Run 'pnpm dev' to start development servers"
Write-Host "  4. Run '.\scripts\ci-local.ps1' to run local CI checks"
Write-Host ""
Write-Host "📌 Note: Pre-push hook is active - CI checks will run before each push" -ForegroundColor Yellow
Write-Host "   To skip: git push --no-verify"
