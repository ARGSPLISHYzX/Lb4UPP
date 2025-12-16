import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { InventoryCheck } from './InventoryCheck';
import { Product } from './Product';
import { Location } from './Location';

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

  @ManyToOne(() => InventoryCheck, inventoryCheck => inventoryCheck.items)
  inventoryCheck: InventoryCheck;

  @ManyToOne(() => Product)
  product: Product;

  @ManyToOne(() => Location)
  location: Location;
}