import React, { useState, useEffect } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./components/ui/tabs";
import { Button } from "./components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./components/ui/card";
import { Smartphone, Monitor, HardHat, Leaf } from 'lucide-react';
import { projectId } from './utils/supabase/info';
import { supabase } from './utils/supabase/client';
import { AuthForm } from './components/auth-form';
import { CitizenApp } from './components/citizen-app';
import { WorkerApp } from './components/worker-app';
import { AdminDashboard } from './components/admin-dashboard';

export default function App() {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedInterface, setSelectedInterface] = useState('citizen');

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setUser(session.user);
        // Fetch user role from server
        const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-94192b22/profile`, {
          headers: {
            'Authorization': `Bearer ${session.access_token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setUserRole(data.user?.role || 'citizen');
        }
      }
    } catch (error) {
      console.error('Error checking user:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setUserRole(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-green-700">Loading ReVive...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center mb-4">
              <Leaf className="h-12 w-12 text-green-600 mr-2" />
              <h1 className="text-4xl font-bold text-green-800">ReVive</h1>
            </div>
            <p className="text-lg text-green-600 mb-8">Smart ReVive Solution</p>
          </div>

          <Tabs value={selectedInterface} onValueChange={setSelectedInterface} className="max-w-4xl mx-auto">
            <TabsList className="grid w-full grid-cols-3 mb-8">
              <TabsTrigger value="citizen" className="flex items-center space-x-2">
                <Smartphone className="h-4 w-4" />
                <span>Citizen App</span>
              </TabsTrigger>
              <TabsTrigger value="worker" className="flex items-center space-x-2">
                <HardHat className="h-4 w-4" />
                <span>Worker App</span>
              </TabsTrigger>
              <TabsTrigger value="admin" className="flex items-center space-x-2">
                <Monitor className="h-4 w-4" />
                <span>Admin Dashboard</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="citizen">
              <Card className="border-green-200">
                <CardHeader className="bg-green-50">
                  <CardTitle className="flex items-center space-x-2 text-green-800">
                    <Smartphone className="h-5 w-5" />
                    <span>Citizen Mobile App</span>
                  </CardTitle>
                  <CardDescription>
                    Track your segregation score, report waste, earn rewards, and access training modules.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <AuthForm role="citizen" onSuccess={checkUser} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="worker">
              <Card className="border-blue-200">
                <CardHeader className="bg-blue-50">
                  <CardTitle className="flex items-center space-x-2 text-blue-800">
                    <HardHat className="h-5 w-5" />
                    <span>Worker Mobile App</span>
                  </CardTitle>
                  <CardDescription>
                    Manage collection routes, track tasks, and maintain PPE compliance.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <AuthForm role="worker" onSuccess={checkUser} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="admin">
              <Card className="border-purple-200">
                <CardHeader className="bg-purple-50">
                  <CardTitle className="flex items-center space-x-2 text-purple-800">
                    <Monitor className="h-5 w-5" />
                    <span>Admin Web Dashboard</span>
                  </CardTitle>
                  <CardDescription>
                    Monitor operations, manage complaints, track worker performance, and control marketplace.
                  </CardDescription>
                </CardHeader>
                <CardContent className="p-6">
                  <AuthForm role="admin" onSuccess={checkUser} />
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    );
  }

  // Show appropriate interface based on user role
  if (userRole === 'citizen') {
    return <CitizenApp user={user} onSignOut={handleSignOut} />;
  } else if (userRole === 'worker') {
    return <WorkerApp user={user} onSignOut={handleSignOut} />;
  } else if (userRole === 'admin') {
    return <AdminDashboard user={user} onSignOut={handleSignOut} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Account Setup</CardTitle>
          <CardDescription>Please contact admin to set up your account role.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button onClick={handleSignOut} className="w-full">
            Sign Out
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}