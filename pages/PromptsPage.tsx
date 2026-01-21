import React, { useEffect, useState } from 'react';
import { FileList } from '../components/FileList';
import { FileEditor } from '../components/FileEditor';
import { Icons } from '../components/Icons';
import { getPromptsFiles, saveFile, deleteFile } from '../lib/readFile';
import { FileItem, WorkflowLang } from '../lib/types';

export const PromptsPage = () => {
  const [allPrompts, setAllPrompts] = useState<FileItem[]>([]);
  const [lang, setLang] = useState<WorkflowLang>('zh');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const fetchPrompts = async () => {
      const files = await getPromptsFiles();
      setAllPrompts(files);

      // 默认选中当前语言下的第一个
      const filtered = files.filter(f => f.name.startsWith(`${lang}/`));
      if (filtered.length > 0) {
        setSelectedId(filtered[0].id);
      }
    };
    fetchPrompts();
  }, [lang]);

  const prompts = allPrompts.filter(f => f.name.startsWith(`${lang}/`));
  const selectedFile = allPrompts.find(f => f.id === selectedId);

  const handleUpdate = (id: string, updates: Partial<FileItem>) => {
    setAllPrompts(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const handleSave = async (fileName: string, content: string) => {
    await saveFile('prompts', fileName, content);
  };

  const handleAdd = () => {
    const timestamp = new Date().getTime();
    const defaultName = `${lang}/new_prompt_${timestamp.toString().slice(-4)}`;

    const newFile: FileItem = {
      id: `prompts-${defaultName}`,
      name: defaultName,
      description: '新建提示词文件',
      content: '',
      type: 'st',
      section: 'prompts',
      updatedAt: new Date().toISOString()
    };

    setAllPrompts(prev => [newFile, ...prev]);
    setSelectedId(newFile.id);
  };

  return (
    <div className="flex w-full h-full">
      <div className="w-[300px] flex flex-col h-full border-r border-gray-200">
        <div className="flex border-b border-gray-200 bg-gray-50">
          <button
            onClick={() => setLang('zh')}
            className={`flex-1 py-3 text-sm font-semibold text-center transition-colors ${lang === 'zh'
              ? 'text-blue-600 bg-white border-b-2 border-blue-600'
              : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            中文 (ZH)
          </button>
          <button
            onClick={() => setLang('en')}
            className={`flex-1 py-3 text-sm font-semibold text-center transition-colors ${lang === 'en'
              ? 'text-blue-600 bg-white border-b-2 border-blue-600'
              : 'text-gray-500 hover:text-gray-700'
              }`}
          >
            English (EN)
          </button>
        </div>
        <div className="flex-1 overflow-hidden">
          <FileList
            title={`提示词 (${lang.toUpperCase()})`}
            files={prompts}
            selectedId={selectedId}
            onSelect={setSelectedId}
            onAdd={handleAdd}
            onDelete={async (id, e) => {
              e.stopPropagation();
              const file = allPrompts.find(f => f.id === id);
              if (!file) return;

              if (confirm(`确定要删除文件 ${file.name} 吗？`)) {
                try {
                  await deleteFile('prompts', file.name);
                  setAllPrompts(prev => prev.filter(f => f.id !== id));
                  if (selectedId === id) setSelectedId(null);
                } catch (error) {
                  alert(`删除失败: ${error}`);
                }
              }
            }}
            collapsible={false}
          />
        </div>
      </div>

      {selectedFile ? (
        <FileEditor
          file={selectedFile}
          onUpdate={handleUpdate}
          onFormat={(t) => t}
          onSave={handleSave}
        />
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 gap-3">
          <div className="p-4 bg-gray-50 rounded-full">
            <Icons.File />
          </div>
          <span>请选择一个提示词进行编辑</span>
        </div>
      )}
    </div>
  );
};
