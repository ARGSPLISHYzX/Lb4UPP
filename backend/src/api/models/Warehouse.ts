import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Zone } from './Zone';

@Entity()
export class Warehouse {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column()
  name: string;

  @Column()
  address: string;

  @OneToMany(() => Zone, zone => zone.warehouse)
  zones: Zone[];
}