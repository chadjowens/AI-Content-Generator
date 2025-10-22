# AI Content Generator - Dashboard Integration

This directory contains the refactored components for integrating the AI Content Generator into the **biz-automation-dashboard** project.

## Quick Start

1. **Read the Integration Guide**: See `docs/INTEGRATION_GUIDE.md` for detailed instructions
2. **Copy Files**: Copy the components, lib, and API files to your dashboard project
3. **Install Dependencies**: Run `npm install` in your dashboard (dependencies likely already present)
4. **Register Automation**: Add the automation to your dashboard database
5. **Test**: Try generating content through the dashboard UI

## What's Included

### Components
- **`components/automation-inputs/ai-content-generator-input.tsx`**
  Input form component for the Content Creation automation type

- **`components/ai-content-results.tsx`**
  Results display component with copy/download functionality

### Library
- **`lib/ai-content-generator.ts`**
  Core logic for AI content generation via Make.com webhook
  - Input validation with Zod
  - Response parsing (JSON, XML, plain text)
  - Type definitions and configuration

### API Routes
- **`app/api/automations/ai-content-generator/route.ts`**
  Next.js API route for executing the automation
  - POST: Execute content generation
  - GET: Get automation metadata
  - Integrates with dashboard's execution_runs system

### Documentation
- **`docs/INTEGRATION_GUIDE.md`**
  Comprehensive integration guide with:
  - Step-by-step installation
  - Configuration options
  - Usage examples
  - Troubleshooting tips
  - Security considerations

- **`docs/DATABASE_MIGRATION.md`**
  Database schema reference (optional, uses existing dashboard schema)

## Architecture

```
┌─────────────────────────────────────────────┐
│  Dashboard UI (Next.js Frontend)           │
│  ├─ AIContentGeneratorInput Component      │
│  └─ AIContentResults Component             │
└────────────────┬────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────┐
│  API Route: /api/automations/               │
│             ai-content-generator            │
│  ├─ Authentication (Supabase)               │
│  ├─ Input Validation (Zod)                  │
│  ├─ Execution Tracking (execution_runs)     │
│  └─ Core Logic                              │
└────────────────┬────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────┐
│  executeAIContentGeneration()               │
│  ├─ Calls Make.com Webhook                  │
│  ├─ Parses Response                         │
│  └─ Returns Generated Content               │
└────────────────┬────────────────────────────┘
                 │
                 ▼
┌─────────────────────────────────────────────┐
│  Make.com Webhook                           │
│  ├─ Receives Prompt                         │
│  ├─ Calls AI Service (OpenAI/Claude)        │
│  └─ Returns Generated Content               │
└─────────────────────────────────────────────┘
```

## Key Features

✅ **Multi-Business Support** - Works with dashboard's organization system
✅ **Execution Tracking** - Stores all runs in execution_runs table
✅ **Real-time Feedback** - Loading states and error handling
✅ **Copy/Download** - Export generated content easily
✅ **Flexible Input** - Supports various prompt styles
✅ **Response Parsing** - Handles JSON, XML, and plain text
✅ **Security** - Authentication and authorization built-in
✅ **Type-Safe** - Full TypeScript support
✅ **Validated** - Zod schema validation
✅ **Accessible** - ARIA labels and keyboard shortcuts

## Technology Stack

- **Frontend**: React 18, TypeScript 5, Tailwind CSS 3
- **Backend**: Next.js 14 App Router, Supabase
- **Validation**: Zod
- **Icons**: Lucide React
- **AI Integration**: Make.com Webhooks
- **Database**: PostgreSQL (via Supabase)

## Dependencies

These packages are used by the integration:

```json
{
  "dependencies": {
    "react": "^18.3.1",
    "next": "^14.x",
    "@supabase/supabase-js": "^2.39.7",
    "@supabase/auth-helpers-nextjs": "^0.8.x",
    "zod": "^3.22.4",
    "lucide-react": "^0.344.0",
    "tailwindcss": "^3.4.1"
  }
}
```

Most of these should already be installed in your dashboard.

## Configuration

### Environment Variables

The dashboard should already have these set:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Make.com Webhook

Default webhook URL:
```
https://hook.us1.make.com/s4jp42axkryyksupz8e91wly42bnytyw
```

You can customize this per automation instance in the dashboard.

## Usage Example

```typescript
// 1. Import the component
import { AIContentGeneratorInput } from '@/components/automation-inputs/ai-content-generator-input';

// 2. Use in your automation dialog
<AIContentGeneratorInput
  onExecute={async (inputs) => {
    const response = await fetch('/api/automations/ai-content-generator', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        inputs,
        automationId: selectedAutomation.id,
        businessId: currentBusiness.id,
      }),
    });

    const data = await response.json();
    return data.result;
  }}
  isExecuting={isExecuting}
/>

// 3. Display results
<AIContentResults
  result={executionResult}
  executionId={executionRun.id}
/>
```

## File Checklist

Copy these files to your dashboard:

- [ ] `components/automation-inputs/ai-content-generator-input.tsx`
- [ ] `components/ai-content-results.tsx`
- [ ] `lib/ai-content-generator.ts`
- [ ] `app/api/automations/ai-content-generator/route.ts`

## Testing

After integration:

1. Start your dashboard: `npm run dev`
2. Navigate to a business
3. Go to Content Creation category
4. Create new AI Content Generator automation
5. Enter a test prompt: "Write a welcome message"
6. Verify content is generated successfully
7. Test copy and download functionality

## Support

- **Documentation**: See `docs/INTEGRATION_GUIDE.md`
- **Issues**: Check execution_runs table for error logs
- **Make.com**: Review scenario execution history
- **Supabase**: Check database logs for errors

## Version

**Current Version**: 1.0.0
**Last Updated**: 2025-10-22
**Compatibility**: biz-automation-dashboard v1.3.x+

## License

Private - Proprietary Software

---

**Ready to integrate?** Follow the [Integration Guide](docs/INTEGRATION_GUIDE.md) to get started!
