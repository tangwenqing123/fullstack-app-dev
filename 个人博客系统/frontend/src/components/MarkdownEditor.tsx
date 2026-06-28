import React, { useState, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const MarkdownEditor: React.FC<MarkdownEditorProps> = ({ value, onChange, placeholder }) => {
  const [isPreview, setIsPreview] = useState(false);

  const handleKeyDown = useCallback((e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.target as HTMLTextAreaElement;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const newValue = value.substring(0, start) + '  ' + value.substring(end);
      onChange(newValue);
      setTimeout(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      }, 0);
    }
  }, [value, onChange]);

  return (
    <div className="border border-slate-700 rounded-lg overflow-hidden bg-slate-900">
      {/* 工具栏 */}
      <div className="flex items-center gap-2 px-4 py-2 bg-slate-800 border-b border-slate-700">
        <button
          type="button"
          onClick={() => setIsPreview(false)}
          className={`px-3 py-1 text-sm rounded ${!isPreview ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-white'}`}
        >
          编辑
        </button>
        <button
          type="button"
          onClick={() => setIsPreview(true)}
          className={`px-3 py-1 text-sm rounded ${isPreview ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-white'}`}
        >
          预览
        </button>
        <span className="ml-auto text-xs text-slate-500">支持 Markdown 语法</span>
      </div>

      {/* 编辑器/预览区 */}
      <div className="flex min-h-[400px]">
        {!isPreview ? (
          <textarea
            className="flex-1 p-4 bg-transparent text-white resize-none focus:outline-none font-mono text-sm"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder || '使用 Markdown 语法编写内容...'}
          />
        ) : (
          <div className="flex-1 p-4 overflow-auto">
            <div className="markdown-body">
              {value ? (
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    code({ className, children, ...props }) {
                      const match = /language-(\w+)/.exec(className || '');
                      const isInline = !match;
                      return isInline ? (
                        <code className={className} {...props}>{children}</code>
                      ) : (
                        <SyntaxHighlighter
                          style={vscDarkPlus}
                          language={match[1]}
                          PreTag="div"
                        >
                          {String(children).replace(/\n$/, '')}
                        </SyntaxHighlighter>
                      );
                    }
                  }}
                >
                  {value}
                </ReactMarkdown>
              ) : (
                <p className="text-slate-500">预览区域</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MarkdownEditor;
