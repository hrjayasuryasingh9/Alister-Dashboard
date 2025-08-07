import { useState, useEffect } from 'react';
import UsageMetrics from './UsageMetrics';
import BusinessReportAnalytics from './BusinessReportAnalytics';
import UserMetrics from './UserMetrics';
import LoginForm from './LoginForm';
import { Search, LogOut, Menu, X } from 'lucide-react';
const Loader = () => {
  return (
    <div className="flex flex-col items-center justify-center h-[70vh] gap-4 text-center">
      <div className="relative flex space-x-2">
        <div className="w-5 h-5 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-5 h-5 rounded-full bg-green-500 animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-5 h-5 rounded-full bg-purple-500 animate-bounce"></div>
      </div>
      <p className="text-sm text-gray-600 animate-pulse mt-2">Loading Your Dashboard</p>
    </div>
  );
};

const AdminDashboard = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('usage');
  const [loading, setLoading] = useState(true)
  const API_BASE_URL = import.meta.env.VITE_BACKEND_API_URL;
  const handleLogin = async (email: string, password: string) => {
    console.log(API_BASE_URL)

    try {
      const response = await fetch(`${API_BASE_URL}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!response.ok) throw new Error('Invalid credentials');

      const data = await response.json();
      console.log(data)
      localStorage.setItem('token', data.access_token);
      setIsAuthenticated(true);
    } catch (error) {
      console.error('Login failed:', error);
      alert('Login failed. Please check your credentials.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
    setSearchTerm('');

  };

  useEffect(() => {
    const verifyToken = async () => {
      setLoading(true)
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(`${API_BASE_URL}/users/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.ok) {
          setIsAuthenticated(true);
        } else {
          localStorage.removeItem('token');
        }
      } catch (error) {
        console.error('Token verification failed:', error);
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };

    verifyToken();

  }, [API_BASE_URL]);


  if (loading) return <Loader/>;

  if (!isAuthenticated) return <LoginForm onLogin={handleLogin} />;

  const tabs = [
    { id: 'usage', label: 'Usage Metrics' },
    { id: 'business', label: 'Business Analytics' },
    { id: 'users', label: 'User Metrics' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 w-full">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 px-4 py-4 lg:px-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              className="lg:hidden p-2 rounded-md hover:bg-gray-100"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
            <div>
              <h1 className="text-xl lg:text-2xl font-bold text-gray-900">Alister</h1>
              <p className="text-sm text-gray-600 mt-1 hidden sm:block">Hello Admin 👋</p>
              <p className="text-xs text-gray-500 hidden sm:block">Let's check your stats today!</p>
            </div>
          </div>
          <div className="flex items-center gap-2 lg:gap-4">
            {/* <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                placeholder="Search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-48 lg:w-64 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div> */}
            <button
              onClick={handleLogout}
              className="p-2 rounded-md hover:bg-gray-100"
            >
              <LogOut className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        <div className="mt-4 sm:hidden">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              placeholder="Search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`
          fixed lg:relative inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 transform transition-transform duration-200 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}>
          <div className="h-full overflow-y-auto">
            <nav className="p-4">
              <div className="mb-6">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Main Menu</h3>
                <div className="space-y-2">
                  <div className="bg-blue-600 text-white px-3 py-2 rounded-lg flex items-center gap-3">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                    Dashboard
                  </div>
                </div>
              </div>

              {/* <div>
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Preferences</h3>
                <div className="space-y-2 text-gray-600">
                  <div className="px-3 py-2 hover:bg-gray-100 rounded-lg cursor-pointer">Settings</div>
                  <div className="px-3 py-2 hover:bg-gray-100 rounded-lg cursor-pointer">Help Center</div>
                </div>
              </div> */}
            </nav>
          </div>
        </aside>

        {/* Overlay for mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-6 min-h-screen">
          {/* Custom Tabs */}
          <div className="space-y-4 lg:space-y-6">
            <div className="border-b border-gray-200">
              <nav className="flex space-x-5 overflow-x-hideen">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${activeTab === tab.id
                        ? 'border-blue-500 text-blue-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </nav>
            </div>

            {/* Tab Content */}
            <div className="mt-6">
              {activeTab === 'usage' && <UsageMetrics />}
              {activeTab === 'business' && <BusinessReportAnalytics />}
              {activeTab === 'users' && <UserMetrics />}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;