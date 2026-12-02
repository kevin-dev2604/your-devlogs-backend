import { Injectable, NotFoundException, UnauthorizedException } from "@nestjs/common";
import { CommentRepository } from "./comment.repository";
import { CommentCreateDto } from "./dto/comment-create.dto";
import { CommentUpdateDto } from "./dto/comment-update.dto";
import { plainToInstance } from "class-transformer";
import { CommentResponseDto } from "./dto/comment-response.dto";
import { UserInfoEntity } from "../auth/adapters/outbound/orm/user-info-orm.entity";

@Injectable()
export class CommentService {
  constructor(
    private readonly commentRepository: CommentRepository
  ) { }

  async createComment(userId: number, createDto: CommentCreateDto) {
    const { devlogId, body } = createDto;
    await this.commentRepository.createComment(userId, devlogId, body);
  }

  async updateComment(userId: number, updateDto: CommentUpdateDto) {
    const { commentId, body } = updateDto;
    const comment = await this.commentRepository.findById(commentId);

    if (!comment) {
      throw new NotFoundException(`Comment ${commentId} is not found.`);
    } else if (comment.userId !== userId) {
      throw new UnauthorizedException(`Cannot update comment ${commentId}.`);
    }

    await this.commentRepository.updateComment(commentId, body);
  }

  async deleteComment(userId: number, commentId: number) {
    const comment = await this.commentRepository.findById(commentId);

    if (!comment) {
      throw new NotFoundException(`Comment ${commentId} is not found.`);
    } else if (comment.userId !== userId) {
      throw new UnauthorizedException(`Cannot update comment ${commentId}.`);
    }

    await this.commentRepository.deleteComment(commentId);
  }

  async findComment(commentId: number) {
    const comment = await this.commentRepository.findById(commentId);

    if (!comment) {
      throw new NotFoundException(`Comment ${commentId} is not found.`);
    }

    return plainToInstance(CommentResponseDto, { ...comment, ...comment.user }, {
      excludeExtraneousValues: true
    });
  }

  async listComment(devlogId: number) {
    const list = await this.commentRepository.findAllByDevlogId(devlogId);

    return list.map(
      (comment) => plainToInstance(
        CommentResponseDto,
        {
          commentId: comment.commentId,
          userId: comment.user.userId,
          username: comment.user.username,
          picture: comment.user.picture,
          body: comment.body,
          createdAt: comment.createdAt,
          updatedAt: comment.updatedAt,
        },
        { excludeExtraneousValues: true }
      )
    );
  }
}