
import React, { useState } from 'react';
import { GlobalState, Product } from '../types';
import { Search, AlertTriangle, Plus, Pencil, Save, X, Package, Trash2, Filter, Image as ImageIcon, MapPin, Upload, RefreshCw } from 'lucide-react';

interface InventoryViewProps {
  data: GlobalState;
  onAddProduct: (product: Product) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
}

export const InventoryView: React.FC<InventoryViewProps> = ({ data, onAddProduct, onUpdateProduct, onDeleteProduct }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'Todos' | 'Normal' | 'Bajo Stock'>('Todos');
  
  // Modal & Form States
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Delete Confirmation State
  const [deleteConfirmation, setDeleteConfirmation] = useState<{isOpen: boolean, id: string | null, name: string}>({
    isOpen: false,
    id: null,
    name: ''
  });
  
  const initialFormState: Omit<Product, 'id'> = {
    code: '',
    name: '',
    price: 0,
    cost: 0,
    stock: 0,
    minStock: 5, // Default alert threshold
    category: '',
    image: '',
    location: ''
  };
  
  const [formData, setFormData] = useState(initialFormState);

  const filteredProducts = data.products.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          p.code.toLowerCase().includes(searchTerm.toLowerCase());
    
    const isLowStock = p.stock <= p.minStock;
    let matchesStatus = true;

    if (statusFilter === 'Bajo Stock') matchesStatus = isLowStock;
    if (statusFilter === 'Normal') matchesStatus = !isLowStock;

    return matchesSearch && matchesStatus;
  });

  // Helper to generate next SKU
  const generateNextCode = () => {
    const products = data.products;
    if (!products || products.length === 0) return 'PROD-001';

    // Extract all numbers from codes
    const numbers = products.map(p => {
        const match = p.code.match(/(\d+)$/);
        return match ? parseInt(match[1], 10) : 0;
    });
    
    const maxNum = Math.max(...numbers, 0);
    const nextNum = maxNum + 1;
    
    // Default format: PROD-XXX
    return `PROD-${nextNum.toString().padStart(3, '0')}`;
  };

  // Handlers
  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData({
      ...initialFormState,
      code: generateNextCode() // Auto-fill next code
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (product: Product) => {
    setEditingId(product.id);
    setFormData({
      code: product.code,
      name: product.name,
      price: product.price,
      cost: product.cost,
      stock: product.stock,
      minStock: product.minStock,
      category: product.category,
      image: product.image || '',
      location: product.location || ''
    });
    setIsModalOpen(true);
  };

  const handleRequestDelete = (productId: string, productName: string) => {
    setDeleteConfirmation({
      isOpen: true,
      id: productId,
      name: productName
    });
  };

  const confirmDelete = () => {
    if (deleteConfirmation.id) {
      onDeleteProduct(deleteConfirmation.id);
      setDeleteConfirmation({ isOpen: false, id: null, name: '' });
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, image: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const productData: Product = {
      id: editingId || Date.now().toString(),
      ...formData
    };

    if (editingId) {
      onUpdateProduct(productData);
    } else {
      onAddProduct(productData);
    }
    
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Inventario</h2>
        <button 
          onClick={handleOpenCreate}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus size={18} /> Nuevo Producto
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        {/* Header con Buscador y Filtro */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="flex items-center gap-3 flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 focus-within:ring-2 focus-within:ring-indigo-500 focus-within:border-indigo-500 transition-all shadow-sm">
             <Search size={20} className="text-slate-400" />
             <input 
               type="text" 
               placeholder="Buscar por código o producto..." 
               className="bg-transparent border-none outline-none flex-1 text-sm w-full"
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
             />
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2 min-w-[200px]">
             <div className="relative w-full">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                   <Filter size={16} className="text-slate-400" />
                </div>
                <select 
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as any)}
                  className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm appearance-none cursor-pointer text-slate-700"
                >
                  <option value="Todos">Todos los estados</option>
                  <option value="Normal">Normal</option>
                  <option value="Bajo Stock">Bajo Stock</option>
                </select>
                 {/* Custom Arrow */}
                 <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                    <svg className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                 </div>
             </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium">
              <tr>
                <th className="px-6 py-3 w-16">Imagen</th>
                <th className="px-6 py-3">Código</th>
                <th className="px-6 py-3">Producto</th>
                <th className="px-6 py-3">Categoría</th>
                <th className="px-6 py-3">Ubicación</th>
                <th className="px-6 py-3 text-right">Precio</th>
                <th className="px-6 py-3 text-center">Stock</th>
                <th className="px-6 py-3 text-center">Estado</th>
                <th className="px-6 py-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length > 0 ? filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="w-10 h-10 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden">
                      {product.image ? (
                        <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                      ) : (
                        <Package size={18} className="text-slate-400" />
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-slate-500">{product.code}</td>
                  <td className="px-6 py-4 font-medium text-slate-800">{product.name}</td>
                  <td className="px-6 py-4 text-slate-600">{product.category}</td>
                  <td className="px-6 py-4 text-slate-600">
                     {product.location ? (
                       <div className="flex items-center gap-1 text-xs bg-slate-100 px-2 py-1 rounded w-fit">
                         <MapPin size={12} className="text-slate-500"/>
                         {product.location}
                       </div>
                     ) : '-'}
                  </td>
                  <td className="px-6 py-4 text-right font-medium text-slate-800">${product.price.toLocaleString()}</td>
                  <td className="px-6 py-4 text-center font-medium">{product.stock}</td>
                  <td className="px-6 py-4 text-center">
                    {product.stock <= product.minStock ? (
                      <div className="flex flex-col items-center">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          <AlertTriangle size={12} /> Bajo Stock
                        </span>
                        <span className="text-[10px] text-red-600 mt-1">Mín: {product.minStock}</span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center">
                         <span className="inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            Normal
                         </span>
                         <span className="text-[10px] text-slate-400 mt-1">Mín: {product.minStock}</span>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button 
                        onClick={() => handleOpenEdit(product)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                        title="Editar Producto"
                      >
                        <Pencil size={16} />
                      </button>
                      <button 
                        onClick={() => handleRequestDelete(product.id, product.name)}
                        className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Eliminar Producto"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              )) : (
                 <tr>
                  <td colSpan={9} className="px-6 py-12 text-center text-slate-400">
                    <Package size={48} className="mx-auto mb-3 opacity-20" />
                    <p>No se encontraron productos.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal para Crear/Editar Producto */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-lg font-bold text-slate-800">
                {editingId ? 'Editar Producto' : 'Nuevo Producto'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 overflow-y-auto flex-1">
              <div className="flex flex-col md:flex-row gap-6">
                {/* Image Upload Section */}
                <div className="w-full md:w-1/3 flex flex-col gap-2">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Imagen del Producto</label>
                  <div 
                     className="aspect-square rounded-xl border-2 border-dashed border-slate-300 hover:border-indigo-400 hover:bg-indigo-50 transition-colors flex flex-col items-center justify-center cursor-pointer relative overflow-hidden bg-slate-50 group"
                     onClick={() => document.getElementById('product-image-upload')?.click()}
                  >
                     {formData.image ? (
                        <>
                           <img src={formData.image} alt="Preview" className="w-full h-full object-cover" />
                           <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <Pencil className="text-white" size={24} />
                           </div>
                        </>
                     ) : (
                        <div className="text-center text-slate-400 p-4">
                           <ImageIcon size={32} className="mx-auto mb-2" />
                           <span className="text-xs font-medium">Click para subir imagen</span>
                        </div>
                     )}
                     <input 
                        type="file" 
                        id="product-image-upload"
                        accept="image/*"
                        className="hidden"
                        onChange={handleImageUpload}
                     />
                  </div>
                  {formData.image && (
                    <button 
                      type="button"
                      onClick={(e) => {e.stopPropagation(); setFormData({...formData, image: ''})}}
                      className="text-xs text-red-500 hover:text-red-700 text-center"
                    >
                      Eliminar imagen
                    </button>
                  )}
                </div>

                {/* Input Fields */}
                <div className="w-full md:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1 relative">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Código SKU</label>
                    <div className="flex">
                        <input 
                        required
                        type="text" 
                        value={formData.code}
                        onChange={(e) => setFormData({...formData, code: e.target.value})}
                        className="w-full px-3 py-2 border border-slate-300 rounded-l-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                        placeholder="Ej. PROD-001"
                        />
                        <button
                            type="button"
                            onClick={() => setFormData({...formData, code: generateNextCode()})}
                            className="bg-slate-100 border border-l-0 border-slate-300 rounded-r-lg px-2 text-slate-500 hover:bg-slate-200 hover:text-indigo-600 transition-colors"
                            title="Generar Siguiente Código"
                        >
                            <RefreshCw size={16} />
                        </button>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Categoría</label>
                    <input 
                      required
                      type="text" 
                      value={formData.category}
                      onChange={(e) => setFormData({...formData, category: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                      placeholder="Ej. Electrónica"
                    />
                  </div>

                  <div className="space-y-1 col-span-1 sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Nombre del Producto</label>
                    <input 
                      required
                      type="text" 
                      value={formData.name}
                      onChange={(e) => setFormData({...formData, name: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                      placeholder="Nombre descriptivo"
                    />
                  </div>
                  
                  <div className="space-y-1 col-span-1 sm:col-span-2">
                    <label className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1">
                       <MapPin size={12} /> Ubicación en Estante (Localizador)
                    </label>
                    <input 
                      type="text" 
                      value={formData.location}
                      onChange={(e) => setFormData({...formData, location: e.target.value})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                      placeholder="Ej. Bodega 1, Estante A, Nivel 3"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Costo ($)</label>
                    <input 
                      required
                      type="number" 
                      min="0"
                      value={formData.cost}
                      onChange={(e) => setFormData({...formData, cost: Number(e.target.value)})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Precio Venta ($)</label>
                    <input 
                      required
                      type="number" 
                      min="0"
                      value={formData.price}
                      onChange={(e) => setFormData({...formData, price: Number(e.target.value)})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-500 uppercase">Stock Actual</label>
                    <input 
                      required
                      type="number" 
                      min="0"
                      value={formData.stock}
                      onChange={(e) => setFormData({...formData, stock: Number(e.target.value)})}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-amber-600 uppercase flex items-center gap-1">
                      <AlertTriangle size={12} /> Stock Mínimo (Alerta)
                    </label>
                    <input 
                      required
                      type="number" 
                      min="0"
                      value={formData.minStock}
                      onChange={(e) => setFormData({...formData, minStock: Number(e.target.value)})}
                      className="w-full px-3 py-2 border border-amber-200 rounded-lg text-sm focus:ring-2 focus:ring-amber-500 outline-none bg-amber-50"
                      title="Cantidad mínima antes de mostrar alerta de bajo stock"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-6 flex justify-end gap-3 border-t border-slate-100 mt-6">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit"
                  className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm flex items-center gap-2 transition-colors"
                >
                  <Save size={16} /> {editingId ? 'Guardar Cambios' : 'Crear Producto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Confirmación de Eliminación */}
      {deleteConfirmation.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="p-6 text-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600">
                <Trash2 size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">¿Eliminar Producto?</h3>
              <p className="text-sm text-slate-500 mb-6">
                ¿Estás seguro de que deseas eliminar <span className="font-bold text-slate-700">{deleteConfirmation.name}</span>? Esta acción no se puede deshacer.
              </p>
              <div className="flex gap-3 justify-center">
                <button 
                  onClick={() => setDeleteConfirmation({ isOpen: false, id: null, name: '' })}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={confirmDelete}
                  className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm transition-colors"
                >
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
