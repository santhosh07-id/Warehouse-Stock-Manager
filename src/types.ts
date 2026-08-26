export interface Product {
  id: string;
  name: string;
  sku: string;
  category: string;
  unitCost: number;
  sellingPrice: number;
  currentStock: number;
  reorderPoint: number;
  maxStockLevel: number;
  leadTimeDays: number;
  annualDemand: number;
  orderingCost: number;
  holdingCostPercent: number;
  createdAt: Date;
  updatedAt: Date;
  supplierId?: string;
  location?: string;
  batchNumber?: string;
  expiryDate?: Date;
}

export interface StockTransaction {
  id: string;
  productId: string;
  transactionType: 'IN' | 'OUT';
  quantity: number;
  transactionDate: Date;
  notes: string;
}

export interface ABCItem {
  product: Product;
  annualRevenue: number;
  revenuePercent: number;
  cumulativePercent: number;
  classification: 'A' | 'B' | 'C';
}

export interface EOQResult {
  product: Product;
  eoq: number;
  totalCost: number;
  numberOfOrders: number;
  orderInterval: number;
}

export interface PurchaseRecommendation {
  product: Product;
  stockStatus: 'critical' | 'low' | 'adequate' | 'high';
  daysUntilStockout: number;
  recommendedOrderQuantity: number;
  priority: number;
}
