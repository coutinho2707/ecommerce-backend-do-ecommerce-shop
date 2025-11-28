import {
  Controller,
  Get,
  Put,
  Param,
  HttpCode,
  HttpStatus,
  Body,
} from '@nestjs/common';
import { OrdersService } from './orders.service';

@Controller('admin/orders')
export class OrdersAdminController {
  constructor(private ordersService: OrdersService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  async getAllOrders() {
    return this.ordersService.getAllOrders();
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async getOrder(@Param('id') id: string) {
    return this.ordersService.getOrder(id);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async updateOrder(@Param('id') id: string, @Body() updateData: any) {
    return this.ordersService.updateOrder(id, updateData);
  }
}
