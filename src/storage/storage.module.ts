import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { StorageController } from './adapters/inbound/storage.controller';
import { StorageRepositoryAdapter } from './adapters/outbound/storage-repository.adapter';
import { StorageRepositoryPort } from './ports/outbound/storage-repository.port';
import { StorageService } from './storage.service';
import { StorageUseCase } from './ports/inbound/storage.usecase';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FileUploadEntity } from './adapters/outbound/file-upload-orm.entity';
import { SupabaseModule } from '../common/infrastructure/supabase/supabase.module';
import { FileInfoRepositoryAdapter } from './adapters/outbound/file-info-repository.adapter';
import { FileInfoRepositoryPort } from './ports/outbound/file-info-repository.port';
import { MediaRepositoryAdapter } from './adapters/outbound/media-repository.adapter';
import { MediaRepositoryPort } from './ports/outbound/media-repository.port';
import { MediaService } from './media.service';
import { MediaUseCase } from './ports/inbound/media.usecase';
import { MediaController } from './adapters/inbound/media.controller';

@Module({
  imports: [
    AuthModule,
    SupabaseModule,

    // 💡 이 부분이 반드시 들어가 있어야 Nest.js가 (Domain의)Repository를 생성해 줍니다!
    TypeOrmModule.forFeature([FileUploadEntity]),
  ],
  controllers: [StorageController, MediaController],
  providers: [
    // =======================================================
    // 1. Outbound 영역 (Driven Port & Adapter)
    // =======================================================
    // [실체 인스턴스] 실제 DB를 찌르는 어댑터 클래스를 먼저 등록합니다.
    StorageRepositoryAdapter,
    // [상황 A/B 지원] 자식 포트 타입으로 주입받는 곳에 어댑터를 연결
    {
      provide: StorageRepositoryPort,
      useExisting: StorageRepositoryAdapter,
    },

    // [실체 인스턴스] 실제 DB를 찌르는 어댑터 클래스를 먼저 등록합니다.
    MediaRepositoryAdapter,
    // [상황 A/B 지원] 자식 포트 타입으로 주입받는 곳에 어댑터를 연결
    {
      provide: MediaRepositoryPort,
      useExisting: MediaRepositoryAdapter,
    },

    // [실체 인스턴스] 실제 DB를 찌르는 어댑터 클래스를 먼저 등록합니다.
    FileInfoRepositoryAdapter,
    // [상황 A/B 지원] 자식 포트 타입으로 주입받는 곳에 어댑터를 연결
    {
      provide: FileInfoRepositoryPort,
      useExisting: FileInfoRepositoryAdapter,
    },

    // =======================================================
    // 2. Inbound 영역 (Driving UseCase & Service)
    // =======================================================
    // [실체 인스턴스] 비즈니스 로직을 수행하는 서비스를 등록합니다.
    // 💡 이때 AuthService 내부 생성자에서 위에서 정의한 포트들을 안전하게 주입받습니다.
    StorageService,

    // [상황 A/B 지원] 자식 유즈케이스 타입으로 주입받는 곳에 서비스를 연결
    {
      provide: StorageUseCase,
      useExisting: StorageService,
    },

    // [실체 인스턴스] 비즈니스 로직을 수행하는 서비스를 등록합니다.
    // 💡 이때 AuthService 내부 생성자에서 위에서 정의한 포트들을 안전하게 주입받습니다.
    MediaService,

    // [상황 A/B 지원] 자식 유즈케이스 타입으로 주입받는 곳에 서비스를 연결
    {
      provide: MediaUseCase,
      useExisting: MediaService,
    },

    // [상황 B 지원] 공통/부모 유즈케이스 타입으로 주입받는 곳에도 '동일한' 서비스 인스턴스를 연결 (지금은 미사용)
  ],
  exports: [FileInfoRepositoryPort]
})
export class StorageModule { }
