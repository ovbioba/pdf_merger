
export interface PDFFile {
  id: string;
  file: File;
  name: string;
  size: number;
  pageCount?: number;
}

export interface MergeStatus {
  state: 'idle' | 'processing' | 'completed' | 'error';
  message?: string;
  downloadUrl?: string;
}
