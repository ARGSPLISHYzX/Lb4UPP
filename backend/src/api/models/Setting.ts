import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class Setting {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ unique: true })
  key: string;

  @Column({ type: 'text', nullable: true })
  value?: string;

  @Column({ type: 'text', nullable: true })
  description?: string;

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ name: 'updated_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @Column({ 
    name: 'inventory_tolerance', 
    type: 'decimal', 
    precision: 5, 
    scale: 4, 
    nullable: true,
    default: 0.05
  })
  inventoryTolerance?: number;

  @Column({ 
    name: 'low_stock_threshold', 
    type: 'integer', 
    nullable: true,
    default: 10
  })
  lowStockThreshold?: number;
}