import { Entity, PrimaryGeneratedColumn, Column, OneToOne, JoinColumn, ManyToOne } from 'typeorm';
import { Profile } from './Profile';
import { Role } from './Role';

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

  @OneToOne(() => Profile, profile => profile.user)
  @JoinColumn({ name: 'id', referencedColumnName: 'userId' })
  profile: Profile;

  @ManyToOne(() => Role, role => role.users)
  role: Role;
}