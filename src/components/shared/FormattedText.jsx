import React from 'react';

/**
 * Utility to parse markdown-style **bold** text and newlines into formatted React nodes.
 */
export function renderFormattedText(text) {
  if (!text) return null;
  
  // Split by ** delimiters
  const parts = String(text).split(/(\*\*.*?\*\*)/g);
  
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={index} className="text-highlight-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part;
  });
}

export default function FormattedText({ text, className = '' }) {
  if (!text) return null;
  return <span className={className}>{renderFormattedText(text)}</span>;
}
