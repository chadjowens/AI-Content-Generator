'use client';

import React, { useState } from 'react';
import { Copy, Download, Check, FileText } from 'lucide-react';

interface AIContentResultsProps {
  result: {
    generatedContent: string;
    prompt: string;
    metadata?: {
      format?: string;
      status?: string;
      processingTime?: number;
    };
  };
  executionId?: string;
}

/**
 * AI Content Results Display Component
 *
 * Displays the results of an AI content generation execution.
 * Provides copy, download, and export functionality.
 */
export function AIContentResults({ result, executionId }: AIContentResultsProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.generatedContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([result.generatedContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-content-${executionId || Date.now()}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Header with Actions */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
          <FileText className="w-5 h-5 text-blue-500" />
          Generated Content
        </h3>
        <div className="flex gap-2">
          <button
            onClick={handleCopy}
            className="flex items-center gap-2 px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-md transition-colors duration-200"
            title="Copy to clipboard"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-green-600" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy
              </>
            )}
          </button>
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-3 py-1.5 text-sm bg-blue-500 hover:bg-blue-600 text-white rounded-md transition-colors duration-200"
            title="Download as text file"
          >
            <Download className="w-4 h-4" />
            Download
          </button>
        </div>
      </div>

      {/* Original Prompt */}
      <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
        <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Original Prompt:
        </h4>
        <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
          {result.prompt}
        </p>
      </div>

      {/* Generated Content */}
      <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700 shadow-sm">
        <div className="prose dark:prose-invert max-w-none">
          <div className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap leading-relaxed">
            {result.generatedContent}
          </div>
        </div>
      </div>

      {/* Metadata */}
      {result.metadata && (
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
          <h4 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
            Execution Details:
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {result.metadata.status && (
              <div>
                <span className="text-xs text-blue-700 dark:text-blue-300">Status:</span>
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100 capitalize">
                  {result.metadata.status}
                </p>
              </div>
            )}
            {result.metadata.processingTime && (
              <div>
                <span className="text-xs text-blue-700 dark:text-blue-300">
                  Processing Time:
                </span>
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                  {(result.metadata.processingTime / 1000).toFixed(2)}s
                </p>
              </div>
            )}
            {result.metadata.format && (
              <div>
                <span className="text-xs text-blue-700 dark:text-blue-300">Format:</span>
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                  {result.metadata.format}
                </p>
              </div>
            )}
            <div>
              <span className="text-xs text-blue-700 dark:text-blue-300">
                Content Length:
              </span>
              <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                {result.generatedContent.length} characters
              </p>
            </div>
            <div>
              <span className="text-xs text-blue-700 dark:text-blue-300">
                Word Count:
              </span>
              <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                {result.generatedContent.split(/\s+/).filter(Boolean).length} words
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2 pt-2">
        <span className="text-xs text-gray-500 dark:text-gray-400 flex items-center">
          Quick actions:
        </span>
        <button
          onClick={handleCopy}
          className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded transition-colors duration-200"
        >
          Copy All
        </button>
        <button
          onClick={() => {
            const firstParagraph = result.generatedContent.split('\n\n')[0];
            navigator.clipboard.writeText(firstParagraph);
          }}
          className="text-xs px-2 py-1 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 rounded transition-colors duration-200"
        >
          Copy First Paragraph
        </button>
      </div>
    </div>
  );
}
