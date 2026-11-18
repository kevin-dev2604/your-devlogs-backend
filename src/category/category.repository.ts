import { Injectable } from "@nestjs/common";
import { Category } from "./category.entity";
import { DataSource, IsNull, Repository } from "typeorm";


@Injectable()
export class CategoryRepository extends Repository<Category> {
  constructor(private dataSource: DataSource) {
    super(Category, dataSource.createEntityManager())
  }

  async createCategory(
    userId: number,
    label: string,
    depth?: number,
    isUse?: boolean,
    parent?: Category,
  ) {
    const category = await this.create({
      userId,
      label,
      depth,
      isUse,
      parent
    });

    const { categoryId } = await this.save(category);
    await this.updateSortPath(categoryId);
  }

  async updateCategory(
    categoryId: number,
    label: string,
    depth?: number,
    isUse?: boolean,
    parent?: Category,
  ) {
    await this.update(categoryId, {
      label,
      depth,
      isUse,
      parent
    })
    await this.updateSortPath(categoryId);
  }

  async updateSortPath(categoryId: number) {
    let node = await this.findById(categoryId);
    let sortPath: string = "";

    while (!!node) {
      sortPath = `${node.categoryId}.${sortPath}`;

      if (node.parent) {
        node = await this.findById(node.parentCategoryId!);
      } else {
        node = null;
      }
    }

    await this.update(categoryId, {
      sortPath
    });
  }

  async deleteCategory(categoryId: number) {
    await this.delete({ categoryId });
  }

  async findById(categoryId: number) {
    return await this.findOne({
      where: { categoryId },
      relations: { parent: true }
    })
  }

  async findCatgoryTree(userId: number): Promise<Category[]> {
    return await this.find({
      where: {
        userId
      },
      order: {
        sortPath: "ASC"
      }
    });
  }
}