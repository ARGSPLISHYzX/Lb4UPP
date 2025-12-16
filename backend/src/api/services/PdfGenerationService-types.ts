export interface DocumentData {
  id: number;
  type: string;
  supplier?: string;
  date: Date;
  items: DocumentItemData[];
  createdBy: {
    fullName: string;
  };
}

export interface DocumentItemData {
  productId: number;
  productName: string;
  expectedQuantity: number;
  actualQuantity: number;
  unitPrice?: number;
}