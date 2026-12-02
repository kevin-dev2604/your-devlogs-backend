import { Injectable } from "@nestjs/common";
import { DataSource, Repository } from "typeorm";
import { Comment } from "./comment.entity";

@Injectable()
export class CommentRepository extends Repository<Comment> {
  constructor(private dataSource: DataSource) {
    super(Comment, dataSource.createEntityManager());
  }

  async createComment(
    userId: number,
    devlogId: number,
    body?: string
  ) {
    const comment = await this.create({
      userId,
      devlogId,
      body
    });

    await this.save(comment);
  }

  async updateComment(
    commentId: number,
    body?: string
  ) {
    await this.update(commentId, { body });
  }

  async deleteComment(commentId: number) {
    await this.delete({ commentId });
  }

  async findById(commentId: number) {
    return await this.findOne({
      where: { commentId },
      relations: { devlog: false }
    });
  }

  async findAllByDevlogId(devlogId: number) {
    return await this.find({
      where: { devlogId },
      order: { createdAt: 'ASC' },
      relations: { devlog: false, user: true }
    })
  }
}