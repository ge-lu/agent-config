export type FileType = 'yaml' | 'st' | 'json';
export type SectionType = 'nodes' | 'workflows' | 'prompts' | 'positions';
export type WorkflowLang = 'en' | 'zh';

export interface FileItem {
  id: string;
  name: string;
  description: string;
  content: string;
  type: FileType;
  section: SectionType;
  workflowLang?: WorkflowLang;
  updatedAt: string;
  edges?: string;
  label?: string;
}

export interface CanvasData {
  instances: any[];
}
