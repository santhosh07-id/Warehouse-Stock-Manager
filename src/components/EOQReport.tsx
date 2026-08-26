import { Calculator, Package } from 'lucide-react';
import { Product } from '../types';
import { calculateEOQReport } from '../utils/inventory';

interface EOQReportProps {
  products: Product[];
}

export default function EOQReport({ products }: EOQReportProps) {
  const eoqResults = calculateEOQReport(products);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Economic Order Quantity (EOQ) Report</h2>
            <p className="text-sm text-gray-600 mt-1">
              Optimal order quantities to minimize total inventory costs
            </p>
          </div>
          <Calculator className="w-8 h-8 text-gray-400" />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Product</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Category</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">Annual Demand</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">EOQ</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">Orders/Year</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">Order Interval</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">Total Cost</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {eoqResults.map(result => (
              <tr key={result.product.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center">
                    <Package className="w-5 h-5 text-gray-400 mr-3" />
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{result.product.name}</p>
                      <p className="text-xs text-gray-500">{result.product.sku}</p>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">{result.product.category}</td>
                <td className="px-6 py-4 text-right text-sm text-gray-900">
                  {result.product.annualDemand.toLocaleString()} units
                </td>
                <td className="px-6 py-4 text-right">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-semibold bg-blue-100 text-blue-800">
                    {result.eoq} units
                  </span>
                </td>
                <td className="px-6 py-4 text-right text-sm text-gray-900">
                  {result.numberOfOrders}
                </td>
                <td className="px-6 py-4 text-right text-sm text-gray-900">
                  {result.orderInterval} days
                </td>
                <td className="px-6 py-4 text-right text-sm font-semibold text-gray-900">
                  ${result.totalCost.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
        <div className="text-sm text-gray-600">
          <p className="font-semibold text-gray-900 mb-2">EOQ Formula Explained:</p>
          <div className="space-y-2">
            <p>EOQ = √(2 × Annual Demand × Ordering Cost) / Holding Cost</p>
            <p className="mt-3"><span className="font-medium">Benefits:</span></p>
            <ul className="list-disc list-inside space-y-1 ml-4">
              <li>Minimizes total inventory costs by balancing ordering and holding costs</li>
              <li>Provides optimal order quantities for efficient inventory management</li>
              <li>Helps determine how often to reorder each product</li>
              <li>Reduces excess inventory while preventing stockouts</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
