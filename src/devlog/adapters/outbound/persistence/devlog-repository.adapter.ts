import { Injectable } from "@nestjs/common";
import { DevlogRepositoryPort } from "../../../ports/outbound/devlog-repository.port";
import { Devlog } from "../../../domain/devlog.model";
import { SearchDevlogReqDto } from "../../inbound/dto/search-devlog-req.dto";
import { SearchDevlogLine, SearchDevlogResDto } from "../../inbound/dto/search-devlog-res.dto";
import { InjectRepository } from "@nestjs/typeorm";
import { IsNull, Repository } from "typeorm";
import { plainToInstance } from "class-transformer";
import { DevlogEntity } from "./devlog.entity";
import { DevlogMapper } from "./devlog.mapper";
import { DevlogTagEntity } from "./devlog-tag.entity";
import { DevlogFileEntity } from "./devlog-file.entity";
import { CommentService } from "../../../../comment/comment.service";
import { CommentResponseDto } from "../../../../comment/dto/comment-response.dto";

const escapeLike = (s: string) => s.replace(/[!%_]/g, '!$&');

@Injectable()
export class DevlogRepositoryAdapter implements DevlogRepositoryPort {
  constructor(
    @InjectRepository(DevlogEntity)
    private readonly repository: Repository<DevlogEntity>,
    @InjectRepository(DevlogTagEntity)
    private readonly tagRepository: Repository<DevlogTagEntity>,
    @InjectRepository(DevlogFileEntity)
    private readonly fileRepository: Repository<DevlogFileEntity>,

    private readonly commentService: CommentService,
  ) { }

  async save(devlog: Devlog): Promise<number> {
    const saved = await this.repository.save(DevlogMapper.toEntity(devlog));
    // await this.tagRepository.save(DevlogMapper.toTagEntity(saved.devlogId, devlog.tags));
    // await this.fileRepository.save(DevlogMapper.toFileEntity(saved.devlogId, devlog.fileIds));
    return saved.devlogId;
  }

  async delete(devlogId: number): Promise<void> {
    await this.repository.delete(devlogId);
  }

  async findOne(devlogId: number): Promise<Devlog | undefined> {
    const entity = await this.repository.findOne({
      where: { devlogId },
      relations: { tags: true, files: true }
    });
    const comments: CommentResponseDto[] = await this.commentService.listComment(devlogId);
    return !entity ? undefined : DevlogMapper.toDomain(entity, comments);
  }

  async findOneByPublicId(publicId: string): Promise<Devlog | undefined> {
    const entity = await this.repository.findOne({
      where: {
        publicId,
        user: { deletedAt: IsNull() }
      },
      relations: { tags: true, files: true }
    });
    const comments: CommentResponseDto[] = entity ? await this.commentService.listComment(entity.devlogId) : [];
    return !entity ? undefined : DevlogMapper.toDomain(entity, comments);
  }

  async searchUserDevlog(params: SearchDevlogReqDto, userId: number): Promise<SearchDevlogResDto> {
    const queryBuilder = this.repository.createQueryBuilder("d")
      .innerJoin("d.user", "u")
      .leftJoin("d.category", "c")
      .select("d.devlog_id", "devlogId")
      .addSelect("u.username", "username")
      .addSelect("u.picture", "picture")
      .addSelect("d.title", "title")
      .addSelect("d.sub_title", "subTitle")
      .addSelect("c.label", "categoryLabel")
      .addSelect(
        (sub) =>
          sub
            .select(`COALESCE(json_agg(t.tag_name) FILTER (WHERE t.devlog_id IS NOT NULL), '[]')`)
            .from(DevlogTagEntity, 't')
            .where("t.devlogId = d.devlog_id"),
        "tags"
      )
      .addSelect("d.is_published", "isPublished")
      .addSelect("d.created_at", "createdAt")
      .addSelect("d.updated_at", "updatedAt")
      .where("d.user_id = :userId", { userId });

    const kw = params.keyword?.trim();
    if (kw) {
      const keyword = `%${escapeLike(kw)}%`;
      if (params.target === "TITLE") {
        queryBuilder.andWhere('d.title ILIKE :keyword ESCAPE \'!\'', { keyword });
      } else if (params.target === "SUBTITLE") {
        queryBuilder.andWhere('d.sub_title ILIKE :keyword ESCAPE \'!\'', { keyword });
      } else if (params.target === "CONTENTS") {
        queryBuilder.andWhere('d.contents ILIKE :keyword ESCAPE \'!\'', { keyword });
      } else if (params.target === "TAG") {
        queryBuilder.andWhereExists(
          this.tagRepository
            .createQueryBuilder('t')
            .where("t.devlog_id = d.devlog_id")
            .andWhere("t.tag_name ILIKE :keyword ESCAPE \'!\'", { keyword })
        );
      } else if (params.target === "CATEGORY") {
        queryBuilder.andWhere("c.label ILIKE :keyword ESCAPE \'!\'", { keyword });
      }
    }

    const totalElements = await queryBuilder.getCount();
    const totalPages = Math.ceil(totalElements / params.size);

    const searchList = await queryBuilder
      .orderBy("d.created_at", "DESC")
      .offset(params.size * (params.page - 1))
      .limit(params.size)
      .getRawMany();

    const searchResult = searchList.map(
      (row) => plainToInstance(
        SearchDevlogLine,
        row,
        { excludeExtraneousValues: true, }
      )
    );
    return new SearchDevlogResDto(params.size, params.page, totalElements, totalPages, searchResult);
  }

  async searchPublished(params: SearchDevlogReqDto): Promise<SearchDevlogResDto> {
    const queryBuilder = this.repository.createQueryBuilder("d")
      .innerJoin("d.user", "u")
      .leftJoin("d.category", "c")
      .select("d.devlog_id", "devlogId")
      .addSelect("d.public_id", "publicId")
      .addSelect("u.username", "username")
      .addSelect("u.picture", "picture")
      .addSelect("d.title", "title")
      .addSelect("d.sub_title", "subTitle")
      .addSelect("c.label", "categoryLabel")
      .addSelect(
        (sub) =>
          sub
            .select(`COALESCE(json_agg(t.tag_name) FILTER (WHERE t.devlog_id IS NOT NULL), '[]')`)
            .from(DevlogTagEntity, 't')
            .where("t.devlog_id = d.devlog_id"),
        "tags"
      )
      .addSelect("d.created_at", "createdAt")
      .addSelect("d.updated_at", "updatedAt")
      .where("d.is_published = :isPublished", { isPublished: true })
      .andWhere("u.deleted_at IS NULL");

    const kw = params.keyword?.trim();
    if (kw) {
      const keyword = `%${escapeLike(kw)}%`;
      if (params.target === "TITLE") {
        queryBuilder.andWhere('d.title ILIKE :keyword ESCAPE \'!\'', { keyword });
      } else if (params.target === "SUBTITLE") {
        queryBuilder.andWhere('d.sub_title ILIKE :keyword ESCAPE \'!\'', { keyword });
      } else if (params.target === "CONTENTS") {
        queryBuilder.andWhere('d.contents ILIKE :keyword ESCAPE \'!\'', { keyword });
      } else if (params.target === "TAG") {
        queryBuilder.andWhereExists(
          this.tagRepository
            .createQueryBuilder('t')
            .where("t.devlog_id = d.devlog_id")
            .andWhere("t.tag_name ILIKE :keyword ESCAPE \'!\'", { keyword })
        );
      } else if (params.target === "CATEGORY") {
        queryBuilder.andWhere("c.label ILIKE :keyword ESCAPE \'!\'", { keyword });
      }
    }

    const totalElements = await queryBuilder.getCount();
    const totalPages = Math.ceil(totalElements / params.size);

    const searchList = await queryBuilder
      .orderBy("d.created_at", "DESC")
      .offset(params.size * (params.page - 1))
      .limit(params.size)
      .getRawMany();

    const searchResult = searchList.map(
      (row) => plainToInstance(
        SearchDevlogLine,
        row,
        { excludeExtraneousValues: true, }
      )
    );
    return new SearchDevlogResDto(params.size, params.page, totalElements, totalPages, searchResult);
  }

}