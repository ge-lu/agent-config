import React, { useState, useEffect, useMemo } from 'react';
import { FileList } from '../components/FileList';
import FlowEditor from '../components/FlowEditor';
import { Icons } from '../components/Icons';

import yaml from 'js-yaml';
import { readNodesAsJson, readPositionsAsJson, readWorkflowsAsJson, saveNodeFile, initialEdgesNodes, saveFile } from '@/lib/readFile';
import { FileItem } from '@/lib/types';

export const FlowCanvasPage = () => {
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [files, setFiles] = useState<FileItem[]>([]);
    const [positionsBundle, setPositionsBundle] = useState<Record<string, any>>({});
    // 加载的数据状态
    const [allNodes, setAllNodes] = useState<any>([]);
    // const [workflowsBundle, setWorkflowsBundle] = useState<Record<string, any>>({});

    useEffect(() => {
        const loadInitialData = async () => {
            // 读取所有工作流并转为 canvas 文件格式
            const workflowsData = await readWorkflowsAsJson();
            // setWorkflowsBundle(workflowsData);

            const workflowFiles: FileItem[] = Object.entries(workflowsData).map(([name, content]) => ({
                id: name,
                name: name,
                description: `Workflow configuration: ${name}`,
                content: typeof content === 'string' ? content : yaml.dump(content),
                type: 'yaml' as const,
                section: 'workflows' as const,
                updatedAt: new Date().toISOString()
            }));

            setFiles(workflowFiles);
            if (workflowFiles.length > 0 && !selectedId) {
                setSelectedId(workflowFiles[0].id);
            }

            // 读取节点实例
            const nodesData = await readNodesAsJson();
            if (nodesData['node-instances'] && Array.isArray(nodesData['node-instances'].instances)) {
                setAllNodes(nodesData['node-instances'].instances);
            }
            // 读取节点位置信息
            const positionsBundleData = await readPositionsAsJson();
            setPositionsBundle(positionsBundleData?.node || {});
        };
        loadInitialData();
    }, []);

    // Modal state

    const [nodesJson, edgesJson, positionsJson] = useMemo(() => {
        const flows = files.find(f => f.id === selectedId);
        const positionsJson = positionsBundle[selectedId] || {};
        const _edgesJson = yaml.load(flows?.content) as { workflow: any };
        if (_edgesJson && _edgesJson.workflow) {
            const [_edges, _nodes] = initialEdgesNodes(_edgesJson.workflow, allNodes);
            return [_nodes, _edges, positionsJson]
        }
        return [[], [], {}]
    }, [selectedId, allNodes, files, positionsBundle]);

    const updateFile = async (id: string, updates: Partial<FileItem> | any, type: string) => {
        if (type === 'positions') {
            let newPositions = { ...positionsBundle };
            if (!newPositions[selectedId]) {
                newPositions[selectedId] = {};
            }
            newPositions[selectedId][id] = updates;
            setPositionsBundle(newPositions);

            await saveFile('positions', 'node', JSON.stringify(newPositions));
            return;
        }
        let newFiles = [...allNodes];
        const index = newFiles.findIndex(f => f.id === id);
        if (index !== -1) {
            newFiles[index] = { ...newFiles[index], ...updates };
        }
        setAllNodes(newFiles);

        const yamlContent = yaml.dump({ instances: newFiles });
        // If content is being updated, save to server
        await saveNodeFile('node-instances', yamlContent);
    };

    const handleDelete = (id: string, e: React.MouseEvent) => {
        e.stopPropagation();
        // deleteFile(id);
        if (selectedId === id) setSelectedId(null);
    };

    return (
        <div className="flex w-full h-full relative">
            <FileList
                title="流程画布 (ReactFlow)"
                files={files}
                selectedId={selectedId}
                onSelect={setSelectedId}
                onDelete={handleDelete}
            />
            {(nodesJson?.length > 0 || edgesJson?.length > 0) ? (
                <FlowEditor
                    selectedId={selectedId}
                    nodesJson={nodesJson}
                    edgesJson={edgesJson}
                    positionsBundle={positionsJson}
                    onUpdate={updateFile}
                />
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-400 gap-3">
                    <div className="p-4 bg-gray-50 rounded-full">
                        <Icons.Canvas />
                    </div>
                    <span>请选择一个流程进行编辑</span>
                </div>
            )}
        </div>
    );
};
