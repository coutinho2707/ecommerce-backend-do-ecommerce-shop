import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import type { Express } from 'express';
import { ProductPhoto } from './product-photo.entity';
import { SupabaseService } from '../../lib/supabase/supabase.service';
import { Product } from './product.entity';

@Injectable()
export class ProductPhotoService {
  constructor(
    @InjectRepository(ProductPhoto)
    private repository: Repository<ProductPhoto>,
    private supabaseService: SupabaseService,
  ) {}

  async uploadPhoto(productId: string, file: Express.Multer.File): Promise<ProductPhoto> {
    const supabase = this.supabaseService.getClient();
    
    // Gera um nome único para o arquivo
    const fileName = `${productId}/${Date.now()}-${file.originalname}`;
    
    // Upload para Supabase Storage
    const { data, error } = await supabase.storage
      .from('products')
      .upload(fileName, file.buffer, {
        contentType: file.mimetype,
      });

    if (error) {
      throw new Error(`Erro ao fazer upload: ${error.message}`);
    }

    // Cria a URL pública
    const { data: publicUrl } = supabase.storage
      .from('products')
      .getPublicUrl(fileName);

    // Salva no banco de dados
    const photo = this.repository.create({
      path: fileName,
      url: publicUrl.publicUrl,
      product: { id: productId } as Product,
    });

    return this.repository.save(photo);
  }

  async deletePhoto(photoId: string): Promise<void> {
    const photo = await this.repository.findOne({ where: { id: photoId } });
    
    if (photo) {
      const supabase = this.supabaseService.getClient();
      
      // Delete do Supabase Storage
      await supabase.storage.from('products').remove([photo.path]);
      
      // Delete do banco de dados
      await this.repository.delete(photoId);
    }
  }

  async getByProductId(productId: string): Promise<ProductPhoto[]> {
    return this.repository.find({
      where: { product: { id: productId } },
    });
  }
}
