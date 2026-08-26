import { Product, PurchaseRecommendation, ABCItem, EOQResult } from '../types';

export function calculatePurchaseRecommendations(products: Product[]): PurchaseRecommendation[] {
  const recommendations: PurchaseRecommendation[] = [];

  products.forEach(product => {
    const dailyDemand = product.annualDemand / 365;
    const daysUntilStockout = dailyDemand > 0 ? product.currentStock / dailyDemand : 999;
    const stockPercentage = (product.currentStock / product.maxStockLevel) * 100;

    let stockStatus: 'critical' | 'low' | 'adequate' | 'high';
    let priority: number;

    if (product.currentStock <= product.reorderPoint * 0.5) {
      stockStatus = 'critical';
      priority = 1;
    } else if (product.currentStock <= product.reorderPoint) {
      stockStatus = 'low';
      priority = 2;
    } else if (stockPercentage > 80) {
      stockStatus = 'high';
      priority = 4;
    } else {
      stockStatus = 'adequate';
      priority = 3;
    }

    const eoq = calculateEOQ(
      product.annualDemand,
      product.orderingCost,
      product.unitCost,
      product.holdingCostPercent
    );

    let recommendedOrderQuantity = 0;
    if (stockStatus === 'critical' || stockStatus === 'low') {
      const safetyStock = dailyDemand * product.leadTimeDays * 1.5;
      const targetStock = product.reorderPoint + safetyStock;
      recommendedOrderQuantity = Math.ceil(Math.max(eoq, targetStock - product.currentStock));
      recommendedOrderQuantity = Math.min(recommendedOrderQuantity, product.maxStockLevel - product.currentStock);
    }

    recommendations.push({
      product,
      stockStatus,
      daysUntilStockout: Math.round(daysUntilStockout),
      recommendedOrderQuantity,
      priority
    });
  });

  return recommendations.sort((a, b) => a.priority - b.priority || a.daysUntilStockout - b.daysUntilStockout);
}

export function calculateABCAnalysis(products: Product[]): ABCItem[] {
  const productsWithRevenue = products.map(product => ({
    product,
    annualRevenue: product.annualDemand * product.sellingPrice
  }));

  productsWithRevenue.sort((a, b) => b.annualRevenue - a.annualRevenue);

  const totalRevenue = productsWithRevenue.reduce((sum, item) => sum + item.annualRevenue, 0);

  let cumulativeRevenue = 0;
  const abcItems: ABCItem[] = productsWithRevenue.map(item => {
    cumulativeRevenue += item.annualRevenue;
    const revenuePercent = (item.annualRevenue / totalRevenue) * 100;
    const cumulativePercent = (cumulativeRevenue / totalRevenue) * 100;

    let classification: 'A' | 'B' | 'C';
    if (cumulativePercent <= 80) {
      classification = 'A';
    } else if (cumulativePercent <= 95) {
      classification = 'B';
    } else {
      classification = 'C';
    }

    return {
      product: item.product,
      annualRevenue: item.annualRevenue,
      revenuePercent,
      cumulativePercent,
      classification
    };
  });

  return abcItems;
}

function calculateEOQ(
  annualDemand: number,
  orderingCost: number,
  unitCost: number,
  holdingCostPercent: number
): number {
  const holdingCost = unitCost * (holdingCostPercent / 100);
  const eoq = Math.sqrt((2 * annualDemand * orderingCost) / holdingCost);
  return Math.ceil(eoq);
}

export function calculateEOQReport(products: Product[]): EOQResult[] {
  return products.map(product => {
    const eoq = calculateEOQ(
      product.annualDemand,
      product.orderingCost,
      product.unitCost,
      product.holdingCostPercent
    );

    const numberOfOrders = product.annualDemand / eoq;
    const holdingCost = product.unitCost * (product.holdingCostPercent / 100);
    const totalOrderingCost = numberOfOrders * product.orderingCost;
    const averageInventory = eoq / 2;
    const totalHoldingCost = averageInventory * holdingCost;
    const totalCost = totalOrderingCost + totalHoldingCost;
    const orderInterval = 365 / numberOfOrders;

    return {
      product,
      eoq,
      totalCost,
      numberOfOrders: Math.round(numberOfOrders * 10) / 10,
      orderInterval: Math.round(orderInterval)
    };
  }).sort((a, b) => b.totalCost - a.totalCost);
}

export function getStockStatusColor(status: string): string {
  switch (status) {
    case 'critical':
      return 'text-red-600 bg-red-50';
    case 'low':
      return 'text-orange-600 bg-orange-50';
    case 'adequate':
      return 'text-green-600 bg-green-50';
    case 'high':
      return 'text-blue-600 bg-blue-50';
    default:
      return 'text-gray-600 bg-gray-50';
  }
}

export function getABCColor(classification: 'A' | 'B' | 'C'): string {
  switch (classification) {
    case 'A':
      return 'text-green-700 bg-green-100 border-green-300';
    case 'B':
      return 'text-blue-700 bg-blue-100 border-blue-300';
    case 'C':
      return 'text-gray-700 bg-gray-100 border-gray-300';
  }
}
