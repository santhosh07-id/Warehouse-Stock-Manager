import { useMemo } from 'react';
import { Package, AlertTriangle, TrendingUp, DollarSign } from 'lucide-react';
import { Product } from '../types';
import { calculatePurchaseRecommendations } from '../utils/inventory';

interface DashboardProps {
  products: Product[];
}

export default function Dashboard({ products }: DashboardProps) {
  const stats = useMemo(() => {
    const recommendations = calculatePurchaseRecommendations(products);
    const criticalCount = recommendations.filter(r => r.stockStatus === 'critical').length;
    const lowStockCount = recommendations.filter(r => r.stockStatus === 'low').length;
    const totalValue = products.reduce((sum, p) => sum + (p.currentStock * p.unitCost), 0);
    const totalRevenue = products.reduce((sum, p) => sum + (p.annualDemand * p.sellingPrice), 0);

    return {
      totalProducts: products.length,
      criticalStock: criticalCount,
      lowStock: lowStockCount,
      inventoryValue: totalValue,
      projectedRevenue: totalRevenue
    };
  }, [products]);

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Total Products</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">{stats.totalProducts}</p>
          </div>
          <div className="bg-blue-100 rounded-full p-3">
            <Package className="w-8 h-8 text-blue-600" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Critical Stock</p>
            <p className="text-3xl font-bold text-red-600 mt-2">{stats.criticalStock}</p>
          </div>
          <div className="bg-red-100 rounded-full p-3">
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-2">+ {stats.lowStock} low stock items</p>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Inventory Value</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              ${stats.inventoryValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          <div className="bg-green-100 rounded-full p-3">
            <DollarSign className="w-8 h-8 text-green-600" />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">Annual Revenue</p>
            <p className="text-3xl font-bold text-gray-900 mt-2">
              ${stats.projectedRevenue.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
            </p>
          </div>
          <div className="bg-amber-100 rounded-full p-3">
            <TrendingUp className="w-8 h-8 text-amber-600" />
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-2">Projected annual</p>
      </div>
    </div>
  );
}
