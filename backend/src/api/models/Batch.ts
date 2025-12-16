import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany } from 'typeorm';
import { Product } from './Product';
import { Warehouse } from './Warehouse';
import { Location } from './Location';
import { SerialNumber } from './SerialNumber';

@Entity()
export class Batch {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'product_id' })
  productId: number;

  @Column({ name: 'warehouse_id' })
  warehouseId: number;

  @Column({ name: 'location_id' })
  locationId: number;

  @Column()
  supplier: string;

  @Column({ name: 'production_date', type: 'date' })
  productionDate: Date;

  @Column({ name: 'expiry_date', type: 'date' })
  expiryDate: Date;

  @Column()
  quantity: number;

  @Column({ default: false })
  isExpired: boolean;

  @ManyToOne(() => Product, product => product.batches)
  product: Product;

  @ManyToOne(() => Warehouse)
  warehouse: Warehouse;

  @ManyToOne(() => Location)
  location: Location;

  @OneToMany(() => SerialNumber, serialNumber => serialNumber.batch)
  serialNumbers: SerialNumber[];
}