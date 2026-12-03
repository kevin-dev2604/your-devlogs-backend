import { Controller, FileTypeValidator, MaxFileSizeValidator, ParseFilePipe, Post, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from "@nestjs/swagger";
import { JwtAccessGuard } from "../../../auth/adapters/inbound/guards/jwt-access.guard";
import { MediaUseCase } from "../../ports/inbound/media.usecase";
import { GetUser } from "../../../common/decorators/user.decorator";

@ApiTags('이미지 등의 미디어 관련 API') // Swagger UI에서 그룹핑할 태그명
@Controller('media')
@UseGuards(JwtAccessGuard)
@ApiBearerAuth('access-token')
export class MediaController {
  constructor(
    private readonly mediaUseCase: MediaUseCase,
  ) { }

  @Post('image')
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: { file: { type: 'string', format: 'binary' } },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  async upload(
    @GetUser() user: { userId: number },
    @UploadedFile(
      new ParseFilePipe({
        validators: [
          new MaxFileSizeValidator({ maxSize: 10 * 1024 * 1024 }),
          new FileTypeValidator({ fileType: /^image\/(jpeg|png|webp|gif)$/ }),
        ]
      }),
    )
    file: Express.Multer.File,
  ) {
    return this.mediaUseCase.execute(file.buffer, file.mimetype);
  }
}