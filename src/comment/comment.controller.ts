import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, UseGuards, ValidationPipe } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiSecurity, ApiTags } from "@nestjs/swagger";
import { CommentService } from "./comment.service";
import { JwtAccessGuard } from "../auth/adapters/inbound/guards/jwt-access.guard";
import { GetUser } from "../common/decorators/user.decorator";
import { CommentCreateDto } from "./dto/comment-create.dto";
import { CommentUpdateDto } from "./dto/comment-update.dto";
import { Public } from "../common/decorators/public.decorator";
import { CommentResponseDto } from "./dto/comment-response.dto";

@ApiTags('Devlog comment Management API') // Swagger UI에서 그룹핑할 태그명
@Controller('comment')
export class CommentController {
  constructor(
    private readonly commentService: CommentService
  ) { }

  @Post('/create')
  @UseGuards(JwtAccessGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Comment 생성', description: 'devlog의 댓글을 생성합니다.' })
  @ApiResponse({ status: 200, description: '성공' })
  @ApiResponse({ status: 401, description: '유효하지 않은 유저 토큰' })
  async createComment(
    @GetUser() 
    user: { userId: number },
    @Body(new ValidationPipe({ transform: true, transformOptions: { enableImplicitConversion: true } }))
    createDto: CommentCreateDto
  ): Promise<void> {
    await this.commentService.createComment(user.userId, createDto);
  }

  @Post('/update')
  @UseGuards(JwtAccessGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Comment 수정', description: 'devlog의 댓글을 수정합니다.' })
  @ApiResponse({ status: 200, description: '성공' })
  @ApiResponse({ status: 401, description: '유효하지 않은 유저 토큰' })
  @ApiResponse({ status: 404, description: 'comment 없음' })
  async updateComment(
    @GetUser() 
    user: { userId: number },
    @Body(new ValidationPipe({ transform: true, transformOptions: { enableImplicitConversion: true } }))
    updateDto: CommentUpdateDto
  ): Promise<void> {
    await this.commentService.updateComment(user.userId, updateDto);
  }

  @Delete('/:id')
  @UseGuards(JwtAccessGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({ summary: 'Comment 삭제', description: 'devlog의 댓글을 삭제합니다.' })
  @ApiResponse({ status: 200, description: '성공' })
  @ApiResponse({ status: 401, description: '유효하지 않은 유저 토큰' })
  @ApiResponse({ status: 404, description: 'comment 없음' })
  async deleteComment(
    @GetUser() user: { userId: number },
    @Param('id', ParseIntPipe) commentId: number
  ): Promise<void> {
    await this.commentService.deleteComment(user.userId, commentId);
  }

  @Get('/:id')
  @Public()
  @ApiSecurity({}) // Swagger에서 인증 요구 표시 제거
  @ApiOperation({ summary: 'Comment 단건 조회', description: 'devlog의 댓글을 id로 조회합니다.' })
  @ApiResponse({ status: 200, description: '성공' })
  @ApiResponse({ status: 404, description: 'comment 없음' })
  async getComment(@Param('id', ParseIntPipe) commentId: number): Promise<CommentResponseDto> {
    return await this.commentService.findComment(commentId);
  }

  @Get('/devlog/:id')
  @Public()
  @ApiSecurity({}) // Swagger에서 인증 요구 표시 제거
  @ApiOperation({ summary: 'devlog의 Comment 전체 조회', description: 'devlog의 댓글을 전부 조회합니다.' })
  @ApiResponse({ status: 200, description: '성공' })
  async listDevlogComment(@Param('id', ParseIntPipe) devlogId: number): Promise<CommentResponseDto[]> {
    return await this.commentService.listComment(devlogId);
  }

}