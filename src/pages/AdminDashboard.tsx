import { useState } from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Upload, Users, ShoppingBag, LogOut, Home } from 'lucide-react';
import UploadCSV from '../components/Admin/UploadCSV';
import PlayerManagement from '../components/Admin/PlayerManagement';
import OrderManagement from '../components/Admin/OrderManagement';
import TestUpload from '../components/Admin/TestUpload';

const AdminDashboard = () => {
  const { logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/admin', icon: Home },
    { name: 'Upload Team Data', href: '/admin/upload-csv', icon: Upload },
    { name: 'Players', href: '/admin/players', icon: Users },
    { name: 'Orders', href: '/admin/orders', icon: ShoppingBag },
  ];

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error('Failed to logout:', error);
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <div className={`${sidebarOpen ? 'block' : 'hidden'} md:block md:w-64 bg-white shadow-lg`}>
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-center h-16 bg-blue-600">
            <h1 className="text-white text-xl font-bold">Admin Dashboard</h1>
          </div>
          <nav className="flex-1 px-4 py-4 space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`flex items-center px-4 py-2 rounded-md transition-colors ${
                    isActive
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-5 h-5 mr-3" />
                  {item.name}
                </Link>
              );
            })}
          </nav>
          <div className="p-4 border-t">
            <button
              onClick={handleLogout}
              className="flex items-center w-full px-4 py-2 text-gray-700 rounded-md hover:bg-gray-100"
            >
              <LogOut className="w-5 h-5 mr-3" />
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col">
        <header className="md:hidden bg-white shadow-sm">
          <div className="flex items-center justify-between px-4 py-3">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-gray-500 hover:text-gray-700"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h1 className="text-lg font-semibold">Admin Dashboard</h1>
            <div className="w-6" />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-6">
          <Routes>
            <Route path="/" element={<DashboardHome />} />
            <Route path="/upload-csv" element={<UploadCSV />} />
            <Route path="/players" element={<PlayerManagement />} />
            <Route path="/orders" element={<OrderManagement />} />
            <Route path="/test" element={<TestUpload />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

const DashboardHome = () => {
  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Welcome to Admin Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-semibold mb-2">Quick Actions</h3>
          <ul className="space-y-2">
            <li>
              <Link to="/admin/upload-csv" className="text-blue-600 hover:underline">
                Upload Team Data (CSV + Images)
              </Link>
            </li>
            <li>
              <Link to="/admin/orders" className="text-blue-600 hover:underline">
                View Orders
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;