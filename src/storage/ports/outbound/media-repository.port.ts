
export const IMAGE_STORAGE_PORT = Symbol('IMAGE_STORAGE_PORT');

export abstract class MediaRepositoryPort {
  abstract upload(path: string, buffer: Buffer, contentType: string): Promise<void>;
  abstract getPublicUrl(path: string): string;
}