import { UploadMediaResDto } from "../../adapters/inbound/dto/upload-media-res.dto";

export abstract class MediaUseCase {
  abstract execute(buffer: Buffer, mimeType: string): Promise<UploadMediaResDto>;
}