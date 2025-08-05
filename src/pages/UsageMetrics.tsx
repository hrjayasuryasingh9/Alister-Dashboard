// import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { Users, Upload, FileText } from 'lucide-react';
import { useEffect, useState } from 'react';

interface SignupEntry {
  date: string;
  signups: number;
}
interface CsvEntry {
  date: string;
  uploads: number;
}

// Sample data
// const dailySignupsData = Array.from({ length: 30 }, (_, i) => {
//   const date = new Date();
//   date.setDate(date.getDate() - (29 - i)); // Go back 29 to 0 days
//   return {
//     date: date.toISOString().split('T')[0], // Format: YYYY-MM-DD
//     signups: Math.floor(Math.random() * 20) + 1, // Random signups between 1 and 20
//   };
// });

// const csvUploadsData = Array.from({ length: 30 }, (_, i) => {
//   const date = new Date();
//   date.setDate(date.getDate() - (29 - i)); // Go back 29 to 0 days
//   return {
//     date: date.toISOString().split('T')[0], // Format: YYYY-MM-DD
//     uploads: Math.floor(Math.random() * 20) + 1, // Random signups between 1 and 20
//   };
// });

// const documentsGeneratedData = Array.from({ length: 30 }, (_, i) => {
//   const date = new Date();
//   date.setDate(date.getDate() - (29 - i)); // Go back 29 to 0 days
//   return {
//     date: date.toISOString().split('T')[0], // Format: YYYY-MM-DD
//     generated: Math.floor(Math.random() * 20) + 1, // Random signups between 1 and 20
//   };
// });

// const conversionFunnelData = [
//   { name: 'Upload', value: 1000, fill: '#3b82f6' },
//   { name: 'Generate', value: 750, fill: '#6366f1' },
//   { name: 'Save', value: 500, fill: '#8b5cf6' },
//   { name: 'Export', value: 250, fill: '#a855f7' }
// ];
// components/Loader.tsx
const Loader = () => {
  return (
    <div className="flex flex-col items-center justify-center h-[70vh] gap-4 text-center">
      <div className="relative flex space-x-2">
        <div className="w-5 h-5 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-5 h-5 rounded-full bg-green-500 animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-5 h-5 rounded-full bg-purple-500 animate-bounce"></div>
      </div>
      <p className="text-sm text-gray-600 animate-pulse mt-2">Loading dashboard insights...</p>
    </div>
  );
};


const UsageMetrics = () => {
  const [dailySignupsData, setDailySignupsData] = useState<SignupEntry[]>([]);
  const [csvUploadsData, setCsvUploadsData] = useState<CsvEntry[]>([]);
  const [documentsGeneratedData, setDocumentsGeneratedData] = useState<{ date: string; generated: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [adminStats, setAdminStats] = useState<{
    total_users: number;
    users_till_7_days_ago: number;
    csv_uploads_today: number;
    csv_uploads_yesterday: number;
    generated_listings_today: number;
    generated_listings_yesterday: number;
  } | null>(null);



  useEffect(() => {
    const fetchInsights = async () => {
      const token = localStorage.getItem('token');
      const API_BASE_URL = import.meta.env.VITE_BACKEND_API_URL;

      try {
        const [signupsRes, uploadsRes, generatedRes, countRes] = await Promise.all([
          fetch(`${API_BASE_URL}/admin/signups-last-30-days`, {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
          }),
          fetch(`${API_BASE_URL}/admin/csv-uploads-last-30-days`, {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
          }),
          fetch(`${API_BASE_URL}/admin/generated-listings-last-30-days`, {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
          }),
          fetch(`${API_BASE_URL}/admin/count`, {
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
          }),
        ]);

        if (!signupsRes.ok || !uploadsRes.ok || !generatedRes.ok) {
          throw new Error('One or more requests failed');
        }

        const signupsRaw = await signupsRes.json();
        const uploadsRaw = await uploadsRes.json();
        const generatedRaw = await generatedRes.json();
        const countData = await countRes.json();
        setAdminStats(countData);

        setDailySignupsData(
          signupsRaw.signups.map((entry: { date: string; count: number }) => ({
            date: entry.date,
            signups: entry.count,
          }))
        );

        setCsvUploadsData(
          uploadsRaw.uploads_per_day.map((entry: { date: string; count: number }) => ({
            date: entry.date,
            uploads: entry.count,
          }))
        );

        setDocumentsGeneratedData(
          generatedRaw.generated_listings_per_day.map((entry: { date: string; count: number }) => ({
            date: entry.date,
            generated: entry.count,
          }))
        );
      } catch (error) {
        console.error('Error fetching insights:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInsights();
  }, []);

  const getPercentChange = (today: number, yesterday: number) => {
    const change = ((today - yesterday) / Math.max(yesterday, 1)) * 100;
    return change.toFixed(1   ); // e.g., "12.5"
  };

  if (loading) return <Loader />;


  return (
    <div className="space-y-4 lg:space-y-6">
      {/* Stats Cards */}
      {adminStats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">

          {/* Total Users */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Users</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{adminStats.total_users}</p>
                <p className="text-xs text-green-600 mt-1">
                  +{adminStats.total_users - adminStats.users_till_7_days_ago} from 7 days ago
                </p>
              </div>
              <div className="p-3 bg-blue-50 rounded-full">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </div>

          {/* CSV Uploads Today */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">CSV Uploads Today</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{adminStats.csv_uploads_today}</p>
                <p className="text-xs text-green-600 mt-1">
                  +{getPercentChange(adminStats.csv_uploads_today, adminStats.csv_uploads_yesterday)}% from yesterday
                </p>
              </div>
              <div className="p-3 bg-green-50 rounded-full">
                <Upload className="h-6 w-6 text-green-600" />
              </div>
            </div>
          </div>

          {/* Generated Listings Today */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Listings Generated Today</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">{adminStats.generated_listings_today}</p>
                <p className="text-xs text-green-600 mt-1">
                  +{getPercentChange(adminStats.generated_listings_today, adminStats.generated_listings_yesterday)}% from yesterday
                </p>
              </div>
              <div className="p-3 bg-purple-50 rounded-full">
                <FileText className="h-6 w-6 text-purple-600" />
              </div>
            </div>
          </div>
          {/* <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Conversion Rate</p>
                <p className="text-2xl font-bold text-gray-900 mt-2">25%</p>
                <p className="text-xs text-gray-500 mt-1">Upload to Export</p>
              </div>
              <div className="p-3 bg-orange-50 rounded-full">
                <TrendingUp className="h-6 w-6 text-orange-600" />
              </div>
            </div>
          </div> */}
        </div>
        )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
        {/* Daily Signups */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 col-span-1">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Daily Signups (Last 7 Days)</h3>
            <p className="text-sm text-gray-600 mt-1">New user registrations per day</p>
          </div>
          <div className="p-6">
            <div className="h-64 lg:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dailySignupsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip labelFormatter={(value) => new Date(value).toLocaleDateString()} />
                  <Line type="monotone" dataKey="signups" stroke="#3b82f6" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* CSV Uploads */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 col-span-1">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">CSV Uploads Per Day</h3>
            <p className="text-sm text-gray-600 mt-1">Daily upload activity</p>
          </div>
          <div className="p-6">
            <div className="h-64 lg:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={csvUploadsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip labelFormatter={(value) => new Date(value).toLocaleDateString()} />
                  <Bar dataKey="uploads" fill="#6366f1" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Documents Generated */}
        <div className="col-span-1 lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">listings Generated Per Day</h3>
            <p className="text-sm text-gray-600 mt-1">AI-generated product listings</p>
          </div>
          <div className="p-6">
            <div className="h-64 lg:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={documentsGeneratedData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip labelFormatter={(value) => new Date(value).toLocaleDateString()} />
                  <Line type="monotone" dataKey="generated" stroke="#10b981" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Conversion Funnel */}
        {/* <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Conversion Funnel</h3>
            <p className="text-sm text-gray-600 mt-1">User progression through workflow</p>
          </div>
          <div className="p-6">
            <div className="h-64 lg:h-80">
              <div className="space-y-4 pt-4">
                {conversionFunnelData.map((item, index) => {
                  const percentage = index === 0 ? 100 : Math.round((item.value / conversionFunnelData[0].value) * 100);
                  return (
                    <div key={item.name} className="flex items-center gap-4">
                      <div className="w-20 text-sm font-medium text-gray-700">{item.name}</div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <div
                            className="h-8 rounded transition-all duration-500"
                            style={{
                              width: `${percentage}%`,
                              backgroundColor: item.fill,
                              minWidth: '60px'
                            }}
                          />
                          <span className="text-sm font-medium text-gray-900">{item.value.toLocaleString()}</span>
                          <span className="text-xs text-gray-500">({percentage}%)</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div> */}
      </div>
    </div>
  );
};

export default UsageMetrics;