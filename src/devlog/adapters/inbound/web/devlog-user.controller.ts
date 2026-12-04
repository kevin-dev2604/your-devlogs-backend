import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Query, UseGuards, ValidationPipe } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { DevlogUseCase } from "../../../ports/inbound/devlog.usecase";
import { JwtAccessGuard } from "../../../../auth/adapters/inbound/guards/jwt-access.guard";
import { GetUser } from "../../../../common/decorators/user.decorator";
import { SearchDevlogReqDto } from "../dto/search-devlog-req.dto";
import { SearchDevlogResDto } from "../dto/search-devlog-res.dto";
import { CreateDevlogReqDto } from "../dto/create-devlog-req.dto";
import { UpdateDevlogReqDto } from "../dto/update-devlog-req.dto";
import { ReadDevlogResDto } from "../dto/read-devlog-res.dto";

@ApiTags('Devlog Management API') // Swagger UI에서 그룹핑할 태그명
@ApiBearerAuth('access-token')
@Controller('devlog')
export class DevlogUserController {
  constructor(
    private readonly devlogUseCase: DevlogUseCase
  ) { }

  @Get('search/mine')
  @UseGuards(JwtAccessGuard)
  @ApiOperation({ summary: '유저 Devlog 검색', description: '유저의 Devlog 목록을 검색합니다.' })
  @ApiResponse({ status: 200, description: '조회 성공' })
  @ApiResponse({ status: 401, description: '유효하지 않은 유저 토큰' })
  async searchUserDevlog(
    @GetUser()
    user: { userId: number },
    @Query(new ValidationPipe({ transform: true, transformOptions: { enableImplicitConversion: true } })) 
    searchDto: SearchDevlogReqDto
  ): Promise<SearchDevlogResDto> {
    return await this.devlogUseCase.searchDevlog(searchDto, user.userId!);
  }

  @Get('/:devlogId')
  @UseGuards(JwtAccessGuard)
  @ApiOperation({ summary: '유저 Devlog 조회', description: '유저의 Devlog를 조회합니다.' })
  @ApiResponse({ status: 200, description: '조회 성공' })
  @ApiResponse({ status: 404, description: 'devlog 없음' })
  async readDevlog(
    @GetUser() user: { userId: number },
    @Param('devlogId', ParseIntPipe) devlogId: number
  ): Promise<ReadDevlogResDto> {
    return await this.devlogUseCase.readDevlog(devlogId, user.userId!);
  }

  @Post('/create')
  @UseGuards(JwtAccessGuard)
  @ApiOperation({ summary: 'Devlog 생성', description: '유저가 Devlog를 생성합니다.' })
  @ApiResponse({ status: 200, description: '성공' })
  @ApiResponse({ status: 401, description: '유효하지 않은 유저 토큰' })
  async createDevlog(
    @GetUser()
    user: { userId: number },
    @Body(new ValidationPipe({ transform: true, transformOptions: { enableImplicitConversion: true } }))
    createDto: CreateDevlogReqDto
  ): Promise<number> {
    return await this.devlogUseCase.createDevlog(user.userId, createDto);
  }

  @Post('/:devlogId/update')
  @UseGuards(JwtAccessGuard)
  @ApiOperation({ summary: 'Devlog 수정', description: '유저가 Devlog를 수정합니다.' })
  @ApiResponse({ status: 200, description: '성공' })
  @ApiResponse({ status: 401, description: '유효하지 않은 유저 토큰' })
  @ApiResponse({ status: 403, description: '타 user의 devlog에 접근' })
  @ApiResponse({ status: 404, description: 'devlog 없음' })
  async updateDevlog(
    @GetUser() 
    user: { userId: number },
    @Param('devlogId', ParseIntPipe) 
    devlogId: number,
    @Body(new ValidationPipe({ transform: true, transformOptions: { enableImplicitConversion: true } }))
    updateDto: UpdateDevlogReqDto
  ): Promise<void> {
    await this.devlogUseCase.updateDevlog(user.userId, devlogId, updateDto);
  }

  @Delete('/:devlogId/delete')
  @UseGuards(JwtAccessGuard)
  @ApiOperation({ summary: 'Devlog 삭제', description: '유저가 Devlog를 삭제합니다.' })
  @ApiResponse({ status: 200, description: '성공' })
  @ApiResponse({ status: 401, description: '유효하지 않은 유저 토큰' })
  @ApiResponse({ status: 403, description: '타 user의 devlog에 접근' })
  @ApiResponse({ status: 404, description: 'devlog 없음' })
  @ApiResponse({ status: 409, description: '공개된 devlog를 삭제' })
  async deleteDevlog(
    @GetUser() user: { userId: number },
    @Param('devlogId', ParseIntPipe) devlogId: number
  ): Promise<void> {
    await this.devlogUseCase.deleteDevlog(user.userId, devlogId);
  }

  @Post('/:devlogId/publish')
  @UseGuards(JwtAccessGuard)
  @ApiOperation({ summary: 'Devlog 발행', description: '유저가 Devlog를 공개합니다.' })
  @ApiResponse({ status: 200, description: '성공' })
  @ApiResponse({ status: 401, description: '유효하지 않은 유저 토큰' })
  @ApiResponse({ status: 403, description: '타 user의 devlog에 접근' })
  @ApiResponse({ status: 404, description: 'devlog 없음' })
  @ApiResponse({ status: 412, description: '이미 발행된 devlog' })
  async publishDevlog(
    @GetUser() user: { userId: number },
    @Param('devlogId', ParseIntPipe) devlogId: number
  ): Promise<void> {
    await this.devlogUseCase.publishDevlog(user.userId, devlogId);
  }

  @Post('/:devlogId/cancel')
  @UseGuards(JwtAccessGuard)
  @ApiOperation({ summary: 'Devlog 발행 취소', description: '유저가 Devlog를 비공개합니다.' })
  @ApiResponse({ status: 200, description: '성공' })
  @ApiResponse({ status: 401, description: '유효하지 않은 유저 토큰' })
  @ApiResponse({ status: 403, description: '타 user의 devlog에 접근' })
  @ApiResponse({ status: 404, description: 'devlog 없음' })
  @ApiResponse({ status: 412, description: '발행되지 않은 devlog' })
  async cancelDevlog(
    @GetUser() user: { userId: number },
    @Param('devlogId', ParseIntPipe) devlogId: number
  ): Promise<void> {
    await this.devlogUseCase.cancelDevlog(user.userId, devlogId);
  }

}