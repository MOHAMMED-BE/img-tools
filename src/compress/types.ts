export type CompressStatus = 'pending' | 'compressing' | 'done' | 'error';

export interface CompressItem {
  id: string;
  file: File;
  status: CompressStatus;
  resultBlob: Blob | null;
  errorMsg: string | null;
}
