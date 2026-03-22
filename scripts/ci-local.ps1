# Local CI - File-level dependency analysis (PowerShell)

param(
    [switch]$Quick,
    [switch]$Verbose
)

$ErrorActionPreference = "Stop"

# Colors
function Write-Header($text) {
    Write-Host "========================================" -ForegroundColor Blue
    Write-Host "  $text" -ForegroundColor Blue
    Write-Host "========================================" -ForegroundColor Blue
}

function Write-Success($text) {
    Write-Host "Success: $text" -ForegroundColor Green
}

function Write-Error-Custom($text) {
    Write-Host "Error: $text" -ForegroundColor Red
}

function Write-Info($text) {
    Write-Host "Info: $text" -ForegroundColor Yellow
}

function Write-Progress-Custom($text) {
    Write-Host "Progress: $text" -ForegroundColor Cyan
}

# Get affected files with dependency analysis
function Get-AffectedFiles {
    Write-Info "Analyzing file dependencies..."
    
    try {
        $affectedJson = node scripts/get-affected-files.js 2>&1 | Out-String
        $affected = $affectedJson | ConvertFrom-Json
        
        # Display affected files
        $totalFiles = 0
        foreach ($pkg in @('frontend', 'backend', 'worker', 'shared')) {
            $files = $affected.$pkg
            if ($files -and $files.Count -gt 0) {
                $totalFiles += $files.Count
                Write-Host "  Package ${pkg}: " -NoNewline -ForegroundColor Cyan
                Write-Host "$($files.Count) file(s)" -ForegroundColor Yellow
                
                if ($Verbose) {
                    foreach ($file in $files) {
                        Write-Host "     - $file" -ForegroundColor DarkGray
                    }
                }
            }
        }
        
        if ($totalFiles -eq 0) {
            return $null
        }
        
        Write-Host ""
        return $affected
    }
    catch {
        Write-Error-Custom "Error analyzing dependencies: $_"
        return $null
    }
}

# Get affected packages from file analysis
function Get-AffectedPackages {
    param($AffectedFiles)
    
    $packages = @()
    
    if ($AffectedFiles.frontend -and $AffectedFiles.frontend.Count -gt 0) {
        $packages += '@ngo-ecommerce/frontend'
    }
    if ($AffectedFiles.backend -and $AffectedFiles.backend.Count -gt 0) {
        $packages += '@ngo-ecommerce/backend'
    }
    if ($AffectedFiles.worker -and $AffectedFiles.worker.Count -gt 0) {
        $packages += '@ngo-ecommerce/worker'
    }
    if ($AffectedFiles.shared -and $AffectedFiles.shared.Count -gt 0) {
        $packages += '@ngo-ecommerce/shared'
    }
    
    return $packages
}

# Run a check command
function Invoke-Check {
    param(
        [string]$Name,
        [string]$Command
    )
    
    $script:total++
    Write-Progress-Custom "Running $Name..."
    
    try {
        if ($Verbose) {
            Invoke-Expression $Command
        } else {
            Invoke-Expression "$Command 2>&1" | Out-Null
        }
        Write-Success "$Name passed"
        return $true
    } catch {
        Write-Error-Custom "$Name failed"
        if (!$Verbose) {
            Write-Host "   Run with -Verbose to see details" -ForegroundColor Gray
        }
        $script:failed++
        return $false
    }
}

# Main script
Clear-Host
Write-Header "  Local CI - File-Level Analysis  "
Write-Host ""

# Get affected files with dependency analysis
$affectedFiles = Get-AffectedFiles

if (-not $affectedFiles) {
    Write-Success "No changes detected. All clear!"
    exit 0
}

# Get affected packages
$packages = Get-AffectedPackages -AffectedFiles $affectedFiles

if ($packages.Count -eq 0) {
    Write-Success "No package changes detected."
    exit 0
}

Write-Host "`nAffected packages:" -ForegroundColor Yellow
foreach ($pkg in $packages) {
    Write-Host "   - $pkg" -ForegroundColor Gray
}
Write-Host ""

# Track results
$script:failed = 0
$script:total = 0

# Run checks for each package
foreach ($pkg in $packages) {
    Write-Host "`n----------------------------------------" -ForegroundColor Blue
    Write-Host "Checking: $pkg" -ForegroundColor Blue
    Write-Host "----------------------------------------" -ForegroundColor Blue
    
    # Lint (on affected files only)
    Invoke-Check -Name "Lint" -Command "pnpm --filter $pkg lint"
    
    # Type Check (incremental with affected files)
    Invoke-Check -Name "Type Check" -Command "pnpm --filter $pkg type-check"
    
    # Build (use Turbo cache)
    $sharedPkg = "@ngo-ecommerce/shared"
    if (!$Quick -or $pkg -ne $sharedPkg) {
        Invoke-Check -Name "Build" -Command "pnpm --filter $pkg build"
    }
}

# Summary
Write-Host ""
Write-Header "           Summary                  "

if ($script:failed -eq 0) {
    $passed = "$($script:total)/$($script:total)"
    Write-Success "All checks passed! ($passed)"
    Write-Host ""
    Write-Host "Checked only affected files and their dependencies" -ForegroundColor Cyan
    exit 0
} else {
    $failedCount = "$($script:failed)/$($script:total)"
    Write-Error-Custom "$failedCount checks failed"
    exit 1
}
