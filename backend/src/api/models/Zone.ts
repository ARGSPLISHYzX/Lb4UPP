import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany } from 'typeorm';
import { Warehouse } from './Warehouse';
import { Location } from './Location';

@Entity()
export class Zone {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'warehouse_id' })
  warehouseId: number;

  @Column()
  name: string;

  @ManyToOne(() => Warehouse, warehouse => warehouse.zones)
  warehouse: Warehouse;

  @OneToMany(() => Location, location => location.zone)
  locations: Location[];
}