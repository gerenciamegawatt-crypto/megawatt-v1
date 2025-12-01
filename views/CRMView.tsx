
import React, { useState } from 'react';
import { Client } from '../types';
import { Search, Plus, Mail, Phone, X, User, Save, MapPin, Pencil, LocateFixed, Loader2, ExternalLink } from 'lucide-react';

interface CRMViewProps {
  clients: Client[];
  onAddClient: (client: Client) => void;
  onUpdateClient: (client: Client) => void;
}

export const CRMView: React.FC<CRMViewProps> = ({ clients, onAddClient, onUpdateClient }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loadingLocation, setLoadingLocation] = useState(false);

  // Estado inicial del formulario
  const initialFormState: Omit<Client, 'id'> = {
    name: '',
    taxId: '',
    email: '',
    phone: '',
    address: '',
    storeNumber: '',
    segment: 'Nuevo',
    notes: ''
  };

  const [formData, setFormData] = useState(initialFormState);

  const filteredClients = clients.filter(c => 
    c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    c.taxId.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleOpenCreate = () => {
    setEditingId(null);
    setFormData(initialFormState);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (client: Client) => {
    setEditingId(client.id);
    setFormData({
        name: client.name,
        taxId: client.taxId,
        email: client.email,
        phone: client.phone,
        address: client.address || '',
        storeNumber: client.storeNumber || '',
        segment: client.segment,
        notes: client.notes
    });
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const clientData: Client = {
      id: editingId || Date.now().toString(), // Use existing ID if editing
      ...formData
    };

    if (editingId) {
        onUpdateClient(clientData);
    } else {
        onAddClient(clientData);
    }
    
    setFormData(initialFormState);
    setEditingId(null);
    setIsModalOpen(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleOpenMap = (address: string) => {
    if (!address) return;
    const url = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
    window.open(url, '_blank');
  };

  const handleOpenWaze = (address: string) => {
    if (!address) return;
    // Check if address looks like coordinates (lat, lon)
    const isCoords = /^-?\d+(\.\d+)?,\s*-?\d+(\.\d+)?$/.test(address);
    const url = isCoords 
        ? `https://waze.com/ul?ll=${address.replace(' ', '')}&navigate=yes`
        : `https://waze.com/ul?q=${encodeURIComponent(address)}`;
    window.open(url, '_blank');
  };

  const handleGeolocate = () => {
    if (!navigator.geolocation) {
      alert("Tu navegador no soporta geolocalización.");
      return;
    }

    setLoadingLocation(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          // Use OpenStreetMap Nominatim for free reverse geocoding
          const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`);
          const data = await response.json();
          
          let finalAddress = "";
          
          if (data && data.address) {
              const addr = data.address;
              // Construct a readable address string
              const street = addr.road || addr.pedestrian || addr.street || '';
              const number = addr.house_number || '';
              const city = addr.city || addr.town || addr.village || addr.county || '';
              
              if (street) finalAddress = `${street} ${number}, ${city}`;
              else finalAddress = data.display_name; // Fallback to full string
          } else {
              // Fallback to coordinates if address lookup fails
              finalAddress = `${latitude}, ${longitude}`;
          }
          
          // Clean up string
          finalAddress = finalAddress.replace(/^, /, '').replace(/, $/, '').trim();
          
          setFormData(prev => ({ ...prev, address: finalAddress }));
        } catch (error) {
          console.error("Error geocoding:", error);
          // Fallback to coordinates
          setFormData(prev => ({ ...prev, address: `${latitude}, ${longitude}` }));
        } finally {
          setLoadingLocation(false);
        }
      },
      (error) => {
        console.error("Geolocation error:", error);
        setLoadingLocation(false);
        alert("No se pudo obtener la ubicación. Verifique los permisos de ubicación del navegador.");
      },
      { enableHighAccuracy: true }
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800">Gestión de Clientes (CRM)</h2>
        <button 
          onClick={handleOpenCreate}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-colors shadow-sm"
        >
          <Plus size={18} /> Nuevo Cliente
        </button>
      </div>

      {/* Tabla y Buscador */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
          <Search size={20} className="text-slate-400" />
          <input 
            type="text" 
            placeholder="Buscar por nombre, RUT o email..." 
            className="bg-transparent border-none outline-none flex-1 text-sm w-full"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium">
              <tr>
                <th className="px-6 py-3">Cliente / Empresa</th>
                <th className="px-6 py-3">RUT / Tax ID</th>
                <th className="px-6 py-3">Ubicación</th>
                <th className="px-6 py-3">Contacto</th>
                <th className="px-6 py-3 text-center">Segmento</th>
                <th className="px-6 py-3">Notas</th>
                <th className="px-6 py-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredClients.length > 0 ? (
                filteredClients.map((client) => (
                  <tr key={client.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-xs">
                          {client.name.substring(0, 2).toUpperCase()}
                        </div>
                        <span className="font-medium text-slate-800">{client.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono text-slate-500 text-xs">{client.taxId}</td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-slate-600 text-xs group/loc">
                          <MapPin size={12} /> 
                          <span className="truncate max-w-[150px]" title={client.address}>
                            {client.address || 'Sin dirección'}
                          </span>
                          {client.address && (
                             <div className="opacity-0 group-hover/loc:opacity-100 flex gap-1 transition-opacity">
                                <button onClick={() => handleOpenMap(client.address!)} className="text-[9px] bg-blue-100 text-blue-700 px-1 rounded hover:bg-blue-200">Maps</button>
                                <button onClick={() => handleOpenWaze(client.address!)} className="text-[9px] bg-cyan-100 text-cyan-700 px-1 rounded hover:bg-cyan-200">Waze</button>
                             </div>
                          )}
                        </div>
                        {client.storeNumber && (
                          <span className="text-xs text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded w-fit">
                            {client.storeNumber}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2 text-slate-600 text-xs">
                          <Mail size={12} /> {client.email}
                        </div>
                        <div className="flex items-center gap-2 text-slate-600 text-xs">
                          <Phone size={12} /> {client.phone}
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                        client.segment === 'VIP' 
                          ? 'bg-purple-50 text-purple-700 border-purple-100' 
                          : client.segment === 'Regular'
                          ? 'bg-blue-50 text-blue-700 border-blue-100'
                          : 'bg-emerald-50 text-emerald-700 border-emerald-100'
                      }`}>
                        {client.segment}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-500 truncate max-w-[150px]" title={client.notes}>
                      {client.notes || '-'}
                    </td>
                    <td className="px-6 py-4 text-center">
                        <button 
                            onClick={() => handleOpenEdit(client)}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                            title="Editar Cliente"
                        >
                            <Pencil size={16} />
                        </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-slate-400">
                    <User size={48} className="mx-auto mb-3 opacity-20" />
                    <p>No se encontraron clientes con ese criterio.</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de Creación/Edición */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-lg font-bold text-slate-800">{editingId ? 'Editar Cliente' : 'Agregar Nuevo Cliente'}</h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1 col-span-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Nombre / Razón Social</label>
                  <input 
                    required
                    name="name"
                    type="text" 
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
                    placeholder="Ej. Empresa Limitada"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">RUT / ID Fiscal</label>
                  <input 
                    required
                    name="taxId"
                    type="text" 
                    value={formData.taxId}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
                    placeholder="76.xxx.xxx-x"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Segmento</label>
                  <select 
                    name="segment"
                    value={formData.segment}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
                  >
                    <option value="Nuevo">Nuevo</option>
                    <option value="Regular">Regular</option>
                    <option value="VIP">VIP</option>
                  </select>
                </div>

                <div className="space-y-1 col-span-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Dirección Comercial</label>
                  <div className="relative">
                    <input 
                        name="address"
                        type="text" 
                        value={formData.address}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white pr-[140px]" // Extra padding for buttons
                        placeholder="Av. Principal 123"
                    />
                    <div className="absolute right-1 top-1/2 -translate-y-1/2 flex gap-1">
                        <button 
                            type="button"
                            onClick={handleGeolocate}
                            disabled={loadingLocation}
                            className="p-1.5 text-xs bg-indigo-50 hover:bg-indigo-100 text-indigo-600 hover:text-indigo-800 rounded border border-indigo-200 transition-colors flex items-center gap-1"
                            title="Detectar mi ubicación actual"
                        >
                            {loadingLocation ? <Loader2 size={12} className="animate-spin"/> : <LocateFixed size={12} />}
                            <span className="hidden sm:inline">Detectar</span>
                        </button>
                        <button 
                            type="button"
                            onClick={() => handleOpenMap(formData.address || '')}
                            className="p-1.5 text-xs bg-slate-100 hover:bg-blue-100 text-slate-600 hover:text-blue-700 rounded border border-slate-200 transition-colors"
                            title="Ver en Google Maps"
                        >
                            Maps
                        </button>
                        <button 
                            type="button"
                            onClick={() => handleOpenWaze(formData.address || '')}
                            className="p-1.5 text-xs bg-slate-100 hover:bg-cyan-100 text-slate-600 hover:text-cyan-700 rounded border border-slate-200 transition-colors"
                            title="Ver en Waze"
                        >
                            Waze
                        </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Nº Local / Oficina</label>
                  <input 
                    name="storeNumber"
                    type="text" 
                    value={formData.storeNumber}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
                    placeholder="Ej. Local 5"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Teléfono</label>
                  <input 
                    name="phone"
                    type="tel" 
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
                    placeholder="+56 9 xxxx xxxx"
                  />
                </div>

                <div className="space-y-1 col-span-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Email de Contacto</label>
                  <input 
                    required
                    name="email"
                    type="email" 
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all bg-white"
                    placeholder="contacto@empresa.com"
                  />
                </div>

                <div className="space-y-1 col-span-1 sm:col-span-2">
                  <label className="text-xs font-semibold text-slate-500 uppercase">Notas Adicionales</label>
                  <textarea 
                    name="notes"
                    rows={2}
                    value={formData.notes}
                    onChange={handleChange}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all resize-none bg-white"
                    placeholder="Información relevante del cliente..."
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3">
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
                  <Save size={16} /> {editingId ? 'Guardar Cambios' : 'Guardar Cliente'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
