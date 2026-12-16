import { ConflictException, Injectable, NotAcceptableException, NotFoundException, PreconditionFailedException, UnauthorizedException } from "@nestjs/common";
import { DevlogUseCase } from "./ports/inbound/devlog.usecase";
import { DevlogRepositoryPort } from "./ports/outbound/devlog-repository.port";
import { CreateDevlogReqDto } from "./adapters/inbound/dto/create-devlog-req.dto";
import { UpdateDevlogReqDto } from "./adapters/inbound/dto/update-devlog-req.dto";
import { ReadDevlogResDto } from "./adapters/inbound/dto/read-devlog-res.dto";
import { SearchDevlogReqDto } from "./adapters/inbound/dto/search-devlog-req.dto";
import { SearchDevlogLine, SearchDevlogResDto } from "./adapters/inbound/dto/search-devlog-res.dto";
import { Devlog } from "./domain/devlog.model";
import { customAlphabet } from 'nanoid';
import { DevlogStorePort } from "./ports/outbound/devlog-store.port";
import { TagKeywordCounts } from "./adapters/inbound/dto/tag-keyword-counts.dto";
import { FileInfoRepositoryPort } from "../storage/ports/outbound/file-info-repository.port";
import { UserInfoRepositoryPort } from "../auth/ports/outbound/user-info-repository.port";

@Injectable()
export class DevlogService implements DevlogUseCase {
  constructor(
    private readonly devlogRepositoryPort: DevlogRepositoryPort,
    private readonly devlogStorePort: DevlogStorePort,
    private readonly fileInfoRepositoryPort: FileInfoRepositoryPort,
    private readonly userInfoRepositoryPort: UserInfoRepositoryPort,
  ) { }

  async createDevlog(userId: number, dto: CreateDevlogReqDto): Promise<number> {
    const alphabet = '23456789abcdefghjkmnpqrstuvwxyz'; // 31자
    const nano = customAlphabet(alphabet, 12);          // 약 7.9e17 가지

    const publicId = `contents_${nano()}`;

    const { title, subTitle, contents, categoryId, tags, fileIds } = dto;
    const devlog = Devlog.create({ userId, publicId, title, subTitle, contents, categoryId, tags, fileIds });

    const devlogId = await this.devlogRepositoryPort.save(devlog);
    return devlogId;
  }

  async updateDevlog(userId: number, devlogId: number, dto: UpdateDevlogReqDto): Promise<void> {
    const { title, subTitle, contents, categoryId, tags, fileIds } = dto;
    const devlog = await this.devlogRepositoryPort.findOne(devlogId);

    if (!devlog) {
      throw new NotFoundException(`Cannot find devlog having id ${devlog}`);
    } else if (devlog.userId !== userId) {
      throw new UnauthorizedException(`Cannot update another user's devlog.`);
    }

    devlog.modify(title, categoryId, subTitle, contents, tags, fileIds);
    await this.devlogRepositoryPort.save(devlog);
  }

  async deleteDevlog(userId: number, devlogId: number): Promise<void> {
    const devlog = await this.devlogRepositoryPort.findOne(devlogId);

    if (!devlog) {
      throw new NotFoundException(`Cannot find devlog having id ${devlog}`);
    } else if (devlog.userId !== userId) {
      throw new UnauthorizedException(`Cannot delete another user's devlog.`);
    } else if (devlog.isPublished) {
      throw new ConflictException(`Cannot delete already published devlog.`);
    }

    await this.devlogRepositoryPort.delete(devlogId);
  }

  async readDevlog(devlogId: number, userId: number): Promise<ReadDevlogResDto> {
    const devlog = await this.devlogRepositoryPort.findOne(devlogId);

    if (!devlog || devlog.userId !== userId) {
      throw new NotFoundException(`Cannot find devlog having id ${devlogId}`);
    }

    const files = await this.fileInfoRepositoryPort.getFileInfoList(devlog.fileIds);
    console.debug(files);
    return ReadDevlogResDto.from(devlog, undefined, files);
  }

  async readPublicDevlog(publicId: string): Promise<ReadDevlogResDto> {
    const devlog = await this.devlogRepositoryPort.findOneByPublicId(publicId);

    if (!devlog || !devlog.isPublished) {
      throw new NotFoundException(`Cannot find devlog having public id ${publicId}`);
    }

    const user = await this.userInfoRepositoryPort.getUserInfoByUserId(devlog?.userId) || undefined;
    const files = await this.fileInfoRepositoryPort.getFileInfoList(devlog.fileIds);
    return ReadDevlogResDto.from(devlog, user, files);
  }

  async searchDevlog(params: SearchDevlogReqDto, userId?: number): Promise<SearchDevlogResDto> {
    if (userId) {
      return await this.devlogRepositoryPort.searchUserDevlog(params, userId);
    } else {
      return await this.devlogRepositoryPort.searchPublished(params);
    }
  }

  async publishDevlog(userId: number, devlogId: number): Promise<void> {
    const devlog = await this.devlogRepositoryPort.findOne(devlogId);

    if (!devlog) {
      throw new NotFoundException(`Cannot find devlog having id ${devlogId}`);
    } else if (devlog.userId !== userId) {
      throw new UnauthorizedException(`Cannot update another user's devlog.`);
    } else if (devlog.isPublished) {
      throw new PreconditionFailedException(`Devlog ${devlogId} is already published.`);
    }

    devlog.changePublish(true);
    await this.devlogRepositoryPort.save(devlog);
    await this.devlogStorePort.onTagsAdded(devlog.tags, new Date());
  }

  async cancelDevlog(userId: number, devlogId: number): Promise<void> {
    const devlog = await this.devlogRepositoryPort.findOne(devlogId);

    if (!devlog) {
      throw new NotFoundException(`Cannot find devlog having id ${devlogId}`);
    } else if (devlog.userId !== userId) {
      throw new UnauthorizedException(`Cannot update another user's devlog.`);
    } else if (!devlog.isPublished) {
      throw new PreconditionFailedException(`Devlog ${devlogId} is not published.`);
    }

    devlog.changePublish(false);
    await this.devlogRepositoryPort.save(devlog);
  }

  async feedDevlog(publicId: string): Promise<string> {
    const devlog = await this.devlogRepositoryPort.findOneByPublicId(publicId);

    if (!devlog) {
      throw new NotFoundException(`Cannot find devlog having id ${publicId}`);
    } else if (!devlog.isPublished) {
      throw new NotAcceptableException(`Devlog ${publicId} is not public.`);
    }

    const devlogId = devlog!.devlogId!;
    let feed = await this.devlogStorePort.readRssCache(devlogId);

    if (!feed) {
      feed = await this.devlogStorePort.generateRss(devlog);
      await this.devlogStorePort.saveRssCache(devlogId, feed);
    }

    return feed;
  }

  async getTop10(): Promise<TagKeywordCounts[]> {
    return await this.devlogStorePort.findTop(24, 10);
  }

  async findRecentDevlogs(userId: number): Promise<SearchDevlogLine[]> {
    return await this.devlogRepositoryPort.findRecentDevlogs(userId);
  }

  async findHavingMostCommentsDevlogs(userId: number): Promise<SearchDevlogLine[]> {
    return await this.devlogRepositoryPort.findHavingMostCommentsDevlogs(userId);
  }

  async findMostReadDevlogs(userId: number): Promise<SearchDevlogLine[]> {
    return await this.devlogRepositoryPort.findMostReadDevlogs(userId);
  }

}