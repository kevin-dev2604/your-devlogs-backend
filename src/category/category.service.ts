import { Injectable, NotAcceptableException, NotFoundException } from "@nestjs/common";
import { CategoryCreateDto } from "./dto/category-create.dto";
import { CategoryUpdateDto } from "./dto/category-update.dto";
import { CategoryResponseDto } from "./dto/category-response.dto";
import { plainToInstance } from "class-transformer";
import { CategoryRepository } from "./category.repository";
import { Category } from "./category.entity";

@Injectable()
export class CategoryService {
  constructor(
    private readonly categoryRepository: CategoryRepository,
  ) { }

  async createCategory(userId: number, categoryCreateDto: CategoryCreateDto): Promise<void> {
    const { parentCategoryId, label, depth, isUse } = categoryCreateDto;

    let parent: Category | null = null;
    if (parentCategoryId) {
      parent = await this.categoryRepository.findById(parentCategoryId!);

      if (!parent) {
        console.log('not found parent');
        throw new NotFoundException(`Parent Category with id ${parentCategoryId} is not found`);
      }
    }

    await this.categoryRepository.createCategory(
      userId,
      label,
      depth,
      isUse,
      parent ?? undefined,
    );
  }

  async updateCategory(userId: number, categoryUpdateDto: CategoryUpdateDto): Promise<void> {
    const { categoryId, parentCategoryId, label, depth, isUse } = categoryUpdateDto;
    const category = await this.categoryRepository.findById(categoryId);

    if (!category) {
      throw new NotFoundException(`Category with id ${categoryId} is not found`);
    } else if (userId !== category.userId) {
      throw new NotAcceptableException(`User ${userId} is not a owner of category with id ${categoryId}`);
    }

    let parent: Category | null = null;
    if (parentCategoryId) {
      parent = await this.categoryRepository.findById(parentCategoryId!);

      if (!parent) {
        throw new NotFoundException(`Parent Category with id ${parentCategoryId} is not found`);
      }
    }

    await this.categoryRepository.updateCategory(
      categoryId,
      label,
      depth,
      isUse,
      parent ?? undefined,
    );
  }

  async deleteCategory(userId: number, categoryId: number): Promise<void> {
    const category = await this.categoryRepository.findById(categoryId);

    if (!category) {
      throw new NotFoundException(`Category with id ${categoryId} is not found`);
    } else if (userId !== category.userId) {
      throw new NotAcceptableException(`Category with id ${categoryId} is not owned by user ${userId}`);
    } // 사용중인지 체크하는 조건 추가해야 함

    await this.categoryRepository.deleteCategory(categoryId);
  }

  async getCategory(userId: number, categoryId: number): Promise<CategoryResponseDto> {
    const category = await this.categoryRepository.findById(categoryId);

    if (!category) {
      throw new NotFoundException(`Category with id ${categoryId} is not found`);
    } else if (userId !== category.userId) {
      throw new NotAcceptableException(`Category with id ${categoryId} is not owned by user ${userId}`);
    }

    const result = plainToInstance(CategoryResponseDto, category, {
      excludeExtraneousValues: true, // @Expose() 데코레이터가 있는 필드만 포함
    });

    return result;
  }

  async getAllCategoryTrees(userId: number): Promise<CategoryResponseDto[]> {
    const categoryTreeList = await this.categoryRepository.findCatgoryTree(userId);

    return categoryTreeList.map(
      (category) => plainToInstance(CategoryResponseDto, category, {
        excludeExtraneousValues: true, // @Expose() 데코레이터가 있는 필드만 포함
      })
    );
  }

}