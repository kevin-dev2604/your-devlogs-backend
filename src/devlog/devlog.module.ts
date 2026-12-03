import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DevlogService } from './devlog.service';
import { DevlogUseCase } from './ports/inbound/devlog.usecase';
import { DevlogRepositoryPort } from './ports/outbound/devlog-repository.port';
import { DevlogRepositoryAdapter } from './adapters/outbound/persistence/devlog-repository.adapter';
import { DevlogEntity } from './adapters/outbound/persistence/devlog.entity';
import { RedisModule } from '../common/infrastructure/redis/redis.module';
import { DevlogStoreAdapter } from './adapters/outbound/store/devlog-store.adapter';
import { DevlogStorePort } from './ports/outbound/devlog-store.port';
import { DevlogUserController } from './adapters/inbound/web/devlog-user.controller';
import { PublishedDevlogController } from './adapters/inbound/web/devlog-public.controller';
import { DevlogScheduler } from './adapters/inbound/scheduler/devlog.scheduler';
import { DevlogSchedulingUseCase } from './ports/inbound/devlog-scheduling.usecase';
import { DevlogSchedulingService } from './devlog-scheduling.service';
import { DevlogTagEntity } from './adapters/outbound/persistence/devlog-tag.entity';
import { DevlogFileEntity } from './adapters/outbound/persistence/devlog-file.entity';
import { CommentModule } from '../comment/comment.module';
import { StorageModule } from '../storage/storage.module';
import { DevlogDashboardController } from './adapters/inbound/web/devlog-dashboard.controller';
import { DevlogDashboardService } from './devlog-dashboard.service';
import { DevlogDashboardUseCase } from './ports/inbound/devlog-dashboard.usecase';

@Module({
  imports: [
    AuthModule,
    RedisModule,
    // 💡 이 부분이 반드시 들어가 있어야 Nest.js가 (Domain의)Repository를 생성해 줍니다!
    TypeOrmModule.forFeature([DevlogEntity, DevlogTagEntity, DevlogFileEntity]),
    CommentModule,
    StorageModule,
  ],
  controllers: [DevlogDashboardController, DevlogUserController, PublishedDevlogController,],
  providers: [
    // =======================================================
    // 1. Outbound 영역 (Driven Port & Adapter)
    // =======================================================
    // [실체 인스턴스] 실제 DB를 찌르는 어댑터 클래스를 먼저 등록합니다.
    DevlogRepositoryAdapter,
    // [상황 A/B 지원] 자식 포트 타입으로 주입받는 곳에 어댑터를 연결
    {
      provide: DevlogRepositoryPort,
      useExisting: DevlogRepositoryAdapter,
    },
    // [실체 인스턴스] 실제 DB를 찌르는 어댑터 클래스를 먼저 등록합니다.
    DevlogStoreAdapter,
    // [상황 A/B 지원] 자식 포트 타입으로 주입받는 곳에 어댑터를 연결
    {
      provide: DevlogStorePort,
      useExisting: DevlogStoreAdapter,
    },

    // =======================================================
    // 2. Inbound 영역 (Driving UseCase & Service)
    // =======================================================
    // [실체 인스턴스] 비즈니스 로직을 수행하는 서비스를 등록합니다.
    // 💡 이때 AuthService 내부 생성자에서 위에서 정의한 포트들을 안전하게 주입받습니다.
    DevlogService,

    // [상황 A/B 지원] 자식 유즈케이스 타입으로 주입받는 곳에 서비스를 연결
    {
      provide: DevlogUseCase,
      useExisting: DevlogService,
    },

    // [실체 인스턴스] 비즈니스 로직을 수행하는 서비스를 등록합니다.
    // 💡 이때 AuthService 내부 생성자에서 위에서 정의한 포트들을 안전하게 주입받습니다.
    DevlogSchedulingService,

    // [상황 A/B 지원] 자식 유즈케이스 타입으로 주입받는 곳에 서비스를 연결
    {
      provide: DevlogSchedulingUseCase,
      useExisting: DevlogSchedulingService,
    },

    // [실체 인스턴스] 비즈니스 로직을 수행하는 서비스를 등록합니다.
    // 💡 이때 AuthService 내부 생성자에서 위에서 정의한 포트들을 안전하게 주입받습니다.
    DevlogDashboardService,

    // [상황 A/B 지원] 자식 유즈케이스 타입으로 주입받는 곳에 서비스를 연결
    {
      provide: DevlogDashboardUseCase,
      useExisting: DevlogDashboardService,
    },
    // [상황 B 지원] 공통/부모 유즈케이스 타입으로 주입받는 곳에도 '동일한' 서비스 인스턴스를 연결 (지금은 미사용)

    // =======================================================
    // 0. Scheduling 영역 (Schedulers)
    // =======================================================
    DevlogScheduler,
  ],
  exports: []
})
export class DevlogModule { }
