/// <reference types="vite/client" />
import yaml from 'js-yaml';
import { FileItem, SectionType } from './types';
import { Edge, MarkerType } from 'reactflow';

/**
 * 获取指定目录下的文件并转换为 FileItem 数组
 */
const getFilesBySection = (files: { path: string, content: string }[], section: SectionType): FileItem[] => {
    return files.map(({ path, content }) => {
        const fileName = path.replace(/\.(st|yaml|yml|json)$/, '');

        return {
            id: `${section}-${fileName}`,
            name: fileName,
            description: `${section === 'nodes' ? '节点' : section === 'prompts' ? '提示词' : section === 'positions' ? '位置' : '工作流'}配置文件: ${fileName}`,
            content: content,
            type: (path.split('.').pop() || 'yaml') as any,
            section: section,
            updatedAt: new Date().toISOString()
        };
    });
};

/**
 * 通用抓取函数
 */
const fetchFiles = async (section: SectionType) => {
    const response = await fetch(`/api/get-files?section=${section}`);
    if (!response.ok) throw new Error(`Failed to fetch ${section} files`);
    return await response.json();
};

export const getNodesFiles = async (): Promise<FileItem[]> => {
    const files = await fetchFiles('nodes');
    return getFilesBySection(files, 'nodes');
};

export const getPromptsFiles = async (): Promise<FileItem[]> => {
    const files = await fetchFiles('prompts');
    return getFilesBySection(files, 'prompts');
};

export const getWorkflowsFiles = async (): Promise<FileItem[]> => {
    const files = await fetchFiles('workflows');
    return getFilesBySection(files, 'workflows');
};
export const getPositionFiles = async (): Promise<FileItem[]> => {
    const files = await fetchFiles('positions');
    return getFilesBySection(files, 'positions');
};

export const readPositionsAsJson = async () => {
    const files: { path: string, content: string }[] = await fetchFiles('positions');
    const positionsBundle: Record<string, any> = {};

    files.forEach(({ path, content }) => {
        const fileName = path.replace(/\.json$/, '');
        try {
            positionsBundle[fileName] = JSON.parse(content);
        } catch (error) {
            console.error(`解析文件 ${path} 失败:`, error);
        }
    });
    return positionsBundle;
};
export const readNodesAsJson = async () => {
    const files: { path: string, content: string }[] = await fetchFiles('nodes');
    const nodesBundle: Record<string, any> = {};

    files.forEach(({ path, content }) => {
        const fileName = path.replace(/\.(yaml|yml)$/, '');
        try {
            nodesBundle[fileName] = yaml.load(content);
        } catch (error) {
            console.error(`解析文件 ${path} 失败:`, error);
        }
    });
    return nodesBundle;
};

/**
 * 获取所有节点实例的汇总列表
 */
export const getAllInstances = async () => {
    const bundle = await readNodesAsJson();
    let allInstances: any[] = [];

    Object.values(bundle).forEach(content => {
        if (content && Array.isArray(content.instances)) {
            allInstances = [...allInstances, ...content.instances];
        }
    });

    return allInstances;
};

/**
 * 将更新后的内容保存到本地文件 (通过 Vite 插件提供的 API)
 */
export const saveFile = async (section: SectionType, fileName: string, content: string) => {
    try {
        const response = await fetch('/api/save-file', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ section, fileName, content }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || '保存失败');
        }

        const result = await response.json();
        return result.success;
    } catch (error) {
        console.error(`保存 ${section} 文件出错:`, error);
        throw error;
    }
};

export const deleteFile = async (section: SectionType, fileName: string) => {
    try {
        const response = await fetch('/api/delete-file', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ section, fileName }),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error || '删除失败');
        }

        const result = await response.json();
        return result.success;
    } catch (error) {
        console.error(`删除 ${section} 文件出错:`, error);
        throw error;
    }
};

/**
 * 为了兼容性保留旧函数名
 */
export const saveNodeFile = (fileName: string, content: string) => saveFile('nodes', fileName, content);

/**
 * 读取 config/workflows 目录下的所有 YAML 文件并整理为一个 JSON 对象
 */
export const readWorkflowsAsJson = async () => {
    const files: { path: string, content: string }[] = await fetchFiles('workflows');
    const workflowsBundle: Record<string, any> = {};

    files.forEach(({ path, content }) => {
        const fileName = path.replace(/\.(yaml|yml)$/, '');
        try {
            workflowsBundle[fileName] = yaml.load(content);
        } catch (error) {
            console.error(`解析文件 ${path} 失败:`, error);
        }
    });
    return workflowsBundle;
};

interface Edges {
    id: string;
    source: string;
    target: string;
    markerEnd: {
        type: string;
    };
}
export const initialEdges = (edges: any): Edge[] => Object.entries(edges.topology).flatMap(([source, targets]) =>
    (targets as string[]).map((target) => ({
        id: `${source}-${target}`,
        source: source,
        target: target,
        markerEnd: { type: MarkerType.ArrowClosed }
    }))
);

export const initialEdgesNodes = (edges: any, allNodes: any[]): [Edge[], Node[]] => {
    let nodesMap = new Map<string, any>();
    let edgesList: Edge<any>[] = [];

    // Create a lookup map for allNodes for O(1) access
    const allNodesLookup = new Map(allNodes.map(node => [node.id, node]));

    if (edges && edges.topology) {
        Object.entries(edges.topology).forEach(([source, targets]) => {
            const sourceNode = allNodesLookup.get(source);
            if (sourceNode) {
                nodesMap.set(source, sourceNode);
            }

            (targets as string[]).forEach((target) => {
                const edge: Edge<any> = {
                    id: `${source}-${target}`,
                    source: source,
                    target: target,
                    markerEnd: { type: MarkerType.ArrowClosed },
                    sourceHandle: 'right',
                    targetHandle: 'left',
                };
                edgesList.push(edge);

                const targetNode = allNodesLookup.get(target);
                if (targetNode) {
                    nodesMap.set(target, targetNode);
                }
            });
        });
    }

    return [edgesList, Array.from(nodesMap.values())];
};
