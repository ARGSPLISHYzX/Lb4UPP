import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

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
}