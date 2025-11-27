# Sha1-Hulud Scanner (UI Edition)

A beautiful, zero-dependency CLI scanner for detecting malicious npm packages associated with the "Sha1-Hulud" supply chain attack. This tool scans your project's `package.json` and lock files against a known database of malicious packages.

## Features

- 🎨 **Beautiful UI**: Clear, colored output with spinners and summaries.
- 🚀 **Zero Dependencies**: Runs with standard Node.js, no `npm install` required if running locally.
- 🔄 **Auto-Updating**: Automatically fetches the latest threat intelligence from Wiz Research before scanning.
- 📂 **Comprehensive Scan**: Checks `package.json`, `package-lock.json`, `yarn.lock`, and `pnpm-lock.yaml`.

## Usage

### Quick Start (Auto-Updating)

The recommended way to run the scanner is using the helper script, which ensures you have the latest malicious package definitions:

```bash
./run_scan.sh [path-to-scan]
```

If no path is provided, it scans the current directory.

### Manual Execution

If you prefer to run the scanner without updating the database (offline mode):

```bash
./bin/scanner.js [path-to-scan]
```

### Examples

#### Scanning a Clean Project

Input:

```bash
./run_scan.sh ./my-safe-project
```

Output:

```text
🔄 Updating malware database...
✅ Database updated.
🚀 Starting scanner...

   ██████  ██   ██  █████   ██   ██   ██   ██ ██    ██ ██      ██    ██ ██████
...
             THE SECOND COMING - MALWARE SCANNER

Target Directory: /Users/me/projects/my-safe-project
Database source: data/malicious-packages.js

✔ Loaded 798 malicious package definitions
✔ Scanning files...

┌──────────────────────────────────────────────────────────┐
│ SCAN COMPLETE                                            │
├──────────────────────────────────────────────────────────┤
│ No malicious packages found.                             │
│ Scanned 15 files in 4 directories.                       │
└──────────────────────────────────────────────────────────┘
```

### CLI Options

- `--json`: Output results in JSON format (useful for CI/CD pipelines).
- `--verbose`: Show detailed progress logs.
- `--help`: Show help message.

## Testing

You can verify the scanner's detection capabilities by running the test suite:

```bash
./run_tests.sh
```

## Data Source

The malicious package database is automatically updated from [Wiz Research IOCs](https://github.com/wiz-sec-public/wiz-research-iocs).

## License

MIT
