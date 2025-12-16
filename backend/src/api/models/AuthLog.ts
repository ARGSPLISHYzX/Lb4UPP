import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, JoinColumn } from 'typeorm';
import { User } from './User';

@Entity()
export class AuthLog {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'user_id', nullable: true })
  userId?: number;

  @Column({ type: 'inet', nullable: true }) // PostgreSQL-specific type for IP addresses
  ip?: string;

  @Column({ type: 'timestamptz', nullable: false }) // PostgreSQL-specific type for timezone-aware timestamps
  timestamp: Date;

  @Column({ nullable: false })
  success: boolean;

  @ManyToOne(() => User, user => user.authLogs)
  @JoinColumn({ name: 'user_id' })
  user?: User;
}