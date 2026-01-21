import React, { useState, useEffect } from 'react';
import { Icons } from './Icons';
import { MultiSelect } from './MultiSelect';
import { modelOptions, modalitiesOptions } from '../lib/utils';

interface NodeEditModalProps {
    isOpen: boolean;
    onClose: () => void;
    data: any;
    onSave: (newData: any) => void;
}

export const NodeEditModal: React.FC<NodeEditModalProps> = ({ isOpen, onClose, data, onSave }) => {
    const [formData, setFormData] = useState<any>({});
    const [jsonContent, setJsonContent] = useState('');
    const [error, setError] = useState<string | null>(null);

    const isLLM = data?.type === 'LLM';
    const isAgent = data?.type === 'AGENT';
    const isKnowledge = data?.type === 'KNOWLEDGE_RETRIEVAL';
    const useFormView = isLLM || isAgent || isKnowledge;

    useEffect(() => {
        if (isOpen && data) {
            setFormData({ ...data });
            if (useFormView) {
                // Keep other fields for JSON view if needed or for preservation
                const {
                    model, temperature, modalities, // LLM & AGENT
                    max_tokens, prompt, // LLM & AGENT (and editable)
                    knowledge_base_ids, // KNOWLEDGE
                    router_description, tools, // AGENT
                    ...others
                } = data;
                setJsonContent(JSON.stringify(others, null, 2));
            } else {
                setJsonContent(JSON.stringify(data, null, 2));
            }
            setError(null);
        }
    }, [isOpen, data, useFormView]);

    const handleSave = () => {
        try {
            let finalData;
            if (useFormView) {
                const others = JSON.parse(jsonContent);
                finalData = {
                    ...others,
                    type: data.type, // Preserve original type
                    id: data.id,
                };

                if (isLLM || isAgent) {
                    finalData.model = formData.model;
                    finalData.temperature = Number(formData.temperature);
                    finalData.modalities = formData.modalities;
                    finalData.max_tokens = Number(formData.max_tokens);
                    finalData.prompt = formData.prompt;
                }

                if (isAgent) {
                    finalData.router_description = formData.router_description;
                    finalData.tools = Array.isArray(formData.tools) ? formData.tools : formData.tools?.split(',').map((t: string) => t.trim()).filter(Boolean) || [];
                }

                if (isKnowledge) {
                    finalData.knowledge_base_ids = Array.isArray(formData.knowledge_base_ids) ? formData.knowledge_base_ids : formData.knowledge_base_ids?.split(',').map((t: string) => t.trim()).filter(Boolean) || [];
                }

            } else {
                finalData = JSON.parse(jsonContent);
            }
            onSave(finalData);
            onClose();
        } catch (e) {
            setError('Invalid JSON format');
        }
    };

    const handleArrayInput = (field: string, value: string) => {
        // For display in input, we keep it as string, but split for saving
        setFormData({ ...formData, [field]: value.split(',') });
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-xl shadow-2xl w-[600px] max-h-[90vh] flex flex-col overflow-hidden border border-gray-100">
                <div className="px-6 py-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                    <div className="flex flex-col">
                        <h3 className="text-lg font-bold text-gray-900">
                            {isLLM ? '配置 LLM 节点' : isAgent ? '配置 AGENT 节点' : isKnowledge ? '配置 KNOWLEDGE 节点' : '编辑节点数据'}
                        </h3>
                        <span className="text-xs text-gray-500 font-mono">{data?.id}</span>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all"
                    >
                        <Icons.Close />
                    </button>
                </div>

                <div className="flex-1 p-6 overflow-y-auto">
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 text-red-700 text-sm rounded-xl border border-red-100 flex items-center gap-3 animate-shake">
                            <span className="shrink-0 w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                            {error}
                        </div>
                    )}

                    {useFormView ? (
                        <div className="space-y-5">
                            {(isLLM || isAgent) && (
                                <>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Model</label>
                                            <select
                                                value={formData.model || ''}
                                                onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                                            >
                                                <option value="">Select Model</option>
                                                {modelOptions.map(opt => (
                                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Temperature (0-1)</label>
                                            <input
                                                type="number"
                                                min="0"
                                                max="1"
                                                step="0.1"
                                                value={formData.temperature || 0}
                                                onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Modalities</label>
                                        <MultiSelect
                                            options={modalitiesOptions}
                                            value={formData.modalities || []}
                                            onChange={(newValue) => setFormData({ ...formData, modalities: newValue })}
                                            placeholder="Select modalities..."
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-semibold text-gray-700 mb-1.5">Max Tokens</label>
                                            <input
                                                type="number"
                                                value={formData.max_tokens || ''}
                                                onChange={(e) => setFormData({ ...formData, max_tokens: e.target.value })}
                                                className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                                                placeholder="2048"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Prompt Path / Content</label>
                                        <textarea
                                            value={formData.prompt || ''}
                                            onChange={(e) => setFormData({ ...formData, prompt: e.target.value })}
                                            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all min-h-[80px]"
                                            placeholder="classpath:/prompts/..."
                                        />
                                    </div>
                                </>
                            )}

                            {isAgent && (
                                <>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Router Description</label>
                                        <textarea
                                            value={formData.router_description || ''}
                                            onChange={(e) => setFormData({ ...formData, router_description: e.target.value })}
                                            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all min-h-[80px]"
                                            placeholder="Description for the router..."
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-semibold text-gray-700 mb-1.5">Tools (英文逗号分割)</label>
                                        <input
                                            type="text"
                                            value={Array.isArray(formData.tools) ? formData.tools.join(',') : formData.tools || ''}
                                            onChange={(e) => setFormData({ ...formData, tools: e.target.value.split(',') })}
                                            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                                            placeholder="tool1, tool2"
                                        />
                                    </div>
                                </>
                            )}

                            {isKnowledge && (
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">Knowledge Base IDs (英文逗号分割)</label>
                                    <input
                                        type="text"
                                        value={Array.isArray(formData.knowledge_base_ids) ? formData.knowledge_base_ids.join(',') : formData.knowledge_base_ids || ''}
                                        onChange={(e) => setFormData({ ...formData, knowledge_base_ids: e.target.value.split(',') })}
                                        className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                                        placeholder="kb_id_1, kb_id_2"
                                    />
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-semibold text-gray-500 mb-1.5 flex items-center gap-2">
                                    <Icons.Lock size={14} /> 其他配置 (JSON)
                                </label>
                                <textarea
                                    value={jsonContent}
                                    onChange={(e) => setJsonContent(e.target.value)}
                                    className="w-full p-4 font-mono text-[13px] bg-gray-50 border border-gray-200 rounded-xl text-gray-600 outline-none resize-none"
                                    rows={6}
                                />
                            </div>
                        </div>
                    ) : (
                        <div className="h-full flex flex-col">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">节点配置 (JSON)</label>
                            <textarea
                                value={jsonContent}
                                onChange={(e) => setJsonContent(e.target.value)}
                                className="flex-1 w-full p-4 font-mono text-[13px] border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none resize-none bg-white min-h-[300px]"
                                spellCheck={false}
                            />
                        </div>
                    )}
                </div>

                <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/50 flex justify-end gap-3">
                    <button
                        onClick={onClose}
                        className="px-5 py-2 text-sm font-medium text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:text-gray-800 transition-all shadow-sm"
                    >
                        取消
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-5 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 active:scale-95 transition-all shadow-md shadow-blue-500/20"
                    >
                        保存修改
                    </button>
                </div>
            </div>
        </div>
    );
};
