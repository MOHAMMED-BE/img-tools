export type FileStatus = 'pending' | 'converting' | 'done' | 'error';

export interface ConvertFile {
  id: string;
  file: File;
  status: FileStatus;
  pngBlob: Blob | null;
  errorMsg: string | null;
}
