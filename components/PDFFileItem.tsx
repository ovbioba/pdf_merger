
import React from 'react';
import { PDFFile } from '../types';
import { FileText, X, GripVertical, ChevronUp, ChevronDown } from 'lucide-react';

interface PDFFileItemProps {
  item: PDFFile;
  index: number;
  total: number;
  onRemove: (id: string) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
}

export const PDFFileItem: React.FC<PDFFileItemProps> = ({ 
  item, 
  index, 
  total, 
  onRemove, 
  onMoveUp, 
  onMoveDown 
}) => {
  const formatSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="flex items-center gap-4 bg-white p-4 rounded-xl border border-slate-200 shadow-sm transition-all hover:shadow-md group">
      <div className="flex flex-col gap-1">
        <button 
          onClick={() => onMoveUp(index)}
          disabled={index === 0}
          className="p-1 text-slate-400 hover:text-indigo-600 disabled:opacity-30 disabled:hover:text-slate-400"
        >
          <ChevronUp size={16} />
        </button>
        <button 
          onClick={() => onMoveDown(index)}
          disabled={index === total - 1}
          className="p-1 text-slate-400 hover:text-indigo-600 disabled:opacity-30 disabled:hover:text-slate-400"
        >
          <ChevronDown size={16} />
        </button>
      </div>

      <div className="flex-shrink-0 w-12 h-12 bg-indigo-50 rounded-lg flex items-center justify-center text-indigo-600">
        <FileText size={24} />
      </div>

      <div className="flex-grow min-w-0">
        <h4 className="font-medium text-slate-800 truncate" title={item.name}>
          {item.name}
        </h4>
        <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
          <span>{formatSize(item.size)}</span>
          {item.pageCount && (
            <>
              <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
              <span>{item.pageCount} {item.pageCount === 1 ? 'page' : 'pages'}</span>
            </>
          )}
        </div>
      </div>

      <button
        onClick={() => onRemove(item.id)}
        className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
        aria-label="Remove file"
      >
        <X size={18} />
      </button>
    </div>
  );
};
