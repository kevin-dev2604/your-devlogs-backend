import { Injectable } from "@nestjs/common";
import { MediaUseCase } from "./ports/inbound/media.usecase";
import { UploadMediaResDto } from "./adapters/inbound/dto/upload-media-res.dto";
import { MediaRepositoryPort } from "./ports/outbound/media-repository.port";
import { randomUUID } from "crypto";

@Injectable()
export class MediaService implements MediaUseCase {
  constructor(
    private readonly mediaRepositoryPort: MediaRepositoryPort,
  ) { }

  async execute(buffer: Buffer, mimeType: string): Promise<UploadMediaResDto> {
    const type = mimeType.split('/')[0];                  // image/png → png
    const ext = mimeType.split('/')[1];                  // image/png → png
    const path = `${type}/${randomUUID()}.${ext}`;     // 원본 파일명은 쓰지 않음

    await this.mediaRepositoryPort.upload(path, buffer, mimeType);

    return new UploadMediaResDto(path, this.mediaRepositoryPort.getPublicUrl(path));
  }

}