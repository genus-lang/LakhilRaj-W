# GitHub Actions Workflows

Optimized CI/CD workflows that only check modified files for maximum speed.

## Workflows Overview

### 🔍 CI (ci.yml)

**Triggers**: Push/PR to main/develop  
**Speed**: ~2-5 minutes (only checks changed packages)

**What it does:**

1. Detects which packages changed
2. Runs lint on changed packages only
3. Runs type-check on changed packages only
4. Builds changed packages only
5. Validates Prisma schema (if backend changed)

**Optimizations:**

- Uses `dorny/paths-filter` to detect changes
- Turbo cache for builds
- pnpm cache for dependencies
- Skips unchanged packages entirely

### 🧪 Tests (test.yml)

**Triggers**: Push/PR to main/develop  
**Speed**: ~1-3 minutes (only tests changed packages)

**What it does:**

- Runs tests only for packages with changes
- Uses Turbo cache for fast reruns

### 🔒 Security (security.yml)

**Triggers**: Push/PR, Weekly schedule  
**Speed**: ~30 seconds (only scans changed files)

**What it does:**

- Dependency audit (only if package.json changed)
- Secret scanning (only on changed files)
- Runs full audit weekly

### 📊 Code Quality (code-quality.yml)

**Triggers**: Pull requests only  
**Speed**: ~1-2 minutes (targeted checks)

**What it does:**

- Format check on changed files only
- Bundle size analysis (if frontend changed)
- Code complexity (if backend changed)

### 🚀 Deploy (deploy.yml)

**Triggers**: Push to main, manual  
**Speed**: ~3-8 minutes (only builds changed services)

**What it does:**

- Detects which services changed
- Builds only changed Docker images
- Deploys only if services changed

## Performance Comparison

| Workflow               | Before (all files) | After (changed only) | Speedup |
| ---------------------- | ------------------ | -------------------- | ------- |
| CI - Single package    | ~5 min             | ~1.5 min             | 3.3x    |
| CI - Multiple packages | ~5 min             | ~3 min               | 1.7x    |
| Tests                  | ~4 min             | ~1 min               | 4x      |
| Deploy                 | ~10 min            | ~4 min               | 2.5x    |

## How It Works

### 1. File-Level Dependency Analysis

```yaml
- name: Analyze affected files
  run: node scripts/get-affected-files.js
```

**What it does:**

- Detects all changed files via git diff
- Parses `import`/`require` statements in each file
- Builds dependency graph
- Finds reverse dependencies (files that import changed files)
- Returns only files that actually need checking

**Example:**

```
You changed: packages/shared/src/types/user.types.ts

Script analyzes:
├─ Which files import user.types.ts?
│  ├─ packages/frontend/src/store/auth.store.ts ✓
│  ├─ packages/backend/src/controllers/auth.controller.ts ✓
│  └─ packages/shared/src/validators/user.validator.ts ✓
└─ Result: Check only these 4 files

Time saved: 5 min → 30 sec (10x faster!)
```

### 2. Conditional Execution

```yaml
- name: Lint frontend files
  if: needs.detect-changes.outputs.has_frontend == 'true'
  run: |
    FILES="${{ needs.detect-changes.outputs.frontend_files }}"
    pnpm eslint $FILES
```

**Smart execution:**

- Runs checks **only on specific files**, not entire packages
- Skips packages with no changes
- Uses incremental TypeScript builds
- Leverages Turbo cache for unchanged code

### 3. Dependency-Aware Checking

```yaml
# If shared package changed
- Checks shared files themselves
- Finds all files importing from @ngo-ecommerce/shared
- Checks only those dependent files
- Skips unrelated packages entirely
```

## Caching Strategy

### 1. pnpm Cache

```yaml
- uses: actions/cache@v3
  with:
    path: ${{ steps.pnpm-cache.outputs.STORE_PATH }}
    key: ${{ runner.os }}-pnpm-store-${{ hashFiles('**/pnpm-lock.yaml') }}
```

### 2. Turbo Cache

```yaml
- uses: actions/cache@v3
  with:
    path: .turbo
    key: ${{ runner.os }}-turbo-${{ github.sha }}
```

### 3. Docker Layer Cache

```yaml
- uses: docker/build-push-action@v5
  with:
    cache-from: type=registry,ref=...
    cache-to: type=registry,ref=...
```

## Required Secrets

### For Deployment

- `PROD_HOST` - Production server hostname/IP
- `PROD_USERNAME` - SSH username for production server
- `PROD_SSH_KEY` - SSH private key for authentication

### Optional

- `SLACK_WEBHOOK` - Deployment notifications
- `CODECOV_TOKEN` - Coverage reports

## Status Badges

Add to your README:

```markdown
![CI](https://github.com/username/repo/workflows/CI/badge.svg)
![Tests](https://github.com/username/repo/workflows/Tests/badge.svg)
![Security](https://github.com/username/repo/workflows/Security/badge.svg)
```

## Workflow Customization

### Skip CI

```bash
git commit -m "docs: update README [skip ci]"
```

### Force Full Check

Manual workflow dispatch or push with:

```bash
git commit --allow-empty -m "ci: trigger full check"
```

## Debugging Workflows

### View Logs

1. Go to Actions tab
2. Click on workflow run
3. Click on job
4. Expand steps to see logs

### Re-run Failed Jobs

Click "Re-run failed jobs" button

### Enable Debug Logging

Add secrets:

- `ACTIONS_STEP_DEBUG`: true
- `ACTIONS_RUNNER_DEBUG`: true

## Best Practices

1. **Keep workflows fast**
   - Only check what changed
   - Use caching aggressively
   - Parallelize independent jobs

2. **Fail fast**
   - Lint before type-check
   - Type-check before build
   - Don't deploy if tests fail

3. **Clear feedback**
   - Descriptive job names
   - Useful error messages
   - Status checks on PRs

## Maintenance

### Update Actions

Check for updates quarterly:

```bash
# List all actions
grep -r "uses:" .github/workflows/

# Update to latest
# actions/checkout@v4 -> actions/checkout@v5
```

### Monitor Performance

Track workflow run times in GitHub Insights

### Optimize Further

- Add more granular path filters
- Split large jobs into smaller ones
- Use matrix builds for parallel execution

## See Also

- [Local CI Guide](../../docs/LOCAL_CI.md)
- [Deployment Guide](../../DEPLOYMENT.md)
- [Contributing Guide](../../CONTRIBUTING.md)

# Add public key to production server

ssh-copy-id -i ~/.ssh/id_ed25519.pub user@production-server

# Add private key to GitHub secrets as PROD_SSH_KEY

```

### 4. Manual Deployment
You can trigger deployment manually from GitHub Actions tab.

## Environment Variables

Set these in your production `.env` file:
- `DATABASE_URL`
- `REDIS_PASSWORD`
- `JWT_SECRET`
- `CORS_ORIGIN`
- `SMTP_*` - Email configuration
- `STRIPE_SECRET_KEY`
- All other secrets from `.env.example`
```
