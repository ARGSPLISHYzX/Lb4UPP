import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { User } from './User';
import { Vehicle } from './Vehicle';

@Entity()
export class Booking {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'user_id' })
  userId: number;

  @Column({ name: 'vehicle_id' })
  vehicleId: number;

  @Column({ name: 'pickup_location' })
  pickupLocation: string;

  @Column({ name: 'dropoff_location' })
  dropoffLocation: string;

  @Column({ name: 'pickup_time', type: 'timestamp' })
  pickupTime: Date;

  @Column({ name: 'dropoff_time', type: 'timestamp' })
  dropoffTime: Date;

  @Column({ name: 'status' })
  status: string;

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ name: 'updated_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Vehicle)
  @JoinColumn({ name: 'vehicle_id' })
  vehicle: Vehicle;
}