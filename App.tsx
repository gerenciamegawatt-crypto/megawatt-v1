

import React, { useState } from 'react';
import { HashRouter } from 'react-router-dom';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './views/DashboardView';
import { InventoryView } from './views/InventoryView';
import { AssistantView } from './views/AssistantView';
import { CRMView } from './views/CRMView';
import { SalesView } from './views/SalesView';
import { PurchasesView } from './views/PurchasesView';
import { WorkOrdersView } from './views/WorkOrdersView';
import { UsersView } from './views/UsersView';
import { SettingsView } from './views/SettingsView'; // Import new view
import { ModuleType, GlobalState, Client, Sale, Payment, Supplier, PurchaseOrder, Expense, Product, Installer, WorkOrderBackup, User, Role, AppSettings } from './types';
import { Menu } from 'lucide-react';

// Helper para generar fechas dinámicas recientes
const getRecentDate = (daysAgo: number) => {
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  return date.toISOString().split('T')[0];
};

// Initial Mock Data
const initialState: GlobalState = {
  // --- SETTINGS INITIAL STATE ---
  settings: {
    companyName: 'Megawatt360°',
    logo: '',
    themeColor: 'indigo',
    fontFamily: 'Inter',
    backgroundColor: '#f8fafc', // Default slate-50
    textColor: '#0f172a',      // Default slate-900
    backgroundImage: ''
  },
  clients: [
    { id: '1', name: 'TechSolutions Ltda', taxId: '76.444.333-2', email: 'contacto@techsolutions.cl', phone: '+56912345678', address: 'Av. Providencia 1234', storeNumber: 'Oficina 502', segment: 'VIP', notes: 'Cliente frecuente.' },
    { id: '2', name: 'Constructora Andina', taxId: '88.111.222-5', email: 'pagos@candina.cl', phone: '+56987654321', address: 'Parque Industrial Lo Boza', storeNumber: 'Galpón 4', segment: 'Regular', notes: '' },
    { id: '3', name: 'Retail Express', taxId: '99.000.111-K', email: 'admin@retailexpress.com', phone: '+5622334455', address: 'Mall Plaza Vespucio', storeNumber: 'Local 104', segment: 'Nuevo', notes: 'Interesado en insumos.' },
  ],
  products: [
    { id: '101', code: 'LAP-001', name: 'Laptop Pro 14"', price: 1200000, cost: 900000, stock: 15, minStock: 5, category: 'Electrónica', location: 'Estante A-01' },
    { id: '102', code: 'MON-022', name: 'Monitor 27" 4K', price: 450000, cost: 300000, stock: 3, minStock: 5, category: 'Electrónica', location: 'Estante A-02' },
    { id: '103', code: 'SILL-005', name: 'Silla Ergonómica', price: 180000, cost: 100000, stock: 20, minStock: 8, category: 'Muebles', location: 'Pasillo Muebles' },
    { id: '104', code: 'MOU-010', name: 'Mouse Inalámbrico', price: 25000, cost: 12000, stock: 50, minStock: 10, category: 'Accesorios', location: 'Cajón 5B' },
  ],
  sales: [
    { 
      id: 'V-1001', documentType: 'Factura', documentNumber: 'F-001', clientId: '1', clientName: 'TechSolutions Ltda', date: getRecentDate(0), // Hoy
      items: [{productId: '101', productName: 'Laptop Pro 14"', quantity: 2, price: 1200000, total: 2400000}], 
      subtotal: 2400000, tax: 456000, total: 2856000, 
      payments: [{id: 'p1', date: getRecentDate(0), amount: 2856000, method: 'Transferencia'}],
      balance: 0,
      status: 'Pagada' 
    },
    { 
      id: 'V-1002', documentType: 'Factura', documentNumber: 'F-002', clientId: '2', clientName: 'Constructora Andina', date: getRecentDate(35), // Hace 35 días (Vencida)
      items: [{productId: '103', productName: 'Silla Ergonómica', quantity: 5, price: 180000, total: 900000}], 
      subtotal: 900000, tax: 171000, total: 1071000, 
      payments: [],
      balance: 1071000,
      status: 'Vencida' 
    },
    { 
      id: 'V-1003', documentType: 'Factura', documentNumber: 'F-003', clientId: '3', clientName: 'Retail Express', date: getRecentDate(2), // Hace 2 días
      items: [{productId: '102', productName: 'Monitor 27" 4K', quantity: 1, price: 450000, total: 450000}], 
      subtotal: 450000, tax: 85500, total: 535500, 
      payments: [],
      balance: 535500,
      status: 'Pendiente' 
    },
    { 
      id: 'V-1004', documentType: 'Nota de Crédito', documentNumber: 'NC-001', clientId: '1', clientName: 'TechSolutions Ltda', date: getRecentDate(5), // Hace 5 días
      items: [{productId: '104', productName: 'Mouse Inalámbrico', quantity: 10, price: 25000, total: 250000}], 
      subtotal: 250000, tax: 47500, total: 297500, 
      payments: [],
      balance: 0,
      status: 'Aprobada' 
    },
  ],
  orders: [
    {
      id: 'COT-100', documentType: 'Cotización', documentNumber: 'C-100', clientId: '2', clientName: 'Constructora Andina', date: getRecentDate(1),
      items: [{productId: '101', productName: 'Laptop Pro 14"', quantity: 5, price: 1200000, total: 6000000}],
      subtotal: 6000000, tax: 1140000, total: 7140000, payments: [], balance: 7140000, status: 'Pendiente'
    },
    {
      id: 'OV-200', documentType: 'Orden de Venta', documentNumber: 'OV-200', clientId: '1', clientName: 'TechSolutions Ltda', date: getRecentDate(2),
      items: [{productId: '104', productName: 'Mouse Inalámbrico', quantity: 50, price: 25000, total: 1250000}],
      subtotal: 1250000, tax: 237500, total: 1487500, payments: [], balance: 1487500, status: 'En Proceso'
    },
    {
      id: 'OT-300', documentType: 'Orden de Trabajo', documentNumber: 'OT-300', clientId: '3', clientName: 'Retail Express', date: getRecentDate(3),
      items: [{productId: 'SVC-001', productName: 'Instalación de Redes', quantity: 1, price: 500000, total: 500000}],
      subtotal: 500000, tax: 95000, total: 595000, payments: [], balance: 595000, status: 'Pendiente'
    }
  ],
  quotes: [
    { id: 'Q-001', clientName: 'TechSolutions Ltda', date: getRecentDate(1), total: 1500000, status: 'Aprobada' },
  ],
  suppliers: [
    { id: 'S-01', name: 'Importadora Global', taxId: '77.111.222-3', contactPerson: 'María Pérez', email: 'ventas@global.cl', phone: '+56988776655', address: 'Av. Puerto 100', paymentTerms: '30 días', category: 'Tecnología' },
    { id: 'S-02', name: 'Muebles Industriales SA', taxId: '78.333.444-5', contactPerson: 'Carlos Ruiz', email: 'cruiz@mueblesind.cl', phone: '+5622445566', address: 'Camino Melipilla 500', paymentTerms: 'Contado', category: 'Muebles' },
    { id: 'S-03', name: 'Distribuidora Office', taxId: '76.555.888-9', contactPerson: 'Ana López', email: 'pedidos@office.cl', phone: '+56911223344', address: 'Centro 400', paymentTerms: '30 días', category: 'Suministros' }
  ],
  purchaseOrders: [
    { id: 'OC-100', documentNumber: 'OC-2024-001', supplierId: 'S-01', supplierName: 'Importadora Global', date: getRecentDate(10), items: [{productId: '101', productName: 'Laptop Pro 14"', quantity: 10, price: 900000, total: 9000000}], total: 9000000, status: 'Recibida' },
    { id: 'OC-101', documentNumber: 'OC-2024-002', supplierId: 'S-02', supplierName: 'Muebles Industriales SA', date: getRecentDate(2), items: [{productId: '103', productName: 'Silla Ergonómica', quantity: 20, price: 100000, total: 2000000}], total: 2000000, status: 'Pendiente' }
  ],
  expenses: [
    { id: 'E-001', description: 'Pago de Internet Fibra', category: 'Servicios', amount: 45000, date: getRecentDate(15), supplierName: 'Movistar' },
    { id: 'E-002', description: 'Compra artículos aseo', category: 'Suministros', amount: 25000, date: getRecentDate(5), supplierName: 'Lider' },
    { id: 'E-003', description: 'Arriendo Oficina Marzo', category: 'Arriendo', amount: 800000, date: getRecentDate(20) }
  ],
  installers: [
    { id: 'INS-1', name: 'Pedro Rodríguez', specialty: 'Electricista Certificado', phone: '+569 1111 2222', email: 'pedro@megawatt.cl', status: 'Activo' },
    { id: 'INS-2', name: 'Claudio Bravo', specialty: 'Redes y Datos', phone: '+569 3333 4444', email: 'claudio@megawatt.cl', status: 'Activo' }
  ],
  workOrderBackups: [
    { 
      id: 'B-001', otReference: 'OT-299', clientName: 'TechSolutions Ltda', installerId: 'INS-1', installerName: 'Pedro Rodríguez',
      completionDate: getRecentDate(10), description: 'Instalación de tableros eléctricos en sala de servidores.',
      checkList: [{task: 'Instalación', done: true}], hasSignature: true, photosCount: 4, status: 'Finalizada'
    }
  ],
  users: [
    { id: 'u1', name: 'Juan Silva', email: 'admin@megawatt.cl', roleId: 'r1', roleName: 'Administrador', status: 'Activo', lastLogin: getRecentDate(0) + ' 10:00' },
    { id: 'u2', name: 'Maria Gonzalez', email: 'ventas@megawatt.cl', roleId: 'r2', roleName: 'Vendedor', status: 'Activo', lastLogin: getRecentDate(1) + ' 15:30' },
    { id: 'u3', name: 'Pedro Martinez', email: 'bodega@megawatt.cl', roleId: 'r3', roleName: 'Bodeguero', status: 'Activo', lastLogin: getRecentDate(2) + ' 08:15' }
  ],
  roles: [
    { id: 'r1', name: 'Administrador', description: 'Acceso total al sistema y configuración', permissions: ['all'] },
    { id: 'r2', name: 'Vendedor', description: 'Gestión de ventas, clientes y creación de documentos', permissions: ['crm_view', 'crm_edit', 'sales_view', 'sales_create'] },
    { id: 'r3', name: 'Bodeguero', description: 'Control de inventario, stock y movimientos', permissions: ['inventory_view', 'inventory_edit'] }
  ]
};

const App: React.FC = () => {
  const [activeModule, setActiveModule] = useState<ModuleType>(ModuleType.DASHBOARD);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [appData, setAppData] = useState<GlobalState>(initialState);

  // Handlers exist for other modules...
  const handleAddClient = (newClient: Client) => setAppData(prev => ({...prev, clients: [...prev.clients, newClient]}));
  const handleUpdateClient = (updatedClient: Client) => setAppData(prev => ({...prev, clients: prev.clients.map(c => c.id === updatedClient.id ? updatedClient : c)}));
  
  const handleAddSale = (newSale: Sale) => {
    const targetList = ['Cotización', 'Orden de Venta', 'Orden de Trabajo'].includes(newSale.documentType) ? 'orders' : 'sales';
    setAppData(prev => ({...prev, [targetList]: [newSale, ...prev[targetList]]}));
  };
  const handleUpdateSale = (updatedSale: Sale) => setAppData(prev => ({...prev, sales: prev.sales.map(s => s.id === updatedSale.id ? updatedSale : s), orders: prev.orders.map(s => s.id === updatedSale.id ? updatedSale : s)}));
  const handleRegisterPayment = (saleId: string, payment: Payment) => {
    setAppData(prev => ({
      ...prev,
      sales: prev.sales.map(sale => {
        if (sale.id === saleId) {
          const newPayments = [...sale.payments, payment];
          const totalPaid = newPayments.reduce((sum, p) => sum + p.amount, 0);
          const newBalance = sale.total - totalPaid;
          let newStatus = sale.status;
          if (newBalance <= 0) newStatus = 'Pagada';
          else if (totalPaid > 0) newStatus = 'Parcial';
          else if (sale.status === 'Vencida') newStatus = 'Vencida'; 
          else newStatus = 'Pendiente';
          return { ...sale, payments: newPayments, balance: Math.max(0, newBalance), status: newStatus };
        }
        return sale;
      })
    }));
  };
  const handleDeleteSale = (saleId: string) => setAppData(prev => ({...prev, sales: prev.sales.filter(s => s.id !== saleId), orders: prev.orders.filter(s => s.id !== saleId)}));
  const handleAddSupplier = (supplier: Supplier) => setAppData(prev => ({ ...prev, suppliers: [...prev.suppliers, supplier] }));
  const handleAddPurchaseOrder = (po: PurchaseOrder) => setAppData(prev => ({ ...prev, purchaseOrders: [po, ...prev.purchaseOrders] }));
  const handleAddExpense = (expense: Expense) => setAppData(prev => ({ ...prev, expenses: [expense, ...prev.expenses] }));
  const handleAddProduct = (product: Product) => setAppData(prev => ({ ...prev, products: [...prev.products, product] }));
  const handleUpdateProduct = (product: Product) => setAppData(prev => ({ ...prev, products: prev.products.map(p => p.id === product.id ? product : p) }));
  const handleDeleteProduct = (productId: string) => setAppData(prev => ({ ...prev, products: prev.products.filter(p => p.id !== productId) }));
  const handleAddBackup = (backup: WorkOrderBackup) => {
    setAppData(prev => {
      const newBackups = [backup, ...prev.workOrderBackups];
      const updatedOrders = prev.orders.map((order) => {
        if ((backup.otId && order.id === backup.otId) || (order.documentNumber === backup.otReference && order.documentType === 'Orden de Trabajo')) {
           return { ...order, status: 'Por Aprobar' as const };
        }
        return order;
      });
      return { ...prev, workOrderBackups: newBackups, orders: updatedOrders };
    });
  };
  const handleAddInstaller = (installer: Installer) => setAppData(prev => ({ ...prev, installers: [...prev.installers, installer] }));
  const handleUpdateInstaller = (updatedInstaller: Installer) => setAppData(prev => ({ ...prev, installers: prev.installers.map(i => i.id === updatedInstaller.id ? updatedInstaller : i) }));
  const handleDeleteInstaller = (installerId: string) => setAppData(prev => ({ ...prev, installers: prev.installers.filter(i => i.id !== installerId) }));
  const handleAddUser = (user: User) => setAppData(prev => ({ ...prev, users: [...prev.users, user] }));
  const handleUpdateUser = (updatedUser: User) => setAppData(prev => ({ ...prev, users: prev.users.map(u => u.id === updatedUser.id ? updatedUser : u) }));
  const handleDeleteUser = (userId: string) => setAppData(prev => ({ ...prev, users: prev.users.filter(u => u.id !== userId) }));
  const handleAddRole = (role: Role) => setAppData(prev => ({ ...prev, roles: [...prev.roles, role] }));
  const handleUpdateRole = (updatedRole: Role) => setAppData(prev => ({ ...prev, roles: prev.roles.map(r => r.id === updatedRole.id ? updatedRole : r), users: prev.users.map(u => u.roleId === updatedRole.id ? { ...u, roleName: updatedRole.name } : u) }));
  const handleDeleteRole = (roleId: string) => setAppData(prev => ({ ...prev, roles: prev.roles.filter(r => r.id !== roleId) }));

  // --- Handler for Settings ---
  const handleUpdateSettings = (newSettings: AppSettings) => {
    setAppData(prev => ({ ...prev, settings: newSettings }));
  };

  const renderContent = () => {
    switch (activeModule) {
      case ModuleType.DASHBOARD:
        return <DashboardView data={appData} />;
      case ModuleType.INVENTORY:
        return <InventoryView data={appData} onAddProduct={handleAddProduct} onUpdateProduct={handleUpdateProduct} onDeleteProduct={handleDeleteProduct} />;
      case ModuleType.AI_ASSISTANT:
        return <AssistantView data={appData} />;
      case ModuleType.CRM:
        return <CRMView clients={appData.clients} onAddClient={handleAddClient} onUpdateClient={handleUpdateClient} />;
      case ModuleType.SALES:
        return <SalesView sales={appData.sales} orders={appData.orders} products={appData.products} clients={appData.clients} onAddSale={handleAddSale} onUpdateSale={handleUpdateSale} onRegisterPayment={handleRegisterPayment} onDeleteSale={handleDeleteSale} />;
      case ModuleType.WORK_ORDERS:
        return <WorkOrdersView backups={appData.workOrderBackups} installers={appData.installers} orders={appData.orders} onAddBackup={handleAddBackup} onAddInstaller={handleAddInstaller} onUpdateInstaller={handleUpdateInstaller} onDeleteInstaller={handleDeleteInstaller} />;
      case ModuleType.PURCHASES:
        return <PurchasesView suppliers={appData.suppliers} purchaseOrders={appData.purchaseOrders} expenses={appData.expenses} products={appData.products} onAddSupplier={handleAddSupplier} onAddPurchaseOrder={handleAddPurchaseOrder} onAddExpense={handleAddExpense} />;
      case ModuleType.USERS:
        return <UsersView users={appData.users} roles={appData.roles} onAddUser={handleAddUser} onUpdateUser={handleUpdateUser} onDeleteUser={handleDeleteUser} onAddRole={handleAddRole} onUpdateRole={handleUpdateRole} onDeleteRole={handleDeleteRole} />;
      case ModuleType.SETTINGS:
        return <SettingsView settings={appData.settings} onUpdateSettings={handleUpdateSettings} />;
      default:
        return <div>En Construcción</div>;
    }
  };

  return (
    <HashRouter>
      <div 
        className="flex h-screen overflow-hidden relative" 
        style={{ 
          fontFamily: appData.settings.fontFamily,
          backgroundColor: appData.settings.backgroundColor || '#f8fafc',
          backgroundImage: appData.settings.backgroundImage ? `url(${appData.settings.backgroundImage})` : undefined,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
          color: appData.settings.textColor || '#0f172a'
        }}
      >
        {isMobileMenuOpen && (
          <div className="fixed inset-0 bg-black/50 z-20 md:hidden" onClick={() => setIsMobileMenuOpen(false)} />
        )}
        
        <div className={`fixed inset-y-0 left-0 z-30 transform ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 transition-transform duration-200 ease-in-out`}>
           <Sidebar 
              activeModule={activeModule} 
              onChangeModule={(m) => { setActiveModule(m); setIsMobileMenuOpen(false); }} 
              settings={appData.settings} // Pass settings to Sidebar
           />
        </div>

        <main className="flex-1 flex flex-col overflow-hidden">
          <header className="bg-white border-b border-slate-200 h-16 flex items-center px-6 justify-between flex-shrink-0">
            <div className="flex items-center gap-4">
              <button className="md:hidden p-2 hover:bg-slate-100 rounded-lg" onClick={() => setIsMobileMenuOpen(true)}>
                <Menu size={20} />
              </button>
              <h2 className="text-lg font-semibold text-slate-800 capitalize">
                {activeModule === ModuleType.AI_ASSISTANT ? 'Asistente Inteligente' : 
                 activeModule === ModuleType.CRM ? 'Gestión de Clientes' :
                 activeModule === ModuleType.SALES ? 'Sistema de Gestión Integrado (SIG)' :
                 activeModule === ModuleType.WORK_ORDERS ? 'Respaldos y Técnicos' :
                 activeModule === ModuleType.PURCHASES ? 'Compras y Gastos' :
                 activeModule === ModuleType.USERS ? 'Gestión de Usuarios y Roles' :
                 activeModule === ModuleType.SETTINGS ? 'Configuración General' :
                 activeModule.toLowerCase()}
              </h2>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-4 md:p-8">
            {renderContent()}
          </div>
        </main>

        {/* Floating WhatsApp Button */}
        <a href="https://wa.me/56912345678" target="_blank" rel="noopener noreferrer" className="fixed bottom-6 right-6 z-50 group hover:scale-105 transition-transform duration-300" title="Chat Soporte">
          <div className="relative">
             <div className="absolute bottom-full right-0 mb-3 w-max px-3 py-1 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none shadow-lg">
                Chat con Administrador
                <div className="absolute top-full right-4 -mt-1 border-4 border-transparent border-t-slate-800"></div>
             </div>
             <div className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-white shadow-xl border-4 border-white overflow-hidden flex items-center justify-center relative z-10">
                <img src="https://cdn3d.iconscout.com/3d/premium/thumb/plumber-5654631-4712530.png" alt="Soporte" className="w-full h-full object-cover" onError={(e) => { e.currentTarget.src = "https://cdn-icons-png.flaticon.com/512/4140/4140048.png"; }} />
             </div>
             <div className="absolute -bottom-1 -right-1 bg-[#25D366] text-white p-1.5 rounded-full shadow-md border-2 border-white z-20 flex items-center justify-center">
                 <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.592 2.669-.698c.965.587 2.072.897 3.208.898 3.18 0 5.767-2.587 5.767-5.766.001-3.185-2.584-5.779-5.764-5.779zm3.392 7.791c-.356.593-1.743 1.125-2.029 1.18-.284.053-.59.081-1.037-.101-.652-.266-1.503-.799-2.083-1.315-.719-.64-1.258-1.579-1.408-1.849-.151-.271-.016-.418.118-.553.12-.12.27-.312.404-.469.136-.156.179-.265.269-.444.089-.179.045-.337-.023-.473-.067-.134-.606-1.458-.83-1.996-.217-.521-.438-.451-.601-.459l-.513-.008c-.179 0-.468.067-.712.336-.244.27-1.165 1.139-1.165 2.776 0 1.638 1.193 3.22 1.359 3.447.167.226 2.348 3.586 5.69 5.028 2.247.969 2.705.776 3.193.729.488-.047 1.578-.645 1.8-1.267.223-.622.223-1.155.156-1.267-.067-.111-.246-.179-.516-.314z"/></svg>
             </div>
          </div>
        </a>
      </div>
    </HashRouter>
  );
};

export default App;