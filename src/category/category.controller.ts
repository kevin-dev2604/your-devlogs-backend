import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { CategoryService } from "./category.service";
import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, UseGuards, ValidationPipe } from "@nestjs/common";
import { JwtAccessGuard } from "../auth/adapters/inbound/guards/jwt-access.guard";
import { GetUser } from "../common/decorators/user.decorator";
import { CategoryResponseDto } from "./dto/category-response.dto";
import { CategoryCreateDto } from "./dto/category-create.dto";
import { CategoryUpdateDto } from "./dto/category-update.dto";


@ApiTags('User Category Management API') // Swagger UI에서 그룹핑할 태그명
@ApiBearerAuth('access-token')
@Controller('category')
export class CategoryController {
  constructor(
    private readonly categoryService: CategoryService
  ) { }

  @Get('/trees')
  @UseGuards(JwtAccessGuard)
  @ApiOperation({ summary: 'Category Tree 조회', description: '유저의 Category Tree 목록을 조회합니다.' })
  @ApiResponse({ status: 200, description: '조회 성공' })
  @ApiResponse({ status: 401, description: '유효하지 않은 유저 토큰' })
  async getAllCategory(
    @GetUser() user: { userId: number }
  ): Promise<CategoryResponseDto[]> {
    return await this.categoryService.getAllCategoryTrees(user.userId);
  }

  @Get('/:id')
  @UseGuards(JwtAccessGuard)
  @ApiOperation({ summary: 'Category 단건 조회', description: '유저의 Category 한 건을 조회합니다.' })
  @ApiResponse({ status: 200, description: '조회 성공' })
  @ApiResponse({ status: 401, description: '유효하지 않은 유저 토큰' })
  @ApiResponse({ status: 403, description: '타 user의 category에 접근' })
  @ApiResponse({ status: 404, description: 'category 없음' })
  async getCategory(
    @GetUser() user: { userId: number },
    @Param('id', ParseIntPipe) categoryId: number
  ): Promise<CategoryResponseDto> {
    return await this.categoryService.getCategory(user.userId, categoryId);
  }

  @Post('/create')
  @UseGuards(JwtAccessGuard)
  @ApiOperation({ summary: 'Category 생성', description: '유저의 Category를 생성합니다.' })
  @ApiResponse({ status: 200, description: '성공' })
  @ApiResponse({ status: 401, description: '유효하지 않은 유저 토큰' })
  @ApiResponse({ status: 412, description: 'label 미입력' })
  async createCategory(
    @GetUser()
    user: { userId: number },
    @Body(new ValidationPipe({ transform: true, transformOptions: { enableImplicitConversion: true } }))
    createDto: CategoryCreateDto
  ): Promise<void> {
    await this.categoryService.createCategory(user.userId, createDto);
  }

  @Post('/modify')
  @UseGuards(JwtAccessGuard)
  @ApiOperation({ summary: 'Category 수정', description: '유저의 Category를 수정합니다.' })
  @ApiResponse({ status: 200, description: '성공' })
  @ApiResponse({ status: 401, description: '유효하지 않은 유저 토큰' })
  @ApiResponse({ status: 403, description: '타 user의 category에 접근' })
  @ApiResponse({ status: 404, description: 'category 없음' })
  @ApiResponse({ status: 412, description: '수정할 label 미입력' })
  async updateCategory(
    @GetUser() 
    user: { userId: number },
    @Body(new ValidationPipe({ transform: true, transformOptions: { enableImplicitConversion: true } }))
    updateDto: CategoryUpdateDto
  ): Promise<void> {
    await this.categoryService.updateCategory(user.userId, updateDto);
  }

  @Delete('/:id')
  @UseGuards(JwtAccessGuard)
  @ApiOperation({ summary: 'Category 삭제', description: '유저의 Category를 삭제합니다.' })
  @ApiResponse({ status: 200, description: '성공' })
  @ApiResponse({ status: 401, description: '유효하지 않은 유저 토큰' })
  @ApiResponse({ status: 403, description: '타 user의 category에 접근' })
  @ApiResponse({ status: 404, description: 'category 없음' })
  async deleteCategory(
    @GetUser() user: { userId: number },
    @Param('id', ParseIntPipe) categoryId: number
  ): Promise<void> {
    await this.categoryService.deleteCategory(user.userId, categoryId);
  }





}
