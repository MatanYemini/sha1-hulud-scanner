#!/usr/bin/env bash
set -e

# Script to update malware database and run the scanner

# Ensure we are in the project root
cd "$(dirname "$0")"
mkdir -p data

echo "🔄 Updating malware database..."

# Fetch latest data from Wiz Research
curl -fsSL "https://raw.githubusercontent.com/wiz-sec-public/wiz-research-iocs/main/reports/shai-hulud-2-packages.csv" > data/wiz-data.csv

# Create temporary converter script
cat > bin/import-wiz-data.js << 'EOF'
const fs = require('fs');
const path = require('path');

const csvPath = path.join(__dirname, '../data/wiz-data.csv');
const outPath = path.join(__dirname, '../data/malicious-packages.js');

try {
  const content = fs.readFileSync(csvPath, 'utf8');
  const lines = content.split('\n').filter(l => l.trim());

  const packageVersions = {};
  const packageNames = new Set();

  // Skip header
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i];
    const parts = line.split(',');
    
    if (parts.length < 1) continue;
    
    const pkg = parts[0].trim();
    const rawVer = parts.slice(1).join(','); 
    
    if (!pkg) continue;
    
    packageNames.add(pkg);
    
    if (rawVer && rawVer.trim()) {
      const versions = rawVer
        .split('||')
        .map(v => v.trim().replace(/^=\s*/, '').trim())
        .filter(Boolean);
        
      if (versions.length > 0) {
        packageVersions[pkg] = versions;
      }
    }
  }

  const output = `// Malicious packages from SHA1HULUD campaign
// Source: https://github.com/wiz-sec-public/wiz-research-iocs
// Generated at: ${new Date().toISOString()}
// Total unique packages: ${packageNames.size}

module.exports = {
  packageVersions: ${JSON.stringify(packageVersions, null, 2)},
  packageNames: ${JSON.stringify(Array.from(packageNames).sort(), null, 2)}
};
`;

  fs.writeFileSync(outPath, output);
  console.log(`Imported ${packageNames.size} packages.`);
} catch (error) {
  console.error("Failed to process CSV:", error);
  process.exit(1);
}
EOF

# Run converter
node bin/import-wiz-data.js

# Cleanup
rm data/wiz-data.csv bin/import-wiz-data.js

echo "✅ Database updated."
echo "🚀 Starting scanner..."

# Pass all arguments to the scanner
./bin/scanner.js "$@"

