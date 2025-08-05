import React, { useState, useEffect, useMemo } from 'react';
// import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, Download, Search, Eye} from 'lucide-react';

// Sample data
// const userActivityData = [
//   { date: '2024-01-01', activeUsers: 234, newUsers: 12, returningUsers: 222 },
//   { date: '2024-01-02', activeUsers: 267, newUsers: 19, returningUsers: 248 },
//   { date: '2024-01-03', activeUsers: 189, newUsers: 3, returningUsers: 186 },
//   { date: '2024-01-04', activeUsers: 298, newUsers: 5, returningUsers: 293 },
//   { date: '2024-01-05', activeUsers: 256, newUsers: 8, returningUsers: 248 },
//   { date: '2024-01-06', activeUsers: 312, newUsers: 15, returningUsers: 297 },
//   { date: '2024-01-07', activeUsers: 345, newUsers: 22, returningUsers: 323 }
// ];

// const userEngagementData = [
//   { name: 'Active Users', value: 68, fill: '#3b82f6' },
//   { name: 'Inactive Users', value: 32, fill: '#e5e7eb' }
// ];

// const topUsersData = [
//   {
//     id: 'user_001',
//     name: 'John Doe',
//     email: 'john.doe@email.com',
//     uploads: 45,
//     generated: 123,
//     lastActive: '2024-01-07 15:30:00',
//     status: 'Active'
//   },
//   {
//     id: 'user_002',
//     name: 'Jane Smith',
//     email: 'jane.smith@email.com',
//     uploads: 38,
//     generated: 98,
//     lastActive: '2024-01-07 12:45:00',
//     status: 'Active'
//   },
//   {
//     id: 'user_003',
//     name: 'Mike Johnson',
//     email: 'mike.johnson@email.com',
//     uploads: 32,
//     generated: 87,
//     lastActive: '2024-01-06 18:20:00',
//     status: 'Active'
//   },
//   {
//     id: 'user_004',
//     name: 'Sarah Wilson',
//     email: 'sarah.wilson@email.com',
//     uploads: 28,
//     generated: 76,
//     lastActive: '2024-01-05 14:15:00',
//     status: 'Inactive'
//   },
//   {
//     id: 'user_005',
//     name: 'Alex Brown',
//     email: 'alex.brown@email.com',
//     uploads: 24,
//     generated: 65,
//     lastActive: '2024-01-04 09:30:00',
//     status: 'Active'
//   }
// ];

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

const UserMetrics = () => {
  const [searchTerm, setSearchTerm] = useState('');
  // const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [userActivitySummary, setUserActivitySummary] = useState<any[]>([]);
  // const [showFilters, setShowFilters] = useState(false);
  const [totalSignups, setTotalSignups] = useState<any>(null);
  const [loadingSignups, setLoadingSignups] = useState(true);

  // const filteredUsers = topUsersData.filter(user =>
  //   user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
  //   user.email.toLowerCase().includes(searchTerm.toLowerCase())
  // );

  // const handleUserClick = (userId: string) => {
  //   setSelectedUser(selectedUser === userId ? null : userId);
  // };

  useEffect(() => {
  const fetchSignupAndActivitySummary = async () => {
    const token = localStorage.getItem("token");
    const API_BASE_URL = import.meta.env.VITE_BACKEND_API_URL;

    try {
      const [signupRes, activityRes] = await Promise.all([
        fetch(`${API_BASE_URL}/admin/total-signups`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }),
        fetch(`${API_BASE_URL}/admin/user-activity-summary`, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }),
      ]);

      const signupData = await signupRes.json();
      const activityData = await activityRes.json();

      console.log("Signups:", signupData);
      console.log("User Activity Summary:", activityData);

      setTotalSignups(signupData); // Expects: { total_signups, signups_today }
      setUserActivitySummary(activityData.user_activity_summary); // Expects array
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoadingSignups(false);
    }
  };

  fetchSignupAndActivitySummary();
}, []);

  // const exportUserData = (userId: string) => {
  //   // Mock export functionality
  //   const user = topUsersData.find(u => u.id === userId);
  //   if (user) {
  //     const data = {
  //       user: user,
  //       activityTimeline: [
  //         { action: 'CSV Upload', timestamp: '2024-01-07 10:15:00', details: 'Uploaded business_report_2024.csv' },
  //         { action: 'Document Generated', timestamp: '2024-01-07 10:20:00', details: 'Generated 15 product listings' },
  //         { action: 'Export', timestamp: '2024-01-07 10:25:00', details: 'Exported listings to Amazon format' },
  //         { action: 'CSV Upload', timestamp: '2024-01-06 14:30:00', details: 'Uploaded inventory_data.csv' }
  //       ]
  //     };

  //     const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  //     const url = URL.createObjectURL(blob);
  //     const a = document.createElement('a');
  //     a.href = url;
  //     a.download = `user_${userId}_activity.json`;
  //     a.click();
  //     URL.revokeObjectURL(url);
  //   }
  // };

  const percentageIncrease = useMemo(() => {
    if (!totalSignups) return null;

    const { total_signups, signups_today } = totalSignups;
    const previous = total_signups - signups_today;

    if (previous <= 0) return 100;
    return ((signups_today / previous) * 100).toFixed(1);
  }, [totalSignups]);
  if (loadingSignups) return <Loader />;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-4 lg:gap-6 grid-row">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Users</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">{totalSignups.total_signups}</p>
              <p className="text-xs text-green-600 mt-1"> {percentageIncrease !== null && (
                <p className="text-xs text-green-600 mt-1">
                  +{percentageIncrease}% today
                </p>
              )}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-full">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        {/* <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Today</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">345</p>
              <p className="text-xs text-green-600 mt-1">+8.3% from yesterday</p>
            </div>
            <div className="p-3 bg-green-50 rounded-full">
              <Activity className="h-6 w-6 text-green-600" />
            </div>
          </div>
        </div> */}

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">New Users</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">{totalSignups.signups_today}</p>
              <p className="text-xs text-green-600 mt-1">Today's signups</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-full">
              <Users className="h-6 w-6 text-purple-600" />
            </div>
          </div>
        </div>

        {/* <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Engagement Rate</p>
              <p className="text-2xl font-bold text-gray-900 mt-2">68%</p>
              <p className="text-xs text-green-600 mt-1">Active vs Total</p>
            </div>
            <div className="p-3 bg-orange-50 rounded-full">
              <Activity className="h-6 w-6 text-orange-600" />
            </div>
          </div>
        </div> */}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* User Activity Chart */}
        {/* <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">User Activity Trend</h3>
            <p className="text-sm text-gray-600 mt-1">Daily active users over the last 7 days</p>
          </div>
          <div className="p-6">
            <div className="h-64 lg:h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={userActivityData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="date"
                    tick={{ fontSize: 12 }}
                    tickFormatter={(value) => new Date(value).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                  />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip labelFormatter={(value) => new Date(value).toLocaleDateString()} />
                  <Line type="monotone" dataKey="activeUsers" stroke="#3b82f6" strokeWidth={2} name="Active Users" />
                  <Line type="monotone" dataKey="newUsers" stroke="#10b981" strokeWidth={2} name="New Users" />
                  <Line type="monotone" dataKey="returningUsers" stroke="#8b5cf6" strokeWidth={2} name="Returning Users" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div> */}

        {/* User Engagement Pie Chart */}
        {/* <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">User Engagement</h3>
            <p className="text-sm text-gray-600 mt-1">Active vs Inactive users</p>
          </div>
          <div className="p-6">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={userEngagementData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {userEngagementData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => `${value}%`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-2">
              {userEngagementData.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.fill }}></div>
                    <span className="text-sm text-gray-700">{item.name}</span>
                  </div>
                  <span className="text-sm font-medium text-gray-900">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div> */}
        <div className="overflow-hidden col-span-1 lg:col-span-3">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div className="p-6 border-b border-gray-200">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">Top Active Users</h3>
                  <p className="text-sm text-gray-600 mt-1">Users with highest activity levels</p>
                </div>
                <div className="flex items-center flex-wrap gap-3">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className=" pl-19 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  {/* <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center gap-2"
                  >
                    <Filter className="w-4 h-4" />
                    Filters
                  </button> */}
                </div>
              </div>
            </div>

            {/* ✅ Table wrapper with scroll */}
            <div className="w-full p-6 overflow-x-scroll">
              <div className='max-h-[500px] overflow-y-auto'>
              <table className="text-sm w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-3 font-medium text-gray-700 whitespace-nowrap">User</th>
                    <th className="text-left py-3 px-3 font-medium text-gray-700 whitespace-nowrap">Uploads</th>
                    <th className="text-left py-3 px-3 font-medium text-gray-700 whitespace-nowrap">Generated</th>
                    <th className="text-left py-3 px-3 font-medium text-gray-700 whitespace-nowrap">Last Active</th>
                    <th className="text-left py-3 px-3 font-medium text-gray-700 whitespace-nowrap">Status</th>
                    <th className="text-left py-3 px-3 font-medium text-gray-700 whitespace-nowrap">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {userActivitySummary.map((user) => (
                    <React.Fragment key={user.user_email}>
                      <tr
                        className="border-b border-gray-100 hover:bg-gray-50 cursor-pointer"
                        // onClick={() => handleUserClick(index)}
                      >
                        <td className="py-4 px-3">
                          <div>
                            <div className="text-gray-900">{user.user_email}</div>
                          </div>
                        </td>
                        <td className="py-4 px-3 text-gray-900">{user.csv_uploads}</td>
                        <td className="py-4 px-3 text-gray-900">{user.generated_listings_count}</td>
                        <td className="py-4 px-3 text-gray-600">-</td>
                        <td className="py-4 px-3">
                          <span className="inline-flex px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-800">
                            -
                          </span>
                        </td>
                        <td className="py-4 px-3">
                          <div className="flex items-center gap-2">
                            <button
                              // onClick={(e) => {
                              //   e.stopPropagation();
                              //   handleUserClick(index);
                              // }}
                              className="text-blue-600 hover:text-blue-800"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              // onClick={(e) => {
                              //   e.stopPropagation();
                              //   exportUserData(index);
                              // }}
                              className="text-green-600 hover:text-green-800"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* {selectedUser === index && (
                        <tr>
                          <td colSpan={6} className="py-4 px-4 bg-gray-50">
                            <div>
                              <h4 className="font-medium text-gray-900 mb-3">Activity Timeline</h4>
                              <div className="space-y-3">
                                <div className="flex items-center gap-3 text-sm">
                                  <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                  <span className="text-gray-600">-</span>
                                  <span className="text-gray-900">CSV Upload: -</span>
                                </div>
                                <div className="flex items-center gap-3 text-sm">
                                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                  <span className="text-gray-600">-</span>
                                  <span className="text-gray-900">Generated - product listings</span>
                                </div>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )} */}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Top Users Table */}
      {/* Top Users Table */}


    </div>
  );
};

export default UserMetrics;