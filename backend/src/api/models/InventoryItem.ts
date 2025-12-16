import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { InventoryCheck } from './InventoryCheck';
import { Product } from './Product';
import { Location } from './Location';
import { Ride } from './Ride'; // This represents the transport connection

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

  @Column({ name: 'ride_id', nullable: true })
  rideId?: number; // Reference to the associated ride (for transport-related inventory)

  @ManyToOne(() => InventoryCheck, inventoryCheck => inventoryCheck.items)
  inventoryCheck: InventoryCheck;

  @ManyToOne(() => Product)
  product: Product;

  @ManyToOne(() => Location)
  location: Location;

  @ManyToOne(() => Ride)
  @JoinColumn({ name: 'ride_id' })
  ride?: Ride; // Optional relationship to transport
}