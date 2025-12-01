
import React, { useState } from 'react';
import { User, Role } from '../types';
import { Search, Plus, UserCog, Shield, Edit2, Trash2, CheckCircle, X, Save, Lock, Mail, Key, Send } from 'lucide-react';

interface UsersViewProps {
  users: User[];
  roles: Role[];
  onAddUser: (user: User) => void;
  onUpdateUser: (user: User) => void;
  onDeleteUser: (id: string) => void;
  onAddRole: (role: Role) => void;
  onUpdateRole: (role: Role) => void;
  onDeleteRole: (id: string) => void;
}

const AVAILABLE_PERMISSIONS = [
  { id: 'dashboard_view', label: 'Ver Dashboard', category: 'General' },
  { id: 'crm_view', label: 'Ver Clientes', category: 'CRM' },
  { id: 'crm_edit', label: 'Editar Clientes', category: 'CRM' },
  { id: 'sales_view', label: 'Ver Ventas', category: 'Ventas' },
  { id: 'sales_create', label: 'Crear/Editar Ventas', category: 'Ventas' },
  { id: 'inventory_view', label: 'Ver Inventario', category: 'Inventario' },
  { id: 'inventory_edit', label: 'Editar Inventario', category: 'Inventario' },
  { id: 'workorders_manage', label: 'Gestionar OTs', category: 'Operaciones' },
  { id: 'users_manage', label: 'Gestionar Usuarios', category: 'Administración' },
];

export const UsersView: React.FC<UsersViewProps> = ({ 
  users, roles, onAddUser, onUpdateUser, onDeleteUser, onAddRole, onUpdateRole, onDeleteRole 
}) => {
  const [activeTab, setActiveTab] = useState<'users' | 'roles'>('users');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Modal States
  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isRoleModalOpen, setIsRoleModalOpen] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false); // New Modal for Email Confirmation

  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);

  // Forms
  const [userForm, setUserForm] = useState<Omit<User, 'id' | 'roleName' | 'lastLogin'>>({
    name: '', email: '', roleId: '', status: 'Activo'
  });
  const [roleForm, setRoleForm] = useState<Omit<Role, 'id'>>({
    name: '', description: '', permissions: []
  });

  // Pending User Data (Waiting for email confirmation)
  const [pendingUser, setPendingUser] = useState<User | null>(null);

  // Delete Confirmation State
  const [deleteConfirm, setDeleteConfirm] = useState<{isOpen: boolean, type: 'user'|'role', id: string}>({
    isOpen: false, type: 'user', id: ''
  });

  // Derived Data
  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const filteredRoles = roles.filter(r => 
    r.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // --- Handlers Users ---
  const handleOpenUserModal = (user?: User) => {
    if (user) {
      setEditingUserId(user.id);
      setUserForm({ name: user.name, email: user.email, roleId: user.roleId, status: user.status });
    } else {
      setEditingUserId(null);
      // Default to first role if available
      setUserForm({ name: '', email: '', roleId: roles[0]?.id || '', status: 'Activo' });
    }
    setIsUserModalOpen(true);
  };

  const handleSubmitUser = (e: React.FormEvent) => {
    e.preventDefault();
    const role = roles.find(r => r.id === userForm.roleId);
    if (!role) return;

    if (editingUserId) {
        // Update existing user directly
        onUpdateUser({ 
            id: editingUserId, 
            ...userForm, 
            roleName: role.name,
            lastLogin: users.find(u => u.id === editingUserId)?.lastLogin 
        });
        setIsUserModalOpen(false);
    } else {
        // Create new user - Intercept to ask about email
        const newUser: User = { 
            id: Date.now().toString(), 
            ...userForm, 
            roleName: role.name,
            lastLogin: 'Nunca' 
        };
        setPendingUser(newUser);
        setIsEmailModalOpen(true); // Open confirmation modal
    }
  };

  const handleConfirmEmailSend = () => {
    if (pendingUser) {
        // Simulate sending email logic
        console.log(`Enviando correo a ${pendingUser.email} con contraseña temporal: Mw2024!`);
        // In a real app, you would call an API here
        
        onAddUser(pendingUser);
        
        // Reset and close
        setPendingUser(null);
        setIsEmailModalOpen(false);
        setIsUserModalOpen(false);
    }
  };

  const handleSkipEmail = () => {
      if (pendingUser) {
          onAddUser(pendingUser);
          
          // Reset and close
          setPendingUser(null);
          setIsEmailModalOpen(false);
          setIsUserModalOpen(false);
      }
  };

  // --- Handlers Roles ---
  const handleOpenRoleModal = (role?: Role) => {
    if (role) {
      setEditingRoleId(role.id);
      setRoleForm({ name: role.name, description: role.description, permissions: role.permissions });
    } else {
      setEditingRoleId(null);
      setRoleForm({ name: '', description: '', permissions: [] });
    }
    setIsRoleModalOpen(true);
  };

  const handleTogglePermission = (permId: string) => {
    setRoleForm(prev => {
        const hasPerm = prev.permissions.includes(permId);
        return {
            ...prev,
            permissions: hasPerm 
                ? prev.permissions.filter(p => p !== permId)
                : [...prev.permissions, permId]
        };
    });
  };

  const handleSubmitRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingRoleId) {
        onUpdateRole({ id: editingRoleId, ...roleForm });
    } else {
        onAddRole({ id: Date.now().toString(), ...roleForm });
    }
    setIsRoleModalOpen(false);
  };

  const handleDeleteRequest = (type: 'user' | 'role', id: string) => {
    setDeleteConfirm({ isOpen: true, type, id });
  };

  const confirmDelete = () => {
    if (deleteConfirm.type === 'user') {
        onDeleteUser(deleteConfirm.id);
    } else {
        onDeleteRole(deleteConfirm.id);
    }
    setDeleteConfirm({ isOpen: false, type: 'user', id: '' });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Gestión de Usuarios</h2>
           <p className="text-sm text-slate-500">Administra el acceso y los permisos del sistema.</p>
        </div>
        <div className="flex bg-white p-1 rounded-lg border border-slate-200 shadow-sm">
           <button 
             onClick={() => setActiveTab('users')}
             className={`px-4 py-2 text-sm font-medium rounded-md flex items-center gap-2 transition-all ${activeTab === 'users' ? 'bg-indigo-50 text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
           >
             <UserCog size={16} /> Usuarios
           </button>
           <button 
             onClick={() => setActiveTab('roles')}
             className={`px-4 py-2 text-sm font-medium rounded-md flex items-center gap-2 transition-all ${activeTab === 'roles' ? 'bg-indigo-50 text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
           >
             <Shield size={16} /> Roles y Permisos
           </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden min-h-[500px]">
         
         {/* Toolbar */}
         <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="relative w-full sm:w-80">
               <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={18} />
               <input 
                  type="text" 
                  placeholder={activeTab === 'users' ? "Buscar usuario..." : "Buscar rol..."}
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
               />
            </div>
            <button 
               onClick={() => activeTab === 'users' ? handleOpenUserModal() : handleOpenRoleModal()}
               className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 text-sm font-medium transition-colors shadow-sm"
            >
               <Plus size={18} /> {activeTab === 'users' ? 'Nuevo Usuario' : 'Nuevo Rol'}
            </button>
         </div>

         {/* Content: Users List */}
         {activeTab === 'users' && (
            <div className="overflow-x-auto">
               <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                     <tr>
                        <th className="px-6 py-4">Usuario</th>
                        <th className="px-6 py-4">Rol Asignado</th>
                        <th className="px-6 py-4">Estado</th>
                        <th className="px-6 py-4">Último Acceso</th>
                        <th className="px-6 py-4 text-center">Acciones</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                     {filteredUsers.map(user => (
                        <tr key={user.id} className="hover:bg-slate-50/50 transition-colors">
                           <td className="px-6 py-4">
                              <div className="flex items-center gap-3">
                                 <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">
                                    {user.name.substring(0, 2).toUpperCase()}
                                 </div>
                                 <div>
                                    <p className="font-medium text-slate-800">{user.name}</p>
                                    <p className="text-xs text-slate-500">{user.email}</p>
                                 </div>
                              </div>
                           </td>
                           <td className="px-6 py-4">
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                                 <Shield size={12} /> {user.roleName}
                              </span>
                           </td>
                           <td className="px-6 py-4">
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.status === 'Activo' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                 {user.status}
                              </span>
                           </td>
                           <td className="px-6 py-4 text-slate-500 text-xs">
                              {user.lastLogin || 'Nunca'}
                           </td>
                           <td className="px-6 py-4 text-center">
                              <div className="flex items-center justify-center gap-2">
                                 <button onClick={() => handleOpenUserModal(user)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors" title="Editar">
                                    <Edit2 size={16} />
                                 </button>
                                 <button onClick={() => handleDeleteRequest('user', user.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors" title="Eliminar">
                                    <Trash2 size={16} />
                                 </button>
                              </div>
                           </td>
                        </tr>
                     ))}
                     {filteredUsers.length === 0 && (
                        <tr><td colSpan={5} className="p-8 text-center text-slate-400">No se encontraron usuarios.</td></tr>
                     )}
                  </tbody>
               </table>
            </div>
         )}

         {/* Content: Roles List */}
         {activeTab === 'roles' && (
            <div className="overflow-x-auto">
               <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-200">
                     <tr>
                        <th className="px-6 py-4">Nombre del Rol</th>
                        <th className="px-6 py-4">Descripción</th>
                        <th className="px-6 py-4">Permisos</th>
                        <th className="px-6 py-4 text-center">Acciones</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                     {filteredRoles.map(role => (
                        <tr key={role.id} className="hover:bg-slate-50/50 transition-colors">
                           <td className="px-6 py-4">
                              <div className="font-medium text-slate-800 flex items-center gap-2">
                                 <Shield size={16} className="text-indigo-600" />
                                 {role.name}
                              </div>
                           </td>
                           <td className="px-6 py-4 text-slate-600">
                              {role.description}
                           </td>
                           <td className="px-6 py-4">
                              <div className="flex flex-wrap gap-1">
                                 {role.permissions.includes('all') ? (
                                     <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded text-xs font-medium border border-purple-200">Acceso Total</span>
                                 ) : (
                                     <>
                                        {role.permissions.slice(0, 3).map(p => {
                                            const label = AVAILABLE_PERMISSIONS.find(ap => ap.id === p)?.label || p;
                                            return <span key={p} className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-xs border border-slate-200">{label}</span>
                                        })}
                                        {role.permissions.length > 3 && (
                                            <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-xs border border-slate-200">+{role.permissions.length - 3} más</span>
                                        )}
                                        {role.permissions.length === 0 && <span className="text-xs text-slate-400 italic">Sin permisos</span>}
                                     </>
                                 )}
                              </div>
                           </td>
                           <td className="px-6 py-4 text-center">
                              <div className="flex items-center justify-center gap-2">
                                 <button onClick={() => handleOpenRoleModal(role)} className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded transition-colors" title="Editar">
                                    <Edit2 size={16} />
                                 </button>
                                 <button onClick={() => handleDeleteRequest('role', role.id)} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors" title="Eliminar">
                                    <Trash2 size={16} />
                                 </button>
                              </div>
                           </td>
                        </tr>
                     ))}
                     {filteredRoles.length === 0 && (
                        <tr><td colSpan={4} className="p-8 text-center text-slate-400">No se encontraron roles.</td></tr>
                     )}
                  </tbody>
               </table>
            </div>
         )}
      </div>

      {/* --- Modal: New/Edit User --- */}
      {isUserModalOpen && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden">
               <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <h3 className="font-bold text-slate-800">{editingUserId ? 'Editar Usuario' : 'Nuevo Usuario'}</h3>
                  <button onClick={() => setIsUserModalOpen(false)}><X size={20} className="text-slate-400"/></button>
               </div>
               <form onSubmit={handleSubmitUser} className="p-6 space-y-4">
                  <div>
                     <label className="text-xs font-semibold text-slate-500 uppercase">Nombre Completo</label>
                     <input required type="text" className="w-full p-2 border border-slate-300 rounded-lg text-sm mt-1 focus:ring-2 focus:ring-indigo-500 outline-none bg-white" value={userForm.name} onChange={e => setUserForm({...userForm, name: e.target.value})} />
                  </div>
                  <div>
                     <label className="text-xs font-semibold text-slate-500 uppercase">Correo Electrónico</label>
                     <input required type="email" className="w-full p-2 border border-slate-300 rounded-lg text-sm mt-1 focus:ring-2 focus:ring-indigo-500 outline-none bg-white" value={userForm.email} onChange={e => setUserForm({...userForm, email: e.target.value})} />
                  </div>
                  <div>
                     <label className="text-xs font-semibold text-slate-500 uppercase">Rol</label>
                     <select className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white mt-1 focus:ring-2 focus:ring-indigo-500 outline-none" value={userForm.roleId} onChange={e => setUserForm({...userForm, roleId: e.target.value})}>
                        {roles.map(role => (
                           <option key={role.id} value={role.id}>{role.name}</option>
                        ))}
                     </select>
                  </div>
                  <div>
                     <label className="text-xs font-semibold text-slate-500 uppercase">Estado</label>
                     <select className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white mt-1 focus:ring-2 focus:ring-indigo-500 outline-none" value={userForm.status} onChange={e => setUserForm({...userForm, status: e.target.value as any})}>
                        <option value="Activo">Activo</option>
                        <option value="Inactivo">Inactivo</option>
                     </select>
                  </div>
                  <div className="pt-2 flex justify-end gap-3">
                     <button type="button" onClick={() => setIsUserModalOpen(false)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancelar</button>
                     <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                        <Save size={16} /> {editingUserId ? 'Guardar Usuario' : 'Siguiente'}
                     </button>
                  </div>
               </form>
            </div>
         </div>
      )}

      {/* --- Modal: Confirm Email Send (New User) --- */}
      {isEmailModalOpen && pendingUser && (
         <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden">
               <div className="p-6 text-center">
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4 text-blue-600">
                     <Mail size={24} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">¿Enviar Credenciales?</h3>
                  <p className="text-sm text-slate-500 mb-4">
                     El usuario <span className="font-bold text-slate-700">{pendingUser.name}</span> ha sido configurado.
                  </p>
                  
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 mb-6 text-left">
                     <div className="flex items-center gap-2 mb-1">
                        <Key size={14} className="text-slate-400"/>
                        <span className="text-xs text-slate-500 uppercase font-semibold">Contraseña Temporal:</span>
                     </div>
                     <p className="text-sm font-mono font-bold text-slate-800 pl-6">Mw2024!</p>
                     <p className="text-[10px] text-slate-400 mt-2 pl-1 italic">
                        * El usuario deberá cambiarla al primer inicio.
                     </p>
                  </div>

                  <div className="flex flex-col gap-2">
                     <button 
                        onClick={handleConfirmEmailSend} 
                        className="w-full px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-sm transition-colors flex items-center justify-center gap-2"
                     >
                        <Send size={16} /> Enviar Correo y Guardar
                     </button>
                     <button 
                        onClick={handleSkipEmail} 
                        className="w-full px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                     >
                        Solo Guardar (Sin enviar correo)
                     </button>
                  </div>
               </div>
            </div>
         </div>
      )}

      {/* --- Modal: New/Edit Role --- */}
      {isRoleModalOpen && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
               <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                  <h3 className="font-bold text-slate-800">{editingRoleId ? 'Editar Rol' : 'Nuevo Rol'}</h3>
                  <button onClick={() => setIsRoleModalOpen(false)}><X size={20} className="text-slate-400"/></button>
               </div>
               
               <form onSubmit={handleSubmitRole} className="flex-1 flex flex-col overflow-hidden">
                  <div className="p-6 space-y-4 overflow-y-auto flex-1">
                     <div>
                        <label className="text-xs font-semibold text-slate-500 uppercase">Nombre del Rol</label>
                        <input required type="text" className="w-full p-2 border border-slate-300 rounded-lg text-sm mt-1 focus:ring-2 focus:ring-indigo-500 outline-none bg-white" value={roleForm.name} onChange={e => setRoleForm({...roleForm, name: e.target.value})} placeholder="Ej. Supervisor de Ventas" />
                     </div>
                     <div>
                        <label className="text-xs font-semibold text-slate-500 uppercase">Descripción</label>
                        <textarea className="w-full p-2 border border-slate-300 rounded-lg text-sm mt-1 focus:ring-2 focus:ring-indigo-500 outline-none resize-none bg-white" rows={2} value={roleForm.description} onChange={e => setRoleForm({...roleForm, description: e.target.value})} placeholder="Breve descripción del alcance del rol" />
                     </div>
                     
                     <div>
                        <label className="text-xs font-semibold text-slate-500 uppercase block mb-2">Permisos del Sistema</label>
                        <div className="bg-slate-50 rounded-lg p-3 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                           {AVAILABLE_PERMISSIONS.map(perm => (
                              <label key={perm.id} className="flex items-center gap-2 p-2 bg-white rounded border border-slate-100 cursor-pointer hover:border-indigo-300 transition-colors">
                                 <input 
                                    type="checkbox" 
                                    className="rounded text-indigo-600 focus:ring-indigo-500"
                                    checked={roleForm.permissions.includes(perm.id) || roleForm.permissions.includes('all')}
                                    disabled={roleForm.permissions.includes('all') && perm.id !== 'all'}
                                    onChange={() => handleTogglePermission(perm.id)}
                                 />
                                 <div className="flex flex-col">
                                    <span className="text-sm font-medium text-slate-700">{perm.label}</span>
                                    <span className="text-[10px] text-slate-400 uppercase">{perm.category}</span>
                                 </div>
                              </label>
                           ))}
                        </div>
                     </div>
                  </div>

                  <div className="p-4 border-t border-slate-100 bg-slate-50 flex justify-end gap-3">
                     <button type="button" onClick={() => setIsRoleModalOpen(false)} className="px-4 py-2 text-sm text-slate-600 hover:bg-slate-100 rounded-lg">Cancelar</button>
                     <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                        <Lock size={16} /> Guardar Rol
                     </button>
                  </div>
               </form>
            </div>
         </div>
      )}

      {/* --- Modal: Delete Confirmation --- */}
      {deleteConfirm.isOpen && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden">
               <div className="p-6 text-center">
                  <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4 text-red-600">
                     <Trash2 size={24} />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mb-2">
                     ¿Eliminar {deleteConfirm.type === 'user' ? 'Usuario' : 'Rol'}?
                  </h3>
                  <p className="text-sm text-slate-500 mb-6">
                     Esta acción no se puede deshacer. {deleteConfirm.type === 'role' && 'Asegúrate de que no haya usuarios asignados a este rol antes de eliminarlo.'}
                  </p>
                  <div className="flex gap-3 justify-center">
                     <button onClick={() => setDeleteConfirm({isOpen: false, type: 'user', id: ''})} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors">Cancelar</button>
                     <button onClick={confirmDelete} className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm transition-colors">Eliminar</button>
                  </div>
               </div>
            </div>
         </div>
      )}
    </div>
  );
};
