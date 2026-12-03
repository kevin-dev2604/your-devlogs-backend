import { ConfigService } from "@nestjs/config";
import { MediaRepositoryPort } from "../../ports/outbound/media-repository.port";
import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { buffer } from "stream/consumers";

@Injectable()
export class MediaRepositoryAdapter implements MediaRepositoryPort {
  private readonly client: SupabaseClient;
  private readonly bucket: string;

  constructor(configService: ConfigService) {
    this.client = createClient(
      configService.getOrThrow<string>('supabase.url'),
      configService.getOrThrow<string>('supabase.secretKey'),
    );
    this.bucket = configService.getOrThrow('supabase.storage.mediaBucket');

  }

  async upload(path: string, buffer: Buffer, contentType: string): Promise<void> {
    const { error } = await this.client.storage
      .from(this.bucket)
      .upload(path, buffer, { contentType, upsert: false });

    if (error) {
      throw new InternalServerErrorException(`Media upload failed: ${error.message}`);
    }

  }

  getPublicUrl(path: string): string {
    return this.client.storage
      .from(this.bucket)
      .getPublicUrl(path).data.publicUrl;
  }

}