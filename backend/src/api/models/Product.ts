import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Batch } from './Batch';

@Entity()
export class Product {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column()
  sku: string;

  @Column()
  name: string;

  @Column()
  category: string;

  @OneToMany(() => Batch, batch => batch.product)
  batches: Batch[];
}