#!/bin/bash
# Local CI - File-level dependency analysis (Bash)

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
GRAY='\033[0;90m'
NC='\033[0m' # No Color

# Flags
QUICK=false
VERBOSE=false

# Parse arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --quick|-q)
            QUICK=true
            shift
            ;;
        --verbose|-v)
            VERBOSE=true
            shift
            ;;
        *)
            echo "Unknown option: $1"
            exit 1
            ;;
    esac
done

# Helper functions
echo_header() {
    echo -e "${BLUE}╔═══════════════════════════════════════╗${NC}"
    echo -e "${BLUE}║  $1${NC}"
    echo -e "${BLUE}╚═══════════════════════════════════════╝${NC}"
}

echo_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

echo_error() {
    echo -e "${RED}❌ $1${NC}"
}

echo_info() {
    echo -e "${YELLOW}🔍 $1${NC}"
}

echo_progress() {
    echo -e "${CYAN}⏳ $1${NC}"
}

# Get affected files with dependency analysis
get_affected_files() {
    echo_info "Analyzing file dependencies..."
    
    local affected_json
    affected_json=$(node scripts/get-affected-files.js 2>&1)
    
    if [ $? -ne 0 ]; then
        echo_error "Failed to analyze dependencies"
        return 1
    fi
    
    # Validate JSON output
    if ! echo "$affected_json" | jq empty 2>/dev/null; then
        echo_error "Invalid JSON output from dependency analysis"
        echo "$affected_json" >&2
        return 1
    fi
    
    # Display affected files
    local total_files=0
    for pkg in frontend backend worker shared; do
        local count=$(echo "$affected_json" | jq -r ".${pkg} | length" 2>/dev/null)
        # Check if count is a valid number
        if [[ "$count" =~ ^[0-9]+$ ]] && [ "$count" -gt 0 ]; then
            total_files=$((total_files + count))
            echo -e "  ${CYAN}📁 ${pkg}:${NC} ${YELLOW}${count} file(s)${NC}"
            
            if [ "$VERBOSE" = true ]; then
                echo "$affected_json" | jq -r ".${pkg}[]" 2>/dev/null | while read -r file; do
                    echo -e "     ${GRAY}- ${file}${NC}"
                done
            fi
        fi
    done
    
    echo ""
    
    if [ "$total_files" -eq 0 ]; then
        return 1
    fi
    
    echo "$affected_json"
}

# Get affected packages from JSON
get_affected_packages() {
    local affected_json=$1
    local packages=""
    
    for pkg in frontend backend worker shared; do
        local count=$(echo "$affected_json" | jq -r ".${pkg} | length" 2>/dev/null)
        # Check if count is a valid number
        if [[ "$count" =~ ^[0-9]+$ ]] && [ "$count" -gt 0 ]; then
            case $pkg in
                frontend) packages="$packages @ngo-ecommerce/frontend" ;;
                backend) packages="$packages @ngo-ecommerce/backend" ;;
                worker) packages="$packages @ngo-ecommerce/worker" ;;
                shared) packages="$packages @ngo-ecommerce/shared" ;;
            esac
        fi
    done
    
    echo "$packages"
}

# Run a check command
run_check() {
    local name=$1
    local command=$2
    
    ((total++))
    echo_progress "Running $name..."
    
    if [ "$VERBOSE" = true ]; then
        if eval "$command"; then
            echo_success "$name passed"
            return 0
        else
            echo_error "$name failed"
            ((failed++))
            return 1
        fi
    else
        if eval "$command" > /dev/null 2>&1; then
            echo_success "$name passed"
            return 0
        else
            echo_error "$name failed"
            echo -e "   ${GRAY}Run with --verbose to see details${NC}"
            ((failed++))
            return 1
        fi
    fi
}

# Main script
clear
echo_header "  Local CI - File-Level Analysis  "
echo ""

# Get affected files with dependency analysis
affected_json=$(get_affected_files)

if [ $? -ne 0 ] || [ -z "$affected_json" ]; then
    echo_success "No changes detected. All clear!"
    exit 0
fi

# Get affected packages
affected_packages=$(get_affected_packages "$affected_json")

if [ -z "$affected_packages" ]; then
    echo_success "No package changes detected."
    exit 0
fi

echo -e "\n${YELLOW}📦 Affected packages:${NC}"
for pkg in $affected_packages; do
    echo -e "   ${GRAY}• $pkg${NC}"
done
echo ""

# Track results
failed=0
total=0

# Run checks for each package
for pkg in $affected_packages; do
    echo -e "\n${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${BLUE}Checking: $pkg${NC}"
    echo -e "${BLUE}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    
    # Lint
    run_check "Lint" "pnpm --filter $pkg lint"
    
    # Type Check
    run_check "Type Check" "pnpm --filter $pkg type-check"
    
    # Build
    if [ "$QUICK" = false ] || [ "$pkg" != "@ngo-ecommerce/shared" ]; then
        run_check "Build" "pnpm --filter $pkg build"
    fi
done

# Summary
echo ""
echo_header "           Summary                  "

if [ $failed -eq 0 ]; then
    echo_success "All checks passed! ($total/$total)"
    echo ""
    echo -e "${CYAN}🎯 Checked only affected files and their dependencies${NC}"
    exit 0
else
    echo_error "$failed/$total checks failed"
    exit 1
fi
