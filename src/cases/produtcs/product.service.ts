import { Repository } from "typeorm";
import { Product } from "./product.entity";
import { InjectRepository } from "@nestjs/typeorm";
import { Injectable } from "@nestjs/common";
import { Category } from "../categories/category.entity";
import { SupabaseService } from "../../lib/supabase/supabase.service";

@Injectable()
export class ProductService {

  constructor(
    @InjectRepository(Product)
    private repository: Repository<Product>,
    private supabaseService: SupabaseService
  ) {}

  private getPublicUrl(path: string | null, fallbackUrl: string | null): string {
    const bucketUrl = process.env.VITE_BUCKET_URL || 'https://pnjksbrbikvoiqlkyutq.supabase.co/storage/v1/object/public/MaterShop';
    
    // Se tem um path válido, constrói a URL do Supabase
    if (path && path.trim()) {
      return `${bucketUrl}/${path}`;
    }
    
    // Senão, usa a URL que vem do banco
    if (fallbackUrl && fallbackUrl.trim()) {
      if (fallbackUrl.startsWith('http')) {
        return fallbackUrl;
      }
      // Se for relativa, constrói a URL completa com o bucket
      return `${bucketUrl}${fallbackUrl.startsWith('/') ? fallbackUrl : '/' + fallbackUrl}`;
    }
    
    // Placeholder genérico
    return `https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&q=80`;
  }

  private enrichPhotos(product: Product): Product {
    if (product.photos) {
      product.photos = product.photos.map(photo => ({
        ...photo,
        url: this.getPublicUrl(photo.path, photo.url),
      }));
    }
    return product;
  }

  findAll(category?: Category | null): Promise<Product[]> {
    if (!category) {
      return this.repository.find().then(products => 
        products.map(p => this.enrichPhotos(p))
      );
    } else {
      return this.repository.find({
        where: { category: category },
        relations: ['category'],
      }).then(products => 
        products.map(p => this.enrichPhotos(p))
      );
    }
  }

  async findById(id: string): Promise<Product | null> {
    const product = await this.repository.findOneBy({id: id});
    return product ? this.enrichPhotos(product) : null;
  }

  save(product: Product): Promise<Product> {
    return this.repository.save(product);
  }

  async remove(id: string): Promise<void> {
    await this.repository.delete(id);
  }

  async search(query: string): Promise<Product[]> {
    const products = await this.repository
      .createQueryBuilder('product')
      .where('product.name ILIKE :query', { query: `%${query}%` })
      .orWhere('product.description ILIKE :query', { query: `%${query}%` })
      .leftJoinAndSelect('product.category', 'category')
      .leftJoinAndSelect('product.brand', 'brand')
      .orderBy('product.name', 'ASC')
      .getMany();
    return products.map(p => this.enrichPhotos(p));
  }
}