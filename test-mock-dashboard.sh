#!/bin/bash

echo "=== Testing Dashboard with Mock Data ===" >> test-results.txt
echo "" >> test-results.txt

# Test 1: Login page
echo "[TEST 1] Login Page..." >> test-results.txt
LOGIN_HTML=$(curl -s http://localhost:3002/login)
echo "$LOGIN_HTML" | grep -q "Sign in to your account" && echo "✅ PASS: Login loads" || echo "❌ FAIL"
echo "" >> test-results.txt

# Test 2: Root redirect
echo "[TEST 2] Root Redirect..." >> test-results.txt
REDIRECT=$(curl -sI http://localhost:3002/ | grep -i location | awk '{print $2}' | tr -d '\r')
[ "$REDIRECT" = "/login" ] && echo "✅ PASS: / redirects to /login" || echo "❌ FAIL: $REDIRECT"
echo "" >> test-results.txt

# Test 3: Mock mode enabled
echo "[TEST 3] Environment Variables..." >> test-results.txt
grep -q "NEXT_PUBLIC_USE_MOCK=true" account-manager-dashboard/.env.local && echo "✅ PASS: Mock mode enabled" || echo "❌ FAIL"
echo "" >> test-results.txt

# Test 4: Mock data present
echo "[TEST 4] Mock Data in API Client..." >> test-results.txt
grep -q "MOCK_ORDERS" account-manager-dashboard/src/lib/api-client.ts && echo "✅ PASS: Mock data defined" || echo "❌ FAIL"
grep -q "MOCK_CLIENTS" account-manager-dashboard/src/lib/api-client.ts && echo "✅ PASS: Client mock data" || echo "❌ FAIL"
echo "" >> test-results.txt

echo "=== Mock Dashboard Tests Complete ===" >> test-results.txt
cat test-results.txt
