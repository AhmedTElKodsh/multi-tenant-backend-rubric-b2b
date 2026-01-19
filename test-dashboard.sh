#!/bin/bash

echo "=== Testing Dashboard ===" > test-results.txt
echo "" >> test-results.txt

# Test 1: Login page
echo "[TEST 1] Login Page Loading..." >> test-results.txt
LOGIN_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3001/login)
echo "Status: $LOGIN_STATUS" >> test-results.txt
[ "$LOGIN_STATUS" = "200" ] && echo "✅ PASS: Login accessible" || echo "❌ FAIL: Login error"
echo "" >> test-results.txt

# Test 2: Root redirect
echo "[TEST 2] Root Redirect..." >> test-results.txt
ROOT_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3001/)
REDIRECT=$(curl -sI http://localhost:3001/ | grep -i location | awk '{print $2}' | tr -d '\r')
echo "Status: $ROOT_STATUS" >> test-results.txt
echo "Redirect: $REDIRECT" >> test-results.txt
[ "$REDIRECT" = "/login" ] && echo "✅ PASS: Root redirects to login" || echo "❌ FAIL: No redirect"
echo "" >> test-results.txt

# Test 3: Check mock data in hooks
echo "[TEST 3] Mock Data Hooks..." >> test-results.txt
if [ -f "account-manager-dashboard/src/hooks/use-api.ts" ]; then
  grep -q "mockData" account-manager-dashboard/src/hooks/use-api.ts && echo "✅ PASS: Mock data found" || echo "❌ FAIL: No mock data"
else
  echo "❌ FAIL: use-api.ts not found"
fi
echo "" >> test-results.txt

echo "=== Dashboard Test Complete ===" >> test-results.txt
cat test-results.txt
