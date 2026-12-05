export interface TreeNode {
  id: string;
  label: string;
  children?: readonly TreeNode[];
  disabled?: boolean;
}

export type TreeSelectionMode = 'single' | 'multiple';
