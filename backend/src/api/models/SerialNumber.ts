import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Batch } from './Batch';

@Entity()
export class SerialNumber {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'batch_id' })
  batchId: number;

  @Column()
  value: string;

  @ManyToOne(() => Batch, batch => batch.serialNumbers)
  batch: Batch;
}