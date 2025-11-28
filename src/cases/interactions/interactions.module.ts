import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InteractionsController } from './interactions.controller';
import { InteractionsService } from './interactions.service';
import { Favorite } from './entities/favorite.entity';
import { Review } from './entities/review.entity';
import { Customer } from '../customers/customer.entity';
import { Product } from '../produtcs/product.entity';
import { OrderItem } from '../orders/entities/order-item.entity';
import { SupabaseModule } from '../../lib/supabase/supabase.module';
import { CustomerModule } from '../customers/customer.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Favorite, Review, Customer, Product, OrderItem]),
    SupabaseModule,
    CustomerModule,
  ],
  controllers: [InteractionsController],
  providers: [InteractionsService],
  exports: [InteractionsService],
})
export class InteractionsModule {}
