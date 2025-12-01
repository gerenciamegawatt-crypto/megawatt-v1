
import React, { useState } from 'react';
import { WorkOrderBackup, Installer, Sale } from '../types';
import { Search, Plus, ClipboardCheck, UserCog, Calendar, CheckCircle, Camera, PenTool, X, FileText, Hammer, MapPin, Trash2, Pencil, UserPlus } from 'lucide-react';

interface WorkOrdersViewProps {
  backups: WorkOrderBackup[];
  installers: Installer[];
  orders: Sale[]; // To link backups to existing OTs
  onAddBackup: (backup: WorkOrderBackup) => void;
  onAddInstaller: (installer: Installer) => void;
  onUpdateInstaller: (installer: Installer) => void;
  onDeleteInstaller: (id: string) => void;
}

type TabType = 'backups' | 'installers';

export const WorkOrdersView: React.FC<WorkOrdersViewProps> = ({ 
  backups, installers, orders, onAddBackup, onAddInstaller, onUpdateInstaller, onDeleteInstaller 
}) => {
  const [activeTab, setActiveTab] = useState<TabType>('backups');
  const [searchTerm, setSearchTerm] = useState('');

  // Modal States
  const [isBackupModalOpen, setIsBackupModalOpen] = useState(false);
  const [isInstallerModalOpen, setIsInstallerModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  
  // New State for Viewing Details
  const [selectedBackupForView, setSelectedBackupForView] = useState<WorkOrderBackup | null>(null);
  
  const [editingInstallerId, setEditingInstallerId] = useState<string | null>(null);

  // Photo Upload State
  const [selectedPhotos, setSelectedPhotos] = useState<string[]>([]);

  // Delete Confirmation State
  const [deleteConfirmation, setDeleteConfirmation] = useState<{isOpen: boolean, id: string | null, name: string}>({
    isOpen: false,
    id: null,
    name: ''
  });

  // Filtered Data
  const filteredBackups = backups.filter(b => 
    b.clientName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    b.otReference.toLowerCase().includes(searchTerm.toLowerCase()) ||
    b.installerName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredInstallers = installers.filter(i => 
    i.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    i.specialty.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Filter only OTs from sales/orders list
  const workOrdersList = orders.filter(o => o.documentType === 'Orden de Trabajo');

  // Forms
  const [installerForm, setInstallerForm] = useState<Omit<Installer, 'id'>>({
    name: '', specialty: '', phone: '', email: '', status: 'Activo'
  });

  const [backupForm, setBackupForm] = useState<{
    otId: string;
    installerId: string;
    date: string;
    description: string;
    tasks: string[];
    hasPhotos: boolean;
    hasSignature: boolean;
    receiverName: string;
  }>({
    otId: '', installerId: '', date: new Date().toISOString().split('T')[0],
    description: '', tasks: ['Instalación completa', 'Pruebas de funcionamiento', 'Limpieza área'], hasPhotos: false, hasSignature: false,
    receiverName: ''
  });

  const [assignForm, setAssignForm] = useState({
    otId: '',
    installerId: '',
    scheduledDate: new Date().toISOString().split('T')[0],
    notes: ''
  });

  // Handlers
  const handleOpenCreateInstaller = () => {
    setEditingInstallerId(null);
    setInstallerForm({ name: '', specialty: '', phone: '', email: '', status: 'Activo' });
    setIsInstallerModalOpen(true);
  };

  const handleOpenEditInstaller = (installer: Installer) => {
    setEditingInstallerId(installer.id);
    setInstallerForm({
      name: installer.name,
      specialty: installer.specialty,
      phone: installer.phone,
      email: installer.email,
      status: installer.status
    });
    setIsInstallerModalOpen(true);
  };

  const handleViewDetails = (backup: WorkOrderBackup) => {
    setSelectedBackupForView(backup);
  };

  const handleSubmitInstaller = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingInstallerId) {
      onUpdateInstaller({ ...installerForm, id: editingInstallerId });
    } else {
      onAddInstaller({ ...installerForm, id: Date.now().toString() });
    }
    setIsInstallerModalOpen(false);
    setInstallerForm({ name: '', specialty: '', phone: '', email: '', status: 'Activo' });
    setEditingInstallerId(null);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      const newPhotos: string[] = [];
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        if (file.type.startsWith('image/')) {
            const url = URL.createObjectURL(file);
            newPhotos.push(url);
        }
      }
      // Append new photos, limiting to 10 max
      setSelectedPhotos(prev => [...prev, ...newPhotos].slice(0, 10));
    }
  };

  const handleRemovePhoto = (index: number, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering the file input
    setSelectedPhotos(prev => prev.filter((_, i) => i !== index));
  };

  const closeBackupModal = () => {
    setIsBackupModalOpen(false);
    setBackupForm({ ...backupForm, description: '', otId: '', installerId: '', receiverName: '', hasSignature: false });
    setSelectedPhotos([]);
  };

  const handleSubmitBackup = (e: React.FormEvent) => {
    e.preventDefault();
    
    const selectedOT = orders.find(o => o.id === backupForm.otId);
    const selectedInstaller = installers.find(i => i.id === backupForm.installerId);
    
    if (!selectedOT || !selectedInstaller) return;

    const newBackup: WorkOrderBackup = {
      id: Date.now().toString(),
      otReference: selectedOT.documentNumber || 'S/N',
      otId: selectedOT.id, // Link with ID for update
      clientName: selectedOT.clientName,
      receiverName: backupForm.receiverName,
      installerId: selectedInstaller.id,
      installerName: selectedInstaller.name,
      completionDate: backupForm.date,
      description: backupForm.description,
      checkList: backupForm.tasks.map(t => ({ task: t, done: true })), // Simulating all checked
      hasSignature: backupForm.hasSignature,
      photosCount: selectedPhotos.length,
      photos: selectedPhotos, // Save the photos
      status: 'Finalizada'
    };

    onAddBackup(newBackup);
    closeBackupModal();
  };

  const handleAssignSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedOT = orders.find(o => o.id === assignForm.otId);
    const selectedInstaller = installers.find(i => i.id === assignForm.installerId);
    
    if (!selectedOT || !selectedInstaller) return;

    const newAssignment: WorkOrderBackup = {
      id: Date.now().toString(),
      otReference: selectedOT.documentNumber || 'S/N',
      otId: selectedOT.id,
      clientName: selectedOT.clientName,
      installerId: selectedInstaller.id,
      installerName: selectedInstaller.name,
      completionDate: assignForm.scheduledDate, 
      description: assignForm.notes || 'Asignación de trabajo programada.',
      checkList: [], 
      hasSignature: false, 
      photosCount: 0, 
      status: 'Pendiente'
    };

    onAddBackup(newAssignment);
    setIsAssignModalOpen(false);
    setAssignForm({ otId: '', installerId: '', scheduledDate: new Date().toISOString().split('T')[0], notes: '' });
  };

  const handleRequestDeleteInstaller = (installer: Installer) => {
    setDeleteConfirmation({
      isOpen: true,
      id: installer.id,
      name: installer.name
    });
  };

  const confirmDeleteInstaller = () => {
    if (deleteConfirmation.id) {
      onDeleteInstaller(deleteConfirmation.id);
      setDeleteConfirmation({ isOpen: false, id: null, name: '' });
    }
  };

  const handleGenerateReport = (backup: WorkOrderBackup) => {
    const printContent = `
      <html>
        <head>
          <title>Informe Técnico ${backup.otReference}</title>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; color: #333; padding: 40px; max-width: 800px; margin: 0 auto; }
            .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #2563eb; padding-bottom: 20px; margin-bottom: 30px; }
            .logo { font-size: 24px; font-weight: bold; color: #0f172a; }
            .logo span { color: #2563eb; }
            .report-title { text-align: right; }
            .report-title h1 { margin: 0; font-size: 18px; color: #2563eb; text-transform: uppercase; }
            .report-title p { margin: 5px 0 0; font-size: 12px; color: #64748b; }
            
            .section-title { font-size: 14px; font-weight: bold; color: #64748b; text-transform: uppercase; border-bottom: 1px solid #e2e8f0; padding-bottom: 5px; margin-bottom: 15px; margin-top: 30px; }
            
            .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
            .info-item { margin-bottom: 10px; }
            .info-label { font-size: 11px; color: #64748b; font-weight: 600; text-transform: uppercase; display: block; margin-bottom: 2px; }
            .info-value { font-size: 14px; font-weight: 500; color: #0f172a; }

            .checklist { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
            .check-item { display: flex; align-items: center; font-size: 13px; }
            .check-box { width: 16px; height: 16px; border: 2px solid #2563eb; background: #2563eb; margin-right: 8px; position: relative; border-radius: 3px; display: flex; align-items: center; justify-content: center; }
            .check-box::after { content: '✓'; color: white; font-size: 12px; font-weight: bold; }

            .photos-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin-top: 15px; }
            .photo-container { border: 1px solid #e2e8f0; padding: 5px; border-radius: 8px; background: #f8fafc; }
            .photo-container img { width: 100%; height: 200px; object-fit: cover; border-radius: 4px; }
            .no-photos { padding: 20px; text-align: center; background: #f1f5f9; color: #94a3b8; font-size: 13px; border-radius: 8px; }

            .signatures { margin-top: 50px; display: flex; justify-content: space-between; gap: 40px; }
            .signature-box { flex: 1; border-top: 1px solid #cbd5e1; padding-top: 10px; text-align: center; }
            .signature-box p { font-size: 12px; font-weight: bold; color: #333; margin: 0; }
            .signature-box span { font-size: 11px; color: #64748b; }
            .signature-space { height: 60px; display: flex; align-items: center; justify-content: center; font-family: 'Cursive', sans-serif; color: #2563eb; font-size: 20px; }

            .footer { margin-top: 50px; text-align: center; font-size: 10px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 15px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo">Megawatt<span>360°</span></div>
            <div class="report-title">
              <h1>Informe de Cierre</h1>
              <p>Orden de Trabajo: ${backup.otReference}</p>
            </div>
          </div>

          <div class="info-grid">
            <div>
              <div class="info-item">
                <span class="info-label">Cliente</span>
                <span class="info-value">${backup.clientName}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Fecha de Cierre</span>
                <span class="info-value">${backup.completionDate}</span>
              </div>
            </div>
            <div>
              <div class="info-item">
                <span class="info-label">Técnico Responsable</span>
                <span class="info-value">${backup.installerName}</span>
              </div>
              <div class="info-item">
                <span class="info-label">Estado</span>
                <span class="info-value">${backup.status.toUpperCase()}</span>
              </div>
            </div>
          </div>

          <div class="section-title">Descripción del Trabajo</div>
          <p style="font-size: 14px; line-height: 1.6; background: #f8fafc; padding: 15px; border-radius: 8px; border: 1px solid #e2e8f0;">
            ${backup.description || 'Sin descripción detallada.'}
          </p>

          <div class="section-title">Checklist de Actividades</div>
          <div class="checklist">
            ${backup.checkList.map(item => `
              <div class="check-item">
                <div class="check-box"></div>
                <span>${item.task}</span>
              </div>
            `).join('')}
             ${backup.checkList.length === 0 ? '<span style="font-size: 13px; color: #64748b;">No hay items de verificación registrados.</span>' : ''}
          </div>

          <div class="section-title">Evidencia Fotográfica</div>
          ${backup.photos && backup.photos.length > 0 ? `
            <div class="photos-grid">
              ${backup.photos.map(photo => `
                <div class="photo-container">
                  <img src="${photo}" alt="Evidencia" />
                </div>
              `).join('')}
            </div>
          ` : `
            <div class="no-photos">
              ${backup.photosCount > 0 ? `Se registraron ${backup.photosCount} fotos (No disponibles para previsualización en este demo).` : 'No se adjuntó evidencia fotográfica.'}
            </div>
          `}

          <div class="signatures">
            <div class="signature-box">
              <div class="signature-space">${backup.hasSignature ? (backup.receiverName || 'Firmado') : ''}</div>
              <p>${backup.receiverName || 'Receptor'}</p>
              <span>Firma Encargado / Cliente</span>
            </div>
            <div class="signature-box">
              <div class="signature-space" style="font-family: sans-serif; font-size: 14px; color: #333;">${backup.installerName}</div>
              <p>${backup.installerName}</p>
              <span>Firma Técnico Responsable</span>
            </div>
          </div>

          <div class="footer">
            Generado automáticamente por Megawatt360° el ${new Date().toLocaleDateString()}
          </div>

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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Finalizada': return 'bg-green-100 text-green-700 border-green-200';
      case 'Pendiente': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'En Progreso': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Observaciones': return 'bg-red-100 text-red-700 border-red-200';
      case 'Pendiente Firma': return 'bg-purple-100 text-purple-700 border-purple-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Tabs */}
      <div className="border-b border-slate-200">
        <div className="flex space-x-8">
          <button onClick={() => setActiveTab('backups')} className={`py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'backups' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
            <ClipboardCheck size={18} /> Respaldos y Cierres de OT
          </button>
          <button onClick={() => setActiveTab('installers')} className={`py-4 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${activeTab === 'installers' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
            <UserCog size={18} /> Instaladores y Técnicos
          </button>
        </div>
      </div>

      {/* Actions Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder={`Buscar ${activeTab === 'backups' ? 'respaldo, cliente o técnico' : 'técnico'}...`} 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
          />
        </div>
        
        <div className="flex gap-2 w-full sm:w-auto">
            {activeTab === 'backups' && (
                 <button 
                    onClick={() => setIsAssignModalOpen(true)}
                    className="flex-1 sm:flex-none bg-white border border-indigo-200 text-indigo-700 hover:bg-indigo-50 px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors shadow-sm font-medium text-sm"
                >
                    <UserPlus size={18} /> Asignar Técnico
                </button>
            )}
            <button 
                onClick={() => activeTab === 'backups' ? setIsBackupModalOpen(true) : handleOpenCreateInstaller()}
                className="flex-1 sm:flex-none bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 transition-colors shadow-sm font-medium text-sm"
            >
                <Plus size={18} /> 
                {activeTab === 'backups' ? 'Nuevo Respaldo OT' : 'Nuevo Instalador'}
            </button>
        </div>
      </div>

      {/* --- CONTENT: BACKUPS --- */}
      {activeTab === 'backups' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBackups.length > 0 ? filteredBackups.map(backup => (
            <div key={backup.id} className="bg-white rounded-xl shadow-sm border border-slate-100 p-5 hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700 mb-2 border border-blue-100">
                    <FileText size={12} /> {backup.otReference}
                  </span>
                  <h3 className="font-bold text-slate-800">{backup.clientName}</h3>
                  <div className="flex items-center gap-1 text-xs text-slate-500 mt-1">
                    <UserCog size={12} /> {backup.installerName}
                  </div>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium border ${getStatusColor(backup.status)}`}>
                  {backup.status}
                </span>
              </div>
              
              <div className="space-y-3 mb-4">
                 <p className="text-sm text-slate-600 bg-slate-50 p-2 rounded border border-slate-100 italic">
                   "{backup.description}"
                 </p>
                 <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="flex items-center gap-1"><Calendar size={14}/> {backup.completionDate}</span>
                    {backup.status === 'Finalizada' && (
                      <>
                        <span className="flex items-center gap-1"><Camera size={14}/> {backup.photosCount} Fotos</span>
                        <span className="flex items-center gap-1 text-indigo-600 font-medium"><PenTool size={14}/> Firmada</span>
                      </>
                    )}
                 </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex gap-2">
                <button 
                  onClick={() => handleViewDetails(backup)}
                  className="flex-1 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded transition-colors"
                >
                  Ver Detalles
                </button>
                <button 
                  onClick={() => handleViewDetails(backup)}
                  className="px-3 py-2 text-slate-400 hover:text-blue-600 bg-slate-50 hover:bg-blue-50 rounded transition-colors flex items-center gap-1"
                  title="Ver Documento"
                >
                  <Search size={16} />
                </button>
                <button 
                  onClick={() => handleGenerateReport(backup)}
                  className="px-3 py-2 text-slate-400 hover:text-red-600 bg-slate-50 hover:bg-red-50 rounded transition-colors flex items-center gap-1 text-xs font-bold"
                  title="Generar Informe PDF"
                >
                  PDF
                </button>
              </div>
            </div>
          )) : (
            <div className="col-span-full py-12 text-center text-slate-400">
              <ClipboardCheck size={48} className="mx-auto mb-3 opacity-20" />
              <p>No hay registros de Ordenes de Trabajo.</p>
            </div>
          )}
        </div>
      )}

      {/* --- CONTENT: INSTALLERS --- */}
      {activeTab === 'installers' && (
        <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 font-medium">
              <tr>
                <th className="px-6 py-3">Nombre Técnico</th>
                <th className="px-6 py-3">Especialidad</th>
                <th className="px-6 py-3">Contacto</th>
                <th className="px-6 py-3 text-center">Estado</th>
                <th className="px-6 py-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
               {filteredInstallers.map(installer => (
                 <tr key={installer.id} className="hover:bg-slate-50/50">
                   <td className="px-6 py-4">
                     <div className="flex items-center gap-3">
                       <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-xs">
                         {installer.name.substring(0,2).toUpperCase()}
                       </div>
                       <span className="font-medium text-slate-800">{installer.name}</span>
                     </div>
                   </td>
                   <td className="px-6 py-4">
                      <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded text-xs font-medium border border-slate-200">
                        {installer.specialty}
                      </span>
                   </td>
                   <td className="px-6 py-4">
                      <div className="text-xs text-slate-600">{installer.phone}</div>
                      <div className="text-xs text-slate-500">{installer.email}</div>
                   </td>
                   <td className="px-6 py-4 text-center">
                     <span className={`px-2 py-1 rounded-full text-xs font-medium ${installer.status === 'Activo' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                       {installer.status}
                     </span>
                   </td>
                   <td className="px-6 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                          <button 
                            onClick={() => handleOpenEditInstaller(installer)}
                            className="p-1.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors" 
                            title="Editar"
                          >
                            <Pencil size={16} />
                          </button>
                          <button 
                            onClick={() => handleRequestDeleteInstaller(installer)}
                            className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Eliminar"
                          >
                            <Trash2 size={16} />
                          </button>
                      </div>
                   </td>
                 </tr>
               ))}
               {filteredInstallers.length === 0 && (
                 <tr><td colSpan={5} className="p-8 text-center text-slate-400">No hay instaladores registrados.</td></tr>
               )}
            </tbody>
          </table>
        </div>
      )}

      {/* --- MODAL: VIEW DETAILS --- */}
      {selectedBackupForView && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <div>
                 <h3 className="font-bold text-slate-800 text-lg flex items-center gap-2">
                    <FileText size={20} className="text-indigo-600"/> Respaldo {selectedBackupForView.otReference}
                 </h3>
                 <p className="text-xs text-slate-500">{selectedBackupForView.clientName}</p>
              </div>
              <button onClick={() => setSelectedBackupForView(null)} className="p-1 hover:bg-slate-200 rounded-full text-slate-400 hover:text-slate-600"><X size={24}/></button>
            </div>
            
            <div className="p-6 overflow-y-auto space-y-6 bg-white">
               {/* Header Info */}
               <div className="grid grid-cols-2 gap-4 bg-slate-50 p-4 rounded-lg border border-slate-100">
                  <div>
                     <p className="text-xs font-bold text-slate-400 uppercase">Técnico</p>
                     <p className="text-sm font-medium text-slate-800">{selectedBackupForView.installerName}</p>
                  </div>
                  <div>
                     <p className="text-xs font-bold text-slate-400 uppercase">Fecha Cierre</p>
                     <p className="text-sm font-medium text-slate-800">{selectedBackupForView.completionDate}</p>
                  </div>
                  <div>
                     <p className="text-xs font-bold text-slate-400 uppercase">Estado</p>
                     <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium mt-1 ${getStatusColor(selectedBackupForView.status)}`}>
                        {selectedBackupForView.status}
                     </span>
                  </div>
                   <div>
                     <p className="text-xs font-bold text-slate-400 uppercase">Firma Cliente</p>
                     <p className="text-sm font-medium text-indigo-600">
                        {selectedBackupForView.hasSignature ? 'Firmado Digitalmente' : 'Pendiente'}
                        {selectedBackupForView.receiverName && <span className="block text-xs text-slate-500 mt-1">Por: {selectedBackupForView.receiverName}</span>}
                     </p>
                  </div>
               </div>

               {/* Description */}
               <div>
                  <h4 className="text-sm font-bold text-slate-700 mb-2 border-b pb-1">Descripción del Trabajo</h4>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {selectedBackupForView.description || 'Sin descripción.'}
                  </p>
               </div>

               {/* Checklist */}
               <div>
                  <h4 className="text-sm font-bold text-slate-700 mb-2 border-b pb-1">Checklist de Actividades</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedBackupForView.checkList.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-2 text-sm text-slate-600">
                            <div className={`w-4 h-4 rounded flex items-center justify-center text-[10px] ${item.done ? 'bg-green-500 text-white' : 'bg-slate-200'}`}>
                                {item.done && <CheckCircle size={10} className="text-white"/>}
                            </div>
                            <span>{item.task}</span>
                        </div>
                    ))}
                    {selectedBackupForView.checkList.length === 0 && <p className="text-xs text-slate-400 italic">No aplica.</p>}
                  </div>
               </div>

               {/* Photos */}
               <div>
                  <h4 className="text-sm font-bold text-slate-700 mb-2 border-b pb-1">Evidencia ({selectedBackupForView.photosCount})</h4>
                  {selectedBackupForView.photos && selectedBackupForView.photos.length > 0 ? (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {selectedBackupForView.photos.map((photo, i) => (
                              <div key={i} className="aspect-square bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
                                  <img src={photo} alt={`Evidencia ${i}`} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"/>
                              </div>
                          ))}
                      </div>
                  ) : (
                      <div className="bg-slate-50 p-4 rounded text-center text-slate-400 text-xs">
                          Sin evidencia fotográfica adjunta.
                      </div>
                  )}
               </div>
            </div>
            
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                <button onClick={() => handleGenerateReport(selectedBackupForView)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 flex items-center gap-2 hover:bg-white hover:shadow-sm rounded-lg transition-all">
                   <FileText size={16}/> Descargar PDF
                </button>
                <button onClick={() => setSelectedBackupForView(null)} className="px-6 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors">
                   Cerrar
                </button>
            </div>
          </div>
        </div>
      )}

      {/* --- MODAL: ASSIGN TECHNICIAN (NEW) --- */}
      {isAssignModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
           <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg">
               <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-xl">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2"><UserPlus size={20} className="text-indigo-600"/> Asignar Técnico a OT</h3>
                  <button onClick={() => setIsAssignModalOpen(false)}><X size={20} className="text-slate-400"/></button>
               </div>
               <form onSubmit={handleAssignSubmit} className="p-6 space-y-4">
                  <div>
                     <label className="text-xs font-semibold text-slate-500 uppercase mb-1">Orden de Trabajo</label>
                     <select 
                        required
                        className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                        value={assignForm.otId}
                        onChange={e => setAssignForm({...assignForm,otId: e.target.value})}
                     >
                        <option value="">Seleccionar OT...</option>
                        {workOrdersList.map(ot => (
                           <option key={ot.id} value={ot.id}>{ot.documentNumber} - {ot.clientName}</option>
                        ))}
                     </select>
                  </div>
                  
                  <div>
                     <label className="text-xs font-semibold text-slate-500 uppercase mb-1">Técnico Responsable</label>
                     <select 
                        required
                        className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                        value={assignForm.installerId}
                        onChange={e => setAssignForm({...assignForm, installerId: e.target.value})}
                     >
                        <option value="">Seleccionar Instalador...</option>
                        {installers.map(i => (
                           <option key={i.id} value={i.id}>{i.name} ({i.specialty})</option>
                        ))}
                     </select>
                  </div>

                  <div>
                     <label className="text-xs font-semibold text-slate-500 uppercase mb-1">Fecha Programada</label>
                     <input 
                       required 
                       type="date" 
                       className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" 
                       value={assignForm.scheduledDate} 
                       onChange={e => setAssignForm({...assignForm, scheduledDate: e.target.value})} 
                     />
                  </div>

                  <div>
                     <label className="text-xs font-semibold text-slate-500 uppercase mb-1">Notas de Asignación</label>
                     <textarea 
                        className="w-full p-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none bg-white"
                        rows={3}
                        placeholder="Instrucciones iniciales para el técnico..."
                        value={assignForm.notes}
                        onChange={e => setAssignForm({...assignForm, notes: e.target.value})}
                     />
                  </div>

                  <div className="pt-2 flex justify-end gap-3">
                     <button type="button" onClick={() => setIsAssignModalOpen(false)} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg">Cancelar</button>
                     <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2">
                        <UserPlus size={16}/> Asignar y Crear Pendiente
                     </button>
                  </div>
               </form>
           </div>
        </div>
      )}

      {/* --- MODAL: NEW/EDIT INSTALLER --- */}
      {isInstallerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
           <div className="bg-white rounded-xl shadow-2xl w-full max-w-md">
               <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-xl">
                  <h3 className="font-bold text-slate-800">{editingInstallerId ? 'Editar Instalador' : 'Nuevo Instalador'}</h3>
                  <button onClick={() => setIsInstallerModalOpen(false)}><X size={20} className="text-slate-400"/></button>
               </div>
               <form onSubmit={handleSubmitInstaller} className="p-6 space-y-4">
                  <div>
                     <label className="text-xs font-semibold text-slate-500 uppercase">Nombre Completo</label>
                     <input required type="text" className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={installerForm.name} onChange={e => setInstallerForm({...installerForm, name: e.target.value})} placeholder="Ej. Pedro Martinez" />
                  </div>
                  <div>
                     <label className="text-xs font-semibold text-slate-500 uppercase">Especialidad</label>
                     <select className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={installerForm.specialty} onChange={e => setInstallerForm({...installerForm, specialty: e.target.value})}>
                        <option value="">Seleccionar...</option>
                        <option>Electricista Certificado</option>
                        <option>Redes y Datos</option>
                        <option>Obras Civiles</option>
                        <option>Ayudante General</option>
                     </select>
                  </div>
                  <div>
                     <label className="text-xs font-semibold text-slate-500 uppercase">Teléfono</label>
                     <input type="text" className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={installerForm.phone} onChange={e => setInstallerForm({...installerForm, phone: e.target.value})} />
                  </div>
                  <div>
                     <label className="text-xs font-semibold text-slate-500 uppercase">Email</label>
                     <input type="email" className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={installerForm.email} onChange={e => setInstallerForm({...installerForm, email: e.target.value})} />
                  </div>
                  <div>
                     <label className="text-xs font-semibold text-slate-500 uppercase">Estado</label>
                     <select className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={installerForm.status} onChange={e => setInstallerForm({...installerForm, status: e.target.value as any})}>
                        <option value="Activo">Activo</option>
                        <option value="Inactivo">Inactivo</option>
                     </select>
                  </div>
                  <div className="pt-2 flex justify-end">
                     <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium">{editingInstallerId ? 'Guardar Cambios' : 'Guardar'}</button>
                  </div>
               </form>
           </div>
        </div>
      )}

      {/* --- MODAL: NEW BACKUP (CLOSE OT) --- */}
      {isBackupModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
           <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col">
               <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-xl">
                  <h3 className="font-bold text-slate-800 flex items-center gap-2"><ClipboardCheck size={20} className="text-indigo-600"/> Cerrar Orden de Trabajo (Respaldo)</h3>
                  <button onClick={closeBackupModal}><X size={20} className="text-slate-400"/></button>
               </div>
               
               <div className="p-6 overflow-y-auto flex-1 space-y-6">
                  
                  {/* Section 1: Select Context */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                         <label className="text-xs font-semibold text-slate-500 uppercase mb-1 block">Seleccionar Orden de Trabajo</label>
                         <select 
                            className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={backupForm.otId}
                            onChange={e => setBackupForm({...backupForm, otId: e.target.value})}
                         >
                            <option value="">Seleccionar OT pendiente...</option>
                            {workOrdersList.map(ot => (
                               <option key={ot.id} value={ot.id}>{ot.documentNumber} - {ot.clientName}</option>
                            ))}
                         </select>
                         {workOrdersList.length === 0 && <p className="text-[10px] text-amber-600 mt-1">No hay OTs registradas.</p>}
                      </div>
                      
                      <div>
                         <label className="text-xs font-semibold text-slate-500 uppercase mb-1 block">Técnico Responsable</label>
                         <select 
                            className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-indigo-500 outline-none"
                            value={backupForm.installerId}
                            onChange={e => setBackupForm({...backupForm, installerId: e.target.value})}
                         >
                            <option value="">Seleccionar Instalador...</option>
                            {installers.map(i => (
                               <option key={i.id} value={i.id}>{i.name} ({i.specialty})</option>
                            ))}
                         </select>
                      </div>

                      <div>
                         <label className="text-xs font-semibold text-slate-500 uppercase mb-1 block">Fecha de Término</label>
                         <input type="date" className="w-full p-2 border border-slate-300 rounded-lg text-sm bg-white" value={backupForm.date} onChange={e => setBackupForm({...backupForm, date: e.target.value})} />
                      </div>
                  </div>

                  {/* Section 2: Checklist */}
                  <div className="bg-slate-50 p-4 rounded-lg border border-slate-100">
                      <h4 className="text-sm font-bold text-slate-700 mb-3 flex items-center gap-2"><CheckCircle size={16}/> Checklist de Cierre</h4>
                      <div className="space-y-2">
                          {backupForm.tasks.map((task, idx) => (
                             <label key={idx} className="flex items-center gap-3 text-sm text-slate-700 cursor-pointer">
                                <input type="checkbox" defaultChecked className="rounded text-indigo-600 focus:ring-indigo-500" />
                                {task}
                             </label>
                          ))}
                      </div>
                  </div>

                  {/* Section 3: Evidence & Signature */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div 
                        className="border-2 border-dashed border-slate-300 rounded-lg p-6 flex flex-col items-center justify-center text-slate-400 hover:bg-slate-50 hover:border-indigo-300 transition-colors cursor-pointer relative group bg-white"
                        onClick={() => document.getElementById('photo-upload')?.click()}
                      >
                          <input 
                            type="file" 
                            id="photo-upload" 
                            multiple 
                            accept="image/*" 
                            className="hidden" 
                            onChange={handlePhotoUpload}
                          />
                          
                          {selectedPhotos.length > 0 ? (
                            <div className="grid grid-cols-3 gap-2 w-full">
                              {selectedPhotos.map((photo, idx) => (
                                <div key={idx} className="relative aspect-square bg-slate-100 rounded overflow-hidden group/item">
                                  <img src={photo} alt={`Evidencia ${idx}`} className="w-full h-full object-cover" />
                                  <button 
                                    onClick={(e) => handleRemovePhoto(idx, e)}
                                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover/item:opacity-100 transition-opacity"
                                  >
                                    <X size={12} />
                                  </button>
                                </div>
                              ))}
                              {selectedPhotos.length < 10 && (
                                <div className="flex items-center justify-center bg-slate-50 rounded border border-slate-200 aspect-square text-slate-300 hover:text-indigo-500 transition-colors">
                                  <Plus size={20} />
                                </div>
                              )}
                            </div>
                          ) : (
                            <>
                              <Camera size={32} className="mb-2" />
                              <p className="text-xs font-medium">Subir Evidencia Fotográfica</p>
                              <p className="text-[10px]">Max 10 fotos (JPG/PNG)</p>
                            </>
                          )}
                      </div>
                      
                      <div className="flex flex-col gap-2">
                          <div>
                              <label className="text-xs font-semibold text-slate-500 uppercase mb-1 block">Recibido Por (Nombre)</label>
                              <input 
                                  type="text" 
                                  className="w-full p-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white" 
                                  placeholder="Nombre del Encargado"
                                  value={backupForm.receiverName} 
                                  onChange={e => setBackupForm({...backupForm, receiverName: e.target.value})} 
                              />
                          </div>
                          <div 
                              className="border border-slate-200 rounded-lg p-4 bg-white shadow-inner h-24 relative cursor-pointer hover:bg-slate-50 transition-colors"
                              onClick={() => setBackupForm({...backupForm, hasSignature: !backupForm.hasSignature})}
                          >
                              <p className="text-xs text-slate-400 absolute top-2 left-2 pointer-events-none">Firma de {backupForm.receiverName || 'Cliente'}</p>
                              <div className="h-full w-full flex items-center justify-center">
                                  {backupForm.hasSignature ? (
                                      <span className="font-cursive text-2xl text-indigo-600 font-bold" style={{ fontFamily: 'cursive' }}>
                                          {backupForm.receiverName || 'Firmado'}
                                      </span>
                                  ) : (
                                      <div className="flex flex-col items-center text-slate-300">
                                           <PenTool size={20} />
                                           <span className="text-[10px]">Click para firmar</span>
                                      </div>
                                  )}
                              </div>
                          </div>
                      </div>
                  </div>

                  {/* Section 4: Notes */}
                  <div>
                     <label className="text-xs font-semibold text-slate-500 uppercase mb-1 block">Observaciones / Comentarios Finales</label>
                     <textarea 
                        className="w-full p-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none bg-white" 
                        rows={3} 
                        placeholder="Detalles adicionales del trabajo realizado..."
                        value={backupForm.description}
                        onChange={e => setBackupForm({...backupForm, description: e.target.value})}
                     ></textarea>
                  </div>
               </div>

               <div className="p-4 border-t border-slate-100 bg-slate-50 rounded-b-xl flex justify-end gap-3">
                  <button onClick={closeBackupModal} className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg">Cancelar</button>
                  <button onClick={handleSubmitBackup} className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg text-sm font-medium shadow-sm flex items-center gap-2">
                     <ClipboardCheck size={18}/> Guardar Respaldo y Cerrar OT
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
              <h3 className="text-lg font-bold text-slate-800 mb-2">¿Eliminar Instalador?</h3>
              <p className="text-sm text-slate-500 mb-6">
                ¿Estás seguro de que deseas eliminar a <span className="font-bold text-slate-700">{deleteConfirmation.name}</span>? Esta acción no se puede deshacer.
              </p>
              <div className="flex gap-3 justify-center">
                <button 
                  onClick={() => setDeleteConfirmation({ isOpen: false, id: null, name: '' })}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  onClick={confirmDeleteInstaller}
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
