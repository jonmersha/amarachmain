import React, { useState, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import { Bold, Italic, Link, List, ListOrdered, Image as ImageIcon, Heading1, Heading2, Heading3, Eye, Edit3, Plus } from 'lucide-react';

export const MarkdownEditor = ({ value, onChange, placeholder }: { value: string, onChange: (val: string) => void, placeholder?: string }) => {
  const [isPreview, setIsPreview] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertText = (before: string, after: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    
    // If no text is selected and it's a wrapper tag (like bold/italic), we insert placeholder text
    const textToInsert = selectedText || (after ? 'text' : '');
    
    const newText = value.substring(0, start) + before + textToInsert + after + value.substring(end);
    onChange(newText);
    
    // Reset focus and selection
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + before.length, start + before.length + textToInsert.length);
    }, 0);
  };

  return (
    <div className="border border-slate-200 rounded-lg flex flex-col bg-white mt-1 shadow-sm h-full">
      <div className="bg-slate-100 border-b border-slate-200 p-2 flex items-center justify-between shrink-0">
        <div className="flex flex-wrap items-center gap-1">
          <button type="button" onClick={() => insertText('**', '**')} className="p-1.5 text-slate-600 hover:bg-slate-200 hover:text-slate-900 rounded transition-colors" title="Bold (Select text first)"><Bold size={16} /></button>
          <button type="button" onClick={() => insertText('_', '_')} className="p-1.5 text-slate-600 hover:bg-slate-200 hover:text-slate-900 rounded transition-colors" title="Italic (Select text first)"><Italic size={16} /></button>
          <div className="w-px h-4 bg-slate-300 mx-1" />
          <button type="button" onClick={() => insertText('# ', '')} className="p-1.5 text-slate-600 hover:bg-slate-200 hover:text-slate-900 rounded transition-colors" title="Heading 1"><Heading1 size={16} /></button>
          <button type="button" onClick={() => insertText('## ', '')} className="p-1.5 text-slate-600 hover:bg-slate-200 hover:text-slate-900 rounded transition-colors" title="Heading 2"><Heading2 size={16} /></button>
          <div className="w-px h-4 bg-slate-300 mx-1" />
          <button type="button" onClick={() => insertText('\n\n### New Subsection\n\n\n')} className="flex items-center gap-1 px-2 py-1 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-md transition-colors" title="Add a new subsection block"><Plus size={14} /> Add Subsection</button>
          <div className="w-px h-4 bg-slate-300 mx-1" />
          <button type="button" onClick={() => insertText('- ', '')} className="p-1.5 text-slate-600 hover:bg-slate-200 hover:text-slate-900 rounded transition-colors" title="Bullet List"><List size={16} /></button>
          <button type="button" onClick={() => insertText('1. ', '')} className="p-1.5 text-slate-600 hover:bg-slate-200 hover:text-slate-900 rounded transition-colors" title="Numbered List"><ListOrdered size={16} /></button>
          <div className="w-px h-4 bg-slate-300 mx-1" />
          <button type="button" onClick={() => insertText('[', '](url)')} className="p-1.5 text-slate-600 hover:bg-slate-200 hover:text-slate-900 rounded transition-colors" title="Link (Select text first)"><Link size={16} /></button>
          <button type="button" onClick={() => insertText('![', '](image_url)')} className="p-1.5 text-slate-600 hover:bg-slate-200 hover:text-slate-900 rounded transition-colors" title="Image (Select alt text first)"><ImageIcon size={16} /></button>
        </div>
        <div className="flex items-center gap-1 bg-slate-200/50 p-1 rounded-md">
          <button 
            type="button" 
            onClick={() => setIsPreview(false)} 
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-sm transition-all ${!isPreview ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Edit3 size={14} /> Editor
          </button>
          <button 
            type="button" 
            onClick={() => setIsPreview(true)} 
            className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold rounded-sm transition-all ${isPreview ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <Eye size={14} /> Preview
          </button>
        </div>
      </div>
      
      {isPreview ? (
        <div className="flex-1 p-6 prose prose-slate max-w-none prose-headings:text-slate-950 prose-p:text-slate-600 prose-strong:text-slate-900 min-h-[400px] overflow-y-auto bg-white">
          {value ? <ReactMarkdown>{value}</ReactMarkdown> : <p className="text-slate-400 italic">No content to preview.</p>}
        </div>
      ) : (
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || "Select text and use the toolbar above to apply formatting, or write Markdown directly..."}
          className="flex-1 w-full p-4 text-sm font-mono bg-slate-900 text-slate-50 min-h-[400px] resize-none outline-none focus:ring-0 border-none rounded-b-lg"
        />
      )}
    </div>
  );
};
