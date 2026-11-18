import { Test, TestingModule } from '@nestjs/testing';
import { DevlogService } from '../../src/devlog/devlog.service';
import { DevlogRepositoryPort } from '../../src/devlog/ports/outbound/devlog-repository.port';
import { CreateDevlogReqDto } from '../../src/devlog/adapters/inbound/dto/create-devlog-req.dto';
import { UpdateDevlogReqDto } from '../../src/devlog/adapters/inbound/dto/update-devlog-req.dto';
import { NotFoundException, UnauthorizedException } from '@nestjs/common';
import { Devlog } from '../../src/devlog/domain/devlog.model';
import { DevlogKeywordCountPort } from '../../src/devlog/ports/outbound/devlog-store.port';

describe('DevlogService (단위 테스트)', () => {
  let service: DevlogService;
  let repositoryPort: DevlogRepositoryPort;
  let keywordCountPort: DevlogKeywordCountPort;

  // 1. 가짜 레포지토리 포트(Mock) 정의
  const mockDevlogRepositoryPort = {
    save: jest.fn(),
    delete: jest.fn(),
    findOne: jest.fn(),
    searchUserDevlog: jest.fn(),
    searchPublished: jest.fn(),
  }
  const mockDevlogKeywordCountPort = {
    plusKeywordCount: jest.fn(),
    minusKeywordCount: jest.fn(),
  }

  beforeEach(async () => {
    // 2. Nest.js 테스트 컨테이너 세팅
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DevlogService,
        {
          // 💡 인터페이스/추상클래스 토큰에 가짜 객체를 바인딩
          provide: DevlogRepositoryPort,
          useValue: mockDevlogRepositoryPort,
        },
        {
          // 💡 인터페이스/추상클래스 토큰에 가짜 객체를 바인딩
          provide: DevlogKeywordCountPort,
          useValue: mockDevlogKeywordCountPort,
        },
      ],
    }).compile();

    // 3. 테스트에 사용할 인스턴스 확보
    service = module.get<DevlogService>(DevlogService);
    repositoryPort = module.get<DevlogRepositoryPort>(DevlogRepositoryPort);
    keywordCountPort = module.get<DevlogKeywordCountPort>(DevlogKeywordCountPort);
  });

  // 매 테스트 종료 후 가짜 함수의 기록 초기화
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('Success: upon successful creation', async () => {
    // given (상황 설정)
    const devlogId = 1;
    const userId = 1;
    const title = "test devlog";
    const contents = "bla bla bla~";
    const categoryId = 1;
    const tags = ["your", "devlog"];

    repositoryPort.save = jest.fn().mockResolvedValue(devlogId);
    repositoryPort.findOne = jest.fn().mockResolvedValue({
      devlogId,
      userId,
      publicId: undefined,
      title,
      categoryId,
      subTitle: undefined,
      contents,
      tags,
      isPublished: false
    });

    // when (행위)
    const dto = new CreateDevlogReqDto(
      title,
      undefined,
      contents,
      categoryId,
      tags,
    );
    const result = await service.createDevlog(userId, dto);
    const devlog = await service.readDevlog(userId, result);

    // then (검증)
    expect(result).toEqual(devlogId);
    expect(devlog.isPublished).toBeFalsy();
    expect(devlog.publicId).toBeUndefined();

  });

  it('Fail: devlog update fails if user id is not owner of current devlog', async () => {
    // given (상황 설정)
    const devlogId = 1;
    const userId = 1;
    const title = "test devlog";
    const contents = "bla bla bla~";
    const categoryId = 1;
    const tags = ["your", "devlog"];

    repositoryPort.findOne = jest.fn().mockResolvedValue({
      devlogId,
      userId: 2,
      publicId: undefined,
      title,
      categoryId,
      subTitle: undefined,
      contents,
      tags,
      isPublished: false
    });
    repositoryPort.save = jest.fn().mockResolvedValue(devlogId);

    // when & then (행위 및 검증을 동시에 처리)
    const dto = new UpdateDevlogReqDto(
      devlogId,
      title,
      undefined,
      contents,
      categoryId,
      tags,
    );
    await expect(
      service.updateDevlog(userId, dto)
    ).rejects.toThrow(UnauthorizedException);

    // then (검증)
    expect(repositoryPort.save).not.toHaveBeenCalled();
  });

  it('Fail: devlog update fails if devlog does not exists', async () => {
    // given (상황 설정)
    const devlogId = 1;
    const userId = 1;
    const title = "test devlog";
    const contents = "bla bla bla~";
    const categoryId = 1;
    const tags = ["your", "devlog"];

    repositoryPort.findOne = jest.fn().mockResolvedValue(undefined);

    // when & then (행위 및 검증을 동시에 처리)
    const dto = new UpdateDevlogReqDto(
      devlogId,
      title,
      undefined,
      contents,
      categoryId,
      tags,
    );
    await expect(
      service.updateDevlog(userId, dto)
    ).rejects.toThrow(NotFoundException);

    // then (검증)
    expect(repositoryPort.save).not.toHaveBeenCalled();
  });

  it('Success: keyword counting is not called if devlog has no tag upon successful deletion', async () => {
    // given (상황 설정)
    const devlogId = 1;
    const userId = 1;
    const title = "test devlog";
    const contents = "bla bla bla~";
    const categoryId = 1;
    const tags = [];

    repositoryPort.findOne = jest.fn().mockResolvedValue({
      devlogId,
      userId,
      publicId: undefined,
      title,
      categoryId,
      subTitle: undefined,
      contents,
      tags,
      isPublished: false
    });

    // when (행위)
    const dto = new CreateDevlogReqDto(
      title,
      undefined,
      contents,
      categoryId,
      tags,
    );
    await service.deleteDevlog(userId, devlogId);

    // then (검증)
    expect(keywordCountPort.minusKeywordCount).not.toHaveBeenCalled();
  });

  it('Fail: devlog delete fails if user id is not owner of current devlog', async () => {
    // given (상황 설정)
    const devlogId = 1;
    const userId = 1;
    const title = "test devlog";
    const contents = "bla bla bla~";
    const categoryId = 1;
    const tags = ["your", "devlog"];

    repositoryPort.findOne = jest.fn().mockResolvedValue({
      devlogId,
      userId: 2,
      publicId: undefined,
      title,
      categoryId,
      subTitle: undefined,
      contents,
      tags,
      isPublished: false
    });
    repositoryPort.save = jest.fn().mockResolvedValue(devlogId);

    // when & then (행위 및 검증을 동시에 처리)
    await expect(
      service.deleteDevlog(userId, devlogId)
    ).rejects.toThrow(UnauthorizedException);

    // then (검증)
    expect(repositoryPort.save).not.toHaveBeenCalled();
  });

  it('Fail: devlog delete fails if devlog does not exists', async () => {
    // given (상황 설정)
    const devlogId = 1;
    const userId = 1;

    repositoryPort.findOne = jest.fn().mockResolvedValue(undefined);

    // when & then (행위 및 검증을 동시에 처리)
    await expect(
      service.deleteDevlog(userId, devlogId)
    ).rejects.toThrow(NotFoundException);

    // then (검증)
    expect(repositoryPort.save).not.toHaveBeenCalled();
  });

  it('Fail: a devlog read fails if user id is not owner of current devlog', async () => {
    // given (상황 설정)
    const devlogId = 1;
    const userId = 1;
    const title = "test devlog";
    const contents = "bla bla bla~";
    const categoryId = 1;
    const tags = ["your", "devlog"];

    repositoryPort.findOne = jest.fn().mockResolvedValue({
      devlogId,
      userId: 2,
      publicId: undefined,
      title,
      categoryId,
      subTitle: undefined,
      contents,
      tags,
      isPublished: false
    });

    // when & then (행위 및 검증을 동시에 처리)
    await expect(
      service.readDevlog(userId, devlogId)
    ).rejects.toThrow(NotFoundException);

    // then (검증)
    // expect(repositoryPort.save).not.toHaveBeenCalled();
  });

  it('Fail: a devlog read fails if devlog does not exists', async () => {
    // given (상황 설정)
    const devlogId = 1;
    const userId = 1;

    repositoryPort.findOne = jest.fn().mockResolvedValue(undefined);

    // when & then (행위 및 검증을 동시에 처리)
    await expect(
      service.readDevlog(userId, devlogId)
    ).rejects.toThrow(NotFoundException);

    // then (검증)
    // expect(repositoryPort.save).not.toHaveBeenCalled();
  });

  it('Fail: devlog publish fails if user id is not owner of current devlog', async () => {
    // given (상황 설정)
    const devlogId = 1;
    const userId = 1;
    const title = "test devlog";
    const contents = "bla bla bla~";
    const categoryId = 1;
    const tags = ["your", "devlog"];

    repositoryPort.findOne = jest.fn().mockResolvedValue({
      devlogId,
      userId: 2,
      publicId: undefined,
      title,
      categoryId,
      subTitle: undefined,
      contents,
      tags,
      isPublished: false
    });
    repositoryPort.save = jest.fn().mockResolvedValue(devlogId);

    // when & then (행위 및 검증을 동시에 처리)
    await expect(
      service.publishDevlog(userId, devlogId)
    ).rejects.toThrow(UnauthorizedException);

    // then (검증)
    expect(repositoryPort.save).not.toHaveBeenCalled();
  });

  it('Success: public id is shown upon successful publish', async () => {
    // given (상황 설정)
    const devlogId = 1;
    const userId = 1;
    const title = "test devlog";
    const contents = "bla bla bla~";
    const categoryId = 1;
    const tags = ["your", "devlog"];
    const publicId = "mock-public-id";

    repositoryPort.save = jest.fn().mockResolvedValue(devlogId);
    repositoryPort.findOne = jest.fn().mockResolvedValueOnce(
      new Devlog({
        devlogId,
        userId,
        publicId,
        title,
        categoryId,
        subTitle: undefined,
        contents,
        tags,
        isPublished: false
      })
    );

    // when (행위)
    await service.publishDevlog(userId, devlogId);
    repositoryPort.findOne = jest.fn().mockResolvedValueOnce(
      new Devlog({
        devlogId,
        userId,
        publicId,
        title,
        categoryId,
        subTitle: undefined,
        contents,
        tags,
        isPublished: true
      })
    );
    const devlog = await service.readDevlog(userId, devlogId);

    // then (검증)
    expect(devlog.isPublished).toBeTruthy();
    expect(devlog.publicId).toEqual(publicId);

  });

  it('Fail: a devlog publish fails if devlog does not exists', async () => {
    // given (상황 설정)
    const devlogId = 1;
    const userId = 1;

    repositoryPort.findOne = jest.fn().mockResolvedValue(undefined);

    // when & then (행위 및 검증을 동시에 처리)
    await expect(
      service.publishDevlog(userId, devlogId)
    ).rejects.toThrow(NotFoundException);

    // then (검증)
    expect(repositoryPort.save).not.toHaveBeenCalled();
  });

  it('Fail: devlog publish cancel fails if user id is not owner of current devlog', async () => {
    // given (상황 설정)
    const devlogId = 1;
    const userId = 1;
    const title = "test devlog";
    const contents = "bla bla bla~";
    const categoryId = 1;
    const tags = ["your", "devlog"];

    repositoryPort.findOne = jest.fn().mockResolvedValue({
      devlogId,
      userId: 2,
      publicId: undefined,
      title,
      categoryId,
      subTitle: undefined,
      contents,
      tags,
      isPublished: true
    });
    repositoryPort.save = jest.fn().mockResolvedValue(devlogId);

    // when & then (행위 및 검증을 동시에 처리)
    await expect(
      service.cancelDevlog(userId, devlogId)
    ).rejects.toThrow(UnauthorizedException);

    // then (검증)
    expect(repositoryPort.save).not.toHaveBeenCalled();
  });

  it('Fail: a devlog publish cancel fails if devlog does not exists', async () => {
    // given (상황 설정)
    const devlogId = 1;
    const userId = 1;

    repositoryPort.findOne = jest.fn().mockResolvedValue(undefined);

    // when & then (행위 및 검증을 동시에 처리)
    await expect(
      service.cancelDevlog(userId, devlogId)
    ).rejects.toThrow(NotFoundException);

    // then (검증)
    expect(repositoryPort.save).not.toHaveBeenCalled();
  });




  /*
  it('Success: ', async () => {
    // given (상황 설정)
    // when (행위)
    // then (검증)
  });

  it('Fail: ', async () => {
    // given (상황 설정)
    // when (행위)
    // then (검증)
  });

  it('Fail: ', async () => {
    // given (상황 설정)
    // when (행위)
    // then (검증)
  });
  */
})