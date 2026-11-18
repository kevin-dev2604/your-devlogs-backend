import { Module } from '@nestjs/common';
import { CategoryService } from './category.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Category } from './category.entity';
import { CategoryRepository } from './category.repository';
import { AuthModule } from '../auth/auth.module';
import { CategoryController } from './category.controller';

@Module({
  imports: [
    AuthModule,

    // 💡 이 부분이 반드시 들어가 있어야 Nest.js가 (Domain의)Repository를 생성해 줍니다!
    TypeOrmModule.forFeature([Category]),
  ],
  controllers: [CategoryController],
  providers: [
    // =======================================================
    // 일반 레이어드 아키텍쳐를 따르는 모듈에서는 간단히 정의하여 사용
    // =======================================================
    CategoryRepository, CategoryService
  ],
  exports: [CategoryService]
})
export class CategoryModule { }
