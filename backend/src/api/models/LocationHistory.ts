import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { Batch } from './Batch';
import { Location } from './Location';

@Entity()
export class LocationHistory {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'batch_id' })
  batchId: number;

  @Column({ name: 'from_location_id', nullable: true })
  fromLocationId?: number;

  @Column({ name: 'to_location_id' })
  toLocationId: number;

  @Column({ name: 'moved_at', type: 'timestamptz', nullable: false })
  movedAt: Date;

  @ManyToOne(() => Batch)
  @JoinColumn({ name: 'batch_id' })
  batch: Batch;

  @ManyToOne(() => Location)
  @JoinColumn({ name: 'from_location_id' })
  fromLocation?: Location;

  @ManyToOne(() => Location)
  @JoinColumn({ name: 'to_location_id' })
  toLocation: Location;
}