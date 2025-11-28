import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { City } from "../cities/entities/city.entity";

@Entity('customer')
export class Customer {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({nullable: false, unique: true})
  supabase_uid: string;

  @Column({nullable: false})
  name: string;

  @Column({length: 250, nullable: true})
  address: string;

  @Column({length: 8, nullable: true})
  zipcode: string;

  @Column({length: 255, nullable: false, unique: true})
  email: string;

  @ManyToOne(() => City, {eager: true, nullable: true})
  city: City;
}