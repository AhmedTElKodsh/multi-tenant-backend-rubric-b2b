# Project Reorganization Plan

> **Status**: Ready to Execute
> **Date**: January 19, 2026

---

## Overview

This document outlines the reorganization of the B2B Multi-Tenant Commerce Platform for improved clarity and navigation.

---

## Current Issues

1. **Scattered AI Agent Configs**: 10+ folders (.agent, .augment, .claude, .clinerules, .codex, .crush, .cursor, .gemini, .iflow, .opencode, .qodo, .qwen, .roo, .rovodev, .trae, .windsurf)
2. **Documentation at Root**: Key docs mixed with code (TECHNICAL_BIBLE.md, ARCHITECTURAL_RUBRIC.md, etc.)
3. **Unclear Structure**: Hard to find files without prior knowledge
4. **Build Artifacts**: Mixed with source code

---

## Proposed Structure

```
.
├── apps/                          # Application code (KEEP AS-IS)
│   ├── dashboard/                 # Rename from: account-manager-dashboard
│   ├── backend/                   # Move from: src/
│   └── notification-service/      # KEEP AS-IS
│
├── database/                      # KEEP AS-IS
│   ├── migrations/
│   └── seeds/
│
├── scripts/                       # KEEP AS-IS
│   ├── init_db.ts
│   ├── provision_test.ts
│   └── seed_local.ts
│
├── docs/                          # NEW: Organized documentation
│   ├── architecture/              # Move architecture docs here
│   │   ├── TECHNICAL_BIBLE.md
│   │   ├── ARCHITECTURAL_RUBRIC.md
│   │   └── diagrams/
│   ├── workflows/                 # NEW: Workflow documentation
│   │   ├── order-lifecycle.md
│   │   ├── provisioning.md
│   │   └── notification-flow.md
│   ├── setup/                     # NEW: Setup guides
│   │   ├── GETTING_STARTED.md
│   │   ├── LOCAL_SETUP.md
│   │   └── DEPLOYMENT.md
│   └── api/                       # NEW: API documentation
│       ├── orders.md
│       ├── clients.md
│       ├── auth.md
│       └── notifications.md
│
├── .ai-agents/                    # NEW: Consolidated AI configs
│   ├── bmad/                      # Move from: _bmad/
│   │   ├── core/
│   │   ├── bmm/
│   │   ├── bmb/
│   │   └── cis/
│   └── platform-specific/         # Consolidate all platform configs
│       ├── cursor/                # From: .cursor/
│       ├── claude/                # From: .claude/
│       ├── windsurf/              # From: .windsurf/
│       ├── gemini/                # From: .gemini/
│       ├── clinerules/            # From: .clinerules/
│       ├── codex/                 # From: .codex/
│       ├── opencode/              # From: .opencode/
│       ├── roo/                   # From: .roo/
│       ├── rovodev/               # From: .rovodev/
│       └── others/                # From: .agent, .augment, etc.
│
├── .github/                       # KEEP AS-IS
│   ├── workflows/
│   └── agents/
│
├── tmp/                           # KEEP AS-IS (temporary files)
├── _bmad-output/                  # KEEP AS-IS (AI output artifacts)
│
├── .env                           # KEEP AS-IS
├── .env.example                   # KEEP AS-IS
├── .gitignore                     # UPDATE: Add build artifacts
├── package.json                   # KEEP AS-IS
├── tsconfig.json                  # KEEP AS-IS
├── README.md                      # ✅ CREATED (comprehensive)
├── NAVIGATION.md                  # ✅ CREATED (navigation guide)
└── REORGANIZATION_PLAN.md         # This file
```

---

## Migration Steps

### Phase 1: Create New Structure (COMPLETED ✅)

- [x] Create `docs/` folder structure
- [x] Create comprehensive `README.md`
- [x] Create `NAVIGATION.md`
- [x] Create `docs/setup/GETTING_STARTED.md`

### Phase 2: Move Documentation (PENDING)

```bash
# Move architecture docs
move TECHNICAL_BIBLE.md docs\architecture\
move ARCHITECTURAL_RUBRIC.md docs\architecture\
move IMPLEMENTATION_WORKFLOW.md docs\workflows\
move PROGRESS-REPORT.md docs\architecture\
move REMEDIATION_PLAN.md docs\architecture\

# Move diagrams
move *.excalidraw docs\architecture\diagrams\

# Move setup guides
move account-manager-dashboard\LOCAL_SETUP_GUIDE.md docs\setup\LOCAL_SETUP.md
```

### Phase 3: Reorganize Applications (PENDING)

```bash
# Rename dashboard folder
move account-manager-dashboard apps\dashboard

# Move backend to apps
mkdir apps\backend
move src apps\backend\src
move tsconfig.json apps\backend\
# Note: Keep root tsconfig.json for workspace

# Notification service already in correct location
```

### Phase 4: Consolidate AI Agents (PENDING)

```bash
# Create consolidated structure
mkdir .ai-agents
mkdir .ai-agents\bmad
mkdir .ai-agents\platform-specific

# Move BMAD framework
move _bmad .ai-agents\bmad

# Move platform-specific configs
move .cursor .ai-agents\platform-specific\cursor
move .claude .ai-agents\platform-specific\claude
move .windsurf .ai-agents\platform-specific\windsurf
move .gemini .ai-agents\platform-specific\gemini
move .clinerules .ai-agents\platform-specific\clinerules
move .codex .ai-agents\platform-specific\codex
move .opencode .ai-agents\platform-specific\opencode
move .roo .ai-agents\platform-specific\roo
move .rovodev .ai-agents\platform-specific\rovodev

# Move remaining configs
move .agent .ai-agents\platform-specific\others\agent
move .augment .ai-agents\platform-specific\others\augment
move .crush .ai-agents\platform-specific\others\crush
move .iflow .ai-agents\platform-specific\others\iflow
move .qodo .ai-agents\platform-specific\others\qodo
move .qwen .ai-agents\platform-specific\others\qwen
move .trae .ai-agents\platform-specific\others\trae
```

### Phase 5: Update References (PENDING)

Files that need path updates:

- `package.json` - Update script paths
- `tsconfig.json` - Update paths if backend moves
- `.gitignore` - Add new patterns
- `README.md` - Already updated with new paths
- `NAVIGATION.md` - Already updated with new paths

### Phase 6: Clean Up (PENDING)

```bash
# Remove build artifacts
rmdir /s /q dist
rmdir /s /q .next
rmdir /s /q node_modules

# Remove log files
del *.log

# Remove temporary files
del nul
del *.tmp
del *.fixed
```

---

## Rollback Plan

If reorganization causes issues:

1. **Git Reset**: `git reset --hard HEAD`
2. **Restore from backup**: Keep a backup before starting
3. **Manual revert**: Use this document to reverse changes

---

## Testing After Reorganization

### Verify Backend

```bash
cd apps\backend
npm install
npm run dev
# Should start on port 3000
```

### Verify Dashboard

```bash
cd apps\dashboard
npm install
npm run dev
# Should start on port 3002
```

### Verify Notification Service

```bash
cd apps\notification-service
npm install
npm run dev
# Should start on port 3001
```

### Verify Database Scripts

```bash
npm run db:init
npm run db:seed
# Should work without errors
```

---

## Benefits of New Structure

### For New Developers

- ✅ Clear separation of concerns
- ✅ Easy to find documentation
- ✅ Intuitive folder names
- ✅ Comprehensive README and navigation guide

### For Existing Developers

- ✅ Logical grouping of related files
- ✅ Reduced clutter at root level
- ✅ Better IDE navigation
- ✅ Easier to maintain

### For AI Assistants

- ✅ Consolidated AI configs in one location
- ✅ Clear platform-specific organization
- ✅ Easy to load relevant context

### For DevOps

- ✅ Clear application boundaries
- ✅ Easier to containerize
- ✅ Better CI/CD pipeline structure
- ✅ Cleaner deployment artifacts

---

## Execution Timeline

- **Phase 1**: ✅ Completed (Documentation structure created)
- **Phase 2**: 15 minutes (Move documentation files)
- **Phase 3**: 30 minutes (Reorganize applications)
- **Phase 4**: 20 minutes (Consolidate AI agents)
- **Phase 5**: 15 minutes (Update references)
- **Phase 6**: 10 minutes (Clean up)

**Total Estimated Time**: 90 minutes

---

## Decision: Execute or Not?

### Option A: Execute Full Reorganization

- **Pros**: Clean structure, better maintainability
- **Cons**: Requires testing, potential path issues
- **Recommendation**: Execute during low-activity period

### Option B: Partial Reorganization

- **Pros**: Lower risk, gradual transition
- **Cons**: Temporary inconsistency
- **Recommendation**: Start with Phase 1-2 only

### Option C: Keep Current Structure

- **Pros**: No disruption, works as-is
- **Cons**: Continues to be hard to navigate
- **Recommendation**: Not recommended

---

## Recommendation

**Execute Option A (Full Reorganization)** because:

1. Project is in MVP stage (good time for restructuring)
2. New structure significantly improves clarity
3. Comprehensive documentation already created
4. Benefits outweigh the one-time migration effort
5. Makes onboarding new developers much easier

---

**Status**: Awaiting approval to execute
**Created By**: Kiro AI Assistant
**Date**: January 19, 2026
