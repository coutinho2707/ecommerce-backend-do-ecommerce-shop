import { Body, Controller, Delete, Get, Headers, HttpCode, HttpException, HttpStatus, Param, ParseUUIDPipe, Post, Put, Query, UseInterceptors, UploadedFile } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import type { Express } from 'express';
import { Product } from "./product.entity";
import { ProductPhoto } from "./product-photo.entity";
import { ProductService } from "./product.service";
import { ProductPhotoService } from "./product-photo.service";
import { CategoryService } from "../categories/category.service";
import { validate as isUUID } from 'uuid';

@Controller('products')
export class ProductController {

  constructor(
    private readonly categoryService: CategoryService,
    private readonly service: ProductService,
    private readonly photoService: ProductPhotoService
  ) {}

  @Get('search')
  async search(@Headers('search') query?: string): Promise<Product[]> {
    if (!query || query.trim().length < 2) {
      throw new HttpException('Search query must have at least 2 characters', HttpStatus.BAD_REQUEST);
    }

    return this.service.search(query.trim());
  }

  @Get()
  async find(@Query('categoryId') categoryId: string): Promise<Product[]> {
    if (categoryId && isUUID(categoryId)) {
      const category = await this.categoryService.findById(categoryId);
      return this.service.findAll(category);
    }

    return this.service.findAll();
  }

  @Get(':id')
  async findById(@Param('id', ParseUUIDPipe) id: string): Promise<Product> {
    const found = await this.service.findById(id);

    if (!found) {
      throw new HttpException('Product not found', HttpStatus.NOT_FOUND);
    }

    return found;
  }
 
  @Post()
  create(@Body() product: Product) : Promise<Product> {
    return this.service.save(product);
  }

  @Put(':id')
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() product: Product): Promise<Product> {
    const found = await this.service.findById(id);

    if (!found) {
      throw new HttpException('Product not found', HttpStatus.NOT_FOUND);
    }

    product.id = id;

    return this.service.save(product);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    const found = await this.service.findById(id);

    if (!found) {
      throw new HttpException('Product not found', HttpStatus.NOT_FOUND);
    }

    return this.service.remove(id);
  }

  @Post(':id/photos')
  @UseInterceptors(FileInterceptor('file'))
  async uploadPhoto(
    @Param('id', ParseUUIDPipe) id: string,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<ProductPhoto> {
    if (!file) {
      throw new HttpException('No file provided', HttpStatus.BAD_REQUEST);
    }

    const product = await this.service.findById(id);
    if (!product) {
      throw new HttpException('Product not found', HttpStatus.NOT_FOUND);
    }

    return this.photoService.uploadPhoto(id, file);
  }

  @Delete('photos/:photoId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deletePhoto(@Param('photoId', ParseUUIDPipe) photoId: string): Promise<void> {
    return this.photoService.deletePhoto(photoId);
  }
}

