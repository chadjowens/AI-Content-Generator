import { NextRequest, NextResponse } from 'next/server';
import { createRouteHandlerClient } from '@supabase/auth-helpers-nextjs';
import { cookies } from 'next/headers';
import { executeAIContentGeneration, AIContentInputSchema } from '@/lib/ai-content-generator';

/**
 * AI Content Generator API Route
 *
 * POST /api/automations/ai-content-generator
 *
 * Executes the AI content generation automation.
 * This endpoint integrates with the dashboard's automation execution system.
 *
 * Request Body:
 * {
 *   "inputs": { "prompt": "string" },
 *   "automationId": "string",
 *   "businessId": "string",
 *   "webhookUrl": "string" (optional)
 * }
 *
 * Response:
 * {
 *   "success": true,
 *   "result": {
 *     "generatedContent": "string",
 *     "prompt": "string",
 *     "metadata": { ... }
 *   },
 *   "executionRunId": "string"
 * }
 */
export async function POST(request: NextRequest) {
  const startTime = Date.now();

  try {
    // Initialize Supabase client with auth
    const supabase = createRouteHandlerClient({ cookies });

    // Get authenticated user
    const {
      data: { session },
      error: authError,
    } = await supabase.auth.getSession();

    if (authError || !session) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    // Parse request body
    const body = await request.json();
    const { inputs, automationId, businessId, webhookUrl } = body;

    // Validate required fields
    if (!automationId || !businessId) {
      return NextResponse.json(
        { success: false, error: 'Missing automationId or businessId' },
        { status: 400 }
      );
    }

    // Validate inputs
    const validationResult = AIContentInputSchema.safeParse(inputs);
    if (!validationResult.success) {
      return NextResponse.json(
        {
          success: false,
          error: 'Invalid inputs',
          details: validationResult.error.errors,
        },
        { status: 400 }
      );
    }

    // Verify user has access to this business
    const { data: businessAccess, error: businessError } = await supabase
      .from('businesses')
      .select('id')
      .eq('id', businessId)
      .eq('owner_id', session.user.id)
      .single();

    if (businessError || !businessAccess) {
      return NextResponse.json(
        { success: false, error: 'Access denied to this business' },
        { status: 403 }
      );
    }

    // Create execution run record
    const { data: executionRun, error: executionError } = await supabase
      .from('execution_runs')
      .insert({
        automation_id: automationId,
        business_id: businessId,
        status: 'running',
        started_at: new Date().toISOString(),
        inputs: inputs,
      })
      .select()
      .single();

    if (executionError || !executionRun) {
      console.error('Failed to create execution run:', executionError);
      return NextResponse.json(
        { success: false, error: 'Failed to create execution run' },
        { status: 500 }
      );
    }

    try {
      // Execute the AI content generation
      const result = await executeAIContentGeneration(
        validationResult.data,
        session.user.id,
        webhookUrl
      );

      const endTime = Date.now();
      const duration = endTime - startTime;

      // Update execution run with success
      const { error: updateError } = await supabase
        .from('execution_runs')
        .update({
          status: 'completed',
          result: {
            generatedContent: result.generatedContent,
            prompt: result.prompt,
            metadata: result.metadata,
          },
          completed_at: new Date().toISOString(),
          duration: duration,
        })
        .eq('id', executionRun.id);

      if (updateError) {
        console.error('Failed to update execution run:', updateError);
      }

      return NextResponse.json({
        success: true,
        result: result,
        executionRunId: executionRun.id,
        duration: duration,
      });
    } catch (executionError) {
      // Update execution run with failure
      const errorMessage =
        executionError instanceof Error
          ? executionError.message
          : 'Unknown error occurred';

      await supabase
        .from('execution_runs')
        .update({
          status: 'failed',
          error: errorMessage,
          completed_at: new Date().toISOString(),
          duration: Date.now() - startTime,
        })
        .eq('id', executionRun.id);

      throw executionError;
    }
  } catch (error) {
    console.error('AI Content Generator API error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Internal server error',
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/automations/ai-content-generator
 *
 * Returns configuration and metadata for the AI Content Generator automation
 */
export async function GET() {
  return NextResponse.json({
    name: 'AI Content Generator',
    description: 'Generate AI-powered content from text prompts',
    category: 'Content Creation',
    type: 'content_creation',
    version: '1.0.0',
    status: 'active',
    inputFields: [
      {
        name: 'prompt',
        label: 'Content Prompt',
        type: 'textarea',
        required: true,
      },
    ],
    outputFields: [
      {
        name: 'generatedContent',
        label: 'Generated Content',
        type: 'text',
      },
    ],
  });
}
