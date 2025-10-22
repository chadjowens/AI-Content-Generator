import { z } from 'zod';

/**
 * AI Content Generator - Core Logic
 *
 * This module handles the execution of AI content generation via Make.com webhook.
 * Designed to integrate with the biz-automation-dashboard automation system.
 */

// Input schema for validation
export const AIContentInputSchema = z.object({
  prompt: z.string().min(1, 'Prompt is required').max(5000, 'Prompt is too long'),
});

// Response schema for parsing Make.com responses
const ContentResponseSchema = z.object({
  content: z.string(),
  format: z.string().optional(),
  status: z.string().optional(),
});

export type AIContentInput = z.infer<typeof AIContentInputSchema>;

export interface AIContentResult {
  generatedContent: string;
  prompt: string;
  metadata?: {
    format?: string;
    status?: string;
    processingTime?: number;
  };
}

/**
 * Parse response from Make.com webhook
 * Handles JSON, XML, and plain text responses
 */
async function parseResponse(response: Response): Promise<string> {
  const contentType = response.headers.get('content-type') || '';

  try {
    if (contentType.includes('application/json')) {
      const data = await response.json();

      // Try to validate against our expected schema
      const result = ContentResponseSchema.safeParse(data);
      if (result.success) {
        return result.data.content;
      }

      // If it doesn't match our schema but has a content field
      if (typeof data.content === 'string') {
        return data.content;
      }

      // If it's just a string
      if (typeof data === 'string') {
        return data;
      }

      throw new Error('Invalid JSON response format');
    }

    if (contentType.includes('text/xml') || contentType.includes('application/xml')) {
      const text = await response.text();
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(text, 'text/xml');
      const content =
        xmlDoc.querySelector('content')?.textContent ||
        xmlDoc.querySelector('response')?.textContent ||
        text;
      return content;
    }

    // Handle plain text
    const text = await response.text();
    return text.trim();
  } catch (error) {
    console.error('Response parsing error:', error);
    throw new Error('Failed to parse response from AI service');
  }
}

/**
 * Execute AI Content Generation
 *
 * @param inputs - The automation inputs (prompt)
 * @param userId - The authenticated user ID
 * @param webhookUrl - The Make.com webhook URL (optional, uses default if not provided)
 * @returns The generated content and metadata
 */
export async function executeAIContentGeneration(
  inputs: AIContentInput,
  userId: string,
  webhookUrl?: string
): Promise<AIContentResult> {
  // Validate inputs
  const validatedInputs = AIContentInputSchema.parse(inputs);

  // Use provided webhook URL or default
  const makeWebhookUrl =
    webhookUrl || 'https://hook.us1.make.com/s4jp42axkryyksupz8e91wly42bnytyw';

  const startTime = Date.now();

  try {
    // Call Make.com webhook
    const response = await fetch(makeWebhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: validatedInputs.prompt,
        timestamp: new Date().toISOString(),
        userId: userId,
      }),
    });

    if (!response.ok) {
      throw new Error(
        `Make.com webhook failed with status: ${response.status} ${response.statusText}`
      );
    }

    // Parse the response
    const generatedContent = await parseResponse(response);

    if (!generatedContent) {
      throw new Error('No content received from AI service');
    }

    const processingTime = Date.now() - startTime;

    return {
      generatedContent,
      prompt: validatedInputs.prompt,
      metadata: {
        processingTime,
        status: 'success',
      },
    };
  } catch (error) {
    console.error('AI Content Generation error:', error);

    if (error instanceof Error) {
      throw error;
    }

    throw new Error('Failed to generate content');
  }
}

/**
 * Configuration for the AI Content Generator automation
 * Used for registration in the dashboard
 */
export const AIContentGeneratorConfig = {
  name: 'AI Content Generator',
  description: 'Generate AI-powered content from text prompts using Make.com integration',
  category: 'Content Creation',
  type: 'content_creation' as const,
  version: '1.0.0',
  author: 'Your Name',

  // Input fields configuration for the dashboard
  inputFields: [
    {
      name: 'prompt',
      label: 'Content Prompt',
      type: 'textarea',
      required: true,
      placeholder: 'Enter your content generation prompt...',
      description: 'Describe the content you want to generate',
      validation: {
        minLength: 1,
        maxLength: 5000,
      },
    },
  ],

  // Output fields that will be stored in execution_runs
  outputFields: [
    {
      name: 'generatedContent',
      label: 'Generated Content',
      type: 'text',
      description: 'The AI-generated content',
    },
    {
      name: 'prompt',
      label: 'Original Prompt',
      type: 'text',
      description: 'The prompt used for generation',
    },
  ],

  // Configuration options
  configOptions: [
    {
      name: 'webhookUrl',
      label: 'Make.com Webhook URL',
      type: 'url',
      required: false,
      description: 'Custom Make.com webhook URL (optional)',
      defaultValue: 'https://hook.us1.make.com/s4jp42axkryyksupz8e91wly42bnytyw',
    },
  ],

  // Estimated execution time
  estimatedDuration: '5-15 seconds',

  // Tags for searchability
  tags: ['AI', 'Content', 'Generation', 'Writing', 'Make.com'],
};
