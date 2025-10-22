# AI Content Generator - Dashboard Integration Guide

## Overview

This guide explains how to integrate the AI Content Generator into your biz-automation-dashboard. The AI Content Generator is a **Content Creation** type automation that generates AI-powered content from text prompts using a Make.com webhook.

## What It Does

- **Input**: Text prompt describing the desired content
- **Processing**: Sends prompt to Make.com webhook for AI processing
- **Output**: AI-generated content with metadata
- **Storage**: Saves execution history to dashboard database
- **Features**: Copy, download, and export generated content

## Files to Copy

Copy these files from `dashboard-integration/` to your biz-automation-dashboard project:

### 1. Components

```bash
# Copy the input component
cp dashboard-integration/components/automation-inputs/ai-content-generator-input.tsx \
   biz-automation-dashboard/src/components/automation-inputs/

# Copy the results display component
cp dashboard-integration/components/ai-content-results.tsx \
   biz-automation-dashboard/src/components/
```

### 2. Library Functions

```bash
# Copy the core logic
cp dashboard-integration/lib/ai-content-generator.ts \
   biz-automation-dashboard/src/lib/
```

### 3. API Routes

```bash
# Copy the API route
cp -r dashboard-integration/app/api/automations/ai-content-generator \
      biz-automation-dashboard/src/app/api/automations/
```

## Installation Steps

### Step 1: Install Dependencies

The AI Content Generator uses the following npm packages (most should already be in your dashboard):

```bash
cd biz-automation-dashboard
npm install zod lucide-react
```

**Note**: `@supabase/supabase-js` and other core dependencies should already be installed.

### Step 2: Copy Files

Copy all the files listed above to your dashboard project using the commands provided.

### Step 3: Update Imports

Make sure the import paths in the copied files match your project structure. Update if needed:

```typescript
// In route.ts, update this line if your lib path is different:
import { executeAIContentGeneration, AIContentInputSchema } from '@/lib/ai-content-generator';
```

### Step 4: Database Setup

The automation uses the existing `execution_runs` table from your dashboard schema. No additional tables are needed, but ensure the table has these columns:

```sql
-- These should already exist in your dashboard schema
CREATE TABLE IF NOT EXISTS execution_runs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  automation_id UUID REFERENCES automations(id),
  business_id UUID REFERENCES businesses(id),
  status TEXT CHECK (status IN ('running', 'completed', 'failed')),
  inputs JSONB,
  result JSONB,
  error TEXT,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  duration INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Step 5: Register the Automation

Add the AI Content Generator to your automations system. You can do this through the dashboard UI or by inserting a record:

```sql
-- Example SQL to register the automation
INSERT INTO automations (
  name,
  description,
  category_id,
  type,
  business_id,
  config
) VALUES (
  'AI Content Generator',
  'Generate AI-powered content from text prompts using Make.com integration',
  (SELECT id FROM categories WHERE name = 'Content Creation' AND business_id = 'YOUR_BUSINESS_ID'),
  'content_creation',
  'YOUR_BUSINESS_ID',
  '{
    "webhookUrl": "https://hook.us1.make.com/s4jp42axkryyksupz8e91wly42bnytyw",
    "version": "1.0.0"
  }'::jsonb
);
```

### Step 6: Configure Make.com Webhook (Optional)

If you want to use a custom Make.com webhook:

1. Go to Make.com and create a new scenario
2. Add a Webhook trigger
3. Connect your AI service (OpenAI, Claude, etc.)
4. Set the webhook to return JSON with this format:
   ```json
   {
     "content": "generated content here",
     "format": "text",
     "status": "success"
   }
   ```
5. Update the automation's config with your webhook URL

## Usage in Dashboard

### In the Automation Dialog

1. **Select Automation Type**: Choose "Content Creation"
2. **Select AI Content Generator**: From the list of automations
3. **Enter Prompt**: Type your content generation prompt
4. **Execute**: Click "Generate Content"
5. **View Results**: See the generated content with copy/download options

### Programmatic Usage

```typescript
// Execute the automation
const response = await fetch('/api/automations/ai-content-generator', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    inputs: {
      prompt: 'Write a blog post about AI in business automation'
    },
    automationId: 'automation-uuid',
    businessId: 'business-uuid',
    webhookUrl: 'optional-custom-webhook-url'
  })
});

const data = await response.json();
// data.result.generatedContent contains the AI-generated content
```

### Component Integration

```typescript
import { AIContentGeneratorInput } from '@/components/automation-inputs/ai-content-generator-input';
import { AIContentResults } from '@/components/ai-content-results';

// In your automation execution component
<AIContentGeneratorInput
  onExecute={handleExecute}
  isExecuting={isExecuting}
  defaultPrompt=""
/>

// To display results
<AIContentResults
  result={{
    generatedContent: "...",
    prompt: "...",
    metadata: { processingTime: 5000, status: "success" }
  }}
  executionId="execution-uuid"
/>
```

## Configuration Options

### Webhook URL

The default Make.com webhook URL is:
```
https://hook.us1.make.com/s4jp42axkryyksupz8e91wly42bnytyw
```

You can customize this per automation instance by setting the `webhookUrl` in the automation's config.

### Input Validation

- **Prompt**: 1-5000 characters
- **Required**: Yes
- **Format**: Plain text

### Response Handling

The system automatically handles:
- JSON responses (with `content` field)
- XML responses (with `<content>` or `<response>` tags)
- Plain text responses

## File Structure

```
biz-automation-dashboard/
├── src/
│   ├── components/
│   │   ├── automation-inputs/
│   │   │   └── ai-content-generator-input.tsx   ← Input component
│   │   └── ai-content-results.tsx               ← Results display
│   ├── lib/
│   │   └── ai-content-generator.ts              ← Core logic
│   └── app/
│       └── api/
│           └── automations/
│               └── ai-content-generator/
│                   └── route.ts                  ← API endpoint
```

## Error Handling

The integration includes comprehensive error handling:

1. **Input Validation**: Zod schema validates all inputs
2. **Authentication**: Verifies user session and business access
3. **Execution Tracking**: Creates execution_run record before execution
4. **Failure Recovery**: Updates execution_run status on error
5. **User Feedback**: Returns detailed error messages

### Common Errors

| Error | Cause | Solution |
|-------|-------|----------|
| "Unauthorized" | No active session | Ensure user is logged in |
| "Access denied to this business" | User doesn't own business | Check business ownership |
| "Invalid inputs" | Prompt validation failed | Check prompt length and format |
| "Make.com webhook failed" | Webhook returned error | Check webhook configuration |
| "Failed to parse response" | Invalid response format | Check webhook response format |

## Testing

### Manual Testing

1. Navigate to your dashboard
2. Select a business
3. Go to Content Creation category
4. Select AI Content Generator
5. Enter test prompt: "Write a short welcome message"
6. Click "Generate Content"
7. Verify content is generated and displayed

### API Testing

```bash
# Test the API endpoint directly
curl -X POST http://localhost:3000/api/automations/ai-content-generator \
  -H "Content-Type: application/json" \
  -H "Cookie: your-session-cookie" \
  -d '{
    "inputs": {
      "prompt": "Write a test message"
    },
    "automationId": "your-automation-id",
    "businessId": "your-business-id"
  }'
```

## Performance Considerations

- **Average Response Time**: 5-15 seconds (depends on AI service)
- **Timeout**: Set webhook timeout to 30 seconds minimum
- **Rate Limiting**: Consider implementing rate limits per business
- **Caching**: Results are stored in execution_runs for history

## Security

✅ **Authentication**: Required for all operations
✅ **Authorization**: Users can only access their own businesses
✅ **Input Validation**: All inputs validated with Zod
✅ **SQL Injection**: Protected by Supabase RLS
✅ **XSS Protection**: React automatically escapes output

## Monitoring

Track these metrics in your dashboard:

- **Execution Count**: Total AI generations per business
- **Success Rate**: Completed vs failed executions
- **Average Duration**: Processing time trends
- **Error Types**: Most common failure reasons

Query example:

```sql
-- Get AI Content Generator statistics
SELECT
  COUNT(*) as total_executions,
  COUNT(*) FILTER (WHERE status = 'completed') as successful,
  COUNT(*) FILTER (WHERE status = 'failed') as failed,
  AVG(duration) as avg_duration_ms
FROM execution_runs
WHERE automation_id = 'your-ai-content-gen-automation-id'
  AND created_at > NOW() - INTERVAL '30 days';
```

## Troubleshooting

### Issue: Content not generating

**Check:**
1. Webhook URL is correct
2. Make.com scenario is active
3. API key in Make.com is valid
4. Network connectivity to Make.com

### Issue: Execution hangs

**Check:**
1. Webhook timeout settings
2. Make.com scenario execution time
3. Network latency
4. Database connection pool

### Issue: Results not displaying

**Check:**
1. execution_runs table has the result
2. Component is receiving correct props
3. Browser console for errors
4. Response format matches expected schema

## Support

For issues or questions:
1. Check the error logs in execution_runs table
2. Review Make.com scenario execution history
3. Check Supabase logs for database errors
4. Review Next.js server logs

## Future Enhancements

Potential improvements:

- [ ] Support for multiple AI providers (OpenAI, Claude, etc.)
- [ ] Template library for common prompts
- [ ] Batch processing of multiple prompts
- [ ] Streaming responses for real-time generation
- [ ] Content history and version control
- [ ] Export to various formats (PDF, DOCX, HTML)
- [ ] AI model selection (GPT-3.5, GPT-4, Claude, etc.)
- [ ] Token usage tracking and billing
- [ ] Prompt templates and variables
- [ ] Content refinement and editing tools

## Changelog

### Version 1.0.0 (2025-10-22)
- Initial release
- Basic prompt-to-content generation
- Make.com webhook integration
- Copy and download functionality
- Execution history tracking
- Multi-business support

---

**Built with**: Next.js 14, TypeScript, Supabase, Make.com
**License**: Private - Proprietary Software
**Version**: 1.0.0
