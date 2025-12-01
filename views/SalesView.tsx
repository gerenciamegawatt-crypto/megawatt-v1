
import React, { useState, useMemo, useEffect } from 'react';
import { Sale, Product, Client, SaleItem, DocumentType, Payment } from '../types';
import { Plus, Search, FileText, CreditCard, TrendingUp, ClipboardList, Wrench, Calendar, X, Check, DollarSign, Pencil, Settings, Trash2, AlertCircle, ChevronDown, Printer, Send, MoreHorizontal, Download, Filter, Eye, Scroll, Upload, Image as ImageIcon, Activity } from 'lucide-react';

interface SalesViewProps {
  sales: Sale[];
  orders: Sale[];
  products: Product[];
  clients: Client[];
  onAddSale: (sale: Sale) => void;
  onUpdateSale: (sale: Sale) => void;
  onRegisterPayment: (saleId: string, payment: Payment) => void;
  onDeleteSale: (saleId: string) => void;
}

type TabType = 'invoices' | 'pricelist' | 'config';

export const SalesView: React.FC<SalesViewProps> = ({ sales, orders, products, clients, onAddSale, onUpdateSale, onRegisterPayment, onDeleteSale }) => {
  const [activeTab, setActiveTab] = useState<TabType>('invoices');
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('Todos');
  const [statusFilter, setStatusFilter] = useState('Todos'); // New Status Filter State
  
  // State for Document Types Management
  const [docTypes, setDocTypes] = useState<{name: string; active: boolean}[]>([
    { name: 'Factura', active: true },
    { name: 'Boleta', active: true },
    { name: 'Nota de Crédito', active: true },
    { name: 'Nota de Débito', active: true },
    { name: 'Cotización', active: true },
    { name: 'Orden de Venta', active: true },
    { name: 'Orden de Trabajo', active: true }
  ]);
  const [newDocTypeInput, setNewDocTypeInput] = useState('');

  // Modal States
  const [isNewDocModalOpen, setIsNewDocModalOpen] = useState(false);
  const [isCreateMenuOpen, setIsCreateMenuOpen] = useState(false); // Estado para el menú desplegable
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [selectedSaleForPayment, setSelectedSaleForPayment] = useState<Sale | null>(null);

  // Delete Confirmation State
  const [deleteConfirmation, setDeleteConfirmation] = useState<{isOpen: boolean, id: string | null, number: string}>({
    isOpen: false, id: null, number: ''
  });
  
  // Estado para saber si estamos editando (contiene el ID)
  const [editingId, setEditingId] = useState<string | null>(null);
  // Estado para saber si es solo visualización (lupa)
  const [isViewMode, setIsViewMode] = useState(false);

  // New/Edit Document Form State
  const [docForm, setDocForm] = useState<{
    type: string;
    documentNumber: string;
    clientId: string;
    items: SaleItem[];
    status: Sale['status'];
    date: string;
  }>({
    type: 'Factura',
    documentNumber: '',
    clientId: '',
    items: [],
    status: 'Pendiente',
    date: new Date().toISOString().split('T')[0]
  });

  // Extra UI State for the detailed form
  const [extraForm, setExtraForm] = useState({
    paymentTerms: '30 días',
    salesperson: '',
    billingAddress: '',
    shippingAddress: '',
    storeNumber: '',
    activeNoteTab: 'public' as 'public' | 'private' | 'footer',
    publicNote: 'ESTA COTIZACIÓN NO INCLUYE IVA.\n1. Los trabajos se realizarán de 5 días que no perjudicar las operaciones del local.\n2. El mandante debe entregar planos de aguas del local.',
    privateNote: '',
    footerNote: '',
    // Customizable Company Info
    companyName: 'Servicio y logística Megawatt, Spa',
    companyAddress: 'La concepción 81, Providencia\nSantiago, Chile',
    companyLogo: '' as string
  });

  const [showProductPicker, setShowProductPicker] = useState(false);

  // Payment Form State
  const [paymentForm, setPaymentForm] = useState<{
    amount: string;
    method: 'Efectivo' | 'Transferencia' | 'Tarjeta' | 'Cheque';
    reference: string;
  }>({
    amount: '',
    method: 'Transferencia',
    reference: ''
  });

  // --- Derived Data ---
  const allDocuments = useMemo(() => {
    // Unificamos ventas (Facturas/Boletas) y órdenes (Cotizaciones/OT) para la vista general
    const combined = [...sales, ...orders];
    return combined.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [sales, orders]);

  const filteredDocuments = allDocuments.filter(s => 
    (typeFilter === 'Todos' || s.documentType === typeFilter) &&
    (statusFilter === 'Todos' || s.status === statusFilter) &&
    (
      s.clientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
      s.documentNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.documentType.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Update address when client changes
  useEffect(() => {
    if (docForm.clientId) {
      const client = clients.find(c => c.id === docForm.clientId);
      if (client) {
        setExtraForm(prev => ({
          ...prev,
          billingAddress: client.address || '',
          shippingAddress: client.address || '', // Default to same
          storeNumber: client.storeNumber || ''
        }));
      }
    }
  }, [docForm.clientId, clients]);

  // --- Handlers ---

  const handleAddDocType = () => {
    if (newDocTypeInput.trim() && !docTypes.some(t => t.name === newDocTypeInput.trim())) {
      setDocTypes([...docTypes, { name: newDocTypeInput.trim(), active: true }]);
      setNewDocTypeInput('');
    }
  };

  const handleToggleDocType = (index: number) => {
    const newTypes = [...docTypes];
    newTypes[index].active = !newTypes[index].active;
    setDocTypes(newTypes);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setExtraForm(prev => ({ ...prev, companyLogo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleOpenCreate = (preselectedType?: string) => {
    setEditingId(null);
    setIsViewMode(false);
    // Si se pasa un tipo específico (desde el menú), usar ese.
    // Si no, usar el filtro si está activo (y es un tipo válido activo), o por defecto Factura.
    const defaultType = preselectedType || (
        typeFilter !== 'Todos' && docTypes.some(t => t.name === typeFilter && t.active) 
        ? typeFilter 
        : 'Factura'
    );
    
    setDocForm({
      type: defaultType,
      documentNumber: '',
      clientId: '',
      items: [],
      status: 'Pendiente',
      date: new Date().toISOString().split('T')[0]
    });
    // No reseteamos company info para mantener la personalización durante la sesión
    setExtraForm(prev => ({
        ...prev, 
        paymentTerms: '30 días', 
        salesperson: '', 
        billingAddress: '', 
        shippingAddress: '', 
        storeNumber: '',
        publicNote: 'ESTA COTIZACIÓN NO INCLUYE IVA.\n1. Los trabajos se realizarán de 5 días que no perjudicar las operaciones del local.\n2. El mandante debe entregar planos de aguas del local.'
    }));
    setIsNewDocModalOpen(true);
    setIsCreateMenuOpen(false);
  };

  const handleOpenEdit = (sale: Sale) => {
    setEditingId(sale.id);
    setIsViewMode(false);
    populateForm(sale);
    setIsNewDocModalOpen(true);
  };

  const handleOpenView = (sale: Sale) => {
    setEditingId(sale.id);
    setIsViewMode(true); // Activamos modo solo lectura
    populateForm(sale);
    setIsNewDocModalOpen(true);
  };

  // Convert Source Doc (Quote/WorkOrder) to Invoice Handler
  const handleCreateInvoiceFromDoc = (sourceDoc: Sale) => {
    setEditingId(null);
    setIsViewMode(false);

    setDocForm({
      type: 'Factura',
      documentNumber: '', 
      clientId: sourceDoc.clientId,
      items: sourceDoc.items.map(item => ({...item})), 
      status: 'Pendiente', 
      date: new Date().toISOString().split('T')[0] 
    });

    const client = clients.find(c => c.id === sourceDoc.clientId);
    setExtraForm(prev => ({
      ...prev,
      paymentTerms: '30 días',
      salesperson: '',
      billingAddress: client?.address || '',
      shippingAddress: client?.address || '',
      storeNumber: sourceDoc.storeNumber || client?.storeNumber || '',
      activeNoteTab: 'public',
      publicNote: `Factura generada a partir de ${sourceDoc.documentType}.`,
      privateNote: '',
      footerNote: ''
    }));

    setIsNewDocModalOpen(true);
  };

  // Convert Quote to Work Order Handler
  const handleCreateWorkOrderFromQuote = (quote: Sale) => {
    setEditingId(null);
    setIsViewMode(false);

    setDocForm({
      type: 'Orden de Trabajo',
      documentNumber: '', 
      clientId: quote.clientId,
      items: quote.items.map(item => ({...item})), 
      status: 'Pendiente', 
      date: new Date().toISOString().split('T')[0] 
    });

    const client = clients.find(c => c.id === quote.clientId);
    setExtraForm(prev => ({
      ...prev,
      paymentTerms: '30 días',
      salesperson: '',
      billingAddress: client?.address || '',
      shippingAddress: client?.address || '',
      storeNumber: quote.storeNumber || client?.storeNumber || '',
      activeNoteTab: 'public',
      publicNote: 'Orden de Trabajo generada a partir de cotización.',
      privateNote: '',
      footerNote: ''
    }));

    setIsNewDocModalOpen(true);
  };

  // Delete Handlers
  const handleRequestDelete = (sale: Sale) => {
    setDeleteConfirmation({
      isOpen: true,
      id: sale.id,
      number: `${sale.documentType} #${sale.documentNumber || '---'}`
    });
  };

  const confirmDelete = () => {
    if (deleteConfirmation.id) {
      onDeleteSale(deleteConfirmation.id);
      setDeleteConfirmation({ isOpen: false, id: null, number: '' });
    }
  };

  const populateForm = (sale: Sale) => {
    setDocForm({
      type: sale.documentType,
      documentNumber: sale.documentNumber || '',
      clientId: sale.clientId,
      items: sale.items.map(i => ({...i})),
      status: sale.status,
      date: sale.date
    });
    
    const client = clients.find(c => c.id === sale.clientId);
    setExtraForm(prev => ({
      ...prev, 
      billingAddress: client?.address || '', 
      shippingAddress: client?.address || '',
      storeNumber: sale.storeNumber || client?.storeNumber || '',
      paymentTerms: '30 días', // Mock
      salesperson: '' // Mock
    }));
  };

  const handleAddItem = (productId: string) => {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = docForm.items.find(i => i.productId === productId);
    if (existingItem) {
      setDocForm(prev => ({
        ...prev,
        items: prev.items.map(i => i.productId === productId 
          ? { ...i, quantity: i.quantity + 1, total: (i.quantity + 1) * i.price } 
          : i)
      }));
    } else {
      setDocForm(prev => ({
        ...prev,
        items: [...prev.items, {
          productId: product.id,
          productName: product.name,
          quantity: 1,
          price: product.price,
          total: product.price,
          taxType: 'IVA 19%' // Default tax
        }]
      }));
    }
    setShowProductPicker(false);
  };

  const handleRemoveItem = (productId: string) => {
    setDocForm(prev => ({
      ...prev,
      items: prev.items.filter(i => i.productId !== productId)
    }));
  };

  const handleUpdateItemQuantity = (productId: string, newQty: number) => {
    if (newQty < 1) return;
    setDocForm(prev => ({
      ...prev,
      items: prev.items.map(i => i.productId === productId 
        ? { ...i, quantity: newQty, total: newQty * i.price } 
        : i)
      }));
  };

  const handleUpdateItemTax = (productId: string, newTaxType: string) => {
    setDocForm(prev => ({
      ...prev,
      items: prev.items.map(i => i.productId === productId 
        ? { ...i, taxType: newTaxType as any } 
        : i)
      }));
  };

  const calculateTotals = (items: SaleItem[]) => {
    const subtotal = items.reduce((sum, item) => sum + item.total, 0);
    const tax = items.reduce((sum, item) => {
      if (!item.taxType || item.taxType === 'IVA 19%') {
        return sum + (item.total * 0.19);
      }
      return sum;
    }, 0);
    const total = subtotal + tax;
    return { subtotal, tax, total };
  };

  const handleSubmitDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (isViewMode) return; // No guardar en modo vista
    if (!docForm.clientId || docForm.items.length === 0) return;

    const client = clients.find(c => c.id === docForm.clientId);
    const { subtotal, tax, total } = calculateTotals(docForm.items);

    let existingPayments: Payment[] = [];
    if (editingId) {
       // Buscar en ambas listas por si acaso
       const originalSale = [...sales, ...orders].find(s => s.id === editingId);
       if (originalSale) existingPayments = originalSale.payments;
    }

    const totalPaid = existingPayments.reduce((sum, p) => sum + p.amount, 0);
    
    const finalDoc: Sale = {
      id: editingId || Date.now().toString(),
      documentType: docForm.type as DocumentType,
      documentNumber: docForm.documentNumber || `${docForm.type.substring(0, 2).toUpperCase()}-${Math.floor(Math.random() * 10000)}`,
      clientId: docForm.clientId,
      clientName: client?.name || 'Cliente Desconocido',
      date: docForm.date,
      items: docForm.items,
      subtotal,
      tax,
      total,
      payments: existingPayments,
      balance: total - totalPaid,
      status: docForm.status,
      storeNumber: extraForm.storeNumber
    };

    if (editingId) {
      onUpdateSale(finalDoc);
    } else {
      onAddSale(finalDoc);
    }
    
    setIsNewDocModalOpen(false);
  };

  const handleDownloadPDF = () => {
    const client = clients.find(c => c.id === docForm.clientId);
    const { subtotal, tax, total } = calculateTotals(docForm.items);

    const logoHtml = extraForm.companyLogo 
      ? `<img src="${extraForm.companyLogo}" style="max-width: 120px; max-height: 60px; object-fit: contain;" />`
      : `<div class="logo-box">LOGO</div>`;

    const printContent = `
      <html>
        <head>
          <title>${docForm.type} ${docForm.documentNumber}</title>
          <style>
            body { font-family: 'Helvetica', sans-serif; padding: 40px; color: #333; background: white; }
            .header { display: flex; justify-content: space-between; margin-bottom: 40px; border-bottom: 2px solid #eee; padding-bottom: 20px; }
            .logo-box { width: 120px; height: 50px; background: #f1f5f9; display: flex; align-items: center; justify-content: center; font-weight: bold; color: #64748b; margin-bottom: 10px; }
            .company-info { font-size: 14px; line-height: 1.5; color: #1e293b; }
            .client-info { font-size: 14px; line-height: 1.5; }
            .doc-details { text-align: right; }
            .doc-title { font-size: 24px; font-weight: bold; color: #1e293b; margin-bottom: 5px; text-transform: uppercase; }
            .meta-table td { padding: 2px 0; text-align: right; }
            .meta-table .label { color: #64748b; padding-right: 10px; }
            table.items { width: 100%; border-collapse: collapse; margin-top: 30px; }
            table.items th { background-color: #f8fafc; color: #64748b; font-weight: 600; text-align: left; padding: 12px; border-bottom: 1px solid #e2e8f0; font-size: 12px; text-transform: uppercase; }
            table.items td { padding: 12px; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
            .text-right { text-align: right; }
            .totals { margin-top: 30px; margin-left: auto; width: 300px; }
            .total-row { display: flex; justify-content: space-between; padding: 6px 0; font-size: 14px; }
            .total-final { font-size: 18px; font-weight: bold; border-top: 2px solid #333; margin-top: 10px; padding-top: 10px; }
            .notes { margin-top: 50px; font-size: 12px; color: #64748b; border-top: 1px solid #eee; padding-top: 20px; white-space: pre-wrap; }
            .status-stamp { position: absolute; top: 30%; left: 50%; transform: translate(-50%, -50%) rotate(-45deg); font-size: 60px; color: rgba(200, 200, 200, 0.3); font-weight: bold; border: 4px solid rgba(200, 200, 200, 0.3); padding: 10px 40px; text-transform: uppercase; pointer-events: none; }
          </style>
        </head>
        <body>
          ${docForm.status !== 'Pendiente' ? `<div class="status-stamp">${docForm.status}</div>` : ''}
          <div class="header">
            <div>
              <div style="margin-bottom: 10px;">${logoHtml}</div>
              <div class="company-info">
                <strong>${extraForm.companyName}</strong><br>
                ${extraForm.companyAddress.replace(/\n/g, '<br>')}
              </div>
            </div>
            <div class="doc-details">
              <div class="doc-title">${docForm.type}</div>
              <table class="meta-table" align="right">
                <tr><td class="label">Nº Documento:</td><td><strong>${docForm.documentNumber || '-----'}</strong></td></tr>
                <tr><td class="label">Fecha:</td><td>${docForm.date}</td></tr>
                <tr><td class="label">Cond. Pago:</td><td>${extraForm.paymentTerms}</td></tr>
                ${extraForm.storeNumber ? `<tr><td class="label">Local:</td><td>${extraForm.storeNumber}</td></tr>` : ''}
              </table>
            </div>
          </div>

          <div style="display: flex; justify-content: space-between; margin-bottom: 40px;">
             <div style="width: 45%;">
                <div style="text-transform: uppercase; font-size: 11px; color: #64748b; font-weight: bold; margin-bottom: 5px;">Facturar a:</div>
                <div class="client-info">
                  <strong>${client ? client.name : 'Cliente no seleccionado'}</strong><br>
                  ${client?.taxId || 'RUT: -'}<br>
                  ${extraForm.billingAddress || client?.address || ''}
                </div>
             </div>
             <div style="width: 45%;">
                <div style="text-transform: uppercase; font-size: 11px; color: #64748b; font-weight: bold; margin-bottom: 5px;">Enviar a:</div>
                <div class="client-info">
                   ${extraForm.shippingAddress || 'Misma dirección de facturación'}
                </div>
             </div>
          </div>

          <table class="items">
            <thead>
              <tr>
                <th>Descripción</th>
                <th class="text-right">Cant.</th>
                <th class="text-right">Precio Unit.</th>
                <th class="text-right">Impuesto</th>
                <th class="text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              ${docForm.items.map(item => `
                <tr>
                  <td>
                    <strong>${item.productName}</strong>
                    <div style="font-size: 11px; color: #64748b;">${item.productId}</div>
                  </td>
                  <td class="text-right">${item.quantity}</td>
                  <td class="text-right">$${item.price.toLocaleString()}</td>
                  <td class="text-right">${item.taxType || 'IVA 19%'}</td>
                  <td class="text-right">$${item.total.toLocaleString()}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="totals">
            <div class="total-row">
              <span>Subtotal:</span>
              <span>$${subtotal.toLocaleString()}</span>
            </div>
            <div class="total-row">
              <span>Impuestos:</span>
              <span>$${tax.toLocaleString()}</span>
            </div>
            <div class="total-row total-final">
              <span>Total:</span>
              <span>$${total.toLocaleString()}</span>
            </div>
          </div>

          ${extraForm.publicNote ? `<div class="notes"><strong>Nota:</strong><br>${extraForm.publicNote}</div>` : ''}
          
          <script>
            window.onload = function() { window.print(); }
          </script>
        </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
    }
  };

  const handleOpenPayment = (sale: Sale) => {
    setSelectedSaleForPayment(sale);
    setPaymentForm({ amount: sale.balance.toString(), method: 'Transferencia', reference: '' });
    setIsPaymentModalOpen(true);
  };

  const handleSubmitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSaleForPayment) return;

    const amount = parseFloat(paymentForm.amount);
    if (isNaN(amount) || amount <= 0 || amount > selectedSaleForPayment.balance) return;

    onRegisterPayment(selectedSaleForPayment.id, {
      id: Date.now().toString(),
      date: new Date().toISOString().split('T')[0],
      amount,
      method: paymentForm.method,
      reference: paymentForm.reference
    });

    setIsPaymentModalOpen(false);
  };

  // --- Render Helpers ---
  const renderStatusBadge = (status: string) => {
    const styles: Record<string, string> = {
      'Pagada': 'bg-green-100 text-green-800',
      'Aprobada': 'bg-green-100 text-green-800',
      'Pendiente': 'bg-amber-100 text-amber-800',
      'En Proceso': 'bg-blue-100 text-blue-800',
      'Vencida': 'bg-red-100 text-red-800',
      'Rechazada': 'bg-red-100 text-red-800',
      'Parcial': 'bg-blue-100 text-blue-800',
      'Anulada': 'bg-slate-100 text-slate-800 line-through',
      'Por Aprobar': 'bg-purple-100 text-purple-800', // Nuevo estado
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status] || 'bg-slate-100 text-slate-600'}`}>
        {status}
      </span>
    );
  };

  const getDocumentIcon = (type: string) => {
    if (type.toLowerCase().includes('nota')) return <FileText size={16} className="text-red-600" />;
    if (type.toLowerCase().includes('cotización')) return <ClipboardList size={16} className="text-purple-600" />;
    if (type.toLowerCase().includes('orden')) return <Wrench size={16} className="text-orange-600" />;
    return <FileText size={16} className="text-blue-600" />;
  };

  const getDocumentColorClass = (type: string) => {
    if (type.toLowerCase().includes('nota')) return 'bg-red-100';
    if (type.toLowerCase().includes('cotización')) return 'bg-purple-100';
    if (type.toLowerCase().includes('orden')) return 'bg-orange-100';
    return 'bg-blue-100';
  };

  // Calculate footer totals live
  const { subtotal: footerSubtotal, tax: footerTax, total: footerTotal } = calculateTotals(docForm.items);

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Tabs Navigation */}
      <div className="border-b border-slate-200">
        <div className="flex space-x-8 overflow-x-auto">
          <button
            onClick={() => setActiveTab('invoices')}
            className={`py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'invoices' 
                ? 'border-blue-600 text-blue-600' 
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <FileText size={18} /> Facturación y Documentos
          </button>
          <button
            onClick={() => setActiveTab('pricelist')}
            className={`py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'pricelist' 
                ? 'border-blue-600 text-blue-600' 
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <TrendingUp size={18} /> Lista de Precios
          </button>
          <button
            onClick={() => setActiveTab('config')}
            className={`py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 whitespace-nowrap ${
              activeTab === 'config' 
                ? 'border-blue-600 text-blue-600' 
                : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
            }`}
          >
            <Settings size={18} /> Configuración
          </button>
        </div>
      </div>

      {/* Controls & Actions (Hidden in Config Tab) */}
      {activeTab !== 'config' && (
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 w-full sm:w-auto">
             <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                <input 
                  type="text" 
                  placeholder="Buscar documento..." 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
             </div>
             
             {/* Filter Dropdown (Type) */}
             <div className="relative w-full sm:w-48">
                 <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">
                    <Filter size={16} />
                 </div>
                 <select 
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm appearance-none cursor-pointer text-slate-700"
                 >
                    <option value="Todos">Todos los tipos</option>
                    {docTypes.map(t => <option key={t.name} value={t.name}>{t.name}</option>)}
                 </select>
                 <ChevronDown size={16} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 pointer-events-none"/>
             </div>

             {/* Filter Dropdown (Status) - NEW */}
             <div className="relative w-full sm:w-48">
                 <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400">
                    <Activity size={16} />
                 </div>
                 <select 
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full pl-9 pr-8 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm appearance-none cursor-pointer text-slate-700"
                 >
                    <option value="Todos">Todos los estados</option>
                    <option value="Pendiente">Pendiente</option>
                    <option value="Pagada">Pagada</option>
                    <option value="Parcial">Parcial</option>
                    <option value="Vencida">Vencida</option>
                    <option value="Anulada">Anulada</option>
                    <option value="Aprobada">Aprobada</option>
                    <option value="Rechazada">Rechazada</option>
                    <option value="En Proceso">En Proceso</option>
                    <option value="Por Aprobar">Por Aprobar</option>
                 </select>
                 <ChevronDown size={16} className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400 pointer-events-none"/>
             </div>
          </div>

          {activeTab === 'invoices' && (
            <div className="relative w-full sm:w-auto z-10">
               {/* Overlay for menu */}
               {isCreateMenuOpen && (
                 <div className="fixed inset-0 z-10" onClick={() => setIsCreateMenuOpen(false)}></div>
               )}
               
               {/* If filter is specific and active, show single button. If 'Todos' or inactive filter, show dropdown trigger */}
               {typeFilter !== 'Todos' && docTypes.find(t => t.name === typeFilter)?.active ? (
                 <button 
                   onClick={() => handleOpenCreate(typeFilter)}
                   className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors shadow-sm font-medium text-sm"
                 >
                   <Plus size={18} /> 
                   Nueva {typeFilter}
                 </button>
               ) : (
                 <>
                    <button 
                      onClick={() => setIsCreateMenuOpen(!isCreateMenuOpen)}
                      className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors shadow-sm font-medium text-sm"
                    >
                      <Plus size={18} /> 
                      Nuevo Documento
                      <ChevronDown size={16} className={`transition-transform ${isCreateMenuOpen ? 'rotate-180' : ''}`} />
                    </button>

                    {isCreateMenuOpen && (
                        <div className="absolute right-0 top-full mt-2 w-60 bg-white rounded-xl shadow-xl border border-slate-100 z-20 overflow-hidden animate-fade-in">
                            <div className="p-1">
                                <div className="px-3 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Seleccionar Tipo</div>
                                <div className="max-h-64 overflow-y-auto">
                                  {docTypes.filter(t => t.active).map(type => (
                                      <button
                                          key={type.name}
                                          onClick={() => handleOpenCreate(type.name)}
                                          className="w-full text-left px-3 py-2.5 text-sm text-slate-700 hover:bg-blue-50 hover:text-blue-700 rounded-lg flex items-center gap-3 transition-colors"
                                      >
                                          <span className="text-slate-400">{getDocumentIcon(type.name)}</span> 
                                          <span className="font-medium">{type.name}</span>
                                      </button>
                                  ))}
                                </div>
                            </div>
                        </div>
                    )}
                 </>
               )}
            </div>
          )}
        </div>
      )}

      {/* --- CONTENT: INVOICES (ALL DOCUMENTS) TAB --- */}
      {activeTab === 'invoices' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 font-medium">
                <tr>
                  <th className="px-6 py-3">Documento</th>
                  <th className="px-6 py-3">Fecha</th>
                  <th className="px-6 py-3">Cliente</th>
                  <th className="px-6 py-3 text-right">Total</th>
                  <th className="px-6 py-3 text-right">Saldo</th>
                  <th className="px-6 py-3 text-center">Estado</th>
                  <th className="px-6 py-3 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredDocuments.length > 0 ? filteredDocuments.map(sale => (
                  <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <div className={`p-1.5 rounded-md ${getDocumentColorClass(sale.documentType)}`}>
                          {getDocumentIcon(sale.documentType)}
                        </div>
                        <div>
                          <p className="font-medium text-slate-800">{sale.documentType}</p>
                          <p className="text-xs text-slate-500 font-mono">{sale.documentNumber}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600">{sale.date}</td>
                    <td className="px-6 py-4 font-medium text-slate-800">{sale.clientName}</td>
                    <td className="px-6 py-4 text-right font-medium text-slate-800">${sale.total.toLocaleString()}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex flex-col items-end">
                        <span className={`font-medium ${sale.balance > 0 ? 'text-slate-800' : 'text-green-600'}`}>
                          ${sale.balance.toLocaleString()}
                        </span>
                        {sale.balance > 0 && sale.balance < sale.total && (
                          <div className="w-16 h-1 bg-slate-200 rounded-full mt-1">
                            <div 
                              className="h-1 bg-green-500 rounded-full" 
                              style={{ width: `${((sale.total - sale.balance) / sale.total) * 100}%` }}
                            ></div>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      {renderStatusBadge(sale.status)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => handleOpenView(sale)}
                          className="p-1 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
                          title="Ver documento"
                        >
                          <Search size={16} />
                        </button>

                        <button 
                          onClick={() => handleOpenEdit(sale)}
                          className="p-1 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          title="Editar y Cambiar Estado"
                        >
                          <Pencil size={16} />
                        </button>
                        
                        {sale.balance > 0 && !sale.documentType.toLowerCase().includes('cotización') && !sale.documentType.toLowerCase().includes('orden') && (
                          <button 
                            onClick={() => handleOpenPayment(sale)}
                            className="p-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors flex items-center gap-1"
                            title="Registrar Pago"
                          >
                            <CreditCard size={16} />
                          </button>
                        )}
                        
                        {/* Action: Create Work Order from Quote (Wrench) */}
                        {sale.documentType === 'Cotización' && (
                          <button 
                            onClick={() => handleCreateWorkOrderFromQuote(sale)}
                            className="p-1 text-orange-600 hover:text-orange-800 hover:bg-orange-50 rounded transition-colors"
                            title="Crear Orden de Trabajo desde Cotización"
                          >
                            <Wrench size={16} />
                          </button>
                        )}
                        
                        {/* Action: Create Invoice from Quote OR Work Order (Scroll) */}
                        {(sale.documentType === 'Cotización' || sale.documentType === 'Orden de Trabajo') && (
                          <button 
                            onClick={() => handleCreateInvoiceFromDoc(sale)}
                            className="p-1 text-amber-600 hover:text-amber-800 hover:bg-amber-50 rounded transition-colors"
                            title={`Crear Factura desde ${sale.documentType}`}
                          >
                            <Scroll size={16} />
                          </button>
                        )}

                         <button 
                            onClick={() => handleRequestDelete(sale)}
                            className="p-1 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                            title="Eliminar Documento"
                         >
                            <Trash2 size={16} />
                         </button>
                      </div>
                    </td>
                  </tr>
                )) : (
                  <tr><td colSpan={7} className="p-8 text-center text-slate-400">No se encontraron documentos.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- CONTENT: PRICE LIST TAB --- */}
      {activeTab === 'pricelist' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-500 font-medium">
                <tr>
                  <th className="px-6 py-3">Código</th>
                  <th className="px-6 py-3">Producto / Servicio</th>
                  <th className="px-6 py-3 text-right">Costo</th>
                  <th className="px-6 py-3 text-right">Precio Venta</th>
                  <th className="px-6 py-3 text-right">Margen $</th>
                  <th className="px-6 py-3 text-center">Margen %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProducts.length > 0 ? filteredProducts.map(product => {
                  const margin = product.price - product.cost;
                  const marginPercent = product.price > 0 ? (margin / product.price) * 100 : 0;
                  
                  return (
                    <tr key={product.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-mono text-slate-500">{product.code}</td>
                      <td className="px-6 py-4 font-medium text-slate-800">{product.name}</td>
                      <td className="px-6 py-4 text-right text-slate-600">${product.cost.toLocaleString()}</td>
                      <td className="px-6 py-4 text-right font-bold text-slate-800">${product.price.toLocaleString()}</td>
                      <td className="px-6 py-4 text-right text-green-600">+${margin.toLocaleString()}</td>
                      <td className="px-6 py-4 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${
                          marginPercent > 30 ? 'bg-green-100 text-green-700' : 
                          marginPercent > 15 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                        }`}>
                          {marginPercent.toFixed(1)}%
                        </span>
                      </td>
                    </tr>
                  );
                }) : (
                  <tr><td colSpan={6} className="p-8 text-center text-slate-400">No se encontraron productos.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- CONTENT: CONFIGURATION TAB --- */}
      {activeTab === 'config' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Panel izquierdo: Lista de Tipos */}
          <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-100 p-6">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <Settings size={20} className="text-slate-500" /> Tipos de Documentos SGI
              </h3>
              <span className="text-xs text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
                {docTypes.filter(t => t.active).length} tipos activos
              </span>
            </div>

            <div className="space-y-3">
              {docTypes.map((type, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200 group hover:bg-white hover:shadow-sm transition-all">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${getDocumentColorClass(type.name)}`}>
                      {getDocumentIcon(type.name)}
                    </div>
                    <span className={`font-medium ${type.active ? 'text-slate-700' : 'text-slate-400'}`}>{type.name}</span>
                  </div>
                  
                  {/* Toggle Switch Replacement for Delete Button */}
                  <div className="flex items-center gap-3">
                       <span className="text-xs text-slate-400 font-medium">{type.active ? 'Activo' : 'Inactivo'}</span>
                       <button
                          onClick={() => handleToggleDocType(index)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 ${type.active ? 'bg-indigo-600' : 'bg-slate-200'}`}
                      >
                          <span
                              className={`${type.active ? 'translate-x-6' : 'translate-x-1'} inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
                          />
                      </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 p-4 bg-blue-50 rounded-lg flex gap-3 text-blue-700 text-sm">
              <AlertCircle size={20} className="flex-shrink-0" />
              <p>Estos tipos de documento aparecerán disponibles al crear un nuevo registro en el módulo de Facturación y Cobranza del sistema SIG. Desactivar un tipo no elimina los documentos históricos.</p>
            </div>
          </div>

          {/* Panel derecho: Agregar Nuevo */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-100 p-6 h-fit">
             <h3 className="text-sm font-bold text-slate-700 mb-4 uppercase tracking-wide">Agregar Nuevo Tipo</h3>
             <div className="space-y-4">
               <div>
                 <label className="block text-xs font-semibold text-slate-500 mb-1">Nombre del Documento</label>
                 <input 
                   type="text" 
                   value={newDocTypeInput}
                   onChange={(e) => setNewDocTypeInput(e.target.value)}
                   placeholder="Ej. Guía de Despacho"
                   className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-sm bg-white"
                 />
               </div>
               <button 
                 onClick={handleAddDocType}
                 disabled={!newDocTypeInput.trim()}
                 className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium text-sm flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
               >
                 <Plus size={16} /> Agregar Tipo
               </button>
             </div>
          </div>
        </div>
      )}

      {/* --- MODAL: NEW/EDIT DOCUMENT (OVERHAULED LAYOUT) --- */}
      {isNewDocModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-7xl h-[95vh] flex flex-col overflow-hidden">
            
            {/* Header Bar */}
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-white z-10">
              <h3 className="text-2xl font-bold text-slate-900">
                {isViewMode ? `Ver ${docForm.type}` : (editingId ? `Editar ${docForm.type}` : `Nueva ${docForm.type}`)}
              </h3>
              <div className="flex items-center gap-4">
                 <button className="text-blue-600 text-sm font-medium hover:underline">Ayuda</button>
                 <button onClick={() => setIsNewDocModalOpen(false)} className="p-2 hover:bg-slate-100 rounded-full text-slate-500"><X size={24} /></button>
              </div>
            </div>
            
            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto bg-slate-50 p-8">
              <div className="max-w-6xl mx-auto bg-white p-8 rounded-lg shadow-sm border border-slate-200 min-h-[800px] flex flex-col relative">
                
                {/* Read Only Watermark/Badge */}
                {isViewMode && (
                  <div className="absolute top-4 right-4 bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full text-xs font-bold border border-indigo-100 flex items-center gap-1 z-20">
                    <Search size={12} /> MODO SOLO LECTURA
                  </div>
                )}

                {/* Document Top Section */}
                <div className="flex flex-col md:flex-row justify-between mb-8 gap-8">
                   {/* Left: Company Logo/Info (Customizable) */}
                   <div className="w-full md:w-1/3">
                      <div className="flex items-start gap-4 group relative">
                         {/* Logo Input */}
                         <input 
                           type="file" 
                           id="logo-upload" 
                           accept="image/*" 
                           className="hidden" 
                           onChange={handleLogoUpload}
                           disabled={isViewMode}
                         />
                         <div 
                           onClick={() => !isViewMode && document.getElementById('logo-upload')?.click()}
                           className={`w-32 h-20 rounded-lg flex items-center justify-center border border-slate-200 overflow-hidden relative ${isViewMode ? '' : 'cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-colors'}`}
                         >
                           {extraForm.companyLogo ? (
                             <img src={extraForm.companyLogo} alt="Logo" className="w-full h-full object-contain" />
                           ) : (
                             <div className="text-center text-slate-400">
                               <ImageIcon size={20} className="mx-auto mb-1" />
                               <span className="text-[10px] font-bold uppercase">Subir Logo</span>
                             </div>
                           )}
                           {!isViewMode && (
                             <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                               <Pencil size={16} className="text-white drop-shadow-md" />
                             </div>
                           )}
                         </div>
                         
                         {/* Company Name & Address Editable */}
                         <div className="flex-1">
                           <input
                             disabled={isViewMode}
                             type="text"
                             value={extraForm.companyName}
                             onChange={(e) => setExtraForm({...extraForm, companyName: e.target.value})}
                             className="font-bold text-slate-800 w-full border-none p-0 focus:ring-0 text-base bg-transparent placeholder-slate-400 mb-1"
                             placeholder="Nombre de la Empresa"
                           />
                           <textarea
                             disabled={isViewMode}
                             value={extraForm.companyAddress}
                             onChange={(e) => setExtraForm({...extraForm, companyAddress: e.target.value})}
                             className="text-sm text-slate-500 w-full border-none p-0 focus:ring-0 bg-transparent resize-none placeholder-slate-400 leading-tight"
                             rows={3}
                             placeholder="Dirección de la empresa"
                           />
                           {!isViewMode && <p className="text-[10px] text-indigo-600 mt-1 opacity-0 group-hover:opacity-100 transition-opacity">Click para editar info</p>}
                         </div>
                      </div>
                   </div>

                   {/* Right: Document Details Inputs */}
                   <div className="w-full md:w-2/3 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
                      <div className="flex items-center gap-3">
                         <label className="w-32 text-right text-sm text-slate-600">Fecha:</label>
                         <input disabled={isViewMode} type="date" value={docForm.date} onChange={(e) => setDocForm({...docForm, date: e.target.value})} className="flex-1 border border-slate-300 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none bg-white disabled:bg-slate-50 disabled:text-slate-500"/>
                      </div>
                      <div className="flex items-center gap-3">
                         <label className="w-32 text-right text-sm text-slate-600">Nº Documento:</label>
                         <input disabled={isViewMode} type="text" value={docForm.documentNumber} onChange={(e) => setDocForm({...docForm, documentNumber: e.target.value})} placeholder="Automático" className="flex-1 border border-slate-300 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none bg-white disabled:text-slate-500"/>
                      </div>
                      <div className="flex items-center gap-3">
                         <label className="w-32 text-right text-sm text-slate-600">Condiciones de pago:</label>
                         <select disabled={isViewMode} value={extraForm.paymentTerms} onChange={(e) => setExtraForm({...extraForm, paymentTerms: e.target.value})} className="flex-1 border border-slate-300 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none bg-white disabled:bg-slate-50 disabled:text-slate-500">
                           <option>Contado</option>
                           <option>Pago en días</option>
                           <option>30 días</option>
                         </select>
                         {extraForm.paymentTerms === 'Pago en días' && (
                            <input disabled={isViewMode} type="number" className="w-16 border border-slate-300 rounded px-2 py-1 text-sm disabled:bg-slate-50 bg-white" defaultValue={30} />
                         )}
                      </div>
                      <div className="flex items-center gap-3">
                         <label className="w-32 text-right text-sm text-slate-600">Vendedor:</label>
                         <select disabled={isViewMode} value={extraForm.salesperson} onChange={(e) => setExtraForm({...extraForm, salesperson: e.target.value})} className="flex-1 border border-slate-300 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none bg-white disabled:bg-slate-50 disabled:text-slate-500">
                           <option value="">Opcional</option>
                           <option value="Juan Perez">Juan Perez</option>
                           <option value="Maria Gomez">Maria Gomez</option>
                         </select>
                      </div>
                      <div className="flex items-center gap-3">
                         <label className="w-32 text-right text-sm text-slate-600">Tipo:</label>
                         <select disabled={isViewMode} value={docForm.type} onChange={(e) => setDocForm({...docForm, type: e.target.value})} className="flex-1 border border-slate-300 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none bg-white disabled:bg-slate-50 disabled:text-slate-500">
                           {docTypes.filter(t => t.active || t.name === docForm.type).map(t => <option key={t.name} value={t.name}>{t.name}</option>)}
                         </select>
                      </div>
                      
                      {/* Status Selector - Highlighted for User Request */}
                      <div className="flex items-center gap-3">
                         <label className="w-32 text-right text-sm text-slate-600 font-medium text-blue-700">Estado:</label>
                         <div className="flex-1 relative">
                            <select 
                                disabled={isViewMode}
                                value={docForm.status} 
                                onChange={(e) => setDocForm({...docForm, status: e.target.value as any})} 
                                className={`w-full border border-slate-300 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none appearance-none font-medium disabled:opacity-70 disabled:cursor-not-allowed ${
                                  docForm.status === 'Aprobada' || docForm.status === 'Pagada' ? 'text-green-600 bg-green-50' :
                                  docForm.status === 'Vencida' || docForm.status === 'Rechazada' ? 'text-red-600 bg-red-50' : 
                                  docForm.status === 'Por Aprobar' ? 'text-purple-600 bg-purple-50' :
                                  'text-slate-700 bg-white'
                                }`}
                            >
                              <option value="Pendiente">Pendiente</option>
                              <option value="Pagada">Pagada</option>
                              <option value="Parcial">Parcial</option>
                              <option value="Vencida">Vencida</option>
                              <option value="Anulada">Anulada</option>
                              <option value="Aprobada">Aprobada</option>
                              <option value="Rechazada">Rechazada</option>
                              <option value="En Proceso">En Proceso</option>
                              <option value="Por Aprobar">Por Aprobar</option>
                            </select>
                            <ChevronDown size={14} className="absolute right-2 top-1/2 transform -translate-y-1/2 pointer-events-none text-slate-400"/>
                         </div>
                      </div>
                   </div>
                </div>

                {/* Client Section */}
                <div className="mb-6 space-y-4">
                  <div className="flex items-center gap-3">
                     <label className="w-32 text-right text-sm text-slate-600">Cliente:</label>
                     <select 
                        disabled={isViewMode}
                        value={docForm.clientId} 
                        onChange={(e) => setDocForm({...docForm, clientId: e.target.value})} 
                        className="flex-1 border border-slate-300 rounded px-2 py-1.5 text-sm focus:border-blue-500 outline-none bg-white disabled:bg-slate-50 disabled:text-slate-500"
                     >
                       <option value="">Seleccionar cliente...</option>
                       {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                     </select>
                  </div>

                  {/* New Store Number Input */}
                  <div className="flex items-center gap-3">
                     <label className="w-32 text-right text-sm text-slate-600">Nº Local / Oficina:</label>
                     <input 
                        disabled={isViewMode}
                        type="text" 
                        value={extraForm.storeNumber} 
                        onChange={(e) => setExtraForm({...extraForm, storeNumber: e.target.value})} 
                        className="flex-1 border border-slate-300 rounded px-2 py-1.5 text-sm focus:border-blue-500 outline-none bg-white disabled:bg-slate-50 disabled:text-slate-500"
                        placeholder="Ej. Local 104, Oficina 502"
                     />
                  </div>
                  
                  <div className="flex flex-col md:flex-row gap-6 ml-0 md:ml-[9.5rem]">
                     <div className="flex-1">
                        <label className="block text-xs text-slate-500 mb-1">Dirección de facturación:</label>
                        <textarea 
                          disabled={isViewMode}
                          rows={2} 
                          value={extraForm.billingAddress}
                          onChange={(e) => setExtraForm({...extraForm, billingAddress: e.target.value})}
                          className="w-full border border-slate-300 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none resize-none disabled:bg-slate-50 disabled:text-slate-500 bg-white"
                        />
                     </div>
                     <div className="flex-1">
                        <label className="block text-xs text-slate-500 mb-1">Dirección de envío:</label>
                        <textarea 
                          disabled={isViewMode}
                          rows={2} 
                          value={extraForm.shippingAddress} 
                          onChange={(e) => setExtraForm({...extraForm, shippingAddress: e.target.value})}
                          placeholder="Deje en blanco si es igual que Dirección de facturación" 
                          className="w-full border border-slate-300 rounded px-2 py-1 text-sm focus:border-blue-500 outline-none resize-none disabled:bg-slate-50 disabled:text-slate-500 bg-white"
                        />
                     </div>
                  </div>
                </div>

                {/* Items Table */}
                <div className="mb-6 relative">
                   <table className="w-full text-sm border-collapse">
                     <thead>
                       <tr className="bg-slate-200 text-slate-700">
                         <th className="p-2 text-center w-16 border border-slate-300">Cant.</th>
                         <th className="p-2 text-left border border-slate-300">Cód. artículo</th>
                         <th className="p-2 text-left border border-slate-300">Descripción</th>
                         <th className="p-2 text-right border border-slate-300">Precio unit.</th>
                         <th className="p-2 text-right border border-slate-300">Impuesto</th>
                         <th className="p-2 text-right border border-slate-300">Total</th>
                         <th className="p-2 w-8 border border-slate-300"></th>
                       </tr>
                     </thead>
                     <tbody>
                        {docForm.items.map((item) => (
                          <tr key={item.productId} className="group">
                            <td className="p-1 border border-slate-300">
                              <input 
                                disabled={isViewMode}
                                type="number" 
                                value={item.quantity} 
                                onChange={(e) => handleUpdateItemQuantity(item.productId, parseInt(e.target.value))}
                                className="w-full text-center outline-none bg-transparent disabled:text-slate-500"
                              />
                            </td>
                            <td className="p-1 border border-slate-300 text-slate-500">{item.productId.substring(0, 6)}...</td>
                            <td className="p-1 border border-slate-300 font-medium">{item.productName}</td>
                            <td className="p-1 border border-slate-300 text-right">${item.price.toLocaleString()}</td>
                            <td className="p-1 border border-slate-300 text-right">
                               <select 
                                  disabled={isViewMode} 
                                  className="bg-transparent text-right outline-none w-full appearance-none disabled:text-slate-500 cursor-pointer"
                                  value={item.taxType || 'IVA 19%'}
                                  onChange={(e) => handleUpdateItemTax(item.productId, e.target.value)}
                               >
                                 <option value="IVA 19%">IVA 19%</option>
                                 <option value="Exento">Exento</option>
                                 <option value="Sin IVA">Sin IVA</option>
                               </select>
                            </td>
                            <td className="p-1 border border-slate-300 text-right font-bold">${item.total.toLocaleString()}</td>
                            <td className="p-1 border border-slate-300 text-center">
                               {!isViewMode && (
                                 <button onClick={() => handleRemoveItem(item.productId)} className="text-slate-400 hover:text-red-500"><X size={14}/></button>
                               )}
                            </td>
                          </tr>
                        ))}
                        {/* Empty Row Placeholder for Adding - Hide in View Mode */}
                        {!isViewMode && (
                          <tr className="bg-slate-50">
                            <td className="p-2 border border-slate-300 text-center text-slate-400">1</td>
                            <td className="p-2 border border-slate-300 text-slate-400 italic">Opcional</td>
                            <td className="p-2 border border-slate-300 relative">
                              <div 
                                className="text-slate-400 italic cursor-text"
                                onClick={() => setShowProductPicker(true)}
                              >
                                  {showProductPicker ? 'Seleccione un producto...' : 'Descripción del artículo'}
                              </div>
                              {showProductPicker && (
                                  <div className="absolute left-0 top-full mt-1 w-96 bg-white shadow-xl border border-slate-200 rounded-lg z-50 max-h-60 overflow-y-auto">
                                    {products.map(p => (
                                      <div 
                                          key={p.id} 
                                          className="p-2 hover:bg-blue-50 cursor-pointer flex justify-between"
                                          onClick={() => handleAddItem(p.id)}
                                      >
                                          <span className="font-medium">{p.name}</span>
                                          <span className="text-slate-500 text-xs">${p.price}</span>
                                      </div>
                                    ))}
                                    <div className="p-2 text-xs text-center text-blue-600 cursor-pointer border-t border-slate-100">
                                        + Crear nuevo producto
                                    </div>
                                  </div>
                              )}
                            </td>
                            <td className="p-2 border border-slate-300 text-right text-slate-400">$0.00</td>
                            <td className="p-2 border border-slate-300 text-right text-slate-400">IVA 19%</td>
                            <td className="p-2 border border-slate-300 text-right text-slate-400">$0.00</td>
                            <td className="p-2 border border-slate-300"></td>
                          </tr>
                        )}
                     </tbody>
                   </table>
                   {/* Action Buttons Row - Hide in View Mode */}
                   {!isViewMode && (
                     <div className="flex gap-1 mt-2">
                        <button 
                          onClick={() => setShowProductPicker(!showProductPicker)}
                          className="bg-blue-600 text-white px-3 py-1.5 rounded text-sm font-medium hover:bg-blue-700 transition-colors"
                        >
                          + Agregar artículo
                        </button>
                        <button className="bg-blue-600 text-white px-3 py-1.5 rounded text-sm font-medium hover:bg-blue-700 transition-colors opacity-80">
                          + Añadir descuento
                        </button>
                        <button className="bg-blue-600 text-white px-3 py-1.5 rounded text-sm font-medium hover:bg-blue-700 transition-colors opacity-80">
                          + Añadir envío
                        </button>
                     </div>
                   )}
                </div>

                {/* Footer Section: Notes & Totals */}
                <div className="flex flex-col md:flex-row gap-8 mt-auto">
                   {/* Notes Tabs */}
                   <div className="flex-1">
                      <div className="flex border-b border-slate-200 mb-0">
                         <button 
                           onClick={() => setExtraForm({...extraForm, activeNoteTab: 'public'})}
                           className={`px-4 py-2 text-sm font-medium border-t border-l border-r rounded-t ${extraForm.activeNoteTab === 'public' ? 'bg-white border-slate-300 text-slate-800 -mb-px' : 'bg-slate-50 border-transparent text-slate-500 hover:text-slate-700'}`}
                         >
                           Nota pública
                         </button>
                         <button 
                           onClick={() => setExtraForm({...extraForm, activeNoteTab: 'private'})}
                           className={`px-4 py-2 text-sm font-medium border-t border-l border-r rounded-t ${extraForm.activeNoteTab === 'private' ? 'bg-white border-slate-300 text-slate-800 -mb-px' : 'bg-slate-50 border-transparent text-slate-500 hover:text-slate-700'}`}
                         >
                           Nota privada
                         </button>
                         <button 
                           onClick={() => setExtraForm({...extraForm, activeNoteTab: 'footer'})}
                           className={`px-4 py-2 text-sm font-medium border-t border-l border-r rounded-t ${extraForm.activeNoteTab === 'footer' ? 'bg-white border-slate-300 text-slate-800 -mb-px' : 'bg-slate-50 border-transparent text-slate-500 hover:text-slate-700'}`}
                         >
                           Nota al pie
                         </button>
                      </div>
                      <div className="border border-slate-300 rounded-b-lg rounded-tr-lg p-2 h-32 bg-white">
                         <textarea 
                           disabled={isViewMode}
                           className="w-full h-full outline-none resize-none text-sm text-slate-600 bg-white disabled:bg-white disabled:text-slate-500"
                           value={extraForm.activeNoteTab === 'public' ? extraForm.publicNote : extraForm.activeNoteTab === 'private' ? extraForm.privateNote : extraForm.footerNote}
                           onChange={(e) => {
                             const val = e.target.value;
                             if (extraForm.activeNoteTab === 'public') setExtraForm({...extraForm, publicNote: val});
                             if (extraForm.activeNoteTab === 'private') setExtraForm({...extraForm, privateNote: val});
                             if (extraForm.activeNoteTab === 'footer') setExtraForm({...extraForm, footerNote: val});
                           }}
                         />
                      </div>
                      <div className="mt-4">
                         {!isViewMode && (
                           <button className="bg-slate-500 text-white px-4 py-2 rounded text-sm font-medium flex items-center gap-2 hover:bg-slate-600 transition-colors">
                              <Send size={14} /> Enviar comentarios
                           </button>
                         )}
                      </div>
                   </div>

                   {/* Totals */}
                   <div className="w-full md:w-1/3 flex flex-col justify-end space-y-2">
                      <div className="flex justify-between text-sm text-slate-600 border-b border-slate-100 pb-2">
                         <span>Subtotal:</span>
                         <span>${footerSubtotal.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-sm text-slate-600 border-b border-slate-100 pb-2">
                         <span>Impuestos:</span>
                         <span>${footerTax.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between text-xl font-bold text-slate-800 py-2">
                         <span>Total:</span>
                         <span>${footerTotal.toLocaleString()}</span>
                      </div>
                      <div className="flex justify-end gap-2 mt-4 pt-4 border-t border-slate-200">
                         <button 
                            onClick={handleDownloadPDF}
                            className="px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded hover:bg-slate-50 text-sm font-medium flex items-center gap-2"
                            title="Descargar PDF"
                         >
                            <Download size={16} /> {isViewMode ? 'Imprimir PDF' : 'Descargar PDF'}
                         </button>
                         {!isViewMode && (
                           <button onClick={() => setIsNewDocModalOpen(false)} className="px-4 py-2 bg-white border border-slate-300 text-slate-700 rounded hover:bg-slate-50 text-sm font-medium">
                              Borrar {docForm.type.toLowerCase()}
                           </button>
                         )}
                         {isViewMode ? (
                             <button onClick={() => setIsNewDocModalOpen(false)} className="px-6 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 text-sm font-medium">
                               Cerrar Vista
                             </button>
                         ) : (
                             <div className="relative flex">
                                <button onClick={handleSubmitDoc} className="px-4 py-2 bg-green-600 text-white rounded-l hover:bg-green-700 text-sm font-medium flex items-center">
                                   {editingId ? 'Guardar Cambios' : `Crear ${docForm.type}`}
                                </button>
                                <button className="px-2 py-2 bg-green-700 text-white rounded-r hover:bg-green-800 border-l border-green-800">
                                   <ChevronDown size={16} />
                                </button>
                             </div>
                         )}
                      </div>
                   </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* --- MODAL: REGISTER PAYMENT --- */}
      {isPaymentModalOpen && selectedSaleForPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-lg font-bold text-slate-800">Registrar Pago</h3>
              <button onClick={() => setIsPaymentModalOpen(false)}><X size={20} className="text-slate-400" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="bg-blue-50 p-3 rounded-lg">
                 <p className="text-xs text-blue-600 font-semibold uppercase">Documento</p>
                 <p className="text-sm font-medium text-slate-800">{selectedSaleForPayment.documentType} #{selectedSaleForPayment.documentNumber}</p>
                 <div className="flex justify-between mt-2 text-sm">
                   <span className="text-slate-600">Saldo Pendiente:</span>
                   <span className="font-bold text-blue-700">${selectedSaleForPayment.balance.toLocaleString()}</span>
                 </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Monto a Pagar</label>
                <div className="relative">
                  <DollarSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input 
                    type="number" 
                    value={paymentForm.amount}
                    onChange={(e) => setPaymentForm(prev => ({...prev, amount: e.target.value}))}
                    className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Método de Pago</label>
                <select 
                  value={paymentForm.method}
                  onChange={(e) => setPaymentForm(prev => ({...prev, method: e.target.value as any}))}
                  className="w-full p-2 border border-slate-300 rounded-lg bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option>Transferencia</option>
                  <option>Efectivo</option>
                  <option>Tarjeta</option>
                  <option>Cheque</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Referencia / Comprobante</label>
                <input 
                  type="text" 
                  value={paymentForm.reference}
                  onChange={(e) => setPaymentForm(prev => ({...prev, reference: e.target.value}))}
                  placeholder="Ej. Nº Operación 12345"
                  className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none bg-white text-slate-900"
                />
              </div>

              <button 
                onClick={handleSubmitPayment}
                className="w-full py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium shadow-sm mt-4"
              >
                Confirmar Pago
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL: DELETE CONFIRMATION --- */}
      {deleteConfirmation.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden">
            <div className="p-6 text-center">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600">
                <Trash2 size={24} />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2">¿Eliminar Documento?</h3>
              <p className="text-sm text-slate-500 mb-6">
                ¿Estás seguro de que deseas eliminar <span className="font-bold text-slate-700">{deleteConfirmation.number}</span>? Esta acción no se puede deshacer.
              </p>
              <div className="flex gap-3 justify-center">
                <button 
                  onClick={() => setDeleteConfirmation({ isOpen: false, id: null, number: '' })}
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
