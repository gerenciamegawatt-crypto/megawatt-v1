
import React, { useState, useMemo } from 'react';
import { GlobalState } from '../types';
import { StatCard } from '../components/StatCard';
import { DollarSign, Users, Package, Activity, FileText, Calendar } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts';

interface DashboardViewProps {
  data: GlobalState;
}

type TimeView = 'day' | 'month' | 'year';

// Componente de Gráfico Tipo Medidor (Gauge / Semi-Circle Donut)
const GaugeChart = ({ total, data }: { total: number, data: { name: string; value: number; color: string }[] }) => {
  // Filtramos datos para evitar errores de renderizado con valores 0
  const activeData = data.filter(d => d.value > 0);
  
  // Placeholder si no hay datos
  const chartData = activeData.length > 0 ? activeData : [{ name: 'Sin datos', value: 1, color: '#f1f5f9' }];
  const isPlaceholder = activeData.length === 0;

  return (
    <div className="flex flex-col items-center w-full">
      <div className="w-[180px] h-[90px] relative -mt-2">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="100%" 
              startAngle={180}
              endAngle={0}
              innerRadius="60%"
              outerRadius="100%"
              paddingAngle={isPlaceholder ? 0 : 4}
              dataKey="value"
              cornerRadius={6}
              stroke="none"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            {!isPlaceholder && (
                <Tooltip 
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'}} 
                    itemStyle={{color: '#1e293b', fontWeight: 600}}
                    formatter={(value: number) => [value, 'Cantidad']}
                />
            )}
          </PieChart>
        </ResponsiveContainer>
        
        {/* Etiqueta Central */}
        <div className="absolute bottom-0 left-0 right-0 text-center flex flex-col items-center justify-end mb-1 pointer-events-none">
            <span className="text-2xl font-bold text-slate-800 leading-none">{total}</span>
            <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">TOTAL</span>
        </div>
      </div>
      
      {/* Leyenda Compacta */}
      <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 w-full mt-2">
        {data.map((item, i) => (
          <div key={i} className="flex items-center gap-1.5">
             <div className="w-2 h-2 rounded-full shadow-sm" style={{ backgroundColor: item.color }}></div>
             <p className="text-[10px] font-medium text-slate-600">
               {item.name}: <span className="text-slate-800 font-bold">{item.value}</span>
             </p>
          </div>
        ))}
      </div>
    </div>
  );
};

export const DashboardView: React.FC<DashboardViewProps> = ({ data }) => {
  // Estado para el tipo de vista
  const [timeView, setTimeView] = useState<TimeView>('month');
  
  // Estado para la fecha seleccionada (formato depende de la vista)
  // 'day' -> YYYY-MM-DD
  // 'month' -> YYYY-MM
  // 'year' -> YYYY
  const [selectedDate, setSelectedDate] = useState<string>(new Date().toISOString().slice(0, 7)); // Default current month YYYY-MM

  // Handler para cambiar el tipo de vista y resetear la fecha al formato correcto actual
  const handleTimeViewChange = (view: TimeView) => {
    setTimeView(view);
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    if (view === 'day') setSelectedDate(`${year}-${month}-${day}`);
    else if (view === 'month') setSelectedDate(`${year}-${month}`);
    else if (view === 'year') setSelectedDate(`${year}`);
  };

  // Función helper para filtrar fechas según la selección
  const isDateInSelectedPeriod = (dateStr: string) => {
    const [dYear, dMonth, dDay] = dateStr.split('-').map(Number);
    const date = new Date(dYear, dMonth - 1, dDay);

    if (timeView === 'day') {
       // selectedDate is YYYY-MM-DD
       const [sYear, sMonth, sDay] = selectedDate.split('-').map(Number);
       return dYear === sYear && (dMonth) === sMonth && dDay === sDay;
    }
    if (timeView === 'month') {
       // selectedDate is YYYY-MM
       const [sYear, sMonth] = selectedDate.split('-').map(Number);
       return dYear === sYear && (dMonth) === sMonth;
    }
    if (timeView === 'year') {
       // selectedDate is YYYY
       const sYear = parseInt(selectedDate);
       return dYear === sYear;
    }
    return true;
  };

  // Filtramos los datos principales según la selección
  const filteredData = useMemo(() => {
    return {
      sales: data.sales.filter(s => isDateInSelectedPeriod(s.date)),
      quotes: data.quotes.filter(q => isDateInSelectedPeriod(q.date))
    };
  }, [data, timeView, selectedDate]);


  // --- KPIs Principales (Basados en datos filtrados) ---
  const totalSales = filteredData.sales.reduce((acc, curr) => acc + curr.total, 0);
  const totalClients = data.clients.length;
  const totalProducts = data.products.length;
  const lowStockCount = data.products.filter(p => p.stock <= p.minStock).length;


  // --- Datos para el Gauge de Cotizaciones ---
  const totalQuotes = filteredData.quotes.length;
  const approvedQuotes = filteredData.quotes.filter(q => q.status === 'Aprobada').length;
  const rejectedQuotes = filteredData.quotes.filter(q => q.status === 'Rechazada').length;
  const pendingQuotes = Math.max(0, totalQuotes - approvedQuotes - rejectedQuotes);

  const quotesGaugeData = [
    { name: 'Aprobadas', value: approvedQuotes, color: '#10b981' }, // Emerald
    { name: 'Pendientes', value: pendingQuotes, color: '#f59e0b' }, // Amber
    { name: 'Rechazadas', value: rejectedQuotes, color: '#ef4444' }  // Red
  ];


  // --- Datos para el Gauge de Facturación ---
  const invoicesBreakdown = useMemo(() => {
    const relevantSales = filteredData.sales;
    
    let paid = 0;
    let overdue = 0;
    let pending = 0;

    const now = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(now.getDate() - 30);
    thirtyDaysAgo.setHours(0,0,0,0);

    relevantSales.forEach(s => {
        if (s.status === 'Pagada') {
            paid++;
        } else if (s.status === 'Vencida') {
            overdue++;
        } else {
            // Check if effectively overdue based on date even if status says 'Pendiente'
            const [y, m, d] = s.date.split('-').map(Number);
            const saleDate = new Date(y, m - 1, d);
            if (saleDate < thirtyDaysAgo) {
                overdue++; 
            } else {
                pending++;
            }
        }
    });

    return { paid, overdue, pending, total: relevantSales.length };
  }, [filteredData.sales]);

  const invoicesGaugeData = [
    { name: 'Pagadas', value: invoicesBreakdown.paid, color: '#10b981' },   // Green
    { name: 'Por Cobrar', value: invoicesBreakdown.pending, color: '#6366f1' }, // Indigo
    { name: 'Vencidas', value: invoicesBreakdown.overdue, color: '#ef4444' }    // Red
  ];


  // --- Lógica del Gráfico de Barras ---
  const chartData = useMemo(() => {
    const grouped: Record<string, { sales: number; cost: number; tax: number; profit: number; timestamp: number }> = {};

    filteredData.sales.forEach((sale) => {
      const [year, month, day] = sale.date.split('-').map(Number);
      const date = new Date(year, month - 1, day);
      
      let key = '';
      let timestamp = 0;

      if (timeView === 'year') {
        // Agrupar por Mes
        key = date.toLocaleDateString('es-ES', { month: 'long' });
        timestamp = new Date(year, month - 1, 1).getTime();
      } else {
        // Agrupar por Día (Para vista Mes y Día)
        key = date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
        timestamp = date.getTime();
      }

      if (!grouped[key]) {
        grouped[key] = { sales: 0, cost: 0, tax: 0, profit: 0, timestamp };
      }

      // Cálculo de Costo Real basado en productos
      let saleCost = 0;
      sale.items.forEach(item => {
        const product = data.products.find(p => p.id === item.productId);
        if (product) {
            saleCost += product.cost * item.quantity;
        } else {
            // Fallback si no se encuentra el producto (estimación 60% costo)
            saleCost += item.total * 0.6;
        }
      });

      // IVA y Ganancia
      const saleTax = sale.tax;
      const saleProfit = sale.subtotal - saleCost;

      grouped[key].sales += sale.total;
      grouped[key].cost += saleCost;
      grouped[key].tax += saleTax;
      grouped[key].profit += saleProfit;
    });

    return Object.entries(grouped)
      .map(([name, val]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        Ventas: val.sales,
        Costo: val.cost,
        IVA: val.tax,
        Ganancia: val.profit,
        timestamp: val.timestamp
      }))
      .sort((a, b) => a.timestamp - b.timestamp);
  }, [filteredData.sales, timeView, data.products]);

  // Etiqueta dinámica para el header
  const getPeriodLabel = () => {
    if (timeView === 'day') {
        const [y, m, d] = selectedDate.split('-').map(Number);
        return new Date(y, m - 1, d).toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    }
    if (timeView === 'month') {
        const [y, m] = selectedDate.split('-').map(Number);
        return new Date(y, m - 1, 1).toLocaleDateString('es-ES', { month: 'long', year: 'numeric' });
    }
    if (timeView === 'year') {
        return `Año ${selectedDate}`;
    }
    return '';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header y Filtros */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 bg-white p-4 rounded-xl shadow-sm border border-slate-100">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Panel de Control</h2>
          <p className="text-sm text-slate-500 flex items-center gap-1">
             Resumen de actividad: <span className="font-medium text-indigo-600 capitalize">{getPeriodLabel()}</span>
          </p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
          {/* Selector de Modo */}
          <div className="flex bg-slate-100 p-1 rounded-lg">
            <button 
              onClick={() => handleTimeViewChange('day')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${timeView === 'day' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Día
            </button>
            <button 
              onClick={() => handleTimeViewChange('month')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${timeView === 'month' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Mes
            </button>
            <button 
              onClick={() => handleTimeViewChange('year')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${timeView === 'year' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Año
            </button>
          </div>

          {/* Selector de Fecha Específica */}
          <div className="relative">
             <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Calendar size={16} />
             </div>
             {timeView === 'day' && (
               <input 
                 type="date" 
                 value={selectedDate}
                 onChange={(e) => setSelectedDate(e.target.value)}
                 className="pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full sm:w-auto"
               />
             )}
             {timeView === 'month' && (
               <input 
                 type="month" 
                 value={selectedDate}
                 onChange={(e) => setSelectedDate(e.target.value)}
                 className="pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full sm:w-auto"
               />
             )}
             {timeView === 'year' && (
               <input 
                 type="number" 
                 min="2020" max="2030" step="1"
                 value={selectedDate}
                 onChange={(e) => setSelectedDate(e.target.value)}
                 className="pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full sm:w-auto"
               />
             )}
          </div>
        </div>
      </div>

      {/* KPIs Principales */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          title="Ventas Totales"
          value={`$${totalSales.toLocaleString()}`} 
          icon={<DollarSign size={24} />} 
          trend={timeView === 'day' ? "en este día" : timeView === 'month' ? "en este mes" : "en este año"}
        />
        <StatCard 
          title="Clientes Activos" 
          value={totalClients} 
          icon={<Users size={24} />} 
          trend="Total Global"
        />
        <StatCard 
          title="Productos" 
          value={totalProducts} 
          icon={<Package size={24} />} 
        />
        <StatCard 
          title="Stock Crítico" 
          value={lowStockCount} 
          icon={<Activity size={24} />} 
          colorClass={lowStockCount > 0 ? "bg-red-50 border-red-100" : "bg-white"}
        />
      </div>

      {/* Sección: Resumen de Documentos (Gauges lado a lado) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card Cotizaciones */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col items-center justify-center min-h-[220px]">
          <div className="flex items-center gap-2 mb-1 w-full">
            <div className="p-1.5 bg-blue-50 text-blue-600 rounded-md">
              <FileText size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Cotizaciones</h3>
              <p className="text-[10px] text-slate-500 uppercase tracking-wide">Resumen</p>
            </div>
          </div>
          
          <div className="w-full flex justify-center">
             <GaugeChart 
                total={totalQuotes}
                data={quotesGaugeData}
             />
          </div>
        </div>

        {/* Card Facturación */}
        <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col items-center justify-center min-h-[220px]">
          <div className="flex items-center gap-2 mb-1 w-full">
            <div className="p-1.5 bg-indigo-50 text-indigo-600 rounded-md">
              <DollarSign size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Facturación</h3>
              <p className="text-[10px] text-slate-500 uppercase tracking-wide">Estado de Pago</p>
            </div>
          </div>
          
          <div className="w-full flex justify-center">
             <GaugeChart 
                total={invoicesBreakdown.total}
                data={invoicesGaugeData}
             />
          </div>
        </div>
      </div>

      {/* Gráficos y Listas */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
            <h3 className="text-lg font-bold text-slate-800">Resumen Financiero</h3>
          </div>
          
          <div className="h-80">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{backgroundColor: '#fff', borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}}
                    itemStyle={{color: '#1e293b', fontSize: '12px', padding: '2px 0'}}
                    formatter={(value: number) => [`$${value.toLocaleString()}`, '']}
                    cursor={{fill: '#f1f5f9'}}
                  />
                  <Legend wrapperStyle={{paddingTop: '10px'}}/>
                  <Bar name="Ventas" dataKey="Ventas" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={20} />
                  <Bar name="Costo" dataKey="Costo" fill="#94a3b8" radius={[4, 4, 0, 0]} barSize={20} />
                  <Bar name="IVA" dataKey="IVA" fill="#f59e0b" radius={[4, 4, 0, 0]} barSize={20} />
                  <Bar name="Ganancia" dataKey="Ganancia" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400">
                <Activity size={48} className="mb-2 opacity-50" />
                <p>No hay datos para este periodo.</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Ventas Recientes</h3>
          <div className="space-y-4">
            {filteredData.sales.length > 0 ? (
              filteredData.sales.slice(0, 5).map(sale => (
                <div key={sale.id} className="flex items-center justify-between pb-4 border-b border-slate-50 last:border-0">
                  <div>
                    <p className="font-medium text-slate-800">{sale.clientName}</p>
                    <p className="text-xs text-slate-500">{sale.date}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-slate-800">${sale.total.toLocaleString()}</p>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      sale.status === 'Pagada' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                    }`}>
                      {sale.status}
                    </span>
                  </div>
                </div>
              ))
            ) : (
               <p className="text-sm text-slate-400 text-center py-8">No hay ventas en este periodo.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
