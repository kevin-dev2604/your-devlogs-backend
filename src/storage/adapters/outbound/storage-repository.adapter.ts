import { SupabaseClient } from "@supabase/supabase-js";
import { DownloadUrlInfo, StorageRepositoryPort, UploadUrlInfo } from "../../ports/outbound/storage-repository.port";
import { Inject, Injectable, InternalServerErrorException, Logger, NotAcceptableException, NotFoundException } from "@nestjs/common";
import { SUPABASE_CLIENT } from "../../../common/infrastructure/supabase/supabase.module";
import { v4 as uuidv4 } from 'uuid';
import { DataSource } from "typeorm";
import { FileUploadEntity } from "./file-upload-orm.entity";
import { FileUpload } from "../../domain/file-upload.model";
import { ConfigService } from "@nestjs/config";

@Injectable()
export class StorageRepositoryAdapter implements StorageRepositoryPort {
  constructor(
    @Inject(SUPABASE_CLIENT) private readonly supabase: SupabaseClient,
    private readonly dataSource: DataSource,
    private configService: ConfigService,
  ) { }

  async generatePresignedUploadUrl(userId: number, path: string, fileSize?: number): Promise<UploadUrlInfo> {
    const fileName = path.substring(path.lastIndexOf('/') + 1);

    let bucketFileName = uuidv4();
    if (fileName.lastIndexOf('.') > 0) {
      bucketFileName += fileName.substring(fileName.lastIndexOf('.'));
    }

    const bucket = this.configService.get<string>('supabase.storage.uploadBucket') as string;
    const pathInBucket = `${path.substring(0, path.lastIndexOf('/'))}/${bucketFileName}`;
    const presignedUrlInfo = await this.supabase.storage
      .from(bucket)
      .createSignedUploadUrl(pathInBucket);

    let result: UploadUrlInfo;

    if (presignedUrlInfo.data !== null) {
      let fileId!: number;

      await this.dataSource.transaction(async (manager) => {
        const fileUploadEntity = manager.create(FileUploadEntity, new FileUpload({
          fileName,
          fileSize,
          fileStoragePath: presignedUrlInfo.data.path,
          createdBy: userId
        }));

        fileId = (await manager.save(fileUploadEntity)).fileId;
      });

      result = {
        data: {
          signedUrl: presignedUrlInfo.data.signedUrl,
          fileId,
          token: presignedUrlInfo.data.token
        },
        error: null
      }

    } else {
      result = presignedUrlInfo;
    }

    return result;
  }

  async generatePresignedDownloadUrl(fileId: number, userId?: number): Promise<DownloadUrlInfo> {
    let pathInBucket: string | undefined;
    let fileName: string | undefined;

    await this.dataSource.transaction(async (manager) => {
      const fileUploadEntity = await manager.findOneBy(FileUploadEntity, { fileId });

      if (!fileUploadEntity) {
        throw new NotFoundException(`Cannot found file information for id ${fileId}`);
      }

      pathInBucket = fileUploadEntity?.fileStoragePath;
      fileName = fileUploadEntity?.fileName;
      const fileOwnerId = fileUploadEntity?.createdBy;

      if (!!userId && fileOwnerId !== userId) {
        throw new NotAcceptableException('This file is only allowed to owner user.');
      }
    });

    if (!pathInBucket) {
      return {
        data: null,
        error: new InternalServerErrorException('Path for upload file does not saved.')
      }
    }

    const bucket = this.configService.get<string>('supabase.storage.uploadBucket') as string;
    return await this.supabase.storage
      .from(bucket)
      .createSignedUrl(pathInBucket, Number(this.configService.get<number>('supabase.storage.expiresIn')), { download: fileName });
  }
}