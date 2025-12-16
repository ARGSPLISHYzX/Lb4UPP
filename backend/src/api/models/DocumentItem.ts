import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Document } from './Document';
import { Batch } from './Batch';

@Entity()
export class DocumentItem {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ name: 'document_id' })
  documentId: number;

  @Column({ name: 'batch_id' })
  batchId: number;

  @Column({ name: 'quantity_expected' })
  quantityExpected: number;

  @Column({ name: 'quantity_actual' })
  quantityActual: number;

  @ManyToOne(() => Document, document => document.items)
  document: Document;

  @ManyToOne(() => Batch)
  batch: Batch;
}