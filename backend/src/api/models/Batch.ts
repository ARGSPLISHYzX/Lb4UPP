import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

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
}