import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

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
}