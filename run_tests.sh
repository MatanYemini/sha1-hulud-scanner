#!/usr/bin/env bash
set -e

# Test script for Sha1-Hulud Scanner

echo "🧪 Starting Test Suite..."

# Ensure clean state
rm -rf test-env
mkdir -p test-env

# Test Case 1: Clean Project
echo "   📝 Test 1: Clean Project"
mkdir -p test-env/clean-project
echo '{"dependencies": {"react": "18.0.0"}}' > test-env/clean-project/package.json

if ./bin/scanner.js test-env/clean-project --json | grep -q '"findings": \[\]'; then
  echo "   ✅ Passed: Clean project detected as safe."
else
  echo "   ❌ Failed: Clean project raised false positives."
  exit 1
fi

# Test Case 2: Compromised Project (Critical)
echo "   📝 Test 2: Compromised Project (Critical)"
mkdir -p test-env/bad-project
# Using a known bad package from the database
echo '{"dependencies": {"02-echo": "0.0.7"}}' > test-env/bad-project/package.json

if ./bin/scanner.js test-env/bad-project --json | grep -q "CRITICAL"; then
  echo "   ✅ Passed: Malicious package detected."
else
  echo "   ❌ Failed: Malicious package NOT detected."
  exit 1
fi

# Test Case 3: Warning (Name match, unknown version)
echo "   📝 Test 3: Warning Detection"
mkdir -p test-env/warning-project
echo '{"dependencies": {"02-echo": "99.99.99"}}' > test-env/warning-project/package.json

if ./bin/scanner.js test-env/warning-project --json | grep -q "WARNING"; then
  echo "   ✅ Passed: Warning triggered for potentially malicious package."
else
  echo "   ❌ Failed: Warning not triggered."
  exit 1
fi

# Cleanup
rm -rf test-env

echo ""
echo "🎉 All tests passed!"

