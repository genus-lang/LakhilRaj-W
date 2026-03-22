#!/bin/bash
# Install git hooks

HOOKS_DIR=".git/hooks"
HOOKS_SOURCE_DIR="scripts/hooks"

echo "🔧 Installing git hooks..."

# Create hooks directory if it doesn't exist
mkdir -p "$HOOKS_DIR"

# Install pre-commit hook
if [ -f "$HOOKS_SOURCE_DIR/pre-commit" ]; then
    cp "$HOOKS_SOURCE_DIR/pre-commit" "$HOOKS_DIR/pre-commit"
    chmod +x "$HOOKS_DIR/pre-commit"
    echo "✅ Pre-commit hook installed"
else
    echo "⚠️  Pre-commit script not found"
fi

# Install pre-push hook
if [ -f "$HOOKS_SOURCE_DIR/pre-push" ]; then
    cp "$HOOKS_SOURCE_DIR/pre-push" "$HOOKS_DIR/pre-push"
    chmod +x "$HOOKS_DIR/pre-push"
    echo "✅ Pre-push hook installed (runs local CI before push)"
else
    echo "⚠️  Pre-push script not found"
fi

echo ""
echo "Git hooks installed successfully!"
echo ""
echo "Pre-commit: Checks file formatting before commits"
echo "Pre-push:   Runs local CI checks before pushing to remote"
echo ""
echo "To skip hooks:"
echo "  - On commit: git commit --no-verify"
echo "  - On push:   git push --no-verify"
echo ""
echo "To uninstall: rm .git/hooks/pre-commit .git/hooks/pre-push"
