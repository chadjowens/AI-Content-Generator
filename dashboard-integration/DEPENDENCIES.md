# Dependencies Reference

## Required Dependencies

These packages are required for the AI Content Generator integration. Most should already be installed in your biz-automation-dashboard project.

### Core Dependencies

```json
{
  "dependencies": {
    "react": "^18.3.1",
    "next": "^14.0.0",
    "@supabase/supabase-js": "^2.39.7",
    "@supabase/auth-helpers-nextjs": "^0.8.0",
    "zod": "^3.22.4",
    "lucide-react": "^0.344.0",
    "tailwindcss": "^3.4.1"
  },
  "devDependencies": {
    "@types/react": "^18.3.5",
    "@types/node": "^20.0.0",
    "typescript": "^5.5.3"
  }
}
```

## Installation

### Check Existing Dependencies

First, check which dependencies are already installed:

```bash
cd biz-automation-dashboard
npm list react next @supabase/supabase-js @supabase/auth-helpers-nextjs zod lucide-react tailwindcss
```

### Install Missing Dependencies

If any are missing, install them:

```bash
npm install zod lucide-react
```

**Note**: `react`, `next`, `@supabase/*`, and `tailwindcss` should already be in your dashboard.

## Dependency Details

### zod (^3.22.4)
- **Purpose**: Runtime type validation and schema validation
- **Used in**: Input validation, response parsing
- **Size**: ~56KB (minified + gzipped)
- **Documentation**: https://zod.dev

```typescript
// Example usage in the integration
const AIContentInputSchema = z.object({
  prompt: z.string().min(1).max(5000),
});
```

### lucide-react (^0.344.0)
- **Purpose**: Icon library for UI elements
- **Used in**: Input component, results component
- **Icons used**: `Send`, `Loader2`, `Copy`, `Download`, `Check`, `FileText`
- **Size**: Tree-shakeable, only imports what you use
- **Documentation**: https://lucide.dev

```typescript
// Example usage
import { Send, Loader2 } from 'lucide-react';
```

## Version Compatibility

### Next.js
- **Required**: 14.0.0 or higher
- **Uses**: App Router, Server Components, API Routes
- **Your dashboard**: Should already be using Next.js 14

### React
- **Required**: 18.3.1 or higher
- **Features used**: Hooks (useState, useEffect), Event handlers
- **Your dashboard**: Should already be using React 18

### Supabase
- **Required**: @supabase/supabase-js ^2.39.7
- **Required**: @supabase/auth-helpers-nextjs ^0.8.0
- **Features used**: Auth, Database queries, RLS
- **Your dashboard**: Should already have Supabase configured

### TypeScript
- **Required**: 5.5.3 or higher
- **Features used**: Type inference, strict mode, JSX
- **Your dashboard**: Should already be using TypeScript 5

## Peer Dependencies

These are peer dependencies that must match:

```json
{
  "peerDependencies": {
    "react": ">=18.0.0",
    "react-dom": ">=18.0.0",
    "next": ">=14.0.0"
  }
}
```

## Optional Dependencies

These are NOT required but can enhance functionality:

### react-hot-toast (^2.4.1)
- **Purpose**: Toast notifications (the dashboard may have its own notification system)
- **Status**: Optional - use dashboard's existing notification system instead
- **Alternative**: Use your dashboard's existing toast/notification component

### date-fns (^3.3.1)
- **Purpose**: Date formatting for execution history
- **Status**: Optional - can use native Date methods
- **Alternative**: Your dashboard may already have date utilities

## Development Dependencies

For development and type checking:

```json
{
  "devDependencies": {
    "@types/react": "^18.3.5",
    "@types/react-dom": "^18.3.0",
    "@types/node": "^20.0.0",
    "typescript": "^5.5.3"
  }
}
```

## Bundle Size Impact

Estimated bundle size impact (minified + gzipped):

| Package | Size | Notes |
|---------|------|-------|
| zod | ~56KB | Only validation logic |
| lucide-react | ~3KB | Tree-shakeable, only 6 icons |
| **Total** | **~59KB** | Minimal impact |

## Checking for Conflicts

Run this to check for version conflicts:

```bash
cd biz-automation-dashboard
npm ls zod lucide-react
```

If there are conflicts, you may need to:

1. Update conflicting packages
2. Use `--legacy-peer-deps` flag
3. Resolve version mismatches

## Installation Commands

### Standard Installation

```bash
cd biz-automation-dashboard
npm install
```

### If You Get Peer Dependency Warnings

```bash
npm install --legacy-peer-deps
```

### Force Clean Install

```bash
rm -rf node_modules package-lock.json
npm install
```

## Verification

After installation, verify everything works:

```bash
# Type check
npx tsc --noEmit

# Build check
npm run build

# Development server
npm run dev
```

## Troubleshooting

### "Cannot find module 'zod'"

```bash
npm install zod
```

### "Cannot find module 'lucide-react'"

```bash
npm install lucide-react
```

### Version conflicts

```bash
# Check versions
npm ls zod
npm ls lucide-react

# Update to compatible versions
npm update zod lucide-react
```

### TypeScript errors

```bash
# Install type definitions
npm install --save-dev @types/react @types/node
```

## Import Verification

Test that imports work:

```typescript
// Create a test file: test-imports.ts
import { z } from 'zod';
import { Send, Loader2 } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';

console.log('All imports working!');
```

Run it:
```bash
npx tsx test-imports.ts
```

## Environment Setup

No additional environment variables are needed beyond what your dashboard already has:

```env
# Already configured in your dashboard
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Summary

✅ **Most dependencies already installed** (React, Next.js, Supabase, Tailwind)
✅ **Only 2 packages likely needed**: `zod` and `lucide-react`
✅ **Minimal bundle impact**: ~59KB total
✅ **No breaking changes**: Compatible with existing dashboard
✅ **Type-safe**: Full TypeScript support

---

**Last Updated**: 2025-10-22
**Compatible With**: biz-automation-dashboard v1.3.x+
