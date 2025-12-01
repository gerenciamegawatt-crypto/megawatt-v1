
import React, { useState } from 'react';
import { Supplier, PurchaseOrder, Expense, Product, ExpenseCategory } from '../types';
import { Plus, Search, Truck, Receipt, Package, Phone, Mail, MapPin, X, Save, DollarSign, Calendar } from 'lucide-react';

interface PurchasesViewProps {
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  expenses: Expense[];
  products: Product[];
  onAddSupplier: (supplier: Supplier) => void;
  onAddPurchaseOrder: (po: PurchaseOrder) => void;
  onAddExpense: (expense: Expense) => void;
}

type TabType = 'orders' | 'expenses' | 'suppliers';

export const PurchasesView: React.FC<PurchasesViewProps> = ({ 
  suppliers, purchaseOrders, expenses, products, onAddSupplier, onAddPurchaseOrder, onAddExpense 
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('orders');
  const [searchTerm, setSearchTerm] = useState('');

  // Modals State
  const [isSupplierModalOpen, setIsSupplierModalOpen] = useState(false);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);

  // Forms State
  const [supplierForm, setSupplierForm] = useState<Omit<Supplier, 'id'>>({
    name: '', taxId: '', contactPerson: '', email: '', phone: '', address: '', paymentTerms: '30 días', category: ''
  });

  const [orderForm, setOrderForm] = useState<{
    supplierId: string;
    items: { productId: string; quantity: number; cost: number }[];
    date: string;
  }>({
    supplierId: '',
    items: [],
    date: new Date().toISOString().split('T')[0]
  });

  const [expenseForm, setExpenseForm] = useState<Omit<Expense, 'id'>>({
    description: '', amount: 0, category: 'Otros', date: new Date().toISOString().split('T')[0], supplierName: ''
  });

  // Derived Data
  const filteredSuppliers = suppliers.filter(s => s.name.toLowerCase().includes(searchTerm.toLowerCase()));
  const filteredOrders = purchaseOrders.filter(po => po.supplierName.toLowerCase().includes(searchTerm.toLowerCase()));
  const filteredExpenses = expenses.filter(e => e.description.toLowerCase().includes(searchTerm.toLowerCase()));

  // --- Handlers ---

  const handleSubmitSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    onAddSupplier({ ...supplierForm, id: Date.now().toString() });
    setIsSupplierModalOpen(false);
    setSupplierForm({ name: '', taxId: '', contactPerson: '', email: '', phone: '', address: '', paymentTerms: '30 días', category: '' });
  };

  const handleSubmitExpense = (e: React.FormEvent) => {
    e.preventDefault();
    onAddExpense({ ...expenseForm, id: Date.now().toString() });
    setIsExpenseModalOpen(false);
    setExpenseForm({ description: '', amount: 0, category: 'Otros', date: new Date().toISOString().split('T')[0], supplierName: '' });
  };

  const handleAddOrderItem = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;
    setOrderForm(prev => ({
      ...prev,
      items: [...prev.items, { productId, quantity: 1, cost: product.cost }]
    }));
  };

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const supplier = suppliers.find(s => s.id === orderForm.supplierId);
    if (!supplier || orderForm.items.length === 0) return;

    const itemsWithDetails = orderForm.items.map(item => {
        const prod = products.find(p => p.id === item.productId);
        return {
            productId: item.productId,
            productName: prod?.name || 'Desconocido',
            quantity: item.quantity,
            price: item.cost, // En compras, el precio es el costo
            total: item.quantity * item.cost
        };
    });

    const total = itemsWithDetails.reduce((sum, item) => sum + item.total, 0);

    onAddPurchaseOrder({
        id: Date.now().toString(),
        documentNumber: `OC-${Date.now().toString().slice(-6)}`,
        supplierId: supplier.id,
        supplierName: supplier.name,
        date: orderForm.date,
        items: itemsWithDetails,
        total: total,
        status: 'Pendiente'
    });

    setIsOrderModalOpen(false);
    setOrderForm({ supplierId: '', items: [], date: new Date().toISOString().split('T')[0] });
  };


  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Tabs */}
      <div className="border-b border-slate-200">
        <div className="flex space-x-8">
          <button onClick={() => setActiveTab('orders')} className={`py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'orders' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
            <Package size={18} /> Órdenes de Compra (OC)
          </button>
          <button onClick={() => setActiveTab('expenses')} className={`py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'expenses' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
            <Receipt size={18} /> Registro de Gastos
          </button>
          <button onClick={() => setActiveTab('suppliers')} className={`py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'suppliers' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
            <Truck size={18} /> Proveedores
          </button>
        </div>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder={`Buscar en ${activeTab === 'orders' ? 'órdenes' : activeTab === 'expenses' ? 'gastos' : 'proveedores'}...`} 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          />
        </div>
        <button 
            onClick={() => {
                if (activeTab === 'orders') setIsOrderModalOpen(true);
                if (activeTab === 'expenses') setIsExpenseModalOpen(true);
                if (activeTab === 'suppliers') setIsSupplierModalOpen(true);
            }}
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors shadow-sm font-medium text-sm"
        >
            <Plus size={18} /> 
            {activeTab === 'orders' ? 'Nueva Orden' : activeTab === 'expenses' ? 'Nuevo Gasto' : 'Nuevo Proveedor'}
        </button>
      </div>

      {/* --- Content: Orders --- */}
      {activeTab === 'orders' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium">
              <tr>
                <th className="px-6 py-3">Nº Orden</th>
                <th className="px-6 py-3">Proveedor</th>
                <th className="px-6 py-3">Fecha</th>
                <th className="px-6 py-3 text-right">Total</th>
                <th className="px-6 py-3 text-center">Estado</th>
                <th className="px-6 py-3">Items</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {filteredOrders.map(po => (
                    <tr key={po.id} className="hover:bg-slate-50/50">
                        <td className="px-6 py-4 font-mono text-slate-600">{po.documentNumber}</td>
                        <td className="px-6 py-4 font-medium text-slate-800">{po.supplierName}</td>
                        <td className="px-6 py-4 text-slate-600">{po.date}</td>
                        <td className="px-6 py-4 text-right font-bold">${po.total.toLocaleString()}</td>
                        <td className="px-6 py-4 text-center">
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                po.status === 'Recibida' ? 'bg-green-100 text-green-700' : 
                                po.status === 'Pendiente' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                            }`}>
                                {po.status}
                            </span>
                        </td>
                        <td className="px-6 py-4 text-xs text-slate-500">{po.items.length} items</td>
                    </tr>
                ))}
                {filteredOrders.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-slate-400">No hay órdenes de compra.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {/* --- Content: Expenses --- */}
      {activeTab === 'expenses' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium">
              <tr>
                <th className="px-6 py-3">Descripción</th>
                <th className="px-6 py-3">Categoría</th>
                <th className="px-6 py-3">Fecha</th>
                <th className="px-6 py-3">Entidad/Proveedor</th>
                <th className="px-6 py-3 text-right">Monto</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {filteredExpenses.map(exp => (
                    <tr key={exp.id} className="hover:bg-slate-50/50">
                        <td className="px-6 py-4 font-medium text-slate-800">{exp.description}</td>
                        <td className="px-6 py-4">
                            <span className="bg-slate-100 text-slate-600 px-2 py-1 rounded text-xs border border-slate-200">
                                {exp.category}
                            </span>
                        </td>
                        <td className="px-6 py-4 text-slate-600">{exp.date}</td>
                        <td className="px-6 py-4 text-slate-600">{exp.supplierName || '-'}</td>
                        <td className="px-6 py-4 text-right font-bold text-slate-800">${exp.amount.toLocaleString()}</td>
                    </tr>
                ))}
                 {filteredExpenses.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-slate-400">No hay gastos registrados.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {/* --- Content: Suppliers --- */}
      {activeTab === 'suppliers' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium">
              <tr>
                <th className="px-6 py-3">Proveedor</th>
                <th className="px-6 py-3">Contacto</th>
                <th className="px-6 py-3">Ubicación</th>
                <th className="px-6 py-3">Condiciones Pago</th>
                <th className="px-6 py-3">Categoría</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
                {filteredSuppliers.map(sup => (
                    <tr key={sup.id} className="hover:bg-slate-50/50">
                        <td className="px-6 py-4">
                            <div className="font-medium text-slate-800">{sup.name}</div>
                            <div className="text-xs text-slate-500 font-mono">{sup.taxId}</div>
                        </td>
                        <td className="px-6 py-4">
                            <div className="text-xs flex items-center gap-1 text-slate-600"><Phone size={12}/> {sup.phone}</div>
                            <div className="text-xs flex items-center gap-1 text-slate-600"><Mail size={12}/> {sup.email}</div>
                        </td>
                        <td className="px-6 py-4 text-slate-600 text-xs max-w-[150px] truncate">{sup.address}</td>
                        <td className="px-6 py-4">
                            <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-xs">{sup.paymentTerms}</span>
                        </td>
                        <td className="px-6 py-4 text-slate-600">{sup.category}</td>
                    </tr>
                ))}
                {filteredSuppliers.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-slate-400">No hay proveedores registrados.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {/* --- Modal: New Supplier --- */}
      {isSupplierModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-xl">
                    <h3 className="font-bold text-slate-800">Nuevo Proveedor</h3>
                    <button onClick={() => setIsSupplierModalOpen(false)}><X size={20} className="text-slate-400"/></button>
                </div>
                <form onSubmit={handleSubmitSupplier} className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <label className="text-xs font-semibold text-slate-500 uppercase">Razón Social</label>
                            <input required type="text" className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={supplierForm.name} onChange={e => setSupplierForm({...supplierForm, name: e.target.value})} />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-slate-500 uppercase">RUT / Tax ID</label>
                            <input required type="text" className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={supplierForm.taxId} onChange={e => setSupplierForm({...supplierForm, taxId: e.target.value})} />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-slate-500 uppercase">Rubro / Categoría</label>
                            <input type="text" className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={supplierForm.category} onChange={e => setSupplierForm({...supplierForm, category: e.target.value})} />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-slate-500 uppercase">Contacto</label>
                            <input type="text" className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={supplierForm.contactPerson} onChange={e => setSupplierForm({...supplierForm, contactPerson: e.target.value})} />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-slate-500 uppercase">Teléfono</label>
                            <input type="text" className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={supplierForm.phone} onChange={e => setSupplierForm({...supplierForm, phone: e.target.value})} />
                        </div>
                        <div className="col-span-2">
                            <label className="text-xs font-semibold text-slate-500 uppercase">Email</label>
                            <input type="email" className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={supplierForm.email} onChange={e => setSupplierForm({...supplierForm, email: e.target.value})} />
                        </div>
                        <div className="col-span-2">
                            <label className="text-xs font-semibold text-slate-500 uppercase">Dirección</label>
                            <input type="text" className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={supplierForm.address} onChange={e => setSupplierForm({...supplierForm, address: e.target.value})} />
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-slate-500 uppercase">Cond. Pago</label>
                            <select className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={supplierForm.paymentTerms} onChange={e => setSupplierForm({...supplierForm, paymentTerms: e.target.value as any})}>
                                <option>Contado</option>
                                <option>30 días</option>
                                <option>60 días</option>
                                <option>Contra Entrega</option>
                            </select>
                        </div>
                    </div>
                    <div className="pt-2 flex justify-end">
                        <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium">Guardar Proveedor</button>
                    </div>
                </form>
            </div>
        </div>
      )}

      {/* --- Modal: New Expense --- */}
      {isExpenseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-xl">
                    <h3 className="font-bold text-slate-800">Registrar Gasto</h3>
                    <button onClick={() => setIsExpenseModalOpen(false)}><X size={20} className="text-slate-400"/></button>
                </div>
                <form onSubmit={handleSubmitExpense} className="p-6 space-y-4">
                    <div>
                        <label className="text-xs font-semibold text-slate-500 uppercase">Descripción</label>
                        <input required type="text" placeholder="Ej. Pago Internet" className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={expenseForm.description} onChange={e => setExpenseForm({...expenseForm, description: e.target.value})} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                         <div>
                            <label className="text-xs font-semibold text-slate-500 uppercase">Monto</label>
                            <div className="relative">
                                <DollarSign size={14} className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400"/>
                                <input required type="number" className="w-full pl-6 p-2 border border-slate-300 rounded-lg text-sm bg-white" value={expenseForm.amount} onChange={e => setExpenseForm({...expenseForm, amount: Number(e.target.value)})} />
                            </div>
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-slate-500 uppercase">Fecha</label>
                            <input required type="date" className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={expenseForm.date} onChange={e => setExpenseForm({...expenseForm, date: e.target.value})} />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-slate-500 uppercase">Categoría</label>
                        <select className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={expenseForm.category} onChange={e => setExpenseForm({...expenseForm, category: e.target.value as ExpenseCategory})}>
                            <option>Servicios</option>
                            <option>Suministros</option>
                            <option>Arriendo</option>
                            <option>Nómina</option>
                            <option>Impuestos</option>
                            <option>Otros</option>
                        </select>
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-slate-500 uppercase">Entidad / Proveedor (Opcional)</label>
                        <input type="text" className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={expenseForm.supplierName} onChange={e => setExpenseForm({...expenseForm, supplierName: e.target.value})} />
                    </div>
                    <div className="pt-2 flex justify-end">
                        <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium">Registrar Gasto</button>
                    </div>
                </form>
            </div>
        </div>
      )}

      {/* --- Modal: New Purchase Order --- */}
      {isOrderModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
             <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl flex flex-col max-h-[90vh]">
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-xl">
                    <h3 className="font-bold text-slate-800">Nueva Orden de Compra</h3>
                    <button onClick={() => setIsOrderModalOpen(false)}><X size={20} className="text-slate-400"/></button>
                </div>
                
                <div className="p-6 flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                         <div>
                            <label className="text-xs font-semibold text-slate-500 uppercase">Proveedor</label>
                            <select className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={orderForm.supplierId} onChange={e => setOrderForm({...orderForm, supplierId: e.target.value})}>
                                <option value="">Seleccionar Proveedor...</option>
                                {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-semibold text-slate-500 uppercase">Fecha Emisión</label>
                            <input type="date" className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={orderForm.date} onChange={e => setOrderForm({...orderForm, date: e.target.value})} />
                        </div>
                        
                        <div className="border border-slate-200 rounded-lg overflow-hidden">
                            <table className="w-full text-sm">
                                <thead className="bg-slate-50 text-slate-500"><tr><th className="px-3 py-2 text-left">Item</th><th className="px-3 py-2 text-center">Cant.</th></tr></thead>
                                <tbody className="divide-y divide-slate-100">
                                    {orderForm.items.map(item => {
                                        const p = products.find(p => p.id === item.productId);
                                        return (
                                            <tr key={item.productId}>
                                                <td className="px-3 py-2">{p?.name}</td>
                                                <td className="px-3 py-2 text-center">
                                                    <input 
                                                        type="number" 
                                                        className="w-12 text-center border rounded bg-white" 
                                                        value={item.quantity} 
                                                        onChange={(e) => {
                                                            const qty = parseInt(e.target.value) || 1;
                                                            setOrderForm(prev => ({
                                                                ...prev,
                                                                items: prev.items.map(i => i.productId === item.productId ? {...i, quantity: qty} : i)
                                                            }))
                                                        }}
                                                    />
                                                </td>
                                            </tr>
                                        );
                                    })}
                                    {orderForm.items.length === 0 && <tr><td colSpan={2} className="p-4 text-center text-slate-400 text-xs">Sin items</td></tr>}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-lg border border-slate-100 flex flex-col h-full">
                        <h4 className="text-sm font-bold text-slate-700 mb-3">Agregar Productos</h4>
                        <div className="flex-1 overflow-y-auto space-y-2">
                            {products.map(p => (
                                <div key={p.id} onClick={() => handleAddOrderItem(p.id)} className="bg-white p-2 rounded border shadow-sm flex justify-between items-center cursor-pointer hover:border-indigo-300">
                                    <div>
                                        <p className="text-xs font-medium">{p.name}</p>
                                        <p className="text-xs text-slate-500">Costo: ${p.cost}</p>
                                    </div>
                                    <Plus size={14} className="text-indigo-600"/>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="p-4 border-t border-slate-100 flex justify-end">
                     <button onClick={handleSubmitOrder} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2"><Save size={16}/> Generar Orden</button>
                </div>
             </div>
        </div>
      )}

    </div>
  );
};
