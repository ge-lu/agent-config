import React, { useEffect, useState } from 'react';
import { FileList } from '../components/FileList';
import { FileEditor } from '../components/FileEditor';
import { Icons } from '../components/Icons';
import { getNodesFiles, saveNodeFile } from '../lib/readFile';
import { FileItem } from '../lib/types';

export const NodesPage = () => {
  const [nodes, setNodes] = useState<FileItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    const fetchNodes = async () => {
      const files = await getNodesFiles();
      setNodes(files);
      if (files.length > 0 && !selectedId) {
        setSelectedId(files[0].id);
      }
    };
    fetchNodes();
  }, []);

  const selectedFile = nodes.find(f => f.id === selectedId);

  const formatYaml = (text: string) => {
    return text.split('\n').map(line => line.trimEnd()).join('\n');
  };

  const handleUpdate = (id: string, updates: Partial<FileItem>) => {
    setNodes(prev => prev.map(f => f.id === id ? { ...f, ...updates } : f));
  };

  const handleSave = async (fileName: string, content: string) => {
    await saveNodeFile(fileName, content);
  };

  return (
    <div className="flex w-full h-full">
      <FileList
        title="节点 (YAML)"
        files={nodes}
        selectedId={selectedId}
        onSelect={setSelectedId}
        collapsible={false}
      />
      {selectedFile ? (
        <FileEditor
          file={selectedFile}
          onUpdate={handleUpdate}
          onFormat={formatYaml}
          onSave={handleSave}
        />
      ) : (
        <div className="flex-1 flex flex-col items-center justify-center text-gray-400 gap-3">
          <div className="p-4 bg-gray-50 rounded-full">
            <Icons.File />
          </div>
          <span>请选择一个节点文件进行编辑</span>
        </div>
      )}
    </div>
  );
};


