import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  Request,
  UnauthorizedException,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dtos/create-order.dto';
import { SupabaseService } from '../../lib/supabase/supabase.service';
import { CustomerService } from '../customers/customer.service';

@Controller('orders')
export class OrdersController {
  constructor(
    private ordersService: OrdersService,
    private supabaseService: SupabaseService,
    private customerService: CustomerService,
  ) {}

  private async validateAndGetCustomerId(req: any): Promise<string> {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedException('Missing authorization header');
    }

    const token = authHeader.replace('Bearer ', '');

    try {
      const { data, error } = await this.supabaseService.verifyToken(token);

      if (error || !data.user) {
        throw new UnauthorizedException('Invalid token');
      }

      const customer = await this.customerService.findBySupabaseUid(
        data.user.id,
      );

      if (!customer) {
        throw new UnauthorizedException('Customer not found');
      }

      return customer.id;
    } catch (err) {
      throw new UnauthorizedException(
        err instanceof Error ? err.message : 'Authentication failed',
      );
    }
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createOrder(@Request() req, @Body() createOrderDto: CreateOrderDto) {
    const customerId = await this.validateAndGetCustomerId(req);
    return this.ordersService.createOrder(customerId, createOrderDto);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async getOrders(@Request() req) {
    const customerId = await this.validateAndGetCustomerId(req);
    return this.ordersService.getOrders(customerId);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async getOrder(@Param('id') id: string, @Request() req) {
    const customerId = await this.validateAndGetCustomerId(req);
    const order = await this.ordersService.getOrder(id);
    
    // Verificar se o pedido pertence ao cliente
    if (order.customerId !== customerId) {
      throw new UnauthorizedException('Access denied to this order');
    }

    return order;
  }

  @Post(':id/cancel')
  @HttpCode(HttpStatus.OK)
  async cancelOrder(@Param('id') id: string, @Request() req) {
    const customerId = await this.validateAndGetCustomerId(req);
    return this.ordersService.cancelOrder(id, customerId);
  }

  @Post(':id/deliver')
  @HttpCode(HttpStatus.OK)
  async deliverOrder(@Param('id') id: string, @Request() req) {
    const customerId = await this.validateAndGetCustomerId(req);
    return this.ordersService.deliverOrder(id, customerId);
  }
}
