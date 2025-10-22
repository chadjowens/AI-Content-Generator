# Database Migration Reference

## Overview

The AI Content Generator uses the **existing** `execution_runs` table from the biz-automation-dashboard schema. No new tables are required.

However, this document provides reference information for the database schema and optional enhancements.

## Required Schema (Already in Dashboard)

### Tables Used

The automation uses these existing tables from your dashboard:

#### 1. `businesses` table
```sql
-- User's businesses/organizations
CREATE TABLE businesses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID REFERENCES auth.users(id),
  name TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 2. `categories` table
```sql
-- Automation categories
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id UUID REFERENCES businesses(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 3. `automations` table
```sql
-- Automation definitions
CREATE TABLE automations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id UUID REFERENCES businesses(id) ON DELETE CASCADE,
  category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  description TEXT,
  type TEXT NOT NULL, -- 'content_creation' for AI Content Generator
  config JSONB DEFAULT '{}'::jsonb, -- Stores webhookUrl and other config
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

#### 4. `execution_runs` table
```sql
-- Automation execution history
CREATE TABLE execution_runs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  automation_id UUID REFERENCES automations(id) ON DELETE CASCADE,
  business_id UUID REFERENCES businesses(id) ON DELETE CASCADE,
  status TEXT CHECK (status IN ('running', 'completed', 'failed')),
  inputs JSONB, -- Stores { "prompt": "..." }
  result JSONB, -- Stores { "generatedContent": "...", "prompt": "...", "metadata": {...} }
  error TEXT,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  duration INTEGER, -- Duration in milliseconds
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Indexes (Recommended)

These indexes improve query performance:

```sql
-- Index on execution_runs for faster queries
CREATE INDEX IF NOT EXISTS idx_execution_runs_automation_id
  ON execution_runs(automation_id);

CREATE INDEX IF NOT EXISTS idx_execution_runs_business_id
  ON execution_runs(business_id);

CREATE INDEX IF NOT EXISTS idx_execution_runs_status
  ON execution_runs(status);

CREATE INDEX IF NOT EXISTS idx_execution_runs_created_at
  ON execution_runs(created_at DESC);

-- Composite index for common queries
CREATE INDEX IF NOT EXISTS idx_execution_runs_business_automation
  ON execution_runs(business_id, automation_id, created_at DESC);
```

### Row Level Security (RLS)

Ensure RLS policies are in place:

```sql
-- Enable RLS
ALTER TABLE businesses ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE automations ENABLE ROW LEVEL SECURITY;
ALTER TABLE execution_runs ENABLE ROW LEVEL SECURITY;

-- Businesses: Users can only see their own
CREATE POLICY "Users can view their own businesses"
  ON businesses FOR SELECT
  USING (auth.uid() = owner_id);

CREATE POLICY "Users can update their own businesses"
  ON businesses FOR UPDATE
  USING (auth.uid() = owner_id);

-- Categories: Users can only see categories for their businesses
CREATE POLICY "Users can view categories for their businesses"
  ON categories FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = categories.business_id
        AND businesses.owner_id = auth.uid()
    )
  );

-- Automations: Users can only see automations for their businesses
CREATE POLICY "Users can view automations for their businesses"
  ON automations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = automations.business_id
        AND businesses.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert automations for their businesses"
  ON automations FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = automations.business_id
        AND businesses.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can update automations for their businesses"
  ON automations FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = automations.business_id
        AND businesses.owner_id = auth.uid()
    )
  );

-- Execution Runs: Users can only see runs for their businesses
CREATE POLICY "Users can view execution runs for their businesses"
  ON execution_runs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = execution_runs.business_id
        AND businesses.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert execution runs for their businesses"
  ON execution_runs FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = execution_runs.business_id
        AND businesses.owner_id = auth.uid()
    )
  );

CREATE POLICY "Users can update execution runs for their businesses"
  ON execution_runs FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = execution_runs.business_id
        AND businesses.owner_id = auth.uid()
    )
  );
```

## Sample Data

### Registering the AI Content Generator Automation

```sql
-- First, ensure you have a "Content Creation" category
INSERT INTO categories (business_id, name, description, icon)
VALUES (
  'YOUR_BUSINESS_ID',
  'Content Creation',
  'Automations for creating and generating content',
  'FileText'
)
ON CONFLICT DO NOTHING;

-- Register the AI Content Generator automation
INSERT INTO automations (
  business_id,
  category_id,
  name,
  description,
  type,
  config,
  is_active
)
VALUES (
  'YOUR_BUSINESS_ID',
  (SELECT id FROM categories
   WHERE name = 'Content Creation'
     AND business_id = 'YOUR_BUSINESS_ID'
   LIMIT 1),
  'AI Content Generator',
  'Generate AI-powered content from text prompts using Make.com integration. Perfect for blog posts, social media, emails, and more.',
  'content_creation',
  '{
    "webhookUrl": "https://hook.us1.make.com/s4jp42axkryyksupz8e91wly42bnytyw",
    "version": "1.0.0",
    "maxPromptLength": 5000,
    "estimatedDuration": "5-15 seconds"
  }'::jsonb,
  true
);
```

### Sample Execution Run

```sql
-- Example of what an execution run looks like
INSERT INTO execution_runs (
  automation_id,
  business_id,
  status,
  inputs,
  result,
  started_at,
  completed_at,
  duration
)
VALUES (
  'YOUR_AUTOMATION_ID',
  'YOUR_BUSINESS_ID',
  'completed',
  '{
    "prompt": "Write a professional welcome email for new customers"
  }'::jsonb,
  '{
    "generatedContent": "Dear Valued Customer,\n\nWelcome to our service!...",
    "prompt": "Write a professional welcome email for new customers",
    "metadata": {
      "status": "success",
      "processingTime": 5230,
      "format": "text"
    }
  }'::jsonb,
  NOW() - INTERVAL '10 seconds',
  NOW(),
  5230
);
```

## Optional Enhancements

### 1. Content History Table (Optional)

If you want to keep a separate history of generated content:

```sql
CREATE TABLE ai_generated_content (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  execution_run_id UUID REFERENCES execution_runs(id) ON DELETE CASCADE,
  business_id UUID REFERENCES businesses(id) ON DELETE CASCADE,
  prompt TEXT NOT NULL,
  generated_content TEXT NOT NULL,
  metadata JSONB DEFAULT '{}'::jsonb,
  is_favorite BOOLEAN DEFAULT false,
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_ai_content_business ON ai_generated_content(business_id);
CREATE INDEX idx_ai_content_execution ON ai_generated_content(execution_run_id);
CREATE INDEX idx_ai_content_created ON ai_generated_content(created_at DESC);
CREATE INDEX idx_ai_content_tags ON ai_generated_content USING GIN(tags);

-- RLS
ALTER TABLE ai_generated_content ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view content for their businesses"
  ON ai_generated_content FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM businesses
      WHERE businesses.id = ai_generated_content.business_id
        AND businesses.owner_id = auth.uid()
    )
  );
```

### 2. Usage Tracking (Optional)

Track usage for billing or analytics:

```sql
CREATE TABLE automation_usage (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  business_id UUID REFERENCES businesses(id) ON DELETE CASCADE,
  automation_id UUID REFERENCES automations(id) ON DELETE CASCADE,
  usage_date DATE DEFAULT CURRENT_DATE,
  execution_count INTEGER DEFAULT 0,
  success_count INTEGER DEFAULT 0,
  failure_count INTEGER DEFAULT 0,
  total_duration_ms INTEGER DEFAULT 0,
  total_tokens INTEGER DEFAULT 0, -- For AI usage tracking
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(business_id, automation_id, usage_date)
);

-- Indexes
CREATE INDEX idx_usage_business ON automation_usage(business_id);
CREATE INDEX idx_usage_date ON automation_usage(usage_date DESC);

-- Function to update usage (call after each execution)
CREATE OR REPLACE FUNCTION update_automation_usage()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status IN ('completed', 'failed') THEN
    INSERT INTO automation_usage (
      business_id,
      automation_id,
      usage_date,
      execution_count,
      success_count,
      failure_count,
      total_duration_ms
    )
    VALUES (
      NEW.business_id,
      NEW.automation_id,
      CURRENT_DATE,
      1,
      CASE WHEN NEW.status = 'completed' THEN 1 ELSE 0 END,
      CASE WHEN NEW.status = 'failed' THEN 1 ELSE 0 END,
      COALESCE(NEW.duration, 0)
    )
    ON CONFLICT (business_id, automation_id, usage_date)
    DO UPDATE SET
      execution_count = automation_usage.execution_count + 1,
      success_count = automation_usage.success_count +
        CASE WHEN NEW.status = 'completed' THEN 1 ELSE 0 END,
      failure_count = automation_usage.failure_count +
        CASE WHEN NEW.status = 'failed' THEN 1 ELSE 0 END,
      total_duration_ms = automation_usage.total_duration_ms +
        COALESCE(NEW.duration, 0),
      updated_at = NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to auto-update usage
CREATE TRIGGER trigger_update_automation_usage
  AFTER UPDATE OF status ON execution_runs
  FOR EACH ROW
  WHEN (OLD.status = 'running' AND NEW.status IN ('completed', 'failed'))
  EXECUTE FUNCTION update_automation_usage();
```

## Verification Queries

### Check if automation is registered

```sql
SELECT
  a.id,
  a.name,
  a.type,
  a.is_active,
  c.name as category_name,
  b.name as business_name
FROM automations a
JOIN categories c ON c.id = a.category_id
JOIN businesses b ON b.id = a.business_id
WHERE a.type = 'content_creation'
  AND a.name LIKE '%AI Content%';
```

### View recent executions

```sql
SELECT
  er.id,
  a.name as automation_name,
  er.status,
  er.inputs->>'prompt' as prompt,
  er.result->>'generatedContent' as content,
  er.duration,
  er.created_at
FROM execution_runs er
JOIN automations a ON a.id = er.automation_id
WHERE a.type = 'content_creation'
ORDER BY er.created_at DESC
LIMIT 10;
```

### Get automation statistics

```sql
SELECT
  a.name,
  COUNT(*) as total_runs,
  COUNT(*) FILTER (WHERE er.status = 'completed') as successful_runs,
  COUNT(*) FILTER (WHERE er.status = 'failed') as failed_runs,
  AVG(er.duration) as avg_duration_ms,
  MAX(er.duration) as max_duration_ms,
  MIN(er.duration) as min_duration_ms
FROM execution_runs er
JOIN automations a ON a.id = er.automation_id
WHERE a.type = 'content_creation'
  AND er.created_at > NOW() - INTERVAL '30 days'
GROUP BY a.id, a.name;
```

## Migration Checklist

- [ ] Verify `businesses` table exists with RLS
- [ ] Verify `categories` table exists with RLS
- [ ] Verify `automations` table exists with RLS
- [ ] Verify `execution_runs` table exists with RLS
- [ ] Create recommended indexes
- [ ] Verify RLS policies are in place
- [ ] Register "Content Creation" category
- [ ] Register "AI Content Generator" automation
- [ ] Test execution flow
- [ ] Verify execution history is saved correctly

## Notes

1. **No Breaking Changes**: This integration uses existing schema
2. **Backwards Compatible**: Won't affect other automations
3. **Performance**: Indexes recommended for large datasets
4. **Security**: RLS policies protect user data
5. **Scalability**: JSONB columns allow flexible schema evolution

## Support

If you encounter database issues:
1. Check Supabase dashboard for error logs
2. Verify RLS policies allow access
3. Check user authentication
4. Review migration scripts in dashboard repo

---

**Schema Version**: Compatible with biz-automation-dashboard v1.3.x+
**Last Updated**: 2025-10-22
