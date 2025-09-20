import React, { useState, useEffect } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell
} from 'recharts';
import {
  BarChart3,
  Users,
  AlertCircle,
  TrendingUp,
  MapPin,
  HardHat,
  ShoppingBag,
  Settings,
  LogOut,
  User,
  CheckCircle,
  Clock,
  XCircle,
  Search,
  Filter
} from 'lucide-react';
import { projectId } from '../utils/supabase/info';
import { supabase } from '../utils/supabase/client';

interface AdminDashboardProps {
  user: any;
  onSignOut: () => void;
}

// Mock data for demonstration
const mockAnalyticsData = {
  wasteCollected: [
    { month: 'Jan', amount: 150 },
    { month: 'Feb', amount: 180 },
    { month: 'Mar', amount: 220 },
    { month: 'Apr', amount: 200 },
    { month: 'May', amount: 250 },
    { month: 'Jun', amount: 280 }
  ],
  segregationCompliance: [
    { day: 'Mon', compliance: 85 },
    { day: 'Tue', compliance: 88 },
    { day: 'Wed', compliance: 82 },
    { day: 'Thu', compliance: 90 },
    { day: 'Fri', compliance: 87 },
    { day: 'Sat', compliance: 92 },
    { day: 'Sun', compliance: 89 }
  ],
  wasteCategories: [
    { name: 'Biodegradable', value: 45, color: '#22c55e' },
    { name: 'Recyclable', value: 35, color: '#3b82f6' },
    { name: 'Hazardous', value: 20, color: '#ef4444' }
  ]
};

const mockWorkers = [
  {
    id: 'w1',
    name: 'ramu',
    zone: 'Zone A',
    completion: 95,
    ppeCompliance: 100,
    status: 'active',
    lastCheckIn: '2 hours ago'
  },
  {
    id: 'w2',
    name: 'kaku',
    zone: 'Zone B',
    completion: 80,
    ppeCompliance: 90,
    status: 'active',
    lastCheckIn: '1 hour ago'
  },
  {
    id: 'w3',
    name: 'ramesh',
    zone: 'Zone C',
    completion: 100,
    ppeCompliance: 100,
    status: 'completed',
    lastCheckIn: '30 min ago'
  }
];

export function AdminDashboard({ user, onSignOut }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState('overview');
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    if (activeTab === 'complaints') {
      fetchComplaints();
    }
  }, [activeTab]);

  const fetchComplaints = async () => {
    setLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) {
        const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-94192b22/admin/complaints`, {
          headers: {
            'Authorization': `Bearer ${session.access_token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setComplaints(data.complaints || []);
        }
      }
    } catch (error) {
      console.error('Error fetching complaints:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateComplaintStatus = async (complaintId, status, assignedWorker = null) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) {
        const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-94192b22/admin/complaints/${complaintId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`
          },
          body: JSON.stringify({
            status,
            assigned_worker: assignedWorker
          })
        });

        if (response.ok) {
          fetchComplaints(); // Refresh the list
        }
      }
    } catch (error) {
      console.error('Error updating complaint:', error);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'resolved': return 'bg-green-100 text-green-700 border-green-200';
      case 'in_progress': return 'bg-blue-100 text-blue-700 border-blue-200';
      default: return 'bg-yellow-100 text-yellow-700 border-yellow-200';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'resolved': return <CheckCircle className="h-4 w-4" />;
      case 'in_progress': return <Clock className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const filteredComplaints = filterStatus === 'all'
    ? complaints
    : complaints.filter(c => c.status === filterStatus);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center">
                <User className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">ReVive Admin</h1>
                <p className="text-sm text-gray-500">Smart ReVive Dashboard</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onSignOut}
              className="text-gray-500 hover:text-gray-700"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Sign Out
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-5 mb-6">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="complaints">Complaints</TabsTrigger>
            <TabsTrigger value="workers">Workers</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
            <TabsTrigger value="marketplace">Marketplace</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Total Waste Collected</p>
                      <p className="text-2xl font-bold text-gray-900">1,250 kg</p>
                      <p className="text-sm text-green-600">+12% from last week</p>
                    </div>
                    <BarChart3 className="h-8 w-8 text-green-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Segregation Compliance</p>
                      <p className="text-2xl font-bold text-gray-900">87%</p>
                      <p className="text-sm text-blue-600">Above target</p>
                    </div>
                    <TrendingUp className="h-8 w-8 text-blue-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Active Complaints</p>
                      <p className="text-2xl font-bold text-gray-900">{complaints.filter(c => c.status !== 'resolved').length}</p>
                      <p className="text-sm text-orange-600">Needs attention</p>
                    </div>
                    <AlertCircle className="h-8 w-8 text-orange-600" />
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-600">Active Workers</p>
                      <p className="text-2xl font-bold text-gray-900">{mockWorkers.filter(w => w.status === 'active').length}</p>
                      <p className="text-sm text-purple-600">On duty</p>
                    </div>
                    <Users className="h-8 w-8 text-purple-600" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Monthly Waste Collection</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={mockAnalyticsData.wasteCollected}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="amount" fill="#22c55e" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Waste Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={mockAnalyticsData.wasteCategories}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="value"
                        label={({ name, value }) => `${name}: ${value}%`}
                      >
                        {mockAnalyticsData.wasteCategories.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center space-x-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <div className="flex-1">
                      <p className="font-medium">Complaint #1234 resolved</p>
                      <p className="text-sm text-gray-500">Waste cleared from Green Valley Apartments</p>
                    </div>
                    <span className="text-sm text-gray-400">2 hours ago</span>
                  </div>

                  <div className="flex items-center space-x-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <HardHat className="h-5 w-5 text-blue-600" />
                    <div className="flex-1">
                      <p className="font-medium">Worker Ahmed Ali completed Zone C</p>
                      <p className="text-sm text-gray-500">100% route completion with full PPE compliance</p>
                    </div>
                    <span className="text-sm text-gray-400">3 hours ago</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="complaints" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Complaint Management</h2>
              <div className="flex items-center space-x-2">
                <Select value={filterStatus} onValueChange={setFilterStatus}>
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                  </SelectContent>
                </Select>
                <Button onClick={fetchComplaints} variant="outline">
                  Refresh
                </Button>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-8">
                <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
              </div>
            ) : filteredComplaints.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No Complaints Found</h3>
                  <p className="text-gray-500">
                    {filterStatus === 'all' ? 'No complaints have been reported yet.' : `No ${filterStatus} complaints found.`}
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-4">
                {filteredComplaints.map((complaint) => (
                  <Card key={complaint.id} className="border-l-4 border-l-orange-500">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-base">
                            Complaint #{complaint.id.split(':')[1]}
                          </CardTitle>
                          <CardDescription>
                            Reported on {new Date(complaint.created_at).toLocaleDateString()}
                          </CardDescription>
                        </div>
                        <Badge className={getStatusColor(complaint.status)}>
                          <div className="flex items-center space-x-1">
                            {getStatusIcon(complaint.status)}
                            <span className="capitalize">{complaint.status.replace('_', ' ')}</span>
                          </div>
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                        <div className="lg:col-span-2 space-y-3">
                          {complaint.photo && (
                            <img
                              src={complaint.photo}
                              alt="Reported waste"
                              className="w-full h-32 object-cover rounded-lg"
                            />
                          )}

                          <div className="flex items-start space-x-2">
                            <MapPin className="h-4 w-4 text-gray-500 mt-1 flex-shrink-0" />
                            <span className="text-sm text-gray-600">{complaint.location}</span>
                          </div>

                          <p className="text-sm text-gray-700">{complaint.description}</p>

                          {complaint.assigned_worker && (
                            <div className="text-xs text-blue-600">
                              Assigned to: {complaint.assigned_worker}
                            </div>
                          )}
                        </div>

                        <div className="space-y-2">
                          <Select
                            value={complaint.status}
                            onValueChange={(status) => updateComplaintStatus(complaint.id, status)}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="pending">Pending</SelectItem>
                              <SelectItem value="in_progress">In Progress</SelectItem>
                              <SelectItem value="resolved">Resolved</SelectItem>
                            </SelectContent>
                          </Select>

                          <Select
                            value={complaint.assigned_worker || ''}
                            onValueChange={(worker) => updateComplaintStatus(complaint.id, complaint.status, worker)}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Assign Worker" />
                            </SelectTrigger>
                            <SelectContent>
                              {mockWorkers.map((worker) => (
                                <SelectItem key={worker.id} value={worker.name}>
                                  {worker.name} ({worker.zone})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="workers" className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Worker Monitoring</h2>

            <div className="grid gap-4">
              {mockWorkers.map((worker) => (
                <Card key={worker.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                          <HardHat className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{worker.name}</h3>
                          <p className="text-sm text-gray-600">{worker.zone}</p>
                          <p className="text-xs text-gray-500">Last check-in: {worker.lastCheckIn}</p>
                        </div>
                      </div>

                      <div className="flex items-center space-x-6">
                        <div className="text-center">
                          <p className="text-sm text-gray-600">Route Completion</p>
                          <p className="text-xl font-bold text-green-600">{worker.completion}%</p>
                        </div>

                        <div className="text-center">
                          <p className="text-sm text-gray-600">PPE Compliance</p>
                          <p className="text-xl font-bold text-blue-600">{worker.ppeCompliance}%</p>
                        </div>

                        <Badge variant={worker.status === 'active' ? 'default' : 'secondary'}>
                          {worker.status === 'active' ? 'On Duty' : 'Completed'}
                        </Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Analytics & Reports</h2>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Weekly Segregation Compliance</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={mockAnalyticsData.segregationCompliance}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Line type="monotone" dataKey="compliance" stroke="#3b82f6" strokeWidth={2} />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Monthly Collection Trends</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={mockAnalyticsData.wasteCollected}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="amount" fill="#22c55e" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Performance Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">92%</p>
                    <p className="text-sm text-gray-600">Average Compliance</p>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">98%</p>
                    <p className="text-sm text-gray-600">Collection Efficiency</p>
                  </div>
                  <div className="text-center p-4 bg-yellow-50 rounded-lg">
                    <p className="text-2xl font-bold text-yellow-600">24</p>
                    <p className="text-sm text-gray-600">Avg Response Time (hrs)</p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <p className="text-2xl font-bold text-purple-600">156</p>
                    <p className="text-sm text-gray-600">Citizens Engaged</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="marketplace" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">Marketplace Control</h2>
              <Button>
                <ShoppingBag className="h-4 w-4 mr-2" />
                Add Product
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardContent className="p-6">
                  <div className="text-center">
                    <ShoppingBag className="h-12 w-12 text-green-600 mx-auto mb-4" />
                    <h3 className="font-semibold">Total Products</h3>
                    <p className="text-2xl font-bold text-green-600">24</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="text-center">
                    <TrendingUp className="h-12 w-12 text-blue-600 mx-auto mb-4" />
                    <h3 className="font-semibold">Orders This Month</h3>
                    <p className="text-2xl font-bold text-blue-600">89</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="text-center">
                    <Users className="h-12 w-12 text-purple-600 mx-auto mb-4" />
                    <h3 className="font-semibold">Active Customers</h3>
                    <p className="text-2xl font-bold text-purple-600">156</p>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Recent Orders</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">3-Compartment Dustbin</p>
                      <p className="text-sm text-gray-500">Order #1234 by Priya Sharma</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">250 pts</p>
                      <Badge variant="outline">Processing</Badge>
                    </div>
                  </div>

                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Home Composting Kit</p>
                      <p className="text-sm text-gray-500">Order #1235 by Rahul Verma</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">450 pts</p>
                      <Badge className="bg-green-100 text-green-700">Delivered</Badge>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}