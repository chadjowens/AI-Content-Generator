'use client';

import React, { useState } from 'react';
import { Send, Loader2 } from 'lucide-react';

interface AIContentGeneratorInputProps {
  onExecute: (inputs: { prompt: string }) => Promise<void>;
  isExecuting?: boolean;
  defaultPrompt?: string;
}

/**
 * AI Content Generator Input Component
 *
 * This component provides a user interface for the AI Content Generator automation.
 * It's designed to integrate with the biz-automation-dashboard as a Content Creation type.
 *
 * @param onExecute - Callback function to execute the automation with the provided inputs
 * @param isExecuting - Boolean indicating if the automation is currently executing
 * @param defaultPrompt - Optional default prompt value
 */
export function AIContentGeneratorInput({
  onExecute,
  isExecuting = false,
  defaultPrompt = '',
}: AIContentGeneratorInputProps) {
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleExecute = async () => {
    // Validation
    if (!prompt.trim()) {
      setLocalError('Please enter a prompt');
      return;
    }

    setLocalError(null);

    try {
      await onExecute({ prompt: prompt.trim() });
      // Clear prompt on successful execution
      setPrompt('');
    } catch (error) {
      console.error('Execution error:', error);
      setLocalError(
        error instanceof Error ? error.message : 'Failed to generate content'
      );
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleExecute();
    }
  };

  return (
    <div className="space-y-4">
      {/* Prompt Input */}
      <div className="space-y-2">
        <label
          htmlFor="ai-content-prompt"
          className="block text-sm font-medium text-gray-700 dark:text-gray-300"
        >
          Content Prompt
        </label>
        <div className="relative">
          <textarea
            id="ai-content-prompt"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter your content generation prompt here... (Cmd/Ctrl + Enter to generate)"
            disabled={isExecuting}
            className="w-full h-32 p-4 text-gray-900 dark:text-white bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none disabled:opacity-50 disabled:cursor-not-allowed"
            aria-describedby={localError ? 'prompt-error' : 'prompt-hint'}
          />
          <div className="absolute bottom-2 right-2 text-xs text-gray-500 dark:text-gray-400">
            {isExecuting ? 'Generating...' : '⌘/Ctrl + Enter to generate'}
          </div>
        </div>
        {localError && (
          <p id="prompt-error" className="text-sm text-red-600 dark:text-red-400">
            {localError}
          </p>
        )}
        {!localError && (
          <p id="prompt-hint" className="text-sm text-gray-500 dark:text-gray-400">
            Describe the content you want to generate. Be specific about format, tone, and key points.
          </p>
        )}
      </div>

      {/* Character Count */}
      <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400">
        <span>Characters: {prompt.length}</span>
        {prompt.length > 500 && (
          <span className="text-yellow-600 dark:text-yellow-400">
            Long prompts may take more time to process
          </span>
        )}
      </div>

      {/* Execute Button */}
      <button
        onClick={handleExecute}
        disabled={isExecuting || !prompt.trim()}
        className="w-full py-3 px-6 flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white rounded-lg transform transition-all duration-200 hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        aria-label="Generate content"
      >
        {isExecuting ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            Generating Content...
          </>
        ) : (
          <>
            <Send className="w-5 h-5" />
            Generate Content
          </>
        )}
      </button>

      {/* Help Text */}
      <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
        <h4 className="text-sm font-semibold text-blue-900 dark:text-blue-100 mb-2">
          Tips for Better Results:
        </h4>
        <ul className="text-xs text-blue-800 dark:text-blue-200 space-y-1 list-disc list-inside">
          <li>Be specific about the content type (blog post, social media, email, etc.)</li>
          <li>Mention the desired tone (professional, casual, friendly, etc.)</li>
          <li>Include target audience information if relevant</li>
          <li>Specify key points or topics to cover</li>
          <li>Mention desired length or format</li>
        </ul>
      </div>
    </div>
  );
}
