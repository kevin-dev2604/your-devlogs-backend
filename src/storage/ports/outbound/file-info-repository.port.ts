import { FileDownloadInfoDto } from "../../adapters/inbound/dto/file-download-info.dto";

export abstract class FileInfoRepositoryPort {
  abstract getFileInfoList(fileIds: number[]): Promise<FileDownloadInfoDto[]>;
}