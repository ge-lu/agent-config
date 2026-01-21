import React, { useState } from 'react';
import { FileItem } from '../lib/types';
import { Icons } from './Icons';

interface FileListProps {
  title: string;
  files: FileItem[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAdd?: () => void;
  onDelete?: (id: string, e: React.MouseEvent) => void;
  collapsible?: boolean;
}

export const FileList: React.FC<FileListProps> = ({
  title,
  files,
  selectedId,
  onSelect,
  onAdd,
  onDelete,
  collapsible = true
}) => {
  const [isCollapsed, setIsCollapsed] = useState(false);

  if (isCollapsed) {
    return (
      <div className="w-10 border-r border-gray-200 bg-gray-50 flex flex-col items-center py-4 transition-all duration-300">
        <button
          onClick={() => setIsCollapsed(false)}
          className="p-1 hover:bg-gray-200 rounded text-gray-500 mb-4"
          title="展开"
        >
          <Icons.ChevronRight size={16} />
        </button>
        <div className="writing-vertical-rl text-xs font-bold text-gray-400 tracking-wide uppercase whitespace-nowrap overflow-hidden" style={{ writingMode: 'vertical-rl' }}>
          {title}
        </div>
      </div>
    );
  }

  return (
    <div className="w-[300px] border-r border-gray-200 bg-gray-50 flex flex-col h-full transition-all duration-300">
      <div className="px-4 py-4 border-b border-gray-200 bg-white flex justify-between items-center shadow-sm z-10">
        <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wide">{title}</h2>
        <div className="flex items-center gap-2">
          {onAdd && (
            <button
              onClick={onAdd}
              className="flex items-center gap-1 px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white border border-transparent rounded-md text-xs font-medium transition-colors"
            >
              <Icons.Plus /> 新建
            </button>
          )}
          {collapsible && (
            <button
              onClick={() => setIsCollapsed(true)}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              title="收起"
            >
              <Icons.ChevronLeft size={16} />
            </button>
          )}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto">
        {files.length === 0 && (
          <div className="p-8 text-center text-gray-400 text-sm">
            暂无文件。
          </div>
        )}
        {files.map(file => (
          <div
            key={file.id}
            onClick={() => onSelect(file.id)}
            className={`group px-4 py-3 border-b border-gray-100 cursor-pointer transition-all duration-150 ${file.id === selectedId
              ? 'bg-blue-50 border-l-4 border-l-blue-600'
              : 'bg-white hover:bg-gray-50 border-l-4 border-l-transparent'
              }`}
          >
            <div className="flex justify-between items-start">
              <div className="flex-1 min-w-0 pr-2">
                <div className={`text-sm font-medium mb-0.5 truncate ${file.id === selectedId ? 'text-blue-900' : 'text-gray-700'}`}>
                  {file.name}.{file.type}
                </div>
                <div className="text-xs text-gray-500 truncate">
                  {file.description || '无描述'}
                </div>
              </div>
              {onDelete && (
                <button
                  onClick={(e) => onDelete(file.id, e)}
                  className="text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-gray-100"
                >
                  <Icons.Trash />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
