import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { OrdersAdminController } from './orders-admin.controller';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { Customer } from '../customers/customer.entity';
import { Product } from '../produtcs/product.entity';
import { SupabaseModule } from '../../lib/supabase/supabase.module';
import { CustomerModule } from '../customers/customer.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem, Customer, Product]),
    SupabaseModule,
    CustomerModule,
  ],
  providers: [OrdersService],
  controllers: [OrdersController, OrdersAdminController],
  exports: [OrdersService],
})
export class OrdersModule {}
