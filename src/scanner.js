const fs = require('fs');
const path = require('path');
const { COLORS, LOGO, Spinner, box } = require('./ui');

// Helper: Version Parsing
function parseVersion(versionString) {
  const match = versionString.match(/(\d+)\.(\d+)\.(\d+)/);
  if (!match) return null;
  return {
    major: parseInt(match[1], 10),
    minor: parseInt(match[2], 10),
    patch: parseInt(match[3], 10)
  };
}

// Helper: Version Matching
function versionMatches(rangeSpec, targetVersion) {
  rangeSpec = rangeSpec.trim();
  targetVersion = targetVersion.trim();

  if (rangeSpec === targetVersion) return true;
  
  // Clean range spec
  const range = parseVersion(rangeSpec.replace(/^[\^~]/, ''));
  const target = parseVersion(targetVersion);

  if (!range || !target) return false;

  if (rangeSpec.startsWith('^')) {
    // ^1.2.3 := >=1.2.3 <2.0.0
    if (range.major === 0) {
        if (range.minor === 0) {
            return target.major === 0 && target.minor === 0 && target.patch === range.patch;
        }
        return target.major === 0 && target.minor === range.minor && target.patch >= range.patch;
    }
    return target.major === range.major &&
           (target.minor > range.minor ||
            (target.minor === range.minor && target.patch >= range.patch));
  }

  if (rangeSpec.startsWith('~')) {
    // ~1.2.3 := >=1.2.3 <1.3.0
    return target.major === range.major &&
           target.minor === range.minor &&
           target.patch >= range.patch;
  }

  // Exact match fallback (simplified)
  return target.major === range.major &&
         target.minor === range.minor &&
         target.patch === range.patch;
}

class Scanner {
  constructor(config = {}) {
    this.config = {
      scanPath: config.scanPath || process.cwd(),
      dataPath: config.dataPath || path.join(__dirname, '../data/malicious-packages.js'),
      excludeDirs: config.excludeDirs || ['node_modules', '.git', '.cache', 'dist', 'build', 'coverage'],
      verbose: config.verbose || false,
      ...config
    };

    this.findings = [];
    this.stats = {
      filesScanned: 0,
      dirsScanned: 0,
      critical: 0,
      warning: 0,
      info: 0
    };
    
    this.maliciousPackages = [];
    this.maliciousVersions = {};
  }

  async loadDatabase() {
    try {
      const data = require(this.config.dataPath);
      this.maliciousPackages = data.packageNames || [];
      this.maliciousVersions = data.packageVersions || {};
      return true;
    } catch (error) {
      throw new Error(`Failed to load database: ${error.message}`);
    }
  }

  scan() {
    if (!fs.existsSync(this.config.scanPath)) {
      throw new Error(`Path not found: ${this.config.scanPath}`);
    }

    this.walk(this.config.scanPath);
    return {
      stats: this.stats,
      findings: this.findings
    };
  }

  walk(dir) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch (e) {
      return; // Skip unreadable
    }

    this.stats.dirsScanned++;

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      
      if (entry.isDirectory()) {
        if (!this.config.excludeDirs.includes(entry.name)) {
          this.walk(fullPath);
        }
      } else if (entry.isFile()) {
        this.checkFile(fullPath, entry.name);
      }
    }
  }

  checkFile(filePath, filename) {
    // Only check relevant files
    if (!['package.json', 'package-lock.json', 'yarn.lock', 'pnpm-lock.yaml', 'npm-shrinkwrap.json'].includes(filename)) {
      return;
    }

    this.stats.filesScanned++;
    
    try {
      const content = fs.readFileSync(filePath, 'utf8');
      
      if (filename === 'package.json') {
        this.scanPackageJson(filePath, content);
      } else {
        this.scanLockFile(filePath, content, filename);
      }
    } catch (e) {
      // Ignore read errors
    }
  }

  scanPackageJson(filePath, content) {
    try {
      const json = JSON.parse(content);
      const sections = ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies'];
      
      sections.forEach(section => {
        if (!json[section]) return;
        
        Object.keys(json[section]).forEach(pkg => {
          if (this.maliciousPackages.includes(pkg)) {
            const versionSpec = json[section][pkg];
            const analysis = this.analyzeRisk(pkg, versionSpec);
            
            this.addFinding({
              file: filePath,
              package: pkg,
              version: versionSpec,
              type: 'manifest',
              ...analysis
            });
          }
        });
      });
    } catch (e) {
      // Invalid JSON
    }
  }

  scanLockFile(filePath, content, filename) {
    // Simple regex-based scanning for lock files to be fast
    this.maliciousPackages.forEach(pkg => {
      // Look for "package": "version" or similar patterns
      // This is a heuristic approach
      const patterns = [
        // package-lock.json / npm-shrinkwrap.json: "name": { "version": "1.2.3" } logic is complex for regex
        // But standard "package": "version" often appears in yarn.lock or simplified views
        // We stick to the original regex strategy which was effective enough for a scan
        new RegExp(`["']${pkg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`, 'g')
      ];

      patterns.forEach(regex => {
        if (regex.test(content)) {
            // If name is found, try to find version context
            // This is a simplified check. A robust parser would be better but slower/heavier
            // We try to find the version nearby
            
            const versionMatch = content.match(
               new RegExp(`["']?${pkg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']?.*?["']?version["']?\\s*[:=]\\s*["']?([\\d\\.]+)["']?`, 's') // 's' flag requires recent node, use [\s\S] instead
            ) || content.match(
               new RegExp(`["']${pkg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["'][\\s\\S]{0,200}version["']?:\\s*["']([^"']+)["']`)
            );

            const version = versionMatch ? versionMatch[1] : 'unknown';
            
            const analysis = this.analyzeRisk(pkg, version);
            
            // Upgrade severity if it's a confirmed lockfile hit
            if (version !== 'unknown' && analysis.severity === 'WARNING') {
                // If we found a specific version but it wasn't in the specific malicious list, 
                // it's just a warning. But if it WAS in the list, analyzeRisk returns CRITICAL.
            }

            this.addFinding({
              file: filePath,
              package: pkg,
              version: version,
              type: 'lockfile',
              ...analysis
            });
        }
      });
    });
  }

  analyzeRisk(pkgName, versionSpec) {
    const knownBad = this.maliciousVersions[pkgName] || [];
    
    // Check if versionSpec matches any known bad version
    const matches = knownBad.filter(badVer => versionMatches(versionSpec, badVer));
    
    if (matches.length > 0) {
      return {
        severity: 'CRITICAL',
        message: `Matches known malicious version(s): ${matches.join(', ')}`,
        risk: 'High - Arbitrary Code Execution / Credential Theft'
      };
    }
    
    if (knownBad.length > 0) {
      return {
        severity: 'WARNING',
        message: `Package is known malicious. Your version '${versionSpec}' does not match currently known bad versions, but exercise extreme caution.`,
        risk: 'Medium - Verify Integrity'
      };
    }

    return {
        severity: 'INFO',
        message: 'Package name matches malicious list, but no specific version data available.',
        risk: 'Low - Verify Source'
    };
  }

  addFinding(finding) {
    this.findings.push(finding);
    if (finding.severity === 'CRITICAL') this.stats.critical++;
    else if (finding.severity === 'WARNING') this.stats.warning++;
    else this.stats.info++;
  }
}

module.exports = Scanner;

