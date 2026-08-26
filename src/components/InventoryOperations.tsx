import { useMemo, useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, History, Search } from 'lucide-react';
import { Product, StockTransaction } from '../types';

interface Props { products: Product[]; transactions: StockTransaction[]; onTransaction: (tx: Omit<StockTransaction, 'id' | 'transactionDate'>) => void; }

export default function InventoryOperations({ products, transactions, onTransaction }: Props) {
  const [type, setType] = useState<'IN' | 'OUT'>('IN');
  const [productId, setProductId] = useState(products[0]?.id ?? '');
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState('');
  const [search, setSearch] = useState('');
  const selected = products.find(p => p.id === productId);
  const filtered = useMemo(() => transactions.filter(t => {
    const p = products.find(x => x.id === t.productId);
    return !search || p?.name.toLowerCase().includes(search.toLowerCase()) || p?.sku.toLowerCase().includes(search.toLowerCase());
  }), [transactions, products, search]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected || quantity <= 0 || (type === 'OUT' && quantity > selected.currentStock)) return;
    onTransaction({ productId, transactionType: type, quantity, notes: notes || (type === 'IN' ? 'Stock received' : 'Stock issued') });
    setQuantity(1); setNotes('');
  };

  return <div className="space-y-6 animate-page-in">
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <form onSubmit={submit} className="card p-6 lg:col-span-1">
        <div className="flex items-center gap-3 mb-5"><div className="icon-box"><ArrowDownToLine className="w-5 h-5" /></div><div><h2 className="section-title">Stock Movement</h2><p className="muted">Receive or issue inventory</p></div></div>
        <div className="grid grid-cols-2 gap-2 mb-5">
          <button type="button" onClick={() => setType('IN')} className={`choice-btn ${type === 'IN' ? 'choice-active-in' : ''}`}><ArrowDownToLine className="w-4 h-4"/> Stock In</button>
          <button type="button" onClick={() => setType('OUT')} className={`choice-btn ${type === 'OUT' ? 'choice-active-out' : ''}`}><ArrowUpFromLine className="w-4 h-4"/> Stock Out</button>
        </div>
        <label className="field-label">Product</label>
        <select value={productId} onChange={e => setProductId(e.target.value)} className="input mb-4">
          {products.map(p => <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>)}
        </select>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="field-label">Quantity</label><input className="input" type="number" min="1" value={quantity} onChange={e => setQuantity(Number(e.target.value))}/></div>
          <div><label className="field-label">Current Stock</label><div className="input bg-gray-50">{selected?.currentStock ?? 0}</div></div>
        </div>
        <label className="field-label mt-4">Reference / Notes</label>
        <input className="input" value={notes} onChange={e => setNotes(e.target.value)} placeholder="PO-1001 / damaged goods / sale..."/>
        {type === 'OUT' && selected && quantity > selected.currentStock && <p className="text-sm text-red-600 mt-2">Quantity cannot exceed available stock.</p>}
        <button className="primary-btn w-full mt-5" type="submit">Record {type === 'IN' ? 'Stock In' : 'Stock Out'}</button>
      </form>
      <div className="card lg:col-span-2 overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3"><div><h2 className="section-title flex items-center gap-2"><History className="w-5 h-5"/> Transaction History</h2><p className="muted">Every inventory movement is tracked</p></div><div className="relative"><Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400"/><input className="input pl-9" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search product..."/></div></div>
        <div className="overflow-x-auto"><table className="data-table"><thead><tr><th>Product</th><th>Type</th><th>Quantity</th><th>Date</th><th>Notes</th></tr></thead><tbody>{filtered.slice().reverse().map(t => { const p = products.find(x => x.id === t.productId); return <tr key={t.id}><td><b>{p?.name ?? 'Unknown'}</b><div className="text-xs text-gray-400">{p?.sku}</div></td><td><span className={`badge ${t.transactionType === 'IN' ? 'badge-green' : 'badge-red'}`}>{t.transactionType}</span></td><td className="font-semibold">{t.transactionType === 'IN' ? '+' : '-'}{t.quantity}</td><td>{new Date(t.transactionDate).toLocaleString()}</td><td>{t.notes}</td></tr> })}</tbody></table></div>
      </div>
    </div>
  </div>;
}
