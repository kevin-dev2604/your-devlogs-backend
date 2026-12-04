import { Controller, Get, Header, Param, ParseUUIDPipe, Query, ValidationPipe } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiSecurity, ApiTags } from "@nestjs/swagger";
import { DevlogUseCase } from "../../../ports/inbound/devlog.usecase";
import { SearchDevlogReqDto } from "../dto/search-devlog-req.dto";
import { SearchDevlogResDto } from "../dto/search-devlog-res.dto";
import { Public } from "../../../../common/decorators/public.decorator";
import { ReadDevlogResDto } from "../dto/read-devlog-res.dto";
import { TagKeywordCounts } from "../dto/tag-keyword-counts.dto";
import { OptionalAuth } from "../../../../common/decorators/optional-auth.decorator";
import { GetUser } from "../../../../common/decorators/user.decorator";

@ApiTags('Published Devlog Search API') // Swagger UI에서 그룹핑할 태그명
@Controller('devlog/public')
export class PublishedDevlogController {
  constructor(
    private readonly devlogUseCase: DevlogUseCase
  ) { }

  @Get('/search')
  @Public()
  @ApiSecurity({}) // Swagger에서 인증 요구 표시 제거
  @ApiOperation({ summary: '공개된 Devlog 검색', description: '공개된 Devlog 목록을 검색합니다.' })
  @ApiResponse({ status: 200, description: '조회 성공' })
  async searchPublicDevlog(
    @Query(new ValidationPipe({ transform: true, transformOptions: { enableImplicitConversion: true } }))
    searchDto: SearchDevlogReqDto
  ): Promise<SearchDevlogResDto> {
    return await this.devlogUseCase.searchDevlog(searchDto);
  }

  @Get('/:publicId')
  @OptionalAuth()
  @ApiSecurity({}) // Swagger에서 인증 요구 표시 제거
  @ApiOperation({ summary: '공개된 Devlog 조회', description: '공개된 Devlog를 id로 조회합니다.' })
  @ApiResponse({ status: 200, description: '조회 성공' })
  @ApiResponse({ status: 404, description: 'devlog 없음' })
  async readPublishedDevlog(
    @GetUser() user: { userId: number } | null,
    @Param('publicId', ParseUUIDPipe) publicId: string
  ): Promise<ReadDevlogResDto> {
    return await this.devlogUseCase.readPublicDevlog(publicId, user?.userId);
  }

  @Get('/:publicId/rss.xml')
  @Public()
  @ApiSecurity({}) // Swagger에서 인증 요구 표시 제거
  @Header('Content-Type', 'application/rss+xml; charset=utf-8')
  @Header('Cache-Control', 'public, max-age=3600')
  @ApiOperation({ summary: '공개된 Devlog의 RSS 피드 조회', description: '공개된 Devlog의 RSS 피드를 조회합니다.' })
  @ApiResponse({ status: 200, description: '조회 성공' })
  @ApiResponse({ status: 404, description: 'devlog 없음' })
  async rss(
    @Param('publicId', ParseUUIDPipe) publicId: string
  ): Promise<string> {
    return await this.devlogUseCase.feedDevlog(publicId);
  }

  @Get('/keywords/top10')
  @Public()
  @ApiSecurity({}) // Swagger에서 인증 요구 표시 제거
  @ApiOperation({ summary: 'Devlog 태그 Top 10 키워드 조회', description: '공개된 Devlog에 사용된 태그 중 가장 많이 사용된 Top 10 키워드 조회 목록을 검색합니다.' })
  @ApiResponse({ status: 200, description: '조회 성공' })
  async findTop10(): Promise<TagKeywordCounts[]> {
    return await this.devlogUseCase.getTop10();
  }
}