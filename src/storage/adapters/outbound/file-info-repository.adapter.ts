import { In, Repository } from "typeorm";
import { FileInfoRepositoryPort } from "../../ports/outbound/file-info-repository.port";
import { FileUploadEntity } from "./file-upload-orm.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { FileDownloadInfoDto } from "../inbound/dto/file-download-info.dto";

export class FileInfoRepositoryAdapter implements FileInfoRepositoryPort {
  constructor(
    @InjectRepository(FileUploadEntity)
    private readonly fileInfoRepository: Repository<FileUploadEntity>,
  ) { }

  async getFileInfoList(fileIds: number[]): Promise<FileDownloadInfoDto[]> {
    const entityList = await this.fileInfoRepository.findBy({ fileId: In(fileIds) });

    return entityList.map(
      (entity) => new FileDownloadInfoDto(entity.fileId, entity.fileName, entity.fileSize, entity.createdAt)
    );
  }
}