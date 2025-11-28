import { Entity, ManyToOne, PrimaryGeneratedColumn, CreateDateColumn, Unique } from "typeorm";
import { Customer } from "../../customers/customer.entity";
import { Product } from "../../produtcs/product.entity";

@Entity('favorite')
@Unique(['customer', 'product'])
export class Favorite {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @ManyToOne(() => Customer, { onDelete: 'CASCADE' })
  customer: Customer;

  @ManyToOne(() => Product, { onDelete: 'CASCADE' })
  product: Product;

  @CreateDateColumn()
  createdAt: Date;
}
