import { useState, useEffect, useMemo } from 'react';
import { 
  User, 
  Phone, 
  Mail, 
  Shirt, 
  Search, 
  Plus, 
  Edit3, 
  Trash2, 
  LogOut, 
  DollarSign, 
  CheckCircle2, 
  AlertCircle, 
  Users, 
  Lock, 
  X,
  Sparkles,
  ShoppingBag,
  Menu,
  LayoutDashboard,
  Coins
} from 'lucide-react';

const LOCAL_STORAGE_KEY = 'unique_costumes_crm_clients';
const AUTH_STORAGE_KEY = 'unique_costumes_crm_auth';

// Premium Mock Data
const DEFAULT_CLIENTS = [
  {
    id: 'client-1',
    name: 'Alex Mercer',
    mobile: '+91 98765 43210',
    email: 'alex.mercer@gmail.com',
    costumes: [
      { name: 'Steampunk Aristocrat Suit', quantity: 1 },
      { name: 'Gothic Leather Trenchcoat', quantity: 2 }
    ],
    paymentStatus: 'Paid',
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'client-2',
    name: 'Selena Kyle',
    mobile: '+91 87654 32109',
    email: 'selena.kyle@wayne.corp',
    costumes: [
      { name: 'Midnight Panther Bodysuit', quantity: 1 }
    ],
    paymentStatus: 'Not paid',
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'client-3',
    name: 'Bruce Wayne',
    mobile: '+91 76543 21098',
    email: 'bruce.wayne@wayne.corp',
    costumes: [
      { name: 'Dark Crusader Cape', quantity: 1 },
      { name: 'Tactical Kevlar Cowl', quantity: 4 }
    ],
    paymentStatus: 'Paid',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  }
];

function App() {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return localStorage.getItem(AUTH_STORAGE_KEY) === 'true';
  });
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');

  // CRM State
  const [clients, setClients] = useState(() => {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse local storage', e);
      }
    }
    return DEFAULT_CLIENTS;
  });

  // Sidebar Tabs State
  const [activeTab, setActiveTab] = useState('dashboard'); // 'dashboard', 'clients', 'inventory', 'billing'
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Persist clients data
  useEffect(() => {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(clients));
  }, [clients]);

  // Modal Control
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [clientToDelete, setClientToDelete] = useState(null);
  
  // Form State
  const [formClientId, setFormClientId] = useState(null); 
  const [formName, setFormName] = useState('');
  const [formMobile, setFormMobile] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formCostumes, setFormCostumes] = useState([{ name: '', quantity: 1 }]);
  const [formPaymentStatus, setFormPaymentStatus] = useState('Not paid');
  const [formError, setFormError] = useState('');

  // Dashboard Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('All'); 

  // Toast Notifications State
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Auth Handler
  const handleLogin = (e) => {
    e.preventDefault();
    setLoginError('');

    if (!loginEmail.trim() || !loginPassword.trim()) {
      setLoginError('Please fill in all fields.');
      return;
    }

    if (
      (loginEmail.toLowerCase() === 'admin' && loginPassword === 'password') ||
      (loginEmail.includes('@') && loginPassword.length >= 4)
    ) {
      setIsAuthenticated(true);
      localStorage.setItem(AUTH_STORAGE_KEY, 'true');
      showToast('Successfully logged in!', 'success');
    } else {
      setLoginError('Invalid credentials. Hint: use admin/password or any valid email.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    showToast('Logged out successfully.', 'info');
  };

  // Costume Field Handlers
  const handleAddCostumeField = () => {
    setFormCostumes([...formCostumes, { name: '', quantity: 1 }]);
  };

  const handleRemoveCostumeField = (index) => {
    if (formCostumes.length === 1) {
      showToast('At least one costume is required.', 'error');
      return;
    }
    const updated = formCostumes.filter((_, idx) => idx !== index);
    setFormCostumes(updated);
  };

  const handleCostumeChange = (index, field, value) => {
    const updated = formCostumes.map((costume, idx) => {
      if (idx === index) {
        return { 
          ...costume, 
          [field]: field === 'quantity' ? Math.max(1, parseInt(value) || 1) : value 
        };
      }
      return costume;
    });
    setFormCostumes(updated);
  };

  // Open Form for Adding
  const openAddModal = () => {
    setFormClientId(null);
    setFormName('');
    setFormMobile('');
    setFormEmail('');
    setFormCostumes([{ name: '', quantity: 1 }]);
    setFormPaymentStatus('Not paid');
    setFormError('');
    setIsModalOpen(true);
  };

  // Open Form for Editing
  const openEditModal = (client) => {
    setFormClientId(client.id);
    setFormName(client.name);
    setFormMobile(client.mobile);
    setFormEmail(client.email);
    setFormCostumes(client.costumes.map(c => ({ ...c })));
    setFormPaymentStatus(client.paymentStatus);
    setFormError('');
    setIsModalOpen(true);
  };

  // Submit Client Handler
  const handleSaveClient = (e) => {
    e.preventDefault();
    setFormError('');

    // Validations
    if (!formName.trim()) {
      setFormError('Customer name is required.');
      return;
    }
    if (!formMobile.trim()) {
      setFormError('Mobile number is required.');
      return;
    }
    if (!formEmail.trim() || !formEmail.includes('@')) {
      setFormError('A valid email address is required.');
      return;
    }

    const invalidCostume = formCostumes.some(c => !c.name.trim());
    if (invalidCostume) {
      setFormError('All costume names must be filled out.');
      return;
    }

    if (formClientId) {
      // Edit Mode
      setClients(clients.map(client => {
        if (client.id === formClientId) {
          return {
            ...client,
            name: formName.trim(),
            mobile: formMobile.trim(),
            email: formEmail.trim().toLowerCase(),
            costumes: formCostumes.map(c => ({ name: c.name.trim(), quantity: c.quantity })),
            paymentStatus: formPaymentStatus
          };
        }
        return client;
      }));
      showToast('Client updated successfully!', 'success');
    } else {
      // Create Mode
      const newClient = {
        id: `client-${Date.now()}`,
        name: formName.trim(),
        mobile: formMobile.trim(),
        email: formEmail.trim().toLowerCase(),
        costumes: formCostumes.map(c => ({ name: c.name.trim(), quantity: c.quantity })),
        paymentStatus: formPaymentStatus,
        createdAt: new Date().toISOString()
      };
      setClients([newClient, ...clients]);
      showToast('New client registered successfully!', 'success');
    }

    setIsModalOpen(false);
  };

  // Delete Action Handlers
  const confirmDeleteClient = (client) => {
    setClientToDelete(client);
    setIsDeleteConfirmOpen(true);
  };

  const handleDeleteClient = () => {
    if (clientToDelete) {
      setClients(clients.filter(c => c.id !== clientToDelete.id));
      showToast('Client record deleted.', 'info');
      setIsDeleteConfirmOpen(false);
      setClientToDelete(null);
    }
  };

  // Toggle Payment Status directly from ledger list
  const togglePaymentStatusDirectly = (client) => {
    const nextStatus = client.paymentStatus === 'Paid' ? 'Not paid' : 'Paid';
    setClients(clients.map(c => {
      if (c.id === client.id) {
        return { ...c, paymentStatus: nextStatus };
      }
      return c;
    }));
    showToast(`Status updated to ${nextStatus}`, 'success');
  };

  // Memoized Filtered Clients
  const filteredClients = useMemo(() => {
    return clients.filter(client => {
      const matchesSearch = 
        client.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.mobile.includes(searchQuery) ||
        client.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        client.costumes.some(costume => costume.name.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesPayment = 
        paymentFilter === 'All' || 
        client.paymentStatus === paymentFilter;

      return matchesSearch && matchesPayment;
    });
  }, [clients, searchQuery, paymentFilter]);

  // Memoized Metrics Calculations
  const metrics = useMemo(() => {
    const totalClients = clients.length;
    
    const totalCostumes = clients.reduce((acc, client) => {
      return acc + client.costumes.reduce((sum, c) => sum + c.quantity, 0);
    }, 0);

    const paidClients = clients.filter(c => c.paymentStatus === 'Paid').length;
    const unpaidClients = clients.filter(c => c.paymentStatus === 'Not paid').length;
    
    const collectionPercentage = totalClients > 0 
      ? Math.round((paidClients / totalClients) * 100) 
      : 0;

    // Get individual costume totals for the inventory tab
    const costumeSummaryMap = {};
    clients.forEach(c => {
      c.costumes.forEach(costume => {
        const name = costume.name.trim();
        costumeSummaryMap[name] = (costumeSummaryMap[name] || 0) + costume.quantity;
      });
    });

    const costumeInventory = Object.keys(costumeSummaryMap).map(name => ({
      name,
      totalQuantity: costumeSummaryMap[name]
    })).sort((a, b) => b.totalQuantity - a.totalQuantity);

    return {
      totalClients,
      totalCostumes,
      paidClients,
      unpaidClients,
      collectionPercentage,
      costumeInventory
    };
  }, [clients]);

  // LOGIN PAGE COMPONENT (Absolute Black Theme)
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-black text-zinc-100 flex items-center justify-center p-4 relative overflow-hidden font-sans">
        {/* Subtle Gold Glow Backgrounds */}
        <div className="absolute top-1/4 left-1/4 w-80 h-80 bg-gold-600/5 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-zinc-800/10 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="w-full max-w-md bg-zinc-950/60 backdrop-blur-xl border border-zinc-900 rounded-2xl p-8 shadow-2xl relative z-10 transition-all duration-300">
          
          {/* Logo Brand Header */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center p-4 bg-gradient-to-br from-gold-950/50 to-zinc-950 border border-gold-500/20 rounded-2xl shadow-xl mb-4 group hover:border-gold-500/40 transition-all duration-500">
              <Shirt className="w-10 h-10 text-gold-400 drop-shadow-[0_0_8px_rgba(204,160,29,0.3)] animate-pulse" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-wider bg-gradient-to-r from-gold-100 via-gold-400 to-gold-600 bg-clip-text text-transparent">
              UNIQUE COSTUMES
            </h1>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest mt-1.5 font-bold">
              Client & costume manager
            </p>
          </div>

          <div className="bg-zinc-900/60 border border-zinc-800/60 rounded-xl p-4 mb-6">
            <h2 className="text-xs font-bold text-zinc-300 flex items-center gap-2 mb-1">
              <Sparkles className="w-4 h-4 text-gold-400" /> Demo Account
            </h2>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Login with: <code className="text-gold-300 font-mono">admin</code> / password: <code className="text-gold-300 font-mono">password</code>, or input any standard email format.
            </p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                Username / Email
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="w-4 h-4 text-zinc-500" />
                </span>
                <input
                  type="text"
                  required
                  placeholder="admin or email address"
                  className="w-full bg-black border border-zinc-850 focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 rounded-xl py-2.5 pl-10 pr-4 text-xs text-zinc-100 placeholder-zinc-655 outline-none transition-all"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="w-4 h-4 text-zinc-500" />
                </span>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="w-full bg-black border border-zinc-850 focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 rounded-xl py-2.5 pl-10 pr-4 text-xs text-zinc-100 placeholder-zinc-655 outline-none transition-all"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                />
              </div>
            </div>

            {loginError && (
              <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-[11px] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-gradient-to-r from-gold-600 via-gold-500 to-gold-600 hover:from-gold-500 hover:to-gold-400 text-black font-bold py-3 rounded-xl transition-all duration-300 transform active:scale-[0.98] shadow-lg shadow-gold-500/10 flex items-center justify-center gap-2 text-xs mt-2"
            >
              Sign In to CRM Dashboard
            </button>
          </form>
        </div>

        {/* Global Toast component */}
        {toast && (
          <div className={`fixed bottom-5 right-5 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-2xl border text-xs transition-all duration-300 animate-in slide-in-from-bottom-5 ${
            toast.type === 'error' 
              ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' 
              : 'bg-zinc-900/90 border-gold-500/30 text-zinc-100'
          }`}>
            <Sparkles className="w-4 h-4 text-gold-400" />
            <span>{toast.message}</span>
          </div>
        )}
      </div>
    );
  }

  // MAIN DASHBOARD LAYOUT (Absolute Black Sidebar Design)
  return (
    <div className="min-h-screen bg-black text-zinc-100 font-sans flex relative">
      
      {/* Decorative Glows in background */}
      <div className="absolute top-[10%] right-[10%] w-96 h-96 bg-gold-600/5 rounded-full blur-[120px] pointer-events-none z-0"></div>
      <div className="absolute bottom-[20%] left-[25%] w-[400px] h-[400px] bg-zinc-800/10 rounded-full blur-[140px] pointer-events-none z-0"></div>

      {/* MOBILE HEADER TOP-BAR */}
      <div className="md:hidden w-full h-16 bg-zinc-950 border-b border-zinc-900 fixed top-0 left-0 z-30 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shirt className="w-5 h-5 text-gold-400" />
          <span className="text-sm font-extrabold tracking-wider bg-gradient-to-r from-gold-100 to-gold-500 bg-clip-text text-transparent">
            UNIQUE COSTUMES
          </span>
        </div>
        <button
          onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
          className="p-1.5 bg-zinc-900 border border-zinc-800 text-zinc-300 rounded-lg"
        >
          {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* LEFT SIDEBAR (Desktop Fixed, Mobile Drawer slide-over) */}
      <aside className={`
        fixed top-0 bottom-0 left-0 z-45 w-64 bg-zinc-950 border-r border-zinc-900 flex flex-col justify-between p-6 transition-transform duration-300 md:translate-x-0
        ${mobileSidebarOpen ? 'translate-x-0 pt-20 md:pt-6' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="space-y-8">
          
          {/* Logo / Brand */}
          <div className="hidden md:flex items-center gap-3">
            <div className="p-2 bg-gradient-to-br from-gold-950 to-zinc-950 border border-gold-500/30 rounded-xl">
              <Shirt className="w-5 h-5 text-gold-400 drop-shadow-[0_0_4px_rgba(204,160,29,0.3)]" />
            </div>
            <div>
              <span className="text-base font-extrabold tracking-wider bg-gradient-to-r from-gold-100 via-gold-400 to-gold-600 bg-clip-text text-transparent block">
                UNIQUE COSTUMES
              </span>
              <span className="text-[9px] text-zinc-500 uppercase tracking-widest block font-bold">
                Client & Costume CRM
              </span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            <button
              onClick={() => { setActiveTab('dashboard'); setMobileSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/10'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Overview Stats
            </button>

            <button
              onClick={() => { setActiveTab('clients'); setMobileSidebarOpen(false); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                activeTab === 'clients'
                  ? 'bg-gold-500 text-black shadow-lg shadow-gold-500/10'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/50'
              }`}
            >
              <Users className="w-4 h-4" />
              Clients Directory
            </button>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="space-y-4 pt-6 border-t border-zinc-900">
          <div className="flex items-center gap-2 bg-zinc-900/80 px-3.5 py-2 rounded-xl border border-zinc-800 text-[10px]">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            <span className="text-zinc-300 font-bold tracking-wider uppercase">Admin Mode</span>
          </div>

          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-zinc-900 hover:border-rose-500/30 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/5 transition-all text-xs font-bold"
          >
            <LogOut className="w-4 h-4" />
            Logout Account
          </button>
        </div>
      </aside>

      {/* BACKGROUND BACKDROP FOR MOBILE DRAWER */}
      {mobileSidebarOpen && (
        <div 
          onClick={() => setMobileSidebarOpen(false)}
          className="md:hidden fixed inset-0 bg-black/60 backdrop-blur-xs z-40"
        />
      )}

      {/* MAIN VIEWPORT (Offset md:pl-64 on desktop, mt-16 on mobile) */}
      <div className="flex-1 md:pl-64 pt-20 md:pt-8 min-h-screen relative z-10 flex flex-col">
        <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 flex-1 w-full">
          
          {/* TAB 1: OVERVIEW DASHBOARD */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-in fade-in duration-300">
              
              {/* Welcome Section */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-100">
                    Welcome back, Manager
                  </h2>
                  <p className="text-zinc-400 text-xs mt-1">
                    Unique Costumes overall performance and key tracking indicators.
                  </p>
                </div>
                <button
                  onClick={openAddModal}
                  className="flex items-center gap-2 bg-gradient-to-r from-gold-600 to-gold-500 hover:from-gold-500 hover:to-gold-400 text-black font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-gold-500/10 hover:scale-[1.02] active:scale-[0.98] transition-all text-xs"
                >
                  <Plus className="w-4 h-4 stroke-[3px]" />
                  Register Client
                </button>
              </div>

              {/* Bento Grid Stats */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 flex items-center justify-between hover:border-zinc-800 transition-all shadow-md group">
                  <div>
                    <span className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                      Active Clients
                    </span>
                    <span className="text-3xl font-extrabold text-zinc-100">{metrics.totalClients}</span>
                  </div>
                  <div className="p-2.5 bg-cyan-500/10 text-cyan-400 rounded-xl group-hover:scale-110 transition-transform">
                    <Users className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 flex items-center justify-between hover:border-zinc-800 transition-all shadow-md group">
                  <div>
                    <span className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                      Total Costumes
                    </span>
                    <span className="text-3xl font-extrabold text-zinc-100">{metrics.totalCostumes}</span>
                  </div>
                  <div className="p-2.5 bg-amber-500/10 text-amber-400 rounded-xl group-hover:scale-110 transition-transform">
                    <ShoppingBag className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 flex items-center justify-between hover:border-zinc-800 transition-all shadow-md group">
                  <div>
                    <span className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                      Settled Payments
                    </span>
                    <span className="text-3xl font-extrabold text-emerald-400">{metrics.paidClients}</span>
                    <span className="text-[9px] text-zinc-500 block mt-0.5 font-bold">
                      {metrics.collectionPercentage}% Collection Rate
                    </span>
                  </div>
                  <div className="p-2.5 bg-emerald-500/10 text-emerald-400 rounded-xl group-hover:scale-110 transition-transform">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                </div>

                <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-5 flex items-center justify-between hover:border-zinc-800 transition-all shadow-md group">
                  <div>
                    <span className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                      Pending Ledgers
                    </span>
                    <span className="text-3xl font-extrabold text-rose-400">{metrics.unpaidClients}</span>
                    <span className="text-[9px] text-zinc-500 block mt-0.5 font-bold">Requires attention</span>
                  </div>
                  <div className="p-2.5 bg-rose-500/10 text-rose-400 rounded-xl group-hover:scale-110 transition-transform">
                    <AlertCircle className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Bento Dashboard Sub-cards: Recent Clients & Quick Actions */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Recent Clients Card */}
                <div className="lg:col-span-2 bg-zinc-950 border border-zinc-900 rounded-2xl p-6 shadow-xl">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-bold uppercase tracking-wider text-zinc-300">
                      Recent Activity
                    </h3>
                    <button 
                      onClick={() => setActiveTab('clients')}
                      className="text-gold-400 hover:text-gold-300 text-xs font-bold"
                    >
                      View All Clients →
                    </button>
                  </div>

                  <div className="divide-y divide-zinc-900">
                    {clients.slice(0, 3).map(client => (
                      <div key={client.id} className="py-3 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center font-bold text-xs text-gold-400">
                            {client.name.charAt(0)}
                          </div>
                          <div>
                            <span className="text-xs font-bold text-zinc-200 block">{client.name}</span>
                            <span className="text-[10px] text-zinc-500 block">
                              {client.costumes.length} costume(s) ordered
                            </span>
                          </div>
                        </div>

                        <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          client.paymentStatus === 'Paid'
                            ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                            : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                        }`}>
                          {client.paymentStatus}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Helper Panel */}
                <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-6 flex flex-col justify-between shadow-xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-gold-600/5 rounded-full blur-[30px]" />
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-gold-400 flex items-center gap-1 mb-2">
                      <Sparkles className="w-4 h-4" /> Quick Overview
                    </h3>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Use the left-hand navigation sidebar to seamlessly glide through your operations. Search, filter, and manage your clients database.
                    </p>
                  </div>
                  <div className="pt-4 border-t border-zinc-900 mt-4">
                    <button
                      onClick={() => setActiveTab('clients')}
                      className="w-full text-center bg-zinc-900 hover:bg-zinc-800 text-zinc-200 py-2 rounded-xl text-xs font-bold border border-zinc-850 hover:border-zinc-700 transition-all block"
                    >
                      Directory Search
                    </button>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: CLIENTS DIRECTORY (CRUD View) */}
          {activeTab === 'clients' && (
            <div className="space-y-8 animate-in fade-in duration-300">
              
              {/* Header Info */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-100">
                    Clients Directory
                  </h2>
                  <p className="text-zinc-400 text-xs mt-1">
                    Fuzzy filter customer files, rent costumes, and customize records.
                  </p>
                </div>
                <button
                  onClick={openAddModal}
                  className="flex items-center gap-2 bg-gradient-to-r from-gold-600 to-gold-500 hover:from-gold-500 hover:to-gold-400 text-black font-bold px-4 py-2.5 rounded-xl shadow-lg shadow-gold-500/10 hover:scale-[1.02] active:scale-[0.98] transition-all text-xs"
                >
                  <Plus className="w-4 h-4 stroke-[3px]" />
                  Register Client
                </button>
              </div>

              {/* Filters Section (Absolute Black Minimal) */}
              <div className="bg-zinc-950 border border-zinc-900 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
                
                {/* Search */}
                <div className="relative flex-1 max-w-lg">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
                    <Search className="w-4.5 h-4.5 text-zinc-500" />
                  </span>
                  <input
                    type="text"
                    placeholder="Search by client name, mobile, email or costume..."
                    className="w-full bg-black border border-zinc-900 focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 rounded-xl py-2.5 pl-11 pr-4 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition-all"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button 
                      onClick={() => setSearchQuery('')}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-zinc-500 hover:text-zinc-300 text-xs font-semibold"
                    >
                      Clear
                    </button>
                  )}
                </div>

                {/* Filter Pills */}
                <div className="flex items-center gap-1.5 self-start md:self-auto bg-black border border-zinc-900 p-1 rounded-xl">
                  {['All', 'Paid', 'Not paid'].map((filter) => (
                    <button
                      key={filter}
                      onClick={() => setPaymentFilter(filter)}
                      className={`px-4 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                        paymentFilter === filter
                          ? 'bg-gold-500 text-black shadow-md shadow-gold-500/10'
                          : 'text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {filter === 'Not paid' ? 'Not Paid' : filter}
                    </button>
                  ))}
                </div>

              </div>

              {/* Cards Grid */}
              {filteredClients.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredClients.map((client) => (
                    <div 
                      key={client.id}
                      className="bg-zinc-950 hover:bg-zinc-900/40 border border-zinc-900 hover:border-gold-500/20 rounded-2xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 flex flex-col justify-between relative overflow-hidden group"
                    >
                      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-gold-600 via-gold-400 to-gold-600 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500"></div>

                      <div>
                        {/* Card Title */}
                        <div className="flex justify-between items-start gap-2 mb-4">
                          <div>
                            <h3 className="text-base font-bold text-zinc-100 group-hover:text-gold-400 transition-colors">
                              {client.name}
                            </h3>
                            <span className="text-[9px] text-zinc-500 block font-bold mt-0.5 uppercase tracking-wider">
                              Added {new Date(client.createdAt).toLocaleDateString(undefined, {month: 'short', day: 'numeric', year: 'numeric'})}
                            </span>
                          </div>

                          <span className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-1 rounded-full border shadow-sm ${
                            client.paymentStatus === 'Paid'
                              ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                              : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                          }`}>
                            {client.paymentStatus === 'Paid' ? (
                              <CheckCircle2 className="w-3 h-3 stroke-[2.5]" />
                            ) : (
                              <AlertCircle className="w-3 h-3 stroke-[2.5]" />
                            )}
                            {client.paymentStatus}
                          </span>
                        </div>

                        {/* Contacts Panel (Icons styled) */}
                        <div className="space-y-2 bg-black/50 rounded-xl p-3 border border-zinc-900/60 mb-5">
                          <div className="flex items-center gap-2.5 text-xs">
                            <Phone className="w-4 h-4 text-cyan-400 shrink-0" />
                            <span className="text-zinc-300 font-bold font-mono">{client.mobile}</span>
                          </div>
                          <div className="flex items-center gap-2.5 text-xs overflow-hidden">
                            <Mail className="w-4 h-4 text-purple-400 shrink-0" />
                            <span className="text-zinc-300 font-bold truncate block select-all">{client.email}</span>
                          </div>
                        </div>

                        {/* Costume rental detailed items */}
                        <div className="mb-6">
                          <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2.5 flex items-center gap-1.5">
                            <Shirt className="w-3.5 h-3.5 text-gold-400" /> Leased Costumes ({client.costumes.length})
                          </h4>
                          <div className="space-y-2">
                            {client.costumes.map((costume, idx) => (
                              <div 
                                key={idx}
                                className="flex items-center justify-between text-xs bg-black border border-zinc-900 rounded-lg py-2 px-3 text-zinc-300"
                              >
                                <span className="font-semibold truncate pr-3">{costume.name}</span>
                                <span className="bg-zinc-900 text-zinc-300 border border-zinc-800 font-mono px-2 py-0.5 rounded text-[9px] font-bold">
                                  Qty: {costume.quantity}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Card Action Buttons */}
                      <div className="flex items-center justify-end gap-2 border-t border-zinc-900 pt-4 mt-2">
                        <button
                          onClick={() => openEditModal(client)}
                          className="flex items-center gap-1 text-xs text-zinc-400 hover:text-gold-400 bg-black hover:bg-gold-500/5 border border-zinc-900 hover:border-gold-500/30 px-3 py-1.5 rounded-lg transition-all"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          onClick={() => confirmDeleteClient(client)}
                          className="flex items-center gap-1 text-xs text-zinc-400 hover:text-rose-400 bg-black hover:bg-rose-500/5 border border-zinc-900 hover:border-rose-500/30 px-3 py-1.5 rounded-lg transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16 bg-zinc-950/20 border border-zinc-900 rounded-2xl shadow-xl">
                  <Shirt className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
                  <h3 className="text-lg font-bold text-zinc-300">No client records located</h3>
                  <p className="text-zinc-500 text-xs max-w-md mx-auto mt-1 px-4">
                    Modify your filters, clear your search query, or register a new customer above.
                  </p>
                  <button
                    onClick={openAddModal}
                    className="mt-5 inline-flex items-center gap-2 bg-zinc-950 border border-zinc-900 hover:border-gold-500 text-gold-400 hover:text-gold-300 font-bold px-4 py-2.5 rounded-xl transition-all text-xs"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add First Client
                  </button>
                </div>
              )}

            </div>
          )}



        </main>
      </div>

      {/* CREATE & EDIT CLIENT MODAL (Absolute Dark Black Theme) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-xl bg-zinc-950 border border-zinc-900 rounded-2xl shadow-2xl p-6 relative z-10 animate-in fade-in zoom-in-95 duration-200 my-8">
            
            {/* Close */}
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-black border border-zinc-900 text-zinc-400 hover:text-zinc-100 hover:border-zinc-700 transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Title */}
            <div className="mb-6">
              <h3 className="text-xl font-bold text-zinc-100 flex items-center gap-2">
                <Shirt className="w-5 h-5 text-gold-400" />
                {formClientId ? 'Edit Client Record' : 'Register New Client'}
              </h3>
              <p className="text-zinc-500 text-xs mt-1">
                {formClientId ? 'Update active details and rental list.' : 'Enter customer details and assign costumes below.'}
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSaveClient} className="space-y-5">
              
              {formError && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-xl text-xs flex items-center gap-2">
                  <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Grid 1: Basic Info */}
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Enter full name"
                    className="w-full bg-black border border-zinc-900 focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 rounded-xl py-2.5 px-4 text-xs text-zinc-100 outline-none transition-all"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="+91 XXXXX XXXXX"
                      className="w-full bg-black border border-zinc-900 focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 rounded-xl py-2.5 px-4 text-xs text-zinc-100 outline-none transition-all font-mono"
                      value={formMobile}
                      onChange={(e) => setFormMobile(e.target.value)}
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1.5">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="customer@domain.com"
                      className="w-full bg-black border border-zinc-900 focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 rounded-xl py-2.5 px-4 text-xs text-zinc-100 outline-none transition-all"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              {/* Dynamic Costume List */}
              <div className="border-t border-zinc-900 pt-5">
                <div className="flex justify-between items-center mb-3">
                  <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                    Assigned Costumes *
                  </label>
                  <button
                    type="button"
                    onClick={handleAddCostumeField}
                    className="flex items-center gap-1 text-[10px] font-bold text-gold-400 hover:text-gold-300 bg-gold-950/20 border border-gold-500/30 px-2.5 py-1.5 rounded-lg transition-all"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Costume
                  </button>
                </div>

                <div className="space-y-3 max-h-[160px] overflow-y-auto pr-1">
                  {formCostumes.map((costume, idx) => (
                    <div key={idx} className="flex gap-2.5 items-center bg-black/60 p-2.5 rounded-xl border border-zinc-900">
                      
                      {/* Name input */}
                      <div className="flex-1">
                        <input
                          type="text"
                          required
                          placeholder="Costume Name (e.g. Dark Cape)"
                          className="w-full bg-black border border-zinc-900 focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 rounded-lg py-2 px-3 text-xs text-zinc-200 outline-none transition-all"
                          value={costume.name}
                          onChange={(e) => handleCostumeChange(idx, 'name', e.target.value)}
                        />
                      </div>

                      {/* Qty input */}
                      <div className="w-20">
                        <input
                          type="number"
                          min="1"
                          required
                          placeholder="Qty"
                          className="w-full bg-black border border-zinc-900 focus:border-gold-500 focus:ring-1 focus:ring-gold-500/30 rounded-lg py-2 px-2.5 text-xs text-zinc-200 outline-none transition-all text-center font-mono"
                          value={costume.quantity}
                          onChange={(e) => handleCostumeChange(idx, 'quantity', e.target.value)}
                        />
                      </div>

                      {/* Delete row */}
                      <button
                        type="button"
                        onClick={() => handleRemoveCostumeField(idx)}
                        className="p-2 bg-zinc-950 border border-zinc-900 text-zinc-550 hover:text-rose-400 hover:border-rose-500/20 rounded-lg transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                    </div>
                  ))}
                </div>
              </div>

              {/* Payment Status Segmented Selector */}
              <div className="border-t border-zinc-900 pt-5">
                <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-2">
                  Payment Status *
                </label>
                <div className="grid grid-cols-2 gap-4">
                  {/* Paid */}
                  <label className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                    formPaymentStatus === 'Paid'
                      ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 ring-1 ring-emerald-500/20 shadow-md shadow-emerald-500/5'
                      : 'bg-black border-zinc-900 text-zinc-550 hover:text-zinc-300 hover:border-zinc-700'
                  }`}>
                    <input
                      type="radio"
                      name="paymentStatus"
                      className="hidden"
                      value="Paid"
                      checked={formPaymentStatus === 'Paid'}
                      onChange={() => setFormPaymentStatus('Paid')}
                    />
                    <CheckCircle2 className="w-4.5 h-4.5" />
                    Paid
                  </label>

                  {/* Not Paid */}
                  <label className={`flex items-center justify-center gap-2 p-3 rounded-xl border text-xs font-bold cursor-pointer transition-all ${
                    formPaymentStatus === 'Not paid'
                      ? 'bg-rose-500/10 border-rose-500 text-rose-400 ring-1 ring-rose-500/20 shadow-md shadow-rose-500/5'
                      : 'bg-black border-zinc-900 text-zinc-550 hover:text-zinc-300 hover:border-zinc-700'
                  }`}>
                    <input
                      type="radio"
                      name="paymentStatus"
                      className="hidden"
                      value="Not paid"
                      checked={formPaymentStatus === 'Not paid'}
                      onChange={() => setFormPaymentStatus('Not paid')}
                    />
                    <AlertCircle className="w-4.5 h-4.5" />
                    Not Paid
                  </label>
                </div>
              </div>

              {/* Modal Actions */}
              <div className="border-t border-zinc-900 pt-5 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-900 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900/40 text-xs font-semibold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-gradient-to-r from-gold-600 to-gold-500 hover:from-gold-500 hover:to-gold-400 text-black px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-gold-500/10"
                >
                  {formClientId ? 'Update Client' : 'Register Client'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL (Absolute Dark Theme) */}
      {isDeleteConfirmOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-zinc-950 border border-zinc-900 rounded-2xl shadow-2xl p-5 relative z-10 animate-in fade-in zoom-in-95 duration-200">
            
            <div className="text-center">
              <div className="inline-flex p-3 bg-rose-500/10 text-rose-400 border border-rose-500/20 rounded-2xl mb-3.5">
                <Trash2 className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-zinc-100">
                Delete Client Record?
              </h3>
              <p className="text-zinc-500 text-xs mt-1.5 leading-relaxed px-2">
                Are you sure you want to delete the record for <strong className="text-zinc-300">{clientToDelete?.name}</strong>? This action is permanent and cannot be undone.
              </p>
            </div>

            <div className="flex gap-3 mt-6 border-t border-zinc-900 pt-4">
              <button
                type="button"
                onClick={() => {
                  setIsDeleteConfirmOpen(false);
                  setClientToDelete(null);
                }}
                className="flex-1 py-2 rounded-xl border border-zinc-900 text-zinc-400 hover:text-zinc-200 text-xs font-semibold transition-all"
              >
                Keep Record
              </button>
              <button
                type="button"
                onClick={handleDeleteClient}
                className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-zinc-100 text-xs font-bold transition-all shadow-md shadow-rose-600/10"
              >
                Delete Now
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Global Toast component */}
      {toast && (
        <div className={`fixed bottom-5 right-5 z-55 flex items-center gap-2.5 px-4 py-3.5 rounded-xl shadow-2xl border text-xs font-semibold transition-all duration-300 animate-in slide-in-from-bottom-5 ${
          toast.type === 'error' 
            ? 'bg-rose-500/10 border-rose-500/30 text-rose-400 animate-bounce' 
            : toast.type === 'info'
            ? 'bg-zinc-950 border-zinc-900 text-zinc-400'
            : 'bg-zinc-950 border-gold-500/30 text-zinc-100'
        }`}>
          <Sparkles className="w-4 h-4 text-gold-400 shrink-0" />
          <span>{toast.message}</span>
        </div>
      )}

    </div>
  );
}

export default App;
