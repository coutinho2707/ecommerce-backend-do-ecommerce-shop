import { Entity, ManyToOne, PrimaryGeneratedColumn, CreateDateColumn, Column } from "typeorm";
import { Customer } from "../../customers/customer.entity";
import { Product } from "../../produtcs/product.entity";
import { OrderItem } from "../../orders/entities/order-item.entity";

@Entity('review')
export class Review {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Customer, { onDelete: 'CASCADE' })
  customer: Customer;

  @ManyToOne(() => Product, { onDelete: 'CASCADE' })
  product: Product;

  @ManyToOne(() => OrderItem, { onDelete: 'CASCADE' })
  orderItem: OrderItem;

  @Column('int')
  rating: number;

  @Column('text', { nullable: true })
  comment?: string | null;

  @CreateDateColumn()
  createdAt: Date;
}
