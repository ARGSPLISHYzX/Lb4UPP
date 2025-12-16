import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany } from 'typeorm';
import { User } from './User';
import { DocumentItem } from './DocumentItem';

@Entity()
export class Document {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column()
  type: string;

  @Column()
  status: string;

  @Column({ name: 'created_by' })
  createdBy: number;

  @Column({ name: 'created_at', type: 'timestamp' })
  createdAt: Date;

  @ManyToOne(() => User)
  creator: User;

  @OneToMany(() => DocumentItem, documentItem => documentItem.document)
  items: DocumentItem[];
}