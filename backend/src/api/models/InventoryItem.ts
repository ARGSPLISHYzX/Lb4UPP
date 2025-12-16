import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class InventoryItem {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'inventory_id' })
  inventoryId: number;

  @Column({ name: 'product_id' })
  productId: number;

  @Column({ name: 'location_id' })
  locationId: number;

  @Column({ name: 'quantity_system' })
  quantitySystem: number;

  @Column({ name: 'quantity_actual' })
  quantityActual: number;
}