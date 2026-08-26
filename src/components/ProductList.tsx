import { Package, Edit, Trash2 } from 'lucide-react';
import { Product } from '../types';

interface ProductListProps {
  products: Product[];
  onEdit: (product: Product) => void;
  onDelete: (id: string) => void;
}

export default function ProductList({ products, onEdit, onDelete }: ProductListProps) {
  const getStockLevelColor = (product: Product) => {
    const percentage = (product.currentStock / product.maxStockLevel) * 100;
    if (product.currentStock <= product.reorderPoint * 0.5) return 'text-red-600';
    if (product.currentStock <= product.reorderPoint) return 'text-orange-600';
    if (percentage > 80) return 'text-blue-600';
    return 'text-green-600';
  };

  const categories = Array.from(new Set(products.map(p => p.category))).sort();

  return (
    <div className="space-y-6">
      {categories.map(category => {
        const categoryProducts = products.filter(p => p.category === category);

        return (
          <div key={category} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
            <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">{category}</h3>
              <p className="text-sm text-gray-600">{categoryProducts.length} products</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">Product</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider">SKU</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">Stock</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">Unit Cost</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">Selling Price</th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-700 uppercase tracking-wider">Reorder Point</th>
                    <th className="px-6 py-3 text-center text-xs font-medium text-gray-700 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {categoryProducts.map(product => (
                    <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center">
                          <Package className="w-5 h-5 text-gray-400 mr-3" />
                          <span className="text-sm font-medium text-gray-900">{product.name}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{product.sku}</td>
                      <td className="px-6 py-4 text-right">
                        <span className={`text-sm font-semibold ${getStockLevelColor(product)}`}>
                          {product.currentStock}
                        </span>
                        <span className="text-xs text-gray-500"> / {product.maxStockLevel}</span>
                      </td>
                      <td className="px-6 py-4 text-right text-sm text-gray-900">
                        ${product.unitCost.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-right text-sm text-gray-900">
                        ${product.sellingPrice.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-right text-sm text-gray-600">
                        {product.reorderPoint}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            onClick={() => onEdit(product)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                            title="Edit product"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onDelete(product.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}
