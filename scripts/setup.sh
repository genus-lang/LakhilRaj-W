#!/bin/bash

# Quick setup script for the monorepo

set -e

echo "🚀 Setting up NGO E-Commerce Monorepo..."
echo ""

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "📦 Initializing Git repository..."
    git init
    echo "✓ Git initialized"
else
    echo "✓ Git already initialized"
fi

# Check if there are any commits
if ! git rev-parse HEAD >/dev/null 2>&1; then
    echo ""
    echo "📝 Creating initial commit..."
    git add .
    git commit -m "Initial commit: NGO E-Commerce monorepo setup" || {
        echo "⚠️  Could not create commit. Please configure git:"
        echo "   git config user.email 'you@example.com'"
        echo "   git config user.name 'Your Name'"
        exit 1
    }
    echo "✓ Initial commit created"
else
    echo "✓ Repository has commits"
fi

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
if command -v pnpm &> /dev/null; then
    pnpm install
    echo "✓ Dependencies installed"
else
    echo "⚠️  pnpm not found. Please install pnpm:"
    echo "   npm install -g pnpm"
    exit 1
fi

# Generate Prisma client
echo ""
echo "🔨 Generating Prisma client..."
cd packages/backend
pnpm prisma:generate
cd ../..
echo "✓ Prisma client generated"

# Install Git hooks
echo ""
echo "🪝 Installing Git hooks..."
./scripts/install-hooks.sh
echo "✓ Git hooks installed"

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Copy .env.example files and configure environment variables"
echo "  2. Run 'docker-compose up -d' to start databases"
echo "  3. Run 'pnpm dev' to start development servers"
echo "  4. Run './scripts/ci-local.sh' to run local CI checks"
echo ""
echo "📌 Note: Pre-push hook is active - CI checks will run before each push"
echo "   To skip: git push --no-verify"
