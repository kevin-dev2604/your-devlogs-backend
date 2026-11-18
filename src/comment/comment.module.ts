import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Comment } from './comment.entity';
import { CommentController } from './comment.controller';
import { CommentRepository } from './comment.repository';
import { CommentService } from './comment.service';

@Module({
  imports: [
    AuthModule,

    // 💡 이 부분이 반드시 들어가 있어야 Nest.js가 (Domain의)Repository를 생성해 줍니다!
    TypeOrmModule.forFeature([Comment]),
  ],
  controllers: [CommentController],
  providers: [
    // =======================================================
    // 일반 레이어드 아키텍쳐를 따르는 모듈에서는 간단히 정의하여 사용
    // =======================================================
    CommentRepository, CommentService
  ],
  exports: [CommentService]
})
export class CommentModule { }
