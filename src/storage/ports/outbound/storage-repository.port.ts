
export interface UploadUrlInfo {
  data: {
    signedUrl: string,
    fileId: number,
    token: string
  } | null,
  error: Error | null
}

export interface DownloadUrlInfo {
  data: { signedUrl: string } | null,
  error: Error | null
}

export abstract class StorageRepositoryPort {
  abstract generatePresignedUploadUrl(userId: number, path: string, fileSize?: number): Promise<UploadUrlInfo>;
  abstract generatePresignedDownloadUrl(fileId: number, userId?: number): Promise<DownloadUrlInfo>;
}