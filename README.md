# Sha1-Hulud Scanner (UI Edition)

A beautiful, zero-dependency CLI scanner for detecting malicious npm packages associated with the "Sha1-Hulud" supply chain attack. This tool scans your project's `package.json` and lock files against a known database of malicious packages.

## Features

- 🎨 **Beautiful UI**: Clear, colored output with spinners and summaries.
- 🚀 **Zero Dependencies**: Runs with standard Node.js, no `npm install` required if running locally.
- 🔒 **Offline Database**: Uses a bundled database of 600+ malicious packages.
- 📂 **Comprehensive Scan**: Checks `package.json`, `package-lock.json`, `yarn.lock`, and `pnpm-lock.yaml`.

## Usage

### Quick Start (Local)

You can run the scanner directly from the root of this repository:

```bash
./bin/scanner.js [path-to-scan]
```

If no path is provided, it scans the current directory.

### Examples

#### Scanning a Clean Project

Input:
```bash
./bin/scanner.js ./my-safe-project
```

Output:
```text
   ██████  ██   ██  █████   ██   ██   ██   ██ ██    ██ ██      ██    ██ ██████  
  ██       ██   ██ ██   ██ ███  ████  ██   ██ ██    ██ ██      ██    ██ ██   ██ 
  ███████  ███████ ███████  ██   ██   ███████ ██    ██ ██      ██    ██ ██   ██ 
       ██  ██   ██ ██   ██  ██        ██   ██ ██    ██ ██      ██    ██ ██   ██ 
  ██████   ██   ██ ██   ██  ██        ██   ██  ██████  ███████  ██████  ██████  

             THE SECOND COMING - MALWARE SCANNER

Target Directory: /Users/me/projects/my-safe-project
Database source: data/malicious-packages.js

✔ Loaded 622 malicious package definitions
✔ Scanning files...

┌──────────────────────────────────────────────────────────┐
│ SCAN COMPLETE                                            │
├──────────────────────────────────────────────────────────┤
│ No malicious packages found.                             │
│ Scanned 15 files in 4 directories.                       │
└──────────────────────────────────────────────────────────┘
```

#### Scanning a Compromised Project

Input:
```bash
./bin/scanner.js ./compromised-app
```

Output:
```text
... (Logo) ...

✔ Loaded 622 malicious package definitions
✔ Scanning files...

┌──────────────────────────────────────────────────────────┐
│ SCAN COMPLETE - THREATS DETECTED                         │
├──────────────────────────────────────────────────────────┤
│ Files Scanned: 12                                        │
│ Critical:      1                                         │
│ Warnings:      0                                         │
│ Info:          0                                         │
└──────────────────────────────────────────────────────────┘

DETAILED FINDINGS:

❌ @accordproject/concerto-analysis (3.24.1)
   File: /Users/me/projects/compromised-app/package.json
   Severity: CRITICAL
   Message: Matches known malicious version(s): 3.24.1

 ACTION REQUIRED  Critical threats detected. Isolate and remediate immediately.
```

### CLI Options

- `--json`: Output results in JSON format (useful for CI/CD pipelines).
- `--verbose`: Show detailed progress logs.
- `--help`: Show help message.

## Data Source

The malicious package database is derived from the `sha1hulud-scanner-main` project and public reporting on the campaign.

## License

MIT
