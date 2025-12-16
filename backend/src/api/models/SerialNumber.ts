import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()
export class SerialNumber {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'batch_id' })
  batchId: number;

  @Column()
  value: string;
}