#!/usr/bin/env node

const path = require('path');
const Scanner = require('../src/scanner');
const { COLORS, LOGO, Spinner, box } = require('../src/ui');

async function main() {
  console.clear();
  console.log(LOGO);

  // Check arguments
  const args = process.argv.slice(2);
  const targetPath = args[0] || process.cwd();
  const verbose = args.includes('--verbose');
  const jsonOutput = args.includes('--json');

  if (args.includes('--help') || args.includes('-h')) {
    console.log(`
Usage: sha1hulud-scan [path] [options]

Options:
  --json      Output raw JSON (for CI/CD)
  --verbose   Show detailed progress
  --help      Show this help
    `);
    process.exit(0);
  }

  if (!jsonOutput) {
    console.log(`${COLORS.bright}Target Directory:${COLORS.reset} ${targetPath}`);
    console.log(`${COLORS.dim}Database source: data/malicious-packages.js${COLORS.reset}\n`);
  }

  const scanner = new Scanner({
    scanPath: path.resolve(targetPath),
    verbose
  });

  const spinner = new Spinner('Loading definitions...');
  if (!jsonOutput) spinner.start();

  try {
    await scanner.loadDatabase();
    if (!jsonOutput) spinner.succeed(`Loaded ${scanner.maliciousPackages.length} malicious package definitions`);
  } catch (e) {
    if (!jsonOutput) spinner.fail('Failed to load definitions');
    console.error(e);
    process.exit(1);
  }

  if (!jsonOutput) spinner.start('Scanning files...');
  
  const results = scanner.scan();
  
  if (!jsonOutput) {
    spinner.stop();
    console.log(''); // spacer

    if (results.findings.length === 0) {
      box('SCAN COMPLETE', `
${COLORS.fg.green}No malicious packages found.${COLORS.reset}
Scanned ${results.stats.filesScanned} files in ${results.stats.dirsScanned} directories.
      `, 'green');
    } else {
      // Print Summary Box
      const summaryColor = results.stats.critical > 0 ? 'red' : 'yellow';
      box('SCAN COMPLETE - THREATS DETECTED', `
Files Scanned: ${results.stats.filesScanned}
Critical:      ${results.stats.critical}
Warnings:      ${results.stats.warning}
Info:          ${results.stats.info}
      `, summaryColor);

      console.log(`\n${COLORS.bright}${COLORS.underscore}DETAILED FINDINGS:${COLORS.reset}\n`);

      results.findings.forEach(f => {
        const icon = f.severity === 'CRITICAL' ? '❌' : (f.severity === 'WARNING' ? '⚠️ ' : 'ℹ️ ');
        const color = f.severity === 'CRITICAL' ? COLORS.fg.red : (f.severity === 'WARNING' ? COLORS.fg.yellow : COLORS.fg.blue);
        
        console.log(`${icon} ${color}${COLORS.bright}${f.package}${COLORS.reset} ${COLORS.dim}(${f.version})${COLORS.reset}`);
        console.log(`   ${COLORS.dim}File:${COLORS.reset} ${f.file}`);
        console.log(`   ${COLORS.dim}Severity:${COLORS.reset} ${color}${f.severity}${COLORS.reset}`);
        console.log(`   ${COLORS.dim}Message:${COLORS.reset} ${f.message}`);
        console.log('');
      });

      console.log(`${COLORS.dim}Run with --json for machine-readable output.${COLORS.reset}`);
      
      if (results.stats.critical > 0) {
        console.log(`\n${COLORS.bg.red}${COLORS.fg.white} ACTION REQUIRED ${COLORS.reset} ${COLORS.fg.red}Critical threats detected. Isolate and remediate immediately.${COLORS.reset}`);
        process.exit(1);
      }
    }
  } else {
    console.log(JSON.stringify(results, null, 2));
    if (results.stats.critical > 0) process.exit(1);
  }
}

main();

