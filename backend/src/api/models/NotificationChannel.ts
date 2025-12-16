import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './User';

@Entity()
export class NotificationChannel {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column()
  name: string; // 'Telegram', 'Email', 'SMS', etc.

  @Column({ name: 'is_enabled', type: 'boolean', default: false })
  isEnabled: boolean;

  @Column('jsonb', { name: 'config', nullable: true })
  config?: Record<string, any>; // Stores tokens, email addresses, etc.

  @Column({ name: 'created_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;

  @Column({ name: 'updated_at', type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt: Date;

  @ManyToOne(() => User)
  @JoinColumn({ name: 'created_by' })
  createdBy?: User;
}