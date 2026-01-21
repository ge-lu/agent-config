import React, { useEffect, useState } from 'react';
import { FileList } from '../components/FileList';
import { FileEditor } from '../components/FileEditor';
import { Icons } from '../components/Icons';
import { getWorkflowsFiles, saveFile } from '../lib/readFile';
import { FileItem } from '../lib/types';

export const WorkflowsPage = () => {
  const [workflows, setWorkflows] = useState<FileItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const fetchWorkflows = async () => {
    const files = await getWorkflowsFiles();
    setWorkflows(files);

    if (files.length > 0 && !selectedId) {
      setSelectedId(files[0].id);
    }
  };
  useEffect(() => {
    fetchWorkflows();
  }, []);

  const selectedFile = workflows.find(f => f.id === selectedId);

  const handleUpdate = (id: string, updates: Partial<FileItem>) => {
    setWorkflows(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const handleSave = async (fileName: string, content: string) => {
    await saveFile('workflows', fileName, content);
  };

  return (
    <div className="flex w-full h-full">
      <FileList
        title="工作流 (YAML)"
        files={workflows}
        selectedId={selectedId}
        onSelect={setSelectedId}
        collapsible={false}
      />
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
          <span>请选择一个工作流进行编辑</span>
        </div>
      )}
    </div>
  );
};
