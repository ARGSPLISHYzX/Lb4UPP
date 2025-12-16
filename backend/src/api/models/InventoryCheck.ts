import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany } from 'typeorm';
import { Warehouse } from './Warehouse';
import { User } from './User';
import { InventoryItem } from './InventoryItem';

@Entity()
export class InventoryCheck {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'warehouse_id' })
  warehouseId: number;

  @Column({ name: 'started_by' })
  startedBy: number;

  @Column({ name: 'completed_by' })
  completedBy: number;

  @Column()
  status: string;

  @Column({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @Column({ name: 'completed_at', type: 'timestamp', nullable: true })
  completedAt: Date;

  @ManyToOne(() => Warehouse)
  warehouse: Warehouse;

  @ManyToOne(() => User)
  startedByUser: User;

  @ManyToOne(() => User)
  completedByUser: User;

  @OneToMany(() => InventoryItem, inventoryItem => inventoryItem.inventoryCheck)
  items: InventoryItem[];
}