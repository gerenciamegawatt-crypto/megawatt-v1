

// Tipos de datos para la aplicación

export enum ModuleType {
  DASHBOARD = 'DASHBOARD',
  CRM = 'CRM',
  SALES = 'SALES',
  PURCHASES = 'PURCHASES',
  INVENTORY = 'INVENTORY',
  USERS = 'USERS',
  WORK_ORDERS = 'WORK_ORDERS',
  AI_ASSISTANT = 'AI_ASSISTANT',
  SETTINGS = 'SETTINGS' // New Module
}

export interface Client {
  id: string;
  name: string;
  taxId: string; // RUT/ID Fiscal
  email: string;
  phone: string;
  address?: string; // Dirección
  storeNumber?: string; // Número de local/oficina
  segment: 'VIP' | 'Regular' | 'Nuevo';
  notes: string;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  price: number;
  cost: number;
  stock: number;
  minStock: number;
  category: string;
  image?: string; // URL or base64 of the product image
  location?: string; // Warehouse/Shelf location
}

export interface SaleItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  total: number;
  taxType?: 'IVA 19%' | 'Exento' | 'Sin IVA';
}

export interface Payment {
  id: string;
  date: string;
  amount: number;
  method: 'Efectivo' | 'Transferencia' | 'Tarjeta' | 'Cheque';
  reference?: string;
}

export type DocumentType = 'Factura' | 'Boleta' | 'Nota de Crédito' | 'Nota de Débito' | 'Cotización' | 'Orden de Venta' | 'Orden de Trabajo';

export interface Sale {
  id: string;
  documentType: DocumentType;
  documentNumber?: string; // Folio
  clientId: string;
  clientName: string;
  date: string;
  items: SaleItem[];
  subtotal: number;
  tax: number;
  total: number;
  payments: Payment[];
  balance: number; // Saldo pendiente
  status: 'Pendiente' | 'Pagada' | 'Parcial' | 'Vencida' | 'Anulada' | 'Aprobada' | 'Rechazada' | 'En Proceso' | 'Por Aprobar'; 
  storeNumber?: string; // Número de local asociado a la venta
}

// Mantenemos Quote por compatibilidad, aunque ahora se integra conceptualmente en Sale con documentType
export interface Quote {
  id: string;
  clientName: string;
  date: string;
  total: number;
  status: 'Pendiente' | 'Aprobada' | 'Rechazada';
}

export interface Supplier {
  id: string;
  name: string;
  taxId: string;
  contactPerson: string;
  email: string;
  phone: string;
  address: string;
  paymentTerms: 'Contado' | '30 días' | '60 días' | 'Contra Entrega';
  category: string;
}

export interface PurchaseOrder {
  id: string;
  documentNumber: string;
  supplierId: string;
  supplierName: string;
  date: string;
  items: SaleItem[]; // Reutilizamos SaleItem para simplificar
  total: number;
  status: 'Pendiente' | 'Recibida' | 'Cancelada';
}

export type ExpenseCategory = 'Servicios' | 'Suministros' | 'Arriendo' | 'Nómina' | 'Impuestos' | 'Otros';

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  supplierName?: string; // Opcional, si el gasto está asociado a un proveedor
}

// --- Interfaces for Work Orders Module ---

export interface Installer {
  id: string;
  name: string;
  specialty: string; // Electricista, Redes, General, etc.
  phone: string;
  email: string;
  status: 'Activo' | 'Inactivo';
}

export interface WorkOrderBackup {
  id: string;
  otReference: string; // Reference to the OT number (e.g., OT-300)
  otId?: string; // Optional Link to the original Order ID
  clientName: string;
  receiverName?: string; // Person who signed/received
  installerId: string;
  installerName: string;
  completionDate: string;
  description: string;
  checkList: { task: string; done: boolean }[];
  hasSignature: boolean; // Simulated signature
  photosCount: number; // Simulated photo count
  photos?: string[]; // Actual photo URLs for the report
  status: 'Finalizada' | 'Observaciones' | 'Pendiente Firma' | 'Pendiente' | 'En Progreso';
}

// --- New Interfaces for Users Module ---

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[]; // List of permission codes
}

export interface User {
  id: string;
  name: string;
  email: string;
  roleId: string;
  roleName: string; // Denormalized for easier display
  status: 'Activo' | 'Inactivo';
  lastLogin?: string;
  avatar?: string; // Optional avatar URL
}

// --- Interface for App Configuration ---
export interface AppSettings {
  companyName: string;
  logo: string; // Base64 string for the image
  themeColor: string; // Can be a preset name ('indigo') or a hex code ('#123456')
  fontFamily: string; // Changed to string to support many fonts
  // New customization fields
  backgroundColor?: string;
  backgroundImage?: string;
  textColor?: string;
}

export interface GlobalState {
  clients: Client[];
  products: Product[];
  sales: Sale[]; // Aquí almacenaremos Facturas, Notas, etc.
  quotes: Quote[]; // Legacy o uso específico
  orders: Sale[]; // Para Órdenes de Venta/Trabajo separadas visualmente si se desea
  suppliers: Supplier[];
  purchaseOrders: PurchaseOrder[];
  expenses: Expense[];
  installers: Installer[];
  workOrderBackups: WorkOrderBackup[];
  users: User[];
  roles: Role[];
  settings: AppSettings; // Global Settings
}