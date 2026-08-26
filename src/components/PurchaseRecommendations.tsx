import { ShoppingCart, AlertTriangle, Clock } from 'lucide-react';
import { Product } from '../types';
import { calculatePurchaseRecommendations, getStockStatusColor } from '../utils/inventory';

interface PurchaseRecommendationsProps {
  products: Product[];
}

export default function PurchaseRecommendations({ products }: PurchaseRecommendationsProps) {
  const recommendations = calculatePurchaseRecommendations(products);
  const needsOrdering = recommendations.filter(r => r.recommendedOrderQuantity > 0);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Purchase Recommendations</h2>
            <p className="text-sm text-gray-600 mt-1">
              {needsOrdering.length} products need ordering
            </p>
          </div>
          <ShoppingCart className="w-8 h-8 text-gray-400" />
        </div>
      </div>

      <div className="divide-y divide-gray-200">
        {needsOrdering.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
              <ShoppingCart className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">All Stock Levels Good</h3>
            <p className="text-gray-600">No immediate purchase orders needed at this time.</p>
          </div>
        ) : (
          needsOrdering.map(rec => (
            <div key={rec.product.id} className="px-6 py-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${getStockStatusColor(rec.stockStatus)}`}>
                      {rec.stockStatus}
                    </span>
                    <h3 className="text-lg font-semibold text-gray-900">{rec.product.name}</h3>
                  </div>

                  <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider">Current Stock</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">
                        {rec.product.currentStock} units
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider">Reorder Point</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">
                        {rec.product.reorderPoint} units
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        Days Until Stockout
                      </p>
                      <p className={`text-sm font-semibold mt-1 ${rec.daysUntilStockout < 7 ? 'text-red-600' : 'text-gray-900'}`}>
                        {rec.daysUntilStockout} days
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-gray-500 uppercase tracking-wider">Lead Time</p>
                      <p className="text-sm font-semibold text-gray-900 mt-1">
                        {rec.product.leadTimeDays} days
                      </p>
                    </div>
                  </div>
                </div>

                <div className="ml-6 text-right">
                  <div className="bg-blue-50 rounded-lg px-4 py-3 border border-blue-200">
                    <p className="text-xs text-blue-700 font-medium uppercase tracking-wider">Recommended Order</p>
                    <p className="text-2xl font-bold text-blue-900 mt-1">
                      {rec.recommendedOrderQuantity}
                    </p>
                    <p className="text-xs text-blue-600 mt-1">units</p>
                    <p className="text-sm font-semibold text-gray-900 mt-2">
                      ${(rec.recommendedOrderQuantity * rec.product.unitCost).toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>

              {rec.stockStatus === 'critical' && (
                <div className="mt-3 flex items-center space-x-2 text-red-600 bg-red-50 px-3 py-2 rounded-lg">
                  <AlertTriangle className="w-4 h-4" />
                  <span className="text-sm font-medium">Urgent: Order immediately to avoid stockout</span>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
