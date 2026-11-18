import { DownloadUrlInfo, UploadUrlInfo } from "../outbound/storage-repository.port";

export abstract class StorageUseCase {
  abstract generateUploadUrl(userId: number, path: string, fileSize?: number): Promise<UploadUrlInfo>;
  abstract generateDownloadUrl(userId: number, fileId: number): Promise<DownloadUrlInfo>;
}