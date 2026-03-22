# Install git hooks (PowerShell)

$hooksDir = ".git\hooks"
$hooksSourceDir = "scripts\hooks"

Write-Host "Installing git hooks..." -ForegroundColor Cyan
Write-Host ""

# Create hooks directory if it doesn't exist
if (!(Test-Path $hooksDir)) {
    New-Item -ItemType Directory -Path $hooksDir | Out-Null
}

# Install pre-commit hook
if (Test-Path "$hooksSourceDir\pre-commit") {
    Copy-Item "$hooksSourceDir\pre-commit" "$hooksDir\pre-commit" -Force
    Write-Host "Pre-commit hook installed" -ForegroundColor Green
} else {
    Write-Host "Pre-commit script not found" -ForegroundColor Yellow
}

# Install pre-push hook
if (Test-Path "$hooksSourceDir\pre-push") {
    Copy-Item "$hooksSourceDir\pre-push" "$hooksDir\pre-push" -Force
    Write-Host "Pre-push hook installed (runs local CI before push)" -ForegroundColor Green
} else {
    Write-Host "Pre-push script not found" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Git hooks installed successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "Pre-commit: Checks file formatting before commits" -ForegroundColor Cyan
Write-Host "Pre-push:   Runs local CI checks before pushing to remote" -ForegroundColor Cyan
Write-Host ""
Write-Host "To skip hooks:" -ForegroundColor Yellow
Write-Host "  - On commit: git commit --no-verify"
Write-Host "  - On push:   git push --no-verify"
Write-Host ""
Write-Host "To uninstall: Remove-Item .git\hooks\pre-commit, .git\hooks\pre-push" -ForegroundColor Gray
