import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards, ValidationPipe } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiSecurity, ApiTags } from "@nestjs/swagger";
import { StorageUseCase } from "../../ports/inbound/storage.usecase";
import { JwtAccessGuard } from "../../../auth/adapters/inbound/guards/jwt-access.guard";
import { GetUser } from "../../../common/decorators/user.decorator";
import { UploadFileInfoDto } from "./dto/upload-file-info.dto";
import { UploadUrlInfo } from "../../ports/outbound/storage-repository.port";
import { Public } from "../../../common/decorators/public.decorator";

@ApiTags('파일첨부 관련 API') // Swagger UI에서 그룹핑할 태그명
@Controller('storage')
export class StorageController {
  constructor(
    private readonly storageUseCase: StorageUseCase
  ) { }

  @Post('file/uploadUrl')
  @UseGuards(JwtAccessGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: '파일 업로드 경로 요청', description: '파일 업로드를 위한 Presigned Url을 요청합니다.' })
  @ApiResponse({ status: 200, description: '성공' })
  @ApiResponse({ status: 401, description: '유효하지 않은 유저 토큰' })
  async uploadUrl(
    @GetUser() 
    user: { userId: number },
    @Body(new ValidationPipe({ transform: true, transformOptions: { enableImplicitConversion: true } }))
    uploadFileInfoDto: UploadFileInfoDto
  ): Promise<UploadUrlInfo> {
    const { path, fileSize } = uploadFileInfoDto;
    return this.storageUseCase.generateUploadUrl(user.userId, path, fileSize);
  }

  @Get('file/:fileId/downloadUrl')
  @Public()
  @ApiSecurity({}) // Swagger에서 인증 요구 표시 제거
  @ApiOperation({ summary: '파일 다운로드 경로 요청', description: '해당 파일의 다운로드를 위한 유효한 Presigned Url을 요청합니다.' })
  @ApiResponse({ status: 200, description: '성공' })
  @ApiResponse({ status: 401, description: '유효하지 않은 유저 토큰' })
  async downloadUrl(
    @Param('fileId', ParseIntPipe) fileId: number
  ) {
    return this.storageUseCase.generateDownloadUrl(fileId);
  }

}