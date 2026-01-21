import React, { useState, useEffect, useMemo } from 'react';
import AceEditor from "react-ace";
import { FileItem } from '../lib/types';
import { Icons } from './Icons';

// Import Ace modes and themes
import "ace-builds/src-noconflict/mode-yaml";
import "ace-builds/src-noconflict/mode-python";
import "ace-builds/src-noconflict/theme-github";
import "ace-builds/src-noconflict/theme-monokai";
import "ace-builds/src-noconflict/theme-solarized_dark";
import "ace-builds/src-noconflict/ext-language_tools";

interface FileEditorProps {
  file: FileItem;
  onUpdate: (id: string, updates: Partial<FileItem>) => void;
  onFormat: (content: string) => string;
  onSave?: (fileName: string, content: string) => Promise<void>;
}

export const FileEditor: React.FC<FileEditorProps> = ({ file, onUpdate, onFormat, onSave }) => {
  const [localContent, setLocalContent] = useState(file.content);

  const mode = useMemo(() => {
    if (file.type === 'st') return 'python';
    return 'yaml';
  }, [file.type]);

  const theme = useMemo(() => {
    if (file.type === 'st') return 'monokai';
    if (file.type === 'yaml') return 'solarized_dark';
    return 'github';
  }, [file.type]);

  useEffect(() => {
    setLocalContent(file.content);
  }, [file.id]);

  const handleFormat = () => {
    const formatted = onFormat(localContent);
    setLocalContent(formatted);
    onUpdate(file.id, { content: formatted });
  };

  const handleSave = async () => {
    onUpdate(file.id, { content: localContent });
    if (onSave) {
      try {
        await onSave(file.name, localContent);
        alert('文件已成功保存到本地！');
      } catch (error) {
        alert('保存失败: ' + error);
      }
    } else {
      alert('已保存到内存（尚未配置持久化保存）');
    }
  };

  const handleEditorChange = (newValue: string) => {
    setLocalContent(newValue);
  };

  const handleEditorBlur = () => {
    onUpdate(file.id, { content: localContent });
  };

  return (
    <div className="flex-1 flex flex-col h-full bg-white min-w-0">
      <div className="px-6 py-4 border-b border-gray-200 bg-white">
        <div className="flex justify-between items-start mb-3">
          <div className="flex-1 flex flex-col gap-2 mr-4">
            <input
              className="text-lg font-bold text-gray-900 border-none outline-none w-full placeholder-gray-300"
              value={file.name}
              onChange={(e) => onUpdate(file.id, { name: e.target.value })}
              placeholder="文件名"
            />
            <input
              className="text-sm text-gray-600 border-none outline-none w-full italic placeholder-gray-300"
              value={file.description}
              onChange={(e) => onUpdate(file.id, { description: e.target.value })}
              placeholder="添加描述..."
            />
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={handleFormat}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-white border border-gray-200 text-gray-600 text-sm font-medium hover:bg-gray-50 hover:text-gray-900 transition-colors"
            >
              <Icons.Format /> 格式化
            </button>
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-gray-900 border border-gray-900 text-white text-sm font-medium hover:bg-gray-800 transition-colors"
            >
              <Icons.Save /> 保存
            </button>
          </div>
        </div>
        <div className="flex gap-3 text-xs items-center text-gray-400">
          <span className="bg-gray-100 text-gray-500 px-2 py-0.5 rounded font-mono uppercase tracking-wider font-semibold">
            {file.type}
          </span>
          <span>最后更新: {new Date(file.updatedAt).toLocaleString()}</span>
        </div>
      </div>
      <div className="flex-1 relative">
        <AceEditor
          mode={mode}
          theme={theme}
          name={`ace-editor-${file.id}`}
          onChange={handleEditorChange}
          onBlur={handleEditorBlur}
          value={localContent}
          width="100%"
          height="100%"
          fontSize={14}
          showPrintMargin={false}
          showGutter={true}
          highlightActiveLine={true}
          setOptions={{
            enableBasicAutocompletion: true,
            enableLiveAutocompletion: true,
            enableSnippets: false,
            showLineNumbers: true,
            tabSize: 2,
            useWorker: false,
            fontFamily: '"JetBrains Mono", monospace',
          }}
        />
      </div>
    </div>
  );
};
