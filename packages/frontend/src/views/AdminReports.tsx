'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import {
  TrendingUp,
  Package,
  IndianRupee,
  RefreshCw,
  Download,
  Calendar,
  BarChart3,
  Search,
} from 'lucide-react';

const API = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api/v1';

export default function AdminReports() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const [dateRange, setDateRange] = useState('month');
  const [searchQuery, setSearchQuery] = useState('');
  const [reportData, setReportData] = useState<any>(null);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!isLoading && (!isAuthenticated || !user?.isAdmin)) {
      window.location.href = '/login';
    }
  }, [isAuthenticated, user, isLoading]);

  useEffect(() => {
    if (isAuthenticated && user?.isAdmin) {
      fetchReport();
    }
  }, [isAuthenticated, user, dateRange]);

  const fetchReport = async () => {
    try {
      setLoadingData(true);
      const token = localStorage.getItem('accessToken');
      const params = new URLSearchParams();
      const now = new Date();
      if (dateRange === 'today') {
        params.set('from', new Date(now.setHours(0, 0, 0, 0)).toISOString());
      } else if (dateRange === 'week') {
        const d = new Date();
        d.setDate(d.getDate() - 7);
        params.set('from', d.toISOString());
      } else if (dateRange === 'month') {
        const d = new Date();
        d.setMonth(d.getMonth() - 1);
        params.set('from', d.toISOString());
      }
      const res = await fetch(`${API}/admin/reports/revenue?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
        credentials: 'include',
      });
      if (res.ok) {
        const data = await res.json();
        setReportData(data);
      }
    } catch (err) {
      console.error('Failed to fetch report:', err);
    } finally {
      setLoadingData(false);
    }
  };

  const totalRevenue =
    reportData?.byStatus?.reduce((s: number, r: any) => s + (r._sum?.totalAmount ?? 0), 0) ?? 0;
  const totalOrders =
    reportData?.byStatus?.reduce((s: number, r: any) => s + (r._count?.id ?? 0), 0) ?? 0;
  const avgOrderValue = totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0;

  const summaryKpis = [
    {
      label: 'Revenue',
      value: totalRevenue > 0 ? `₹${totalRevenue.toLocaleString('en-IN')}` : '—',
      icon: IndianRupee,
      color: 'text-green-600',
      change: '',
    },
    {
      label: 'Orders',
      value: totalOrders > 0 ? totalOrders.toLocaleString() : '—',
      icon: Package,
      color: 'text-blue-600',
      change: '',
    },
    {
      label: 'Avg Order Value',
      value: avgOrderValue > 0 ? `₹${avgOrderValue.toLocaleString('en-IN')}` : '—',
      icon: TrendingUp,
      color: 'text-purple-600',
      change: '',
    },
    {
      label: 'Items Sold',
      value: reportData?.totalItemsSold?.toLocaleString() ?? '—',
      icon: RefreshCw,
      color: 'text-orange-600',
      change: '',
    },
  ];

  const productPerformance = (reportData?.topProducts ?? []).map((p: any) => ({
    name: p.name ?? 'Unknown Product',
    unitsSold: p._sum?.quantity ?? 0,
    revenue: 0,
    returns: 0,
    stock: 0,
  }));

  const filteredProducts = productPerformance.filter((p: any) => {
    if (!searchQuery.trim()) return true;
    return p.name.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const customerInsights = [
    { label: 'Total Users', value: '—', percentage: null },
    {
      label: 'Items Sold',
      value: reportData?.totalItemsSold?.toLocaleString() ?? '—',
      percentage: null,
    },
    {
      label: 'Top Products',
      value: (reportData?.topProducts?.length ?? 0).toString(),
      percentage: null,
    },
  ];

  const topCities: any[] = [];

  const revenueData = (reportData?.byStatus ?? []).map((s: any) => ({
    date: s.status?.charAt(0) + s.status?.slice(1).toLowerCase(),
    revenue: s._sum?.totalAmount ?? 0,
  }));

  const maxRevenue =
    revenueData.length > 0 ? Math.max(...revenueData.map((d: any) => d.revenue), 1) : 1;

  const handleExport = (format: string) => {
    alert(`Exporting report as ${format}...`);
  };

  if (isLoading) return null;

  return (
    <div>
      {/* Controls Bar */}
      <div className="bg-white dark:bg-[#1A1A1A] border-b border-[#E5E7EB] dark:border-[#374151]">
        <div className="flex items-center justify-between px-4 md:px-6 py-3 gap-3">
          {/* Search */}
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#6B7280] dark:text-[#9CA3AF]" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full pl-10 pr-4 py-2 bg-[#F9FAFB] dark:bg-[#0F0F0F] border border-[#E5E7EB] dark:border-[#374151] rounded-lg text-[13px] text-[#1F1F1F] dark:text-[#FFFFFF] placeholder-[#9CA3AF] focus:outline-none focus:ring-2 focus:ring-[#1E7A6E]"
            />
          </div>

          <div className="flex items-center gap-3">
            {/* Date Range */}
            <div className="flex items-center gap-2 px-3 py-2 bg-[#F9FAFB] dark:bg-[#0F0F0F] border border-[#E5E7EB] dark:border-[#374151] rounded-lg">
              <Calendar className="w-4 h-4 text-[#6B7280] dark:text-[#9CA3AF]" />
              <select
                value={dateRange}
                onChange={e => setDateRange(e.target.value)}
                className="bg-transparent border-none outline-none text-[13px] font-semibold"
              >
                <option value="today">Today</option>
                <option value="week">This Week</option>
                <option value="month">This Month</option>
                <option value="year">This Year</option>
              </select>
            </div>

            {/* Export Buttons */}
            <button
              onClick={() => handleExport('CSV')}
              className="flex items-center gap-2 px-4 py-2 bg-[#1E7A6E] text-white rounded-lg text-[13px] font-semibold hover:bg-[#176559]"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>
      </div>

      <div className="p-4 md:p-6 space-y-6">
        {/* Summary KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {summaryKpis.map((kpi, index) => (
            <div
              key={index}
              className="bg-white dark:bg-[#1A1A1A] rounded-lg p-5 border border-[#E5E7EB] dark:border-[#374151]"
            >
              <div className="flex items-start justify-between mb-3">
                <p className="text-[13px] text-[#6B7280] dark:text-[#9CA3AF]">{kpi.label}</p>
                <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
              </div>
              <p className="text-[28px] font-bold text-[#1F1F1F] dark:text-[#FFFFFF] mb-1">
                {loadingData ? '...' : kpi.value}
              </p>
              {kpi.change && (
                <p
                  className={`text-[12px] font-semibold ${kpi.change.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}
                >
                  {kpi.change} vs last period
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Revenue Chart */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-lg p-6 border border-[#E5E7EB] dark:border-[#374151]">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-[18px] font-bold text-[#1F1F1F] dark:text-[#FFFFFF]">
              Revenue Over Time
            </h2>
            <button className="text-[13px] text-[#1E7A6E] font-semibold hover:underline">
              Compare Period
            </button>
          </div>

          <div className="h-[300px] flex items-end gap-2">
            {revenueData.length === 0 ? (
              <div className="flex-1 flex items-center justify-center text-[13px] text-[#6B7280]">
                No data yet
              </div>
            ) : (
              revenueData.map((data: any, index: number) => (
                <div key={index} className="flex-1 flex flex-col items-center gap-2">
                  <div
                    className="w-full bg-[#1E7A6E] rounded-t hover:bg-[#176559] transition-colors relative group"
                    style={{ height: `${(data.revenue / maxRevenue) * 250}px` }}
                  >
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[11px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      ₹{(data.revenue / 1000).toFixed(0)}K
                    </div>
                  </div>
                  <span className="text-[11px] text-[#6B7280] dark:text-[#9CA3AF]">
                    {data.date}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Product Performance */}
          <div className="bg-white dark:bg-[#1A1A1A] rounded-lg p-6 border border-[#E5E7EB] dark:border-[#374151]">
            <h2 className="text-[18px] font-bold text-[#1F1F1F] dark:text-[#FFFFFF] mb-4">
              Product Performance
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-[#E5E7EB] dark:border-[#374151]">
                    <th className="px-2 py-2 text-left text-[12px] font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
                      Product
                    </th>
                    <th className="px-2 py-2 text-right text-[12px] font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
                      Units
                    </th>
                    <th className="px-2 py-2 text-right text-[12px] font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
                      Revenue
                    </th>
                    <th className="px-2 py-2 text-right text-[12px] font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
                      Stock
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.map((product: any, index: number) => (
                    <tr key={index} className="border-b border-[#E5E7EB] dark:border-[#374151]">
                      <td className="px-2 py-3 text-[13px] text-[#1F1F1F] dark:text-[#FFFFFF]">
                        {product.name}
                      </td>
                      <td className="px-2 py-3 text-[13px] text-right font-semibold text-[#1F1F1F] dark:text-[#FFFFFF]">
                        {product.unitsSold.toLocaleString()}
                      </td>
                      <td className="px-2 py-3 text-[13px] text-right font-semibold text-[#1F1F1F] dark:text-[#FFFFFF]">
                        {product.revenue > 0 ? `₹${(product.revenue / 1000).toFixed(0)}K` : '—'}
                      </td>
                      <td className="px-2 py-3 text-[13px] text-right">
                        <span
                          className={
                            product.stock === 0
                              ? 'text-red-600'
                              : 'text-[#6B7280] dark:text-[#9CA3AF]'
                          }
                        >
                          {product.stock}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Customer Insights */}
          <div className="bg-white dark:bg-[#1A1A1A] rounded-lg p-6 border border-[#E5E7EB] dark:border-[#374151]">
            <h2 className="text-[18px] font-bold text-[#1F1F1F] dark:text-[#FFFFFF] mb-4">
              Customer Insights
            </h2>

            <div className="space-y-4 mb-6">
              {customerInsights.map((insight, index) => (
                <div key={index}>
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-[13px] text-[#6B7280] dark:text-[#9CA3AF]">
                      {insight.label}
                    </p>
                    <p className="text-[16px] font-bold text-[#1F1F1F] dark:text-[#FFFFFF]">
                      {insight.value}
                    </p>
                  </div>
                  {insight.percentage && (
                    <div className="w-full bg-[#F9FAFB] dark:bg-[#0F0F0F] rounded-full h-2">
                      <div
                        className="bg-[#1E7A6E] h-2 rounded-full"
                        style={{ width: insight.percentage }}
                      ></div>
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#E5E7EB] dark:border-[#374151]">
              <h3 className="text-[14px] font-bold text-[#1F1F1F] dark:text-[#FFFFFF] mb-3">
                Top Cities
              </h3>
              <div className="space-y-2">
                {topCities.map((city, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-[13px] text-[#1F1F1F] dark:text-[#FFFFFF]">
                      {city.city}
                    </span>
                    <span className="text-[13px] font-semibold text-[#6B7280] dark:text-[#9CA3AF]">
                      {city.orders.toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Export Section */}
        <div className="bg-white dark:bg-[#1A1A1A] rounded-lg p-6 border border-[#E5E7EB] dark:border-[#374151]">
          <h2 className="text-[18px] font-bold text-[#1F1F1F] dark:text-[#FFFFFF] mb-4">
            Download Reports
          </h2>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => handleExport('CSV')}
              className="flex items-center gap-2 px-4 py-2 bg-[#F9FAFB] dark:bg-[#0F0F0F] border border-[#E5E7EB] dark:border-[#374151] rounded-lg text-[13px] font-semibold hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <Download className="w-4 h-4" />
              Download CSV
            </button>
            <button
              onClick={() => handleExport('PDF')}
              className="flex items-center gap-2 px-4 py-2 bg-[#F9FAFB] dark:bg-[#0F0F0F] border border-[#E5E7EB] dark:border-[#374151] rounded-lg text-[13px] font-semibold hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <Download className="w-4 h-4" />
              Download PDF
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-[#1E7A6E] text-white rounded-lg text-[13px] font-semibold hover:bg-[#176559]">
              <BarChart3 className="w-4 h-4" />
              Schedule Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
