import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Zone } from './Zone';

@Entity()
export class Location {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'zone_id' })
  zoneId: number;

  @Column()
  code: string;

  @Column()
  type: string;

  @ManyToOne(() => Zone, zone => zone.locations)
  zone: Zone;
}