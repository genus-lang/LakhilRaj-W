#!/usr/bin/env node

/**
 * Get affected files based on git changes (JavaScript version for CI)
 * This script analyzes file dependencies and returns only files that need to be checked
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

// Get changed files from git
function getChangedFiles(base = 'origin/main') {
  try {
    // Check if git repository exists and has commits
    try {
      execSync('git rev-parse --git-dir', { encoding: 'utf-8', stdio: 'pipe' });
    } catch {
      // Not a git repository or no commits yet
      console.error('Not a git repository or no commits. Run: git init && git add . && git commit -m "Initial commit"');
      return [];
    }

    let files = [];

    // In CI, compare against base branch
    if (process.env.CI) {
      const diffCmd = `git diff --name-only --diff-filter=ACMR ${base}...HEAD`;
      files = execSync(diffCmd, { encoding: 'utf-8', stdio: 'pipe' })
        .trim()
        .split('\n')
        .filter(Boolean);
    } else {
      // Local: get staged, unstaged, and untracked
      try {
        const staged = execSync('git diff --cached --name-only --diff-filter=ACMR', {
          encoding: 'utf-8',
          stdio: 'pipe',
        })
          .trim()
          .split('\n')
          .filter(Boolean);

        const unstaged = execSync('git diff --name-only --diff-filter=ACMR', {
          encoding: 'utf-8',
          stdio: 'pipe',
        })
          .trim()
          .split('\n')
          .filter(Boolean);

        const untracked = execSync('git ls-files --others --exclude-standard', {
          encoding: 'utf-8',
          stdio: 'pipe',
        })
          .trim()
          .split('\n')
          .filter(Boolean);

        files = [...new Set([...staged, ...unstaged, ...untracked])];
      } catch (gitError) {
        // Git commands failed, possibly no initial commit
        console.error('Git commands failed. Ensure repository has at least one commit.');
        return [];
      }
    }

    // Filter for relevant files only
    return files.filter(
      (f) =>
        f.match(/\.(ts|tsx|js|jsx)$/) && // Only source files
        f.startsWith('packages/') && // Only in packages
        !f.includes('node_modules') &&
        !f.includes('.next') &&
        !f.includes('dist')
    );
  } catch (error) {
    console.error('Error getting changed files:', error.message);
    return [];
  }
}

// Find which package a file belongs to
function getPackageForFile(filePath) {
  const match = filePath.match(/^packages\/([^/]+)\//);
  return match ? match[1] : null;
}

// Parse import/require statements to find dependencies
function getFileDependencies(filePath) {
  if (!fs.existsSync(filePath)) return [];

  const content = fs.readFileSync(filePath, 'utf-8');
  const dependencies = [];

  // Match import statements
  const importRegex = /import\s+.*?from\s+['"](.+?)['"]/g;
  const requireRegex = /require\(['"](.+?)['"]\)/g;

  let match;
  while ((match = importRegex.exec(content)) !== null) {
    dependencies.push(match[1]);
  }
  while ((match = requireRegex.exec(content)) !== null) {
    dependencies.push(match[1]);
  }

  return dependencies.filter((dep) => dep.startsWith('.') || dep.startsWith('@ngo-ecommerce/'));
}

// Resolve relative import to absolute file path
function resolveImport(fromFile, importPath) {
  if (importPath.startsWith('@ngo-ecommerce/')) {
    // Workspace dependency
    const pkgName = importPath.replace('@ngo-ecommerce/', '');
    const rest = importPath.split('/').slice(2).join('/') || 'index';
    return `packages/${pkgName}/src/${rest}`;
  }

  // Relative import
  const dir = path.dirname(fromFile);
  const resolved = path.join(dir, importPath).replace(/\\/g, '/');

  // Try with different extensions
  for (const ext of ['', '.ts', '.tsx', '.js', '.jsx', '/index.ts', '/index.tsx']) {
    const fullPath = resolved + ext;
    if (fs.existsSync(fullPath)) {
      return fullPath;
    }
  }

  return null;
}

// Find all files that import the changed file (reverse dependencies)
function findReverseDependencies(changedFile, allFiles) {
  const reverseDeps = [];

  for (const file of allFiles) {
    if (file === changedFile) continue;

    const deps = getFileDependencies(file);
    for (const dep of deps) {
      const resolved = resolveImport(file, dep);
      if (resolved === changedFile) {
        reverseDeps.push(file);
        break;
      }
    }
  }

  return reverseDeps;
}

// Get all source files in packages
function getAllSourceFiles() {
  const packages = ['frontend', 'backend', 'worker', 'shared'];
  const files = [];

  for (const pkg of packages) {
    const srcDir = `packages/${pkg}/src`;
    if (!fs.existsSync(srcDir)) continue;

    const findFiles = (dir) => {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const entry of entries) {
        const fullPath = path.join(dir, entry.name).replace(/\\/g, '/');
        if (entry.isDirectory()) {
          findFiles(fullPath);
        } else if (entry.name.match(/\.(ts|tsx|js|jsx)$/)) {
          files.push(fullPath);
        }
      }
    };

    try {
      findFiles(srcDir);
    } catch (err) {
      // Skip if directory doesn't exist or can't be read
    }
  }

  return files;
}

// Main function
function main() {
  try {
    const base = process.argv[2] || (process.env.GITHUB_BASE_REF ? `origin/${process.env.GITHUB_BASE_REF}` : 'origin/main');
    const changedFiles = getChangedFiles(base);

    if (changedFiles.length === 0) {
      console.log(JSON.stringify({ frontend: [], backend: [], worker: [], shared: [] }));
      return;
    }

    const allSourceFiles = getAllSourceFiles();
    const affectedFiles = new Set(changedFiles);

    // For each changed file, find reverse dependencies
    for (const changedFile of changedFiles) {
      const reverseDeps = findReverseDependencies(changedFile, allSourceFiles);
      reverseDeps.forEach((f) => affectedFiles.add(f));

      // If shared package changed, include files that import from shared
      if (changedFile.startsWith('packages/shared/')) {
        const sharedReverseDeps = allSourceFiles.filter(
          (f) =>
            !f.startsWith('packages/shared/') &&
            getFileDependencies(f).some((dep) => dep.startsWith('@ngo-ecommerce/shared'))
        );
        sharedReverseDeps.forEach((f) => affectedFiles.add(f));
      }
    }

    // Group by package
    const byPackage = {
      frontend: [],
      backend: [],
      worker: [],
      shared: [],
    };

    for (const file of Array.from(affectedFiles).sort()) {
      const pkg = getPackageForFile(file);
      if (pkg && byPackage[pkg]) {
        byPackage[pkg].push(file);
      }
    }

    // Output as JSON
    console.log(JSON.stringify(byPackage, null, 2));
  } catch (error) {
    // Ensure errors go to stderr, not stdout
    console.error('Error analyzing dependencies:', error.message);
    // Output empty result to stdout so script can continue
    console.log(JSON.stringify({ frontend: [], backend: [], worker: [], shared: [] }));
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = { getChangedFiles, getFileDependencies, getAllSourceFiles };
