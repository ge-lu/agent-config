import React, { useState, useCallback, useEffect, memo } from 'react';
import ReactFlow, {
    Node,
    Edge,
    addEdge,
    Background,
    Controls,
    Connection,
    useNodesState,
    useEdgesState,
    MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';
import yaml from 'js-yaml';
import { FileItem } from '../lib/types';
import { Icons } from './Icons';
import { NodeEditModal } from './NodeEditModal';

interface FlowEditorProps {
    nodesJson: any[];
    edgesJson: any;
    onUpdate: (id: string, updates: Partial<FileItem> | any, type: string) => void;
    positionsBundle: Record<string, any>;
    selectedId: string;
}

import { CustomNode } from './CustomNode';

const nodeTypes = {
    custom: CustomNode,
};

const FlowEditor: React.FC<FlowEditorProps> = ({ nodesJson, edgesJson, onUpdate, positionsBundle, selectedId }) => {
    const [nodes, setNodes, onNodesChange] = useNodesState([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState(edgesJson);
    const [selectedNode, setSelectedNode] = useState<Node | null>(null);

    // Parse YAML content to Flow data
    useEffect(() => {
        try {
            setEdges(edgesJson);
            const _node = nodesJson.map((item: any) => {
                return {
                    id: item.id,
                    type: 'custom',
                    width: 150,
                    height: 54,
                    position: positionsBundle[item.id] || { x: 100, y: 100 },
                    data: {
                        ...item,
                    },
                }
            })
            setNodes(_node);

        } catch (e) {
            console.error("Failed to parse YAML:", e);
            setNodes([]);
            setEdges([]);
        }
    }, [nodesJson, edgesJson, positionsBundle]); // Re-run when file ID or locale changes



    const onNodeDragStop = useCallback((event: React.MouseEvent, node: Node) => {
        onUpdate(node.id, node.position, 'positions');
    }, [onUpdate]);

    const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
        setSelectedNode(node);
    }, []);

    const handleNodeUpdate = (newData: any) => {
        if (!selectedNode) return;

        setNodes((nds) =>
            nds.map((node) => {
                if (node.id === selectedNode.id) {
                    return {
                        ...node,
                        data: { ...newData }, // Ensure label update if ID changes, or keep logic simple
                    };
                }
                return node;
            })
        );

        onUpdate(selectedNode.id, newData, 'nodes');
    };

    const handleSave = () => {
        try {
            const flowData = {
                nodes,
                edges,
            };
            console.log(flowData, '保存前');
            let endNodes = nodes.map((node) => {
                delete node.data.label
                return {
                    ...node.data,
                }
            })
            const yamlContent = yaml.dump({ instances: endNodes });
            console.log(yamlContent, '保存后');
            // onUpdate(file.id, { content: yamlContent });
            alert('已保存！');
        } catch (e) {
            console.error("Failed to save YAML:", e);
            alert('保存失败');
        }
    };

    return (
        <div className="flex-1 flex flex-col h-full bg-white min-w-0">
            <div className="px-6 py-4 border-b border-gray-200 bg-white">
                <div className="flex justify-between items-start mb-3">
                    <div className="flex-1 flex flex-col gap-2 mr-4">
                        <input
                            className="text-lg font-bold text-gray-900 border-none outline-none w-full placeholder-gray-300"
                            value={selectedId}
                            // onChange={(e) => onUpdate(edgesJson?.id, { name: e.target.value })}
                            placeholder="流程名称"
                        />
                    </div>
                    <button
                        onClick={handleSave}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-gray-900 border border-gray-900 text-white text-sm font-medium hover:bg-gray-800 transition-colors"
                    >
                        <Icons.Save /> 保存
                    </button>
                </div>
            </div>

            <div className="flex-1 w-full h-full bg-gray-50">
                <ReactFlow
                    nodes={nodes}
                    edges={edges}

                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    // onConnect={onConnect} // Disabled: connection creation not allowed
                    nodesConnectable={false}
                    nodesDraggable={true}
                    elementsSelectable={true}
                    deleteKeyCode={null} // Disabled: deletion not allowed
                    edgesUpdatable={false}
                    edgesFocusable={false}
                    onNodeClick={onNodeClick}
                    onNodeDragStop={onNodeDragStop}
                    nodeTypes={nodeTypes}
                    defaultViewport={{ x: 50, y: 50, zoom: 1 }}
                >
                    <Background color="#aaa" gap={16} />
                    <Controls />
                </ReactFlow>
                <NodeEditModal
                    isOpen={!!selectedNode}
                    onClose={() => setSelectedNode(null)}
                    data={selectedNode?.data}
                    onSave={handleNodeUpdate}
                />
            </div>
        </div >
    );
};
export default memo(FlowEditor)