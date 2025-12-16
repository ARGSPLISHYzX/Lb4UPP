import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn, ManyToOne, OneToMany } from 'typeorm';
import { Profile } from './Profile';
import { Role } from './Role';
import { AuthLog } from './AuthLog';

@Entity()
export class User {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column()
  login: string;

  @Column()
  passwordHash: string;

  @Column({ name: 'role_id', nullable: true })
  roleId: number;

  @Column({ nullable: true })
  phone?: string;

  @Column({ name: '2fa_secret', nullable: true })
  twoFaSecret?: string;

  @Column({ name: 'sms_code', nullable: true })
  smsCode?: string;

  @Column({ name: 'sms_code_expires_at', type: 'timestamp', nullable: true })
  smsCodeExpiresAt?: Date;

  @Column({ name: 'refresh_token_hash', nullable: true })
  refreshTokenHash?: string;

  @OneToOne(() => Profile, profile => profile.user)
  @JoinColumn({ name: 'id', referencedColumnName: 'userId' })
  profile: Profile;

  @ManyToOne(() => Role, role => role.users)
  role: Role;

  @OneToMany(() => AuthLog, authLog => authLog.user)
  authLogs?: AuthLog[];
}