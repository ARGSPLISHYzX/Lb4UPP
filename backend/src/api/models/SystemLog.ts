import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './User';

@Entity()
export class SystemLog {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column()
  level: string;

  @Column({ name: 'user_id', nullable: true })
  userId?: number;

  @Column()
  message: string;

  @Column()
  source: string;

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column('json', { name: 'additional_data', nullable: true })
  additionalData?: Record<string, any>;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'user_id' })
  user?: User;
}