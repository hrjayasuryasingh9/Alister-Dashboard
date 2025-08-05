import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Upload, Package, TrendingUp, Eye } from 'lucide-react';
import { useEffect, useState } from 'react';

interface TrackedAsin {
  asin: string;
  fullAsin: string;
  frequency: number;
  productName?: string;
}

interface BestAsinEntry {
  asin: string;
  avg_conversion_rate: number;
  total_sessions: number;
  total_session_percentage: number;
  total_page_views: number;
  total_page_view_percentage: number;
  product?: string; // Optional, in case you plan to add it later
  conversions?: number; // Optional, not in current API
  revenue?: number;     // Optional, not in current API
}

interface CsvUploadStatus {
  snapshot_id: string;
  user_email: string;
  timestamp: string;
  processing: boolean;
  failed: boolean;
}

interface UploadHistoryItem {
  id: string;          // snapshot_id
  user: string;        // user_email
  timestamp: string;   // ISO string or Date
  status: 'Processed' | 'Processing' | 'Failed';
}


const Loader = () => {
  return (
    <div className="flex flex-col items-center justify-center h-[70vh] gap-4 text-center">
      <div className="relative flex space-x-2">
        <div className="w-5 h-5 rounded-full bg-blue-500 animate-bounce [animation-delay:-0.3s]"></div>
        <div className="w-5 h-5 rounded-full bg-green-500 animate-bounce [animation-delay:-0.15s]"></div>
        <div className="w-5 h-5 rounded-full bg-purple-500 animate-bounce"></div>
      </div>
      <p className="text-sm text-gray-600 animate-pulse mt-2">Loading Bussiness Analytics...</p>
    </div>
  );
};

// Sample data for business reports
// const uploadHistoryData = [
//   { id: 'BR001', user: 'john.doe@email.com', timestamp: '2024-01-07 14:30:00', asinCount: 45, status: 'Processed' },
//   { id: 'BR002', user: 'jane.smith@email.com', timestamp: '2024-01-07 12:15:00', asinCount: 32, status: 'Processed' },
//   { id: 'BR003', user: 'mike.johnson@email.com', timestamp: '2024-01-07 09:45:00', asinCount: 78, status: 'Processing' },
//   { id: 'BR004', user: 'sarah.wilson@email.com', timestamp: '2024-01-06 16:20:00', asinCount: 23, status: 'Processed' },
//   { id: 'BR005', user: 'alex.brown@email.com', timestamp: '2024-01-06 13:10:00', asinCount: 56, status: 'Failed' },
// ];

// const mostTrackedAsinsData = [
//   { asin: 'B08N5WRWNW', productName: 'Echo Dot (4th Gen)', frequency: 127, category: 'Electronics' },
//   { asin: 'B07XJ8C8F5', productName: 'Fire TV Stick 4K', frequency: 98, category: 'Electronics' },
//   { asin: 'B08KRV7S9X', productName: 'Kindle Paperwhite', frequency: 84, category: 'Books' },
//   { asin: 'B07YTK3YQD', productName: 'AirPods Pro', frequency: 76, category: 'Electronics' },
//   { asin: 'B09JQSZ5QR', productName: 'iPhone 13', frequency: 65, category: 'Electronics' },
// ];

// const bestPerformingAsinsData = [
//   { asin: 'B08N5WRWNW', product: 'Echo Dot (4th Gen)', clicks: 1247, conversions: 89, conversionRate: 7.1, revenue: 4250 },
//   { asin: 'B07XJ8C8F5', product: 'Fire TV Stick 4K', clicks: 934, conversions: 67, conversionRate: 7.2, revenue: 3350 },
//   { asin: 'B08KRV7S9X', product: 'Kindle Paperwhite', clicks: 845, conversions: 52, conversionRate: 6.2, revenue: 6890 },
//   { asin: 'B07YTK3YQD', product: 'AirPods Pro', clicks: 756, conversions: 43, conversionRate: 5.7, revenue: 8600 },
//   { asin: 'B09JQSZ5QR', product: 'iPhone 13', clicks: 678, conversions: 38, conversionRate: 5.6, revenue: 38000 },
// ];

// const chartData = mostTrackedAsinsData.map(item => ({
//   asin: item.asin.slice(-4),
//   frequency: item.frequency,
//   fullAsin: item.asin,
//   productName: item.productName
// }));

const BusinessReportAnalytics = () => {
  // const [sortField, setSortField] = useState('');
  // const [sortDirection, setSortDirection] = useState('asc');
  const [mostTrackedAsinsData, setMostTrackedAsinsData] = useState<TrackedAsin[]>([]);
  const [bestPerformingAsinsData, setBestPerformingAsinsData] = useState<BestAsinEntry[]>([]);
  const [totalUploads, setTotalUploads] = useState<number | null>(null);
  const [conversionRate, setConversionRate] = useState<number | null>(null);
  const [thisMonthAsins, setThisMonthAsins] = useState(0);
  const [lastMonthAsins, setLastMonthAsins] = useState(0);
  const [loading, setLoading] = useState(true);
const [uploadHistoryData, setUploadHistoryData] = useState<UploadHistoryItem[]>([]);


  function getPercentageChange(current: number, previous: number, label = "this month"): string {
    if (previous === 0 && current > 0) return `+100% ${label}`;
    if (previous === 0 && current === 0) return `0% ${label}`;

    const change = ((current - previous) / previous) * 100;
    const sign = change >= 0 ? "+" : "";
    return `${sign}${change.toFixed(1)}% ${label}`;
  }



  // const handleSort = (field: string) => {
  //   if (sortField === field) {
  //     setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
  //   } else {
  //     setSortField(field);
  //     setSortDirection('asc');
  //   }
  // };

  useEffect(() => {
  const fetchAsinInsights = async () => {
    const token = localStorage.getItem('token');
    const API_BASE_URL = import.meta.env.VITE_BACKEND_API_URL;
    setLoading(true);

    try {
      const [bestRes, trackedRes, uploadsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/admin/best-performing-asins`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }),
        fetch(`${API_BASE_URL}/admin/most-tracked-asins`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }),
        fetch(`${API_BASE_URL}/admin/csv-uploads-status`, {
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      const [uploadsResponse, asinsRes, conversionRes] = await Promise.all([
          fetch(`${API_BASE_URL}/admin/total-csv-uploads`, {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }),
          fetch(`${API_BASE_URL}/admin/unique-asins-count`, {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }),
          fetch(`${API_BASE_URL}/admin/average-conversion-rate`, {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }),
        ]);

        const uploadsDatas = await uploadsResponse.json();
        const asinsData = await asinsRes.json();
        const conversionData = await conversionRes.json();

        setTotalUploads(uploadsDatas.total_csv_uploads);
        setThisMonthAsins(asinsData.this_month_unique_asins);
        setLastMonthAsins(asinsData.last_month_unique_asins);
        setConversionRate(conversionData); // 👈 Update your state accordingly

      if (!bestRes.ok || !trackedRes.ok || !uploadsResponse.ok) {
        throw new Error('Failed to fetch one or more resources');
      }

      const bestData = await bestRes.json();
      const trackedRaw = await trackedRes.json();
      const uploadsData: CsvUploadStatus[] = await uploadsRes.json();

      const formatted: UploadHistoryItem[] = uploadsData.map((item) => ({
        id: item.snapshot_id,
        user: item.user_email,
        timestamp: item.timestamp,
        status: item.failed
          ? "Failed"
          : item.processing
          ? "Processing"
          : "Processed",
      }));

      setBestPerformingAsinsData(bestData);

      const mappedTracked = trackedRaw
        .filter((item: { asin: string }) => item.asin)
        .map((item: { asin: string; frequency: number; productName?: string }) => ({
          asin: item.asin.slice(-4),
          fullAsin: item.asin,
          frequency: item.frequency,
          productName: item.productName || 'Unknown Product',
        }));

      setMostTrackedAsinsData(mappedTracked);
      

      setUploadHistoryData(formatted); // ← Add a new state for this
    } catch (err) {
      console.error('Error fetching ASIN insights:', err);
    } finally {
      setLoading(false);
    }
  };

  fetchAsinInsights();
}, []);

  // useEffect(() => {
  //   const fetchDashboardCounts = async () => {
  //     const token = localStorage.getItem("token");
  //     const API_BASE_URL = import.meta.env.VITE_BACKEND_API_URL;
  //     setLoading(true)

  //     try {
        
  //     } catch (error) {
  //       console.error("Error fetching dashboard counts:", error);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchDashboardCounts();
  // }, []);



  // const getSortIcon = (field: string) => {
  //   if (sortField !== field) return <ArrowUpDown className="w-4 h-4 text-gray-400" />;
  //   return <ArrowUpDown className={`w-4 h-4 ${sortDirection === 'asc' ? 'text-blue-600' : 'text-blue-600 rotate-180'}`} />;
  // };

  if (loading) return <Loader />;
  return (
    <div className="space-y-4 lg:space-y-6 max-w-[1400px] w-full">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Uploads</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {loading ? "Loading..." : totalUploads?.toLocaleString() ?? "—"}
              </p>
              <p className="text-xs text-green-600 mt-1">+8.2% this week</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-full">
              <Upload className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Unique ASINs</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">
                {loading ? "Loading..." : thisMonthAsins?.toLocaleString() ?? "—"}
              </p>
              <p className="text-xs text-green-600 mt-1">{getPercentageChange(thisMonthAsins, lastMonthAsins)}</p>
            </div>
            <div className="p-3 bg-green-50 rounded-full">
              <Package className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Conversion Rate</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">{conversionRate}</p>
              {/* <p className="text-xs text-green-600 mt-1">+0.3% improvement</p> */}
            </div>
            <div className="p-3 bg-purple-50 rounded-full">
              <TrendingUp className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        {/* <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">$89.2K</p>
              <p className="text-xs text-green-600 mt-1">+15.8% this month</p>
            </div>
            <div className="p-3 bg-orange-50 rounded-full">
              <TrendingUp className="h-6 w-6 text-orange-600" />
            </div>
          </div>
        </div> */}
      </div>

      <div className="grid grid-rows-1 lg:grid-row-2 grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload History */}
        <div className='w-full overflow-hidden'>
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-x-scroll">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Recent Top 10 Upload History</h3>
              <p className="text-sm text-gray-600 mt-1">Business report uploads with timestamps</p>
            </div>
            <div className="p-6">
              <div className="overflow-x-scroll max-h-[325px] overflow-y-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left p-2 font-medium text-gray-700">Snapshot ID</th>
                      <th className="text-left p-2 font-medium text-gray-700">User</th>
                      <th className="text-left p-2 font-medium text-gray-700">Timestamp</th>
                      <th className="text-left p-2 font-medium text-gray-700">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {uploadHistoryData.map((item) => (
                      <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="p-3 font-mono text-blue-600">{item.id}</td>
                        <td className="p-3 text-gray-900">{item.user}</td>
                        <td className="p-3 text-gray-600">{new Date(item.timestamp).toLocaleString()}</td>
                        <td className="p-3">
                          <span className={`inline-flex px-2 py-1 text-xs rounded-full ${item.status === 'Processed' ? 'bg-green-100 text-green-800' :
                            item.status === 'Processing' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-red-100 text-red-800'
                            }`}>
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Most Tracked ASINs Chart */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 row-span-1 h-fit md:h-auto">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Most Tracked ASINs</h3>
            <p className="text-sm text-gray-600 mt-1">Frequency of ASIN appearances across uploads</p>
          </div>
          <div className="p-6">
            <div className="h-64 lg:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={mostTrackedAsinsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="asin"
                    tick={{ fontSize: 12 }}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip
                    formatter={(value) => [
                      `${value} times`,
                      'Frequency'
                    ]}
                    labelFormatter={(label, payload) => {
                      const item = payload?.[0]?.payload;
                      return item ? `${item.fullAsin} - ${item.productName}` : label;
                    }}
                  />
                  <Bar dataKey="frequency" fill="#6366f1" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
        <div className="w-full lg:col-span-2
        overflow-hidden">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-x-scroll">

            {/* Header */}
            <div className="p-4 sm:p-6 border-b border-gray-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Best Performing ASINs</h3>
                <p className="text-sm text-gray-600 mt-1">Top products by click-through and conversion rates</p>
              </div>
              {/* <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors">
          <Download className="w-4 h-4 mr-2" />
          Export Data
        </button> */}
            </div>

            {/* Make just the table scrollable horizontally */}
            <div className="overflow-x-auto h-[340px] relative">
              <table className="w-full text-sm">
                <thead className=''>
                  <tr className="border-b border-gray-200 bg-gray-50">
                    <th className="text-left py-2 px-3 font-medium text-gray-700 whitespace-nowrap">ASIN</th>
                    <th className="text-left py-2 px-3 font-medium text-gray-700 whitespace-nowrap">Product</th>
                    <th className="text-left py-2 px-3 font-medium text-gray-700 whitespace-nowrap">Clicks</th>
                    <th className="text-left py-2 px-3 font-medium text-gray-700 whitespace-nowrap">Conversions</th>
                    <th className="text-left py-2 px-3 font-medium text-gray-700 whitespace-nowrap">Conv. Rate</th>
                    {/* <th className="text-left py-2 px-3 font-medium text-gray-700 whitespace-nowrap">Revenue</th> */}
                    <th className="text-left py-2 px-3 font-medium text-gray-700 whitespace-nowrap">Actions</th>
                  </tr>
                </thead>

                <tbody className='max-h-[340px] overflow-y-scroll'>
                  {bestPerformingAsinsData.map((item) => (
                    <tr key={item.asin} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-3 font-mono text-blue-600">{item.asin}</td>
                      <td className="py-3 px-3 text-gray-900 font-medium">{item.product || 'N/A'}</td>
                      <td className="py-3 px-3 text-gray-900">{item.total_sessions?.toLocaleString()}</td>
                      <td className="py-3 px-3 text-gray-900">{item.conversions || 'N/A'}</td>
                      <td className="py-3 px-3">
                        <span className={`inline-flex px-2 py-1 text-xs rounded-full ${item.avg_conversion_rate >= 7
                          ? 'bg-green-100 text-green-800'
                          : item.avg_conversion_rate >= 6
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                          }`}>
                          {item.avg_conversion_rate}%
                        </span>
                      </td>
                      {/* <td className="py-3 px-3 text-gray-900 font-medium">
                        {item.revenue ? `$${item.revenue.toLocaleString()}` : '—'}
                      </td> */}
                      <td className="py-3 px-3">
                        <button className="text-blue-600 hover:text-blue-800 mr-3">
                          <Eye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>

              </table>
            </div>

          </div>
        </div>

      </div>

      {/* Best Performing ASINs Table */}


    </div>
  );
};

export default BusinessReportAnalytics;