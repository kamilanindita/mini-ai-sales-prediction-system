import React, { useState, useEffect, useCallback, useMemo } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, PieChart, Pie, Cell } from 'recharts';

const Dashboard = () => {
  const [sales, setSales] = useState([]);
  const [trendData, setTrendData] = useState([]);
  const [stats, setStats] = useState({ total_products: 0, laris_count: 0, tidak_laris_count: 0, avg_discount: 0 });
  const [formData, setFormData] = useState({ jumlah_penjualan: 0, harga: 0, diskon: 0 });
  const [prediction, setPrediction] = useState(null);
  const [predictionHistory, setPredictionHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') === 'dark' || !localStorage.getItem('theme'));
  
  const [sortConfig, setSortConfig] = useState({ key: 'product_id', direction: 'asc' });
  const [pagination, setPagination] = useState({ page: 1, size: 8, total: 0, totalPages: 0 });
  const navigate = useNavigate();

  // Theme Sync
  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const token = localStorage.getItem('token');
  const headers = useMemo(() => ({ Authorization: `Bearer ${token}` }), [token]);

  const currentUser = useMemo(() => {
    if (!token) return "Admin";
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.sub || "Admin";
    } catch (e) { return "Admin"; }
  }, [token]);

  // Fetching Logic
  const fetchSales = useCallback(async () => {
    if (!token) return;
    try {
      const { page, size } = pagination;
      const { key, direction } = sortConfig;
      let url = `http://localhost:8888/sales?page=${page}&size=${size}&sort_by=${key}&order=${direction}`;
      if (debouncedSearchTerm) url += `&search=${encodeURIComponent(debouncedSearchTerm)}`;
      const response = await axios.get(url, { headers });
      setSales(response.data.data);
      setStats(response.data.stats);
      setPagination(prev => ({ ...prev, total: response.data.total, totalPages: response.data.total_pages }));
    } catch (err) { if (err.response?.status === 401) navigate('/login'); }
  }, [pagination.page, pagination.size, sortConfig, debouncedSearchTerm, navigate, headers, token]);

  const fetchTrend = useCallback(async () => {
    if (!token) return;
    try {
      const response = await axios.get('http://localhost:8888/sales/trend', { headers });
      setTrendData(response.data);
    } catch (err) { console.error(err); }
  }, [headers, token]);

  const fetchHistory = useCallback(async () => {
    if (!token) return;
    try {
      const response = await axios.get('http://localhost:8888/predict/history', { headers });
      setPredictionHistory(response.data);
    } catch (err) { console.error(err); }
  }, [headers, token]);

  useEffect(() => { fetchTrend(); fetchSales(); fetchHistory(); }, [fetchTrend, fetchSales, fetchHistory]);

  const handlePredict = async (e) => {
    e.preventDefault();
    setLoading(true);
    setPrediction(null);
    setTimeout(async () => {
      try {
        const response = await axios.post('http://localhost:8888/predict', formData, { headers });
        setPrediction(response.data.prediction);
        fetchHistory();
      } catch (err) { console.error(err); } finally { setLoading(false); }
    }, 1500);
  };

  const logout = () => { localStorage.removeItem('token'); navigate('/login'); };

  const COLORS = ['#6366f1', '#f43f5e'];
  const pieData = [{ name: 'Laris', value: stats.laris_count }, { name: 'Tidak Laris', value: stats.tidak_laris_count }];

  const changePage = (newPage) => { if (newPage >= 1 && newPage <= pagination.totalPages) setPagination(prev => ({ ...prev, page: newPage })); };

  return (
    <div className="min-h-screen flex text-slate-900 dark:text-slate-100 font-sans bg-slate-50 dark:bg-[#020617] transition-colors duration-500 selection:bg-blue-500/30">
      {/* Sidebar */}
      <aside className="w-72 fixed h-full border-r border-slate-200 dark:border-slate-800/50 bg-white/80 dark:bg-[#020617]/80 backdrop-blur-2xl p-8 flex flex-col z-50 transition-colors duration-500">
        <div className="flex items-center justify-between mb-14">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>
            </div>
            <span className="text-xl font-black tracking-tighter bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 bg-clip-text text-transparent">SalesHub</span>
          </div>
          <button onClick={() => setIsDark(!isDark)} className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:scale-110 transition-all">
            {isDark ? '☀️' : '🌙'}
          </button>
        </div>

        <nav className="space-y-2 flex-1">
          {[
            { id: 'overview', label: 'Ringkasan', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
            { id: 'data', label: 'Data Penjualan', icon: 'M4 6h16M4 10h16M4 14h16M4 18h16' },
            { id: 'predict', label: 'Prediksi AI', icon: 'M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z' }
          ].map(tab => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} className={`w-full flex items-center gap-4 px-5 py-4 rounded-xl transition-all duration-300 ${activeTab === tab.id ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/50 hover:text-blue-600 dark:hover:text-white'}`}>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={tab.icon} /></svg>
              <span className="font-bold text-sm">{tab.label}</span>
            </button>
          ))}
        </nav>

        <div className="pt-6 border-t border-slate-200 dark:border-slate-800/50">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-100 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800/50">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-white font-black text-sm">{currentUser[0]}</div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-black uppercase tracking-wider truncate text-slate-900 dark:text-white">{currentUser}</p>
              <p className="text-[10px] text-slate-500 font-bold uppercase">Administrator</p>
            </div>
            <button onClick={logout} className="p-2 text-slate-400 hover:text-red-500 transition-colors" title="Logout">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-72 p-14 relative transition-colors duration-500">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-600/5 blur-[150px] -z-10 rounded-full"></div>

        <header className="mb-14">
          <h2 className="text-5xl font-black tracking-tighter bg-gradient-to-b from-slate-900 to-slate-600 dark:from-white dark:to-slate-500 bg-clip-text text-transparent">
            {activeTab === 'overview' ? 'Performance Insights' : activeTab === 'data' ? 'Data Penjualan Historis' : 'AI Intelligence Engine'}
          </h2>
          <p className="text-slate-500 font-bold mt-2 text-sm uppercase tracking-widest">Global summary of your sales performance</p>
        </header>

        {activeTab === 'overview' && (
          <div className="space-y-12 animate-in fade-in duration-700">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { label: 'TOTAL PRODUK', val: stats.total_products.toLocaleString(), icon: 'M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4' },
                { label: 'LARIS', val: stats.laris_count.toLocaleString(), icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6' },
                { label: 'TIDAK LARIS', val: stats.tidak_laris_count.toLocaleString(), icon: 'M13 17h8m0 0V9m0 8l-8-8-4 4-6-6' },
                { label: 'AVG. DISKON', val: `${stats.avg_discount}%`, icon: 'M9 14l6-6m-5.5.5h.01m4.99 5h.01M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16l4-2 4 2 4-2 4 2z' }
              ].map((s, i) => (
                <div key={i} className="bg-white dark:bg-slate-900/40 backdrop-blur-md p-7 rounded-[1.5rem] border border-slate-200 dark:border-slate-800/50 hover:border-blue-500/50 transition-all duration-500 group shadow-sm dark:shadow-none">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-slate-800/50 flex items-center justify-center text-blue-600 dark:text-blue-400 mb-5 group-hover:scale-110 transition-transform">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={s.icon} /></svg>
                  </div>
                  <p className="text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest">{s.label}</p>
                  <h3 className="text-3xl font-black mt-1 tracking-tight text-slate-900 dark:text-white">{s.val}</h3>
                </div>
              ))}
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 bg-white dark:bg-slate-900/40 backdrop-blur-md p-10 rounded-[2rem] border border-slate-200 dark:border-slate-800/50 h-[450px] shadow-sm dark:shadow-none">
                <h4 className="text-sm font-black mb-10 text-slate-400 dark:text-slate-500 uppercase tracking-widest">Sales Analytics Velocity</h4>
                <ResponsiveContainer width="100%" height="85%">
                  <AreaChart data={trendData}>
                    <defs>
                      <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/><stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/></linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? "#1e293b" : "#f1f5f9"} />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{backgroundColor: isDark ? '#0f172a' : '#fff', border: isDark ? '1px solid #1e293b' : '1px solid #e2e8f0', borderRadius: '12px', fontSize: '12px'}} />
                    <Area type="monotone" dataKey="sales" stroke="#3b82f6" fill="url(#colorSales)" strokeWidth={3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <div className="bg-white dark:bg-slate-900/40 backdrop-blur-md p-10 rounded-[2rem] border border-slate-200 dark:border-slate-800/50 flex flex-col items-center justify-center shadow-sm dark:shadow-none">
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie data={pieData} innerRadius={65} outerRadius={90} paddingAngle={8} dataKey="value">
                      {pieData.map((e, i) => <Cell key={i} fill={COLORS[i]} stroke="none" />)}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-8 space-y-3 w-full">
                  {pieData.map((e, i) => (
                    <div key={i} className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/30 border border-slate-100 dark:border-slate-800/50">
                      <div className="flex items-center gap-3"><div className="w-3 h-3 rounded-full" style={{backgroundColor: COLORS[i]}}></div><span className="text-xs font-bold text-slate-500 dark:text-slate-400">{e.name}</span></div>
                      <span className="text-sm font-black text-slate-900 dark:text-white">{e.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'data' && (
          <div className="bg-white dark:bg-slate-900/40 backdrop-blur-md rounded-[2rem] border border-slate-200 dark:border-slate-800/50 overflow-hidden shadow-2xl animate-in slide-in-from-bottom-10 duration-700 transition-colors duration-500">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800/50 flex flex-col md:flex-row items-center justify-between gap-6">
              <div><h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Data Penjualan Historis</h3><p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase mt-1 tracking-widest">Managing {stats.total_products} Records</p></div>
              <div className="flex-1 max-w-md w-full"><input type="text" placeholder="Cari nama produk..." className="w-full bg-slate-50 dark:bg-slate-800/50 px-6 py-3 rounded-xl outline-none focus:ring-2 ring-blue-500/50 font-bold placeholder:text-slate-400 dark:placeholder:text-slate-600 border border-slate-200 dark:border-slate-700/50 text-slate-900 dark:text-white transition-all" value={searchTerm} onChange={e => setSearchTerm(e.target.value)} /></div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-slate-50/50 dark:bg-slate-800/30 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">
                  <tr>{['ID', 'PRODUK', 'TERJUAL', 'HARGA', 'DISKON', 'STATUS'].map(h => <th key={h} className="px-8 py-6">{h}</th>)}</tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                  {sales.map((item, idx) => (
                    <tr key={idx} className="hover:bg-blue-500/5 transition-colors group">
                      <td className="px-8 py-5 text-xs font-bold text-slate-400 dark:text-slate-500">#{item.product_id.toString().padStart(5, '0')}</td>
                      <td className="px-8 py-5 text-sm font-black text-slate-900 dark:text-white">{item.product_name}</td>
                      <td className="px-8 py-5 text-sm font-bold text-slate-600 dark:text-slate-300">{item.jumlah_penjualan}</td>
                      <td className="px-8 py-5 text-sm font-bold text-blue-600 dark:text-blue-400 font-mono">Rp {item.harga.toLocaleString('id-ID')}</td>
                      <td className="px-8 py-5 text-sm font-bold text-slate-400 dark:text-slate-500">{item.diskon}%</td>
                      <td className="px-8 py-5"><span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${item.status === 'Laris' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'}`}>{item.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-6 border-t border-slate-100 dark:border-slate-800/50 flex items-center justify-between">
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Showing page {pagination.page} of {pagination.totalPages}</p>
              <div className="flex gap-2">
                <button onClick={() => changePage(pagination.page - 1)} disabled={pagination.page === 1} className="px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 disabled:opacity-30 text-[10px] font-black uppercase tracking-widest transition-all hover:bg-slate-50">Prev</button>
                <div className="flex gap-1">
                  {[...Array(Math.min(5, pagination.totalPages))].map((_, i) => (
                    <button key={i} onClick={() => changePage(i + 1)} className={`w-8 h-8 rounded-lg text-[10px] font-black ${pagination.page === i + 1 ? 'bg-blue-600 text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200'}`}>{i + 1}</button>
                  ))}
                </div>
                <button onClick={() => changePage(pagination.page + 1)} disabled={pagination.page === pagination.totalPages} className="px-4 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 disabled:opacity-30 text-[10px] font-black uppercase tracking-widest transition-all hover:bg-slate-50">Next</button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'predict' && (
          <div className="space-y-12 animate-in zoom-in duration-700">
            <div className="grid grid-cols-12 gap-8">
              <div className="col-span-5 bg-white dark:bg-slate-900/40 backdrop-blur-md p-10 rounded-[2rem] border border-slate-200 dark:border-slate-800/50 shadow-sm dark:shadow-none">
                <h3 className="text-xl font-black mb-8 text-slate-900 dark:text-white uppercase tracking-tight">Intelligence Input</h3>
                <form onSubmit={handlePredict} className="space-y-6">
                  {['jumlah_penjualan', 'harga', 'diskon'].map(f => (
                    <div key={f}>
                      <label className="block text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest mb-2">{f.replace('_', ' ')}</label>
                      <input type="number" className="w-full p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/50 outline-none focus:ring-2 ring-blue-500 font-bold text-slate-900 dark:text-white transition-all" value={formData[f]} onChange={e => setFormData({...formData, [f]: parseInt(e.target.value) || 0})} />
                    </div>
                  ))}
                  <button className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-black shadow-xl shadow-blue-500/20 transition-all active:scale-[0.98] uppercase text-xs tracking-widest" disabled={loading}>{loading ? 'ANALYZING MODEL...' : 'EXECUTE ANALYSIS'}</button>
                </form>
              </div>
              <div className="col-span-7">
                {prediction ? (
                  <div className="h-full bg-white dark:bg-slate-900/40 backdrop-blur-md p-12 rounded-[2rem] border border-slate-200 dark:border-slate-800/50 flex flex-col items-center justify-center text-center animate-in slide-in-from-right-10 shadow-sm dark:shadow-none transition-all duration-500">
                    <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-8 ${prediction === 'Laris' ? 'bg-emerald-500 shadow-emerald-500/40' : 'bg-rose-500 shadow-rose-500/40'} shadow-xl`}>
                      <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d={prediction === 'Laris' ? 'M5 13l4 4L19 7' : 'M6 18L18 6M6 6l12 12'} /></svg>
                    </div>
                    <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-[0.5em] mb-3">Estimated Outcome</p>
                    <h1 className={`text-8xl font-black tracking-tighter ${prediction === 'Laris' ? 'text-emerald-500' : 'text-rose-500'}`}>{prediction.toUpperCase()}</h1>
                  </div>
                ) : (
                  <div className="h-full border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[2rem] flex flex-col items-center justify-center text-slate-400 p-12 text-center bg-slate-50/50 dark:bg-slate-900/10">
                    <div className="w-12 h-12 bg-blue-500/5 rounded-full flex items-center justify-center mb-6 animate-pulse text-2xl">✨</div>
                    <p className="font-bold text-sm uppercase tracking-widest">Input parameters to activate AI engine</p>
                  </div>
                )}
              </div>
            </div>

            {/* PREDICTION HISTORY */}
            <div className="bg-white dark:bg-slate-900/40 backdrop-blur-md rounded-[2rem] border border-slate-200 dark:border-slate-800/50 overflow-hidden shadow-2xl transition-colors duration-500">
              <div className="p-8 border-b border-slate-100 dark:border-slate-800/50 flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-black text-slate-900 dark:text-white uppercase tracking-tight">Recent Analysis History</h3>
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 font-bold uppercase mt-1 tracking-widest">Audit log stored in SQLite</p>
                </div>
                <div className="px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-xl text-blue-600 dark:text-blue-400 text-[10px] font-black uppercase tracking-widest">Database Connected</div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50/50 dark:bg-slate-800/30 text-[10px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em]">
                    <tr><th className="px-8 py-5">TIMESTAMP</th><th className="px-8 py-5">SALES</th><th className="px-8 py-5">PRICE</th><th className="px-8 py-5">DISCOUNT</th><th className="px-8 py-5">RESULT</th></tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                    {predictionHistory.map((h, i) => (
                      <tr key={i} className="hover:bg-blue-500/5 transition-colors">
                        <td className="px-8 py-5 text-[10px] font-bold text-slate-400 dark:text-slate-500">{new Date(h.created_at).toLocaleString()}</td>
                        <td className="px-8 py-5 text-sm font-black text-slate-900 dark:text-white">{h.jumlah_penjualan}</td>
                        <td className="px-8 py-5 text-sm font-bold text-blue-600 dark:text-blue-400">Rp {h.harga.toLocaleString('id-ID')}</td>
                        <td className="px-8 py-5 text-sm font-bold text-slate-400 dark:text-slate-500">{h.diskon}%</td>
                        <td className="px-8 py-5"><span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${h.prediction_result === 'Laris' ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'}`}>{h.prediction_result}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default Dashboard;
