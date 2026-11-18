import { Injectable } from "@nestjs/common";
import { StorageUseCase } from "./ports/inbound/storage.usecase";
import { DownloadUrlInfo, StorageRepositoryPort, UploadUrlInfo } from "./ports/outbound/storage-repository.port";

@Injectable()
export class StorageService implements StorageUseCase {
  constructor(
    private readonly storageRepositoryPort: StorageRepositoryPort
  ) { }

  async generateUploadUrl(userId: number, path: string, fileSize?: number): Promise<UploadUrlInfo> {
    return await this.storageRepositoryPort.generatePresignedUploadUrl(userId, path, fileSize);
  }

  async generateDownloadUrl(userId: number, fileId: number): Promise<DownloadUrlInfo> {
    return await this.storageRepositoryPort.generatePresignedDownloadUrl(fileId, userId);
  }
}