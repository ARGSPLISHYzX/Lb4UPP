import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { User } from './User';
import { Warehouse } from './Warehouse';
import { InventoryItem } from './InventoryItem';

@Entity()
export class InventoryCheck {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'warehouse_id' })
  warehouseId: number;

  @Column({ name: 'started_by' })
  startedBy: number;

  @Column({ name: 'completed_by', nullable: true })
  completedBy?: number;

  @Column()
  status: string;

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ name: 'completed_at', type: 'timestamp', nullable: true })
  completedAt?: Date;

  @ManyToOne(() => Warehouse)
  warehouse: Warehouse;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'started_by' })
  startedByUser: User;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'completed_by' })
  completedByUser?: User;

  @OneToMany(() => InventoryItem, inventoryItem => inventoryItem.inventoryCheck)
  items: InventoryItem[];
}