import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CreateOrderDto } from './dtos/create-order.dto';
import { Customer } from '../customers/customer.entity';
import { Product } from '../produtcs/product.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private ordersRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemsRepository: Repository<OrderItem>,
    @InjectRepository(Customer)
    private customersRepository: Repository<Customer>,
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,
  ) {}

  async createOrder(customerId: string, createOrderDto: CreateOrderDto) {
    // Verificar se o cliente existe
    const customer = await this.customersRepository.findOne({
      where: { id: customerId },
    });

    if (!customer) {
      throw new NotFoundException('Cliente não encontrado');
    }

    // Validar e buscar produtos
    const products: Map<string, Product> = new Map();
    for (const item of createOrderDto.items) {
      const product = await this.productsRepository.findOne({
        where: { id: item.productId },
      });

      if (!product) {
        throw new NotFoundException(
          `Produto com ID ${item.productId} não encontrado`,
        );
      }

      products.set(item.productId, product);
    }

    // Criar o pedido
    const order = new Order();
    order.customer = customer;
    order.status = 'NEW';
    order.items = [];

    let total = 0;

    // Criar itens do pedido
    const orderItems: OrderItem[] = [];
    for (const item of createOrderDto.items) {
      const product = products.get(item.productId);
      
      if (!product) {
        throw new NotFoundException(
          `Produto com ID ${item.productId} não encontrado`,
        );
      }

      const orderItem = new OrderItem();
      orderItem.product = product;
      orderItem.quantity = item.quantity;
      orderItem.value = product.price;
      orderItem.order = order;

      orderItems.push(orderItem);
      total += product.price * item.quantity;
    }

    order.items = orderItems;
    order.total = total;
    order.shipping = 0; // Frete grátis

    // Salvar a ordem e os itens
    const savedOrder = await this.ordersRepository.save(order);

    return this.getOrder(savedOrder.id);
  }

  async getOrders(customerId: string) {
    const orders = await this.ordersRepository.find({
      where: { customer: { id: customerId } },
      relations: ['items', 'items.product', 'customer'],
      order: { createdAt: 'DESC' },
    });

    return orders.map((order) => this.formatOrder(order));
  }

  async getAllOrders() {
    const orders = await this.ordersRepository.find({
      relations: ['items', 'items.product', 'customer'],
      order: { createdAt: 'DESC' },
    });

    return orders.map((order) => this.formatOrderForAdmin(order));
  }

  async getOrder(orderId: string) {
    const order = await this.ordersRepository.findOne({
      where: { id: orderId },
      relations: ['items', 'items.product', 'customer'],
    });

    if (!order) {
      throw new NotFoundException('Pedido não encontrado');
    }

    return this.formatOrder(order);
  }

  async cancelOrder(orderId: string, customerId: string) {
    const order = await this.ordersRepository.findOne({
      where: { id: orderId },
      relations: ['customer'],
    });

    if (!order) {
      throw new NotFoundException('Pedido não encontrado');
    }

    if (order.customer.id !== customerId) {
      throw new BadRequestException('Acesso negado a este pedido');
    }

    if (order.status !== 'NEW') {
      throw new BadRequestException('Apenas pedidos novos podem ser cancelados');
    }

    order.status = 'CANCELADO';
    await this.ordersRepository.save(order);

    return this.getOrder(orderId);
  }

  async deliverOrder(orderId: string, customerId: string) {
    const order = await this.ordersRepository.findOne({
      where: { id: orderId },
      relations: ['customer'],
    });

    if (!order) {
      throw new NotFoundException('Pedido não encontrado');
    }

    if (order.customer.id !== customerId) {
      throw new BadRequestException('Acesso negado a este pedido');
    }

    order.status = 'DELIVERED';
    await this.ordersRepository.save(order);

    return this.getOrder(orderId);
  }

  async updateOrder(orderId: string, updateData: any) {
    const order = await this.ordersRepository.findOne({
      where: { id: orderId },
      relations: ['items', 'items.product', 'customer'],
    });

    if (!order) {
      throw new NotFoundException('Pedido não encontrado');
    }

    if (updateData.status) {
      order.status = this.mapStatusToBackend(updateData.status);
    }

    await this.ordersRepository.save(order);

    return this.formatOrderForAdmin(order);
  }

  private mapStatusToBackend(status: string): string {
    const statusMap: Record<string, string> = {
      pending: 'NEW',
      confirmed: 'INVOICED',
      shipped: 'SHIPPED',
      delivered: 'DELIVERED',
      cancelled: 'CANCELADO',
    };

    return statusMap[status] || 'NEW';
  }

  private formatOrderForAdmin(order: Order) {
    const totalPrice = Number(order.total) || 0;
    
    return {
      id: order.id,
      custumer: {
        id: order.customer.id,
        name: order.customer.name,
        email: order.customer.email,
      },
      status: this.formatStatus(order.status),
      total: Math.round(totalPrice * 100),
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt.toISOString(),
      items: order.items.map((item) => {
        const itemValue = Number(item.value) || 0;
        return {
          id: item.id,
          product: {
            id: item.product.id,
            name: item.product.name,
          },
          quantity: item.quantity,
          value: Math.round(itemValue * 100),
        };
      }),
    };
  }

  private formatOrder(order: Order) {
    const totalPrice = Number(order.total) || 0;
    
    return {
      id: order.id,
      customerId: order.customer.id,
      totalPrice: Math.round(totalPrice * 100), // Converter para centavos
      status: this.formatStatus(order.status),
      createdAt: order.createdAt.toISOString(),
      updatedAt: order.updatedAt.toISOString(),
      items: order.items.map((item) => {
        const itemValue = Number(item.value) || 0;
        return {
          id: item.id,
          productId: item.product.id,
          productName: item.product.name,
          quantity: item.quantity,
          price: Math.round(itemValue * 100), // Converter para centavos
          total: Math.round(itemValue * item.quantity * 100), // Converter para centavos
        };
      }),
    };
  }

  private formatStatus(
    status: string,
  ): 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled' {
    const statusMap: Record<string, 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled'> = {
      NEW: 'pending',
      SEPARATION: 'pending',
      INVOICED: 'confirmed',
      SHIPPED: 'shipped',
      DELIVERED: 'delivered',
      CANCELADO: 'cancelled',
      CANCELED: 'cancelled',
    };

    return statusMap[status] || 'pending';
  }
}
