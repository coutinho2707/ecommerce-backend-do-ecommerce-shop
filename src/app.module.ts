import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CategoryModule } from './cases/categories/category.module';
import { BrandModule } from './cases/brands/brand.module';
import { CustomerModule } from './cases/customers/customer.module';
import { ConfigModule } from '@nestjs/config';
import { CityModule } from './cases/cities/city.module';
import { ProductModule } from './cases/produtcs/product.module';
import { AuthModule } from './cases/auth/auth.module';
import { OrdersModule } from './cases/orders/orders.module';
import { InteractionsModule } from './cases/interactions/interactions.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true
    }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_DATABASE,
      autoLoadEntities: true,
      synchronize: false
    }),
    CategoryModule,
    BrandModule,
    ProductModule,
    CityModule,
    CustomerModule,
    AuthModule,
    OrdersModule,
    InteractionsModule,
  ],
})
export class AppModule {}
