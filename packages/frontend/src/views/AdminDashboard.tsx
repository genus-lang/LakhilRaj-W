'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { TrendingUp, Package, AlertCircle, Archive, Search } from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export default function AdminDashboard() {
  const { isAuthenticated, user, isLoading } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [dashboardData, setDashboardData] = useState<any>(null);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !user?.isAdmin)) {
      window.location.href = '/login';
    }
  }, [isAuthenticated, user, isLoading]);

  useEffect(() => {
    if (isAuthenticated && user?.isAdmin) {
      fetchDashboard();
    }
  }, [isAuthenticated, user]);

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const res = await fetch(`${API}/admin/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
        credentials: 'include',
      });
      if (res.ok) {
        const data = await res.json();
        setDashboardData(data);
      }
    } catch (err) {
      console.error('Failed to fetch dashboard:', err);
    } finally {
      setLoadingData(false);
    }
  };

  const stats = dashboardData?.stats;
  const kpiData = [
    {
      label: 'Total Revenue',
      value: stats ? `₹${Number(stats.totalRevenue).toLocaleString('en-IN')}` : '—',
      icon: TrendingUp,
      color: 'text-green-600',
    },
    {
      label: 'Total Orders',
      value: stats?.totalOrders?.toString() ?? '—',
      icon: Package,
      color: 'text-blue-600',
    },
    {
      label: 'Pending Orders',
      value: stats?.ordersByStatus?.PENDING?.toString() ?? '0',
      icon: AlertCircle,
      color: 'text-orange-600',
    },
    {
      label: 'Low Stock Items',
      value: dashboardData?.lowStockProducts?.length?.toString() ?? '0',
      icon: Archive,
      color: 'text-red-600',
    },
  ];

  const recentOrders: any[] = (dashboardData?.recentOrders ?? []).map((o: any) => ({
    id: `#${o.orderNumber}`,
    customer: o.customerName || 'N/A',
    amount: o.totalAmount,
    status: o.status.charAt(0) + o.status.slice(1).toLowerCase(),
    payment: o.paymentMethod?.toUpperCase() === 'COD' ? 'COD' : (o.paymentMethod ?? '—'),
    date: new Date(o.createdAt).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
  }));

  const filteredOrders = recentOrders.filter(order => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      order.id.toLowerCase().includes(q) ||
      order.customer.toLowerCase().includes(q) ||
      order.status.toLowerCase().includes(q)
    );
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Processing':
        return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
      case 'Shipped':
        return 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300';
      case 'Delivered':
        return 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300';
      case 'Cancelled':
        return 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300';
      default:
        return 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300';
    }
  };

  if (isLoading) return null;

  return (
    <div className="p-4 lg:p-6 space-y-6">
      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280] dark:text-[#9CA3AF]" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search recent orders by ID, customer, status..."
          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-[#1A1A1A] border border-[#E5E7EB] dark:border-[#374151] rounded-lg text-[13px] text-[#1F1F1F] dark:text-[#FFFFFF] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#1E7A6E]"
        />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map((kpi, index) => (
          <div
            key={index}
            className="bg-white dark:bg-[#1A1A1A] rounded-lg p-5 border border-[#E5E7EB] dark:border-[#374151]"
          >
            <div className="flex items-start justify-between mb-3">
              <p className="text-[13px] text-[#6B7280] dark:text-[#9CA3AF]">{kpi.label}</p>
              <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
            </div>
            <p className="text-[28px] font-bold text-[#1F1F1F] dark:text-[#FFFFFF]">{kpi.value}</p>
          </div>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="bg-white dark:bg-[#1A1A1A] rounded-lg border border-[#E5E7EB] dark:border-[#374151]">
        <div className="p-5 border-b border-[#E5E7EB] dark:border-[#374151]">
          <h2 className="text-[18px] font-bold text-[#1F1F1F] dark:text-[#FFFFFF]">
            Recent Orders
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[#F9FAFB] dark:bg-[#0F0F0F]">
              <tr>
                <th className="px-5 py-3 text-left text-[12px] font-semibold text-[#6B7280] dark:text-[#9CA3AF] uppercase">
                  Order ID
                </th>
                <th className="px-5 py-3 text-left text-[12px] font-semibold text-[#6B7280] dark:text-[#9CA3AF] uppercase">
                  Customer
                </th>
                <th className="px-5 py-3 text-left text-[12px] font-semibold text-[#6B7280] dark:text-[#9CA3AF] uppercase">
                  Amount
                </th>
                <th className="px-5 py-3 text-left text-[12px] font-semibold text-[#6B7280] dark:text-[#9CA3AF] uppercase">
                  Status
                </th>
                <th className="px-5 py-3 text-left text-[12px] font-semibold text-[#6B7280] dark:text-[#9CA3AF] uppercase">
                  Payment
                </th>
                <th className="px-5 py-3 text-left text-[12px] font-semibold text-[#6B7280] dark:text-[#9CA3AF] uppercase">
                  Date
                </th>
                <th className="px-5 py-3 text-left text-[12px] font-semibold text-[#6B7280] dark:text-[#9CA3AF] uppercase">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {loadingData ? (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-[13px] text-[#6B7280]">
                    Loading...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-8 text-center text-[13px] text-[#6B7280]">
                    No orders found
                  </td>
                </tr>
              ) : (
                filteredOrders.map(order => (
                  <tr key={order.id} className="border-t border-[#E5E7EB] dark:border-[#374151]">
                    <td className="px-5 py-3 text-[13px] font-semibold text-[#1F1F1F] dark:text-[#FFFFFF]">
                      {order.id}
                    </td>
                    <td className="px-5 py-3 text-[13px] text-[#1F1F1F] dark:text-[#FFFFFF]">
                      {order.customer}
                    </td>
                    <td className="px-5 py-3 text-[13px] font-semibold text-[#1F1F1F] dark:text-[#FFFFFF]">
                      ₹{order.amount}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`px-2 py-1 rounded-full text-[11px] font-semibold ${getStatusColor(order.status)}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-[13px] text-[#6B7280] dark:text-[#9CA3AF]">
                      {order.payment}
                    </td>
                    <td className="px-5 py-3 text-[13px] text-[#6B7280] dark:text-[#9CA3AF]">
                      {order.date}
                    </td>
                    <td className="px-5 py-3">
                      <a
                        href="/admin/orders"
                        className="text-[13px] text-[#1E7A6E] font-semibold hover:underline"
                      >
                        View
                      </a>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
