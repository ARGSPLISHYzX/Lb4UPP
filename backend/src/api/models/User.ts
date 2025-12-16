import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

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
}