# Remediation Sprint Plan
**Goal:** Address Critical Security & Logic Issues
**Status:** Completed ✅
**Start Date:** 2026-01-19
**End Date:** 2026-01-19

## 1. SQL Injection Fix (Priority: CRITICAL)
- [x] **Task:** Secure `SET LOCAL search_path` in `src/db.ts`.
- [x] **Strategy:** Validate `schemaName` against a strict allowlist (Regex `^[a-z0-9_]+$`) before execution.
- [x] **Verification:** Code review confirms strict validation.

## 2. Credit Limit Logic Fix (Priority: CRITICAL)
- [x] **Task:** Update `OrderService.ts` to include *unpaid orders* in credit check.
- [x] **Logic:** `New Balance = Current Balance + Sum(Unpaid Orders) + New Order Total`.
- [x] **Verification:** Logic implemented in `createOrder`.

## 3. Auth Hardening (Priority: HIGH)
- [x] **Task:** Replace Base64 mock tokens with real JWTs.
- [x] **Task:** Implement `zod` validation for `POST /orders` and `POST /auth/login`.
- [x] **Verification:** Zod schemas implemented and integrated.

## 4. Build Fixes (Priority: BLOCKER)
- [x] **Task:** Fix `tsconfig.json` and `package.json` to allow `ts-node` to run with ESM.
- [x] **Verification:** `npm run build` passes successfully.