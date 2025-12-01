
import React from 'react';
import { ModuleType, AppSettings } from '../types';
import { LayoutDashboard, Users, ShoppingCart, Truck, Package, Bot, ClipboardCheck, UserCog, Settings } from 'lucide-react';

interface SidebarProps {
  activeModule: ModuleType;
  onChangeModule: (module: ModuleType) => void;
  settings: AppSettings;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeModule, onChangeModule, settings }) => {
  const menuItems = [
    { id: ModuleType.DASHBOARD, label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { id: ModuleType.CRM, label: 'Clientes (CRM)', icon: <Users size={20} /> },
    { id: ModuleType.SALES, label: 'SIG', icon: <ShoppingCart size={20} /> },
    { id: ModuleType.WORK_ORDERS, label: 'Respaldos OT', icon: <ClipboardCheck size={20} /> },
    { id: ModuleType.PURCHASES, label: 'Compras', icon: <Truck size={20} /> },
    { id: ModuleType.INVENTORY, label: 'Inventario', icon: <Package size={20} /> },
    { id: ModuleType.USERS, label: 'Usuarios', icon: <UserCog size={20} /> },
    { id: ModuleType.AI_ASSISTANT, label: 'Asistente IA', icon: <Bot size={20} /> },
    { id: ModuleType.SETTINGS, label: 'Configuración', icon: <Settings size={20} /> },
  ];

  // Helper to check if theme is custom hex
  const isCustomColor = settings.themeColor.startsWith('#');

  // Get classes for preset colors (legacy support)
  const getPresetActiveClasses = () => {
    switch (settings.themeColor) {
      case 'blue': return 'bg-blue-600 text-white shadow-md shadow-blue-100';
      case 'emerald': return 'bg-emerald-600 text-white shadow-md shadow-emerald-100';
      case 'rose': return 'bg-rose-600 text-white shadow-md shadow-rose-100';
      case 'orange': return 'bg-orange-600 text-white shadow-md shadow-orange-100';
      case 'slate': return 'bg-slate-700 text-white shadow-md shadow-slate-100';
      default: return 'bg-indigo-600 text-white shadow-md shadow-indigo-100'; // Default indigo
    }
  };

  const getPresetAvatarClass = () => {
    switch (settings.themeColor) {
      case 'blue': return 'bg-gradient-to-tr from-blue-500';
      case 'emerald': return 'bg-gradient-to-tr from-emerald-500';
      case 'rose': return 'bg-gradient-to-tr from-rose-500';
      case 'orange': return 'bg-gradient-to-tr from-orange-500';
      case 'slate': return 'bg-gradient-to-tr from-slate-500';
      default: return 'bg-gradient-to-tr from-indigo-500';
    }
  };

  return (
    <div className="w-64 bg-white h-screen flex-shrink-0 flex flex-col text-slate-800 transition-all duration-300 border-r border-slate-200 shadow-xl z-20">
      <div className="p-6 border-b border-slate-100">
        <div className="flex flex-col items-center justify-center text-center">
            {settings.logo ? (
                <img 
                    src={settings.logo} 
                    alt="Logo Empresa" 
                    className="w-16 h-16 object-contain mb-3 p-1" 
                />
            ) : (
                /* Logo Fallback / Default */
                <svg className="w-12 h-12 mb-3 shrink-0" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                        <linearGradient id="globeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor={isCustomColor ? settings.themeColor : "#38bdf8"} />
                        <stop offset="100%" stopColor={isCustomColor ? settings.themeColor : "#0284c7"} />
                        </linearGradient>
                    </defs>
                    <circle cx="50" cy="50" r="45" fill="url(#globeGrad)" />
                    <path d="M35 88L65 12" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />
                    <path d="M58 88L88 12" stroke="#1e293b" strokeWidth="8" strokeLinecap="round" />
                    <path d="M70 50 L88 15 L98 35" stroke="#dc2626" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            )}
            <span className="text-lg font-bold tracking-tight leading-tight text-slate-900">{settings.companyName || 'Megawatt360°'}</span>
        </div>
      </div>
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = activeModule === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onChangeModule(item.id)}
              style={isActive && isCustomColor ? { backgroundColor: settings.themeColor, color: '#ffffff' } : {}}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? isCustomColor 
                      ? 'shadow-md' // Style prop handles bg color
                      : getPresetActiveClasses()
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          );
        })}
      </nav>
      <div className="p-4 border-t border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-3">
          <div 
             className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold text-white shadow-sm ${!isCustomColor ? getPresetAvatarClass() : ''} to-slate-500`}
             style={isCustomColor ? { background: `linear-gradient(135deg, ${settings.themeColor}, #1e293b)` } : {}}
          >
            JS
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">Juan Silva</p>
            <p className="text-xs text-slate-500">Administrador</p>
          </div>
        </div>
      </div>
    </div>
  );
};
