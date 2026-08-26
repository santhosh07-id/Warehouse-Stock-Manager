import { TrendingUp } from 'lucide-react';
import { Product } from '../types';
import { calculateABCAnalysis, getABCColor } from '../utils/inventory';

interface ABCAnalysisProps {
  products: Product[];
}

export default function ABCAnalysis({ products }: ABCAnalysisProps) {
  const abcItems = calculateABCAnalysis(products);

  const summary = {
    A: abcItems.filter(item => item.classification === 'A').length,
    B: abcItems.filter(item => item.classification === 'B').length,
    C: abcItems.filter(item => item.classification === 'C').length,
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">ABC Analysis</h2>
            <p className="text-sm text-gray-600 mt-1">
              Revenue-based product classification
            </p>
          </div>
          <TrendingUp className="w-8 h-8 text-gray-400" />
        </div>
      </div>

      <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-100 mb-2">
              <span className="text-lg font-bold text-green-700">A</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{summary.A}</p>
            <p className="text-xs text-gray-600">High Value (80% revenue)</p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 mb-2">
              <span className="text-lg font-bold text-blue-700">B</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{summary.B}</p>
            <p className="text-xs text-gray-600">Medium Value (15% revenue)</p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-gray-100 mb-2">
              <span className="text-lg font-bold text-gray-700">C</span>
            </div>
            <p className="text-2xl font-bold text-gray-900">{summary.C}</p>
            <p className="text-xs text-gray-600">Low Value (5% revenue)</p>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50 border-b border-gray-200">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Class</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Product</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Category</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">Annual Demand</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">Annual Revenue</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">Revenue %</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">Cumulative %</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {abcItems.map((item, index) => (
              <tr key={item.product.id} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center justify-center w-10 h-10 rounded-full border-2 font-bold ${getABCColor(item.classification)}`}>
                    {item.classification}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{item.product.name}</p>
                    <p className="text-xs text-gray-500">{item.product.sku}</p>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">{item.product.category}</td>
                <td className="px-6 py-4 text-right text-sm text-gray-900">
                  {item.product.annualDemand.toLocaleString()}
                </td>
                <td className="px-6 py-4 text-right text-sm font-semibold text-gray-900">
                  ${item.annualRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </td>
                <td className="px-6 py-4 text-right text-sm text-gray-900">
                  {item.revenuePercent.toFixed(2)}%
                </td>
                <td className="px-6 py-4 text-right text-sm font-semibold text-gray-900">
                  {item.cumulativePercent.toFixed(2)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
        <div className="text-sm text-gray-600">
          <p className="font-semibold text-gray-900 mb-2">Classification Guidelines:</p>
          <ul className="space-y-1 list-disc list-inside">
            <li><span className="font-medium text-green-700">Class A:</span> Top 80% of revenue - Requires tight control and accurate records</li>
            <li><span className="font-medium text-blue-700">Class B:</span> Next 15% of revenue - Moderate control and good records</li>
            <li><span className="font-medium text-gray-700">Class C:</span> Remaining 5% of revenue - Simple control and minimal records</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
