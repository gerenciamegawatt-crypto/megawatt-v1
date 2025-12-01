
import React, { useState } from 'react';
import { AppSettings } from '../types';
import { Save, Upload, Image as ImageIcon, Type, Palette, Layout, Check, RotateCcw, LayoutDashboard, Settings, Users, Plus, X, Monitor, Zap, ChevronDown } from 'lucide-react';

interface SettingsViewProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ settings, onUpdateSettings }) => {
  const [formData, setFormData] = useState<AppSettings>(settings);
  const [isSaved, setIsSaved] = useState(false);

  // Extended Color Palette
  const PRESET_COLORS = [
    '#4f46e5', // Indigo (Default)
    '#2563eb', // Blue
    '#0284c7', // Sky
    '#0891b2', // Cyan
    '#0d9488', // Teal
    '#059669', // Emerald
    '#16a34a', // Green
    '#65a30d', // Lime
    '#ca8a04', // Yellow
    '#d97706', // Amber
    '#ea580c', // Orange
    '#dc2626', // Red
    '#e11d48', // Rose
    '#db2777', // Pink
    '#c026d3', // Fuchsia
    '#9333ea', // Purple
    '#7c3aed', // Violet
    '#475569', // Slate
    '#1e293b', // Dark Slate
    '#000000', // Black
  ];
  
  const PRESET_BG_COLORS = [
      '#f8fafc', // Slate 50 (Default)
      '#ffffff', // White
      '#f1f5f9', // Slate 100
      '#e2e8f0', // Slate 200
      '#f3f4f6', // Gray 100
      '#f9fafb', // Gray 50
      '#fef2f2', // Red 50
      '#fff7ed', // Orange 50
      '#fffbeb', // Amber 50
      '#f0fdf4', // Green 50
      '#eff6ff', // Blue 50
      '#eef2ff', // Indigo 50
      '#faf5ff', // Purple 50
      '#fff1f2', // Rose 50
      '#1e293b', // Slate 800 (Dark)
      '#0f172a', // Slate 900 (Dark)
  ];

  const PRESET_TEXT_COLORS = [
      '#0f172a', // Slate 900 (Default)
      '#1e293b', // Slate 800
      '#334155', // Slate 700
      '#475569', // Slate 600
      '#000000', // Black
      '#ffffff', // White
  ];

  // Extended Font List
  const fonts = [
    // Standard / Popular
    { id: 'Inter', label: 'Inter', category: 'Sans Serif' },
    { id: 'Roboto', label: 'Roboto', category: 'Sans Serif' },
    { id: 'Lato', label: 'Lato', category: 'Sans Serif' },
    { id: 'Poppins', label: 'Poppins', category: 'Sans Serif' },
    { id: 'Arial', label: 'Arial', category: 'System' },
    { id: 'Open Sans', label: 'Open Sans', category: 'Sans Serif' },
    { id: 'Montserrat', label: 'Montserrat', category: 'Sans Serif' },
    { id: 'Raleway', label: 'Raleway', category: 'Sans Serif' },
    
    // Condensed / Modern
    { id: 'Barlow', label: 'Barlow', category: 'Sans Serif' },
    { id: 'Oswald', label: 'Oswald', category: 'Sans Condensed' },
    { id: 'Lexend', label: 'Lexend', category: 'Sans Serif' },
    
    // Rounded
    { id: 'Nunito', label: 'Nunito', category: 'Rounded' },
    { id: 'Comfortaa', label: 'Comfortaa', category: 'Rounded' },
    
    // Serif
    { id: 'Merriweather', label: 'Merriweather', category: 'Serif' },
    { id: 'Lora', label: 'Lora', category: 'Serif' },
    { id: 'Playfair Display', label: 'Playfair Display', category: 'Serif' },
    { id: 'EB Garamond', label: 'EB Garamond', category: 'Serif' },
    { id: 'Georgia', label: 'Georgia', category: 'System Serif' },
    
    // Monospace
    { id: 'Courier New', label: 'Courier New', category: 'Monospace' },
    { id: 'Inconsolata', label: 'Inconsolata', category: 'Monospace' },
    
    // Display / Handwriting / Fun
    { id: 'Permanent Marker', label: 'Permanent Marker', category: 'Display' },
    { id: 'Lobster', label: 'Lobster', category: 'Display' },
    { id: 'Caveat', label: 'Caveat', category: 'Handwriting' },
    { id: 'Amatic SC', label: 'Amatic SC', category: 'Handwriting' },
    { id: 'Luckiest Guy', label: 'Luckiest Guy', category: 'Display' },
    { id: 'Impact', label: 'Impact', category: 'Display' },
    { id: 'Comic Sans MS', label: 'Comic Sans MS', category: 'Handwriting' },
  ];

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, logo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, backgroundImage: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    onUpdateSettings(formData);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  const handleReset = () => {
    const defaultSettings: AppSettings = {
        companyName: 'Megawatt360°',
        logo: '',
        themeColor: '#4f46e5', // Reset to hex indigo
        fontFamily: 'Inter',
        backgroundColor: '#f8fafc',
        textColor: '#0f172a',
        backgroundImage: ''
    };
    setFormData(defaultSettings);
    onUpdateSettings(defaultSettings);
  };

  // Helper to get color for preview
  const getPreviewStyle = () => {
      // If it's a legacy named color, map to hex for preview, otherwise use as is
      const legacyMap: Record<string, string> = {
          'indigo': '#4f46e5',
          'blue': '#2563eb',
          'emerald': '#059669',
          'rose': '#e11d48',
          'orange': '#ea580c',
          'slate': '#475569'
      };
      const color = legacyMap[formData.themeColor] || formData.themeColor;
      return { backgroundColor: color, color: '#ffffff' };
  };

  const currentThemeHex = () => {
       const legacyMap: Record<string, string> = {
          'indigo': '#4f46e5',
          'blue': '#2563eb',
          'emerald': '#059669',
          'rose': '#e11d48',
          'orange': '#ea580c',
          'slate': '#475569'
      };
      return legacyMap[formData.themeColor] || formData.themeColor;
  };

  return (
    <div className="space-y-6 animate-fade-in pb-20">
      {/* --- Preview Banner (Moved to Top) --- */}
      <div className="mb-8 border-b border-slate-100 pb-8">
         <div className="flex justify-between items-center mb-4">
             <h3 className="text-sm font-bold text-slate-500 uppercase">Vista Previa (Estilo General)</h3>
             {/* Save Button in Top Right of Preview for quick access */}
             <div className="flex gap-3">
                <button 
                    onClick={handleReset}
                    className="px-4 py-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors flex items-center gap-2 text-sm font-medium"
                >
                    <RotateCcw size={16} /> Restaurar
                </button>
                <button 
                    onClick={handleSave}
                    className={`px-6 py-2 text-white rounded-lg shadow-sm flex items-center gap-2 font-medium transition-all duration-300`}
                    style={{ backgroundColor: currentThemeHex() }}
                >
                    {isSaved ? <Check size={18} /> : <Save size={18} />}
                    {isSaved ? 'Guardado' : 'Guardar'}
                </button>
            </div>
         </div>
         
         <div className="flex overflow-hidden rounded-xl border border-slate-200 shadow-lg max-w-5xl mx-auto h-[350px]">
             {/* Fake Sidebar Preview */}
             <div className="w-64 bg-white text-slate-800 p-4 flex flex-col shrink-0 border-r border-slate-200 z-10 relative">
                 <div className="mb-6 text-center">
                    {formData.logo ? (
                        <img src={formData.logo} className="w-10 h-10 mx-auto mb-2 object-contain"/>
                    ) : (
                        <div 
                            className="w-10 h-10 mx-auto mb-2 rounded-full flex items-center justify-center text-white font-bold"
                            style={{ background: `linear-gradient(135deg, ${currentThemeHex()}, #1e293b)` }}
                        >
                            M
                        </div>
                    )}
                    <div className="font-bold text-sm text-slate-900">{formData.companyName}</div>
                 </div>
                 <div className="space-y-1">
                    <div className="px-3 py-2 rounded-lg text-sm text-slate-500 flex items-center gap-2"><LayoutDashboard size={16}/> Dashboard</div>
                    <div 
                        className="px-3 py-2 rounded-lg text-sm text-white flex items-center gap-2 shadow-md"
                        style={getPreviewStyle()}
                    >
                        <Settings size={16}/> Configuración
                    </div>
                    <div className="px-3 py-2 rounded-lg text-sm text-slate-500 flex items-center gap-2"><Users size={16}/> Clientes</div>
                 </div>
                 <div className="mt-auto pt-4 border-t border-slate-100 flex items-center gap-2">
                     <div 
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs"
                        style={{ background: `linear-gradient(135deg, ${currentThemeHex()}, #1e293b)` }}
                     >
                         JS
                     </div>
                     <div className="text-xs font-bold text-slate-800">Juan Silva</div>
                 </div>
             </div>
             
             {/* Fake Content with Dynamic Backgrounds */}
             <div 
                className="flex-1 p-6 transition-all bg-cover bg-center bg-no-repeat overflow-hidden relative" 
                style={{ 
                    fontFamily: formData.fontFamily,
                    backgroundColor: formData.backgroundColor || '#f8fafc',
                    backgroundImage: formData.backgroundImage ? `url(${formData.backgroundImage})` : undefined,
                    color: formData.textColor || '#0f172a'
                }}
             >
                 {/* Header Mock */}
                 <div className="flex justify-between items-center mb-6 border-b border-black/10 pb-4">
                     <h2 className="text-xl font-bold">Vista Previa</h2>
                     <div className="flex gap-2">
                        <div className="w-8 h-8 rounded-full bg-black/10"></div>
                        <div className="w-8 h-8 rounded-full bg-black/10"></div>
                     </div>
                 </div>

                 <div className="h-8 w-32 bg-black/10 rounded mb-4"></div>
                 
                 <div className="grid grid-cols-2 gap-4">
                    <div className="h-40 w-full bg-white rounded-xl border border-slate-200 shadow-sm p-4 relative overflow-hidden">
                        <h3 className="text-lg font-bold text-slate-800 mb-2">Tarjeta Estándar</h3>
                        <p className="text-slate-600 text-sm">
                            Los componentes internos (tarjetas) suelen mantener fondo blanco para legibilidad, pero el fondo de la aplicación cambia detrás de ellos.
                        </p>
                    </div>
                    
                    <div className="h-40 w-full bg-white/80 backdrop-blur-sm rounded-xl border border-white/50 shadow-sm p-4">
                        <h3 className="text-lg font-bold text-slate-800 mb-2">Tarjeta Translúcida</h3>
                        <p className="text-slate-600 text-sm">
                            Ejemplo de cómo se vería una tarjeta con efecto translúcido sobre tu fondo personalizado.
                        </p>
                         <button 
                            className="mt-3 px-3 py-1.5 text-white text-xs rounded transition-opacity hover:opacity-90"
                            style={{ backgroundColor: currentThemeHex() }}
                         >
                             Botón Principal
                         </button>
                    </div>
                 </div>
             </div>
         </div>
      </div>

      <div className="flex justify-between items-center">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Configuración Detallada</h2>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
         
         {/* --- Branding Section --- */}
         <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-2">
                <Layout className="text-slate-400" size={20} />
                <h3 className="font-bold text-slate-800">Identidad de Marca</h3>
            </div>
            
            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-1">Nombre de la Empresa</label>
                    <input 
                        type="text" 
                        value={formData.companyName}
                        onChange={(e) => setFormData({...formData, companyName: e.target.value})}
                        className="w-full p-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none transition-all"
                        placeholder="Ej. Mi Empresa SpA"
                    />
                    <p className="text-xs text-slate-500 mt-1">Este nombre aparecerá en la barra lateral y reportes.</p>
                </div>

                <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Logotipo</label>
                    <div className="flex items-start gap-4">
                        <div className="w-24 h-24 bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl flex items-center justify-center overflow-hidden relative group">
                            {formData.logo ? (
                                <img src={formData.logo} alt="Logo Preview" className="w-full h-full object-contain p-1" />
                            ) : (
                                <ImageIcon className="text-slate-300" size={32} />
                            )}
                            <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                                <span className="text-white text-xs font-bold">Cambiar</span>
                            </div>
                            <input 
                                type="file" 
                                accept="image/*" 
                                className="absolute inset-0 opacity-0 cursor-pointer"
                                onChange={handleLogoUpload}
                            />
                        </div>
                        <div className="flex-1">
                            <button 
                                onClick={() => document.querySelector<HTMLInputElement>('input[type="file"]')?.click()}
                                className="px-3 py-1.5 bg-white border border-slate-300 rounded-md text-sm font-medium text-slate-700 hover:bg-slate-50 mb-2"
                            >
                                <Upload size={14} className="inline mr-2" /> Subir Imagen
                            </button>
                            <p className="text-xs text-slate-500 leading-relaxed">
                                Recomendado: Formato PNG o SVG con fondo transparente. 
                                <br/>Tamaño máximo recomendado: 500x500px.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
         </div>

         {/* --- Appearance Section (Theme & Font) --- */}
         <div className="space-y-8">
            {/* Color Theme */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                    <Palette className="text-slate-400" size={20} />
                    <h3 className="font-bold text-slate-800">Color del Tema (Botones y Acentos)</h3>
                </div>
                
                <div className="flex flex-wrap gap-3">
                    {PRESET_COLORS.map(color => {
                        const isSelected = currentThemeHex().toLowerCase() === color.toLowerCase();
                        return (
                            <button 
                                key={color}
                                onClick={() => setFormData({...formData, themeColor: color})}
                                className={`w-10 h-10 rounded-full border-2 transition-all flex items-center justify-center ${isSelected ? 'border-slate-800 scale-110 shadow-md' : 'border-transparent hover:scale-105'}`}
                                style={{ backgroundColor: color }}
                                title={color}
                            >
                                {isSelected && <Check size={18} className="text-white drop-shadow-sm" strokeWidth={3} />}
                            </button>
                        );
                    })}
                    
                    {/* Custom Color Picker */}
                    <div className="relative">
                        <label 
                           className={`w-10 h-10 rounded-full border-2 flex items-center justify-center cursor-pointer transition-all ${!PRESET_COLORS.includes(currentThemeHex()) ? 'border-slate-800 scale-110 shadow-md bg-white' : 'border-slate-200 hover:border-slate-400 bg-white'}`}
                           title="Personalizado"
                        >
                           <Plus size={20} className="text-slate-500" />
                           <input 
                             type="color" 
                             className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                             value={PRESET_COLORS.includes(currentThemeHex()) ? '#000000' : currentThemeHex()} 
                             onChange={(e) => setFormData({...formData, themeColor: e.target.value})}
                           />
                        </label>
                    </div>
                </div>
            </div>

            {/* Typography */}
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
                <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-4">
                    <Type className="text-slate-400" size={20} />
                    <h3 className="font-bold text-slate-800">Tipografía</h3>
                </div>
                
                <div className="space-y-4">
                    <div className="relative">
                        <select
                            value={formData.fontFamily}
                            onChange={(e) => setFormData({...formData, fontFamily: e.target.value})}
                            className="w-full appearance-none bg-white border border-slate-300 text-slate-700 py-3 pl-4 pr-10 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow cursor-pointer text-base"
                            style={{ fontFamily: formData.fontFamily }}
                        >
                            {/* Group fonts by category */}
                            {Object.entries(
                                fonts.reduce((acc, font) => {
                                    if (!acc[font.category]) acc[font.category] = [];
                                    acc[font.category].push(font);
                                    return acc;
                                }, {} as Record<string, typeof fonts>)
                            ).map(([category, categoryFonts]) => (
                                <optgroup key={category} label={category}>
                                    {categoryFonts.map(font => (
                                        <option key={font.id} value={font.id}>
                                            {font.label}
                                        </option>
                                    ))}
                                </optgroup>
                            ))}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-slate-500">
                             <ChevronDown size={16} />
                        </div>
                    </div>

                    <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                        <p className="text-xs font-semibold text-slate-400 uppercase mb-2">Vista Previa</p>
                        <p className="text-xl text-slate-800 leading-relaxed" style={{ fontFamily: formData.fontFamily }}>
                            El veloz murciélago hindú comía feliz cardillo y kiwi.
                            <br/>
                            <span className="text-base opacity-75">1234567890 - Megawatt360° System</span>
                        </p>
                    </div>
                </div>
            </div>
         </div>
      </div>

      {/* --- New Section: Background & Text Settings --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-4">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 space-y-6 flex flex-col">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3 mb-2">
                  <Monitor className="text-slate-400" size={20} />
                  <h3 className="font-bold text-slate-800">Apariencia de la Aplicación</h3>
              </div>
              
              {/* Background Color */}
              <div className="space-y-3">
                  <label className="block text-sm font-semibold text-slate-700">Color de Fondo de Aplicación</label>
                  <div className="flex flex-wrap gap-2">
                       {PRESET_BG_COLORS.map(color => {
                           const isSelected = (formData.backgroundColor || '#f8fafc').toLowerCase() === color.toLowerCase();
                           return (
                               <button 
                                   key={color}
                                   onClick={() => setFormData({...formData, backgroundColor: color})}
                                   className={`w-8 h-8 rounded-lg border transition-all flex items-center justify-center ${isSelected ? 'border-slate-800 shadow-sm ring-1 ring-slate-800' : 'border-slate-200 hover:border-slate-400'}`}
                                   style={{ backgroundColor: color }}
                                   title={color}
                               >
                                   {isSelected && <Check size={14} className={['#ffffff', '#f8fafc', '#f1f5f9'].includes(color) ? "text-slate-800" : "text-white"} />}
                               </button>
                           );
                       })}
                       <div className="relative">
                          <label className={`w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer ${!PRESET_BG_COLORS.includes(formData.backgroundColor || '#f8fafc') ? 'border-slate-800 ring-1 ring-slate-800' : 'border-slate-200'}`}>
                             <Plus size={14} className="text-slate-500" />
                             <input type="color" className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" value={PRESET_BG_COLORS.includes(formData.backgroundColor || '#f8fafc') ? '#ffffff' : formData.backgroundColor} onChange={(e) => setFormData({...formData, backgroundColor: e.target.value})} />
                          </label>
                       </div>
                  </div>
              </div>

              {/* Text Color */}
              <div className="space-y-3">
                  <label className="block text-sm font-semibold text-slate-700">Color de Texto Principal</label>
                  <div className="flex flex-wrap gap-2">
                       {PRESET_TEXT_COLORS.map(color => {
                           const isSelected = (formData.textColor || '#0f172a').toLowerCase() === color.toLowerCase();
                           return (
                               <button 
                                   key={color}
                                   onClick={() => setFormData({...formData, textColor: color})}
                                   className={`w-8 h-8 rounded-lg border transition-all flex items-center justify-center ${isSelected ? 'border-indigo-600 shadow-sm ring-1 ring-indigo-600' : 'border-slate-200 hover:border-slate-400'}`}
                                   style={{ backgroundColor: color }}
                                   title={color}
                               >
                                   {isSelected && <Check size={14} className={['#ffffff'].includes(color) ? "text-slate-800" : "text-white"} />}
                               </button>
                           );
                       })}
                       <div className="relative">
                          <label className={`w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer ${!PRESET_TEXT_COLORS.includes(formData.textColor || '#0f172a') ? 'border-indigo-600 ring-1 ring-indigo-600' : 'border-slate-200'}`}>
                             <Plus size={14} className="text-slate-500" />
                             <input type="color" className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" value={PRESET_TEXT_COLORS.includes(formData.textColor || '#0f172a') ? '#000000' : formData.textColor} onChange={(e) => setFormData({...formData, textColor: e.target.value})} />
                          </label>
                       </div>
                  </div>
              </div>

              {/* Background Image */}
              <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700">Imagen de Fondo (Opcional)</label>
                  <div className="border-2 border-dashed border-slate-300 rounded-xl p-4 flex flex-col items-center justify-center text-center hover:bg-slate-50 transition-colors relative group">
                      {formData.backgroundImage ? (
                          <>
                              <div className="w-full h-32 bg-cover bg-center rounded-lg mb-2 shadow-sm" style={{ backgroundImage: `url(${formData.backgroundImage})` }}></div>
                              <button 
                                  onClick={() => setFormData({...formData, backgroundImage: ''})}
                                  className="text-xs text-red-600 hover:text-red-800 font-medium z-10 bg-white/80 px-2 py-1 rounded"
                              >
                                  Eliminar Imagen
                              </button>
                          </>
                      ) : (
                          <>
                              <ImageIcon className="text-slate-300 mb-2" size={32} />
                              <p className="text-xs text-slate-500">Click para subir imagen de fondo</p>
                              <input type="file" accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" onChange={handleBgUpload} />
                          </>
                      )}
                  </div>
              </div>

              {/* Apply Button Inside Appearance Card */}
              <div className="pt-4 border-t border-slate-100 mt-4">
                 <button 
                    onClick={handleSave}
                    className="w-full py-2.5 text-white rounded-lg font-medium flex items-center justify-center gap-2 transition-all shadow-sm hover:shadow-md hover:brightness-110 active:scale-95"
                    style={{ backgroundColor: currentThemeHex() }}
                 >
                    {isSaved ? <Check size={18} /> : <Zap size={18} />} 
                    {isSaved ? 'Aplicado' : 'Aplicar Cambios de Apariencia'}
                 </button>
              </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col items-center justify-center text-center text-slate-400">
               <LayoutDashboard size={48} className="mb-4 opacity-20" />
               <h3 className="text-lg font-medium text-slate-600">Personalización Avanzada</h3>
               <p className="text-sm max-w-xs mx-auto mt-2 mb-6">
                 Puedes combinar colores de fondo, imágenes y texto para adaptar la plataforma a la identidad visual de tu marca.
               </p>
          </div>
      </div>

      {/* Global Save Button at Bottom */}
      <div className="flex justify-end pt-8 border-t border-slate-100 mt-8">
          <button 
                onClick={handleSave}
                className="px-8 py-3 text-white rounded-xl shadow-md flex items-center gap-3 font-bold text-lg transition-all duration-300 hover:scale-105 active:scale-95"
                style={{ backgroundColor: currentThemeHex() }}
            >
                {isSaved ? <Check size={24} /> : <Save size={24} />}
                {isSaved ? 'Configuración Guardada' : 'Guardar Todo'}
            </button>
      </div>
    </div>
  );
};
