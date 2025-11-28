import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { Product } from "./product.entity";
import { ProductPhoto } from "./product-photo.entity";
import { ProductService } from "./product.service";
import { ProductPhotoService } from "./product-photo.service";
import { ProductController } from "./product.controller";
import { CategoryModule } from "../categories/category.module";
import { SupabaseModule } from "../../lib/supabase/supabase.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Product, ProductPhoto]),
    CategoryModule,
    SupabaseModule
  ],
  providers: [ProductService, ProductPhotoService],
  controllers: [ProductController]
})
export class ProductModule {}