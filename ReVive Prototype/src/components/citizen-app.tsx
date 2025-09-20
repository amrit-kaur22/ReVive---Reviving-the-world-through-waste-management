import React, { useState, useEffect } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  Home,
  Trophy,
  GraduationCap,
  Camera,
  ShoppingBag,
  Gift,
  Star,
  MapPin,
  Phone,
  LogOut,
  User,
  Award,
  Recycle
} from 'lucide-react';
import { projectId } from '../utils/supabase/info';
import { supabase } from '../utils/supabase/client';
import { TrainingModule } from './training-module';
import { ReportWaste } from './report-waste';
import { Marketplace } from './marketplace';
import { RewardsSection } from './rewards-section';

interface CitizenAppProps {
  user: any;
  onSignOut: () => void;
}

export function CitizenApp({ user, onSignOut }: CitizenAppProps) {
  const [activeTab, setActiveTab] = useState('home');
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserProfile();
  }, []);

  const fetchUserProfile = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) {
        const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-94192b22/profile`, {
          headers: {
            'Authorization': `Bearer ${session.access_token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setUserProfile(data.user);
        }
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (updates: any) => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) {
        const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-94192b22/profile`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`
          },
          body: JSON.stringify(updates)
        });
        if (response.ok) {
          const data = await response.json();
          setUserProfile(data.user);
        }
      }
    } catch (error) {
      console.error('Error updating profile:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const segregationScore = userProfile?.segregation_score || 0;
  const rewardPoints = userProfile?.reward_points || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-green-100 sticky top-0 z-50">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                <User className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="font-semibold text-gray-900">{userProfile?.name || 'User'}</h1>
                <p className="text-sm text-gray-500">Citizen</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onSignOut}
              className="text-gray-500 hover:text-gray-700"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsContent value="home" className="space-y-6">
            {/* Dashboard Cards */}
            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100 text-sm">Segregation Score</p>
                      <p className="text-2xl font-bold">{segregationScore}%</p>
                    </div>
                    <Recycle className="h-8 w-8 text-green-200" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-yellow-100 text-sm">Reward Points</p>
                      <p className="text-2xl font-bold">{rewardPoints}</p>
                    </div>
                    <Trophy className="h-8 w-8 text-yellow-200" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Progress Bar */}
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Monthly Goal Progress</CardTitle>
              </CardHeader>
              <CardContent>
                <Progress value={segregationScore} className="h-3" />
                <p className="text-sm text-gray-500 mt-2">
                  {segregationScore}% of your monthly segregation goal
                </p>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Choose an action to get started</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    variant="outline"
                    className="h-20 flex-col space-y-2 border-green-200 hover:bg-green-50"
                    onClick={() => setActiveTab('training')}
                  >
                    <GraduationCap className="h-6 w-6 text-green-600" />
                    <span className="text-sm">Training</span>
                  </Button>

                  <Button
                    variant="outline"
                    className="h-20 flex-col space-y-2 border-blue-200 hover:bg-blue-50"
                    onClick={() => setActiveTab('report')}
                  >
                    <Camera className="h-6 w-6 text-blue-600" />
                    <span className="text-sm">Report Waste</span>
                  </Button>

                  <Button
                    variant="outline"
                    className="h-20 flex-col space-y-2 border-purple-200 hover:bg-purple-50"
                    onClick={() => setActiveTab('marketplace')}
                  >
                    <ShoppingBag className="h-6 w-6 text-purple-600" />
                    <span className="text-sm">Marketplace</span>
                  </Button>

                  <Button
                    variant="outline"
                    className="h-20 flex-col space-y-2 border-orange-200 hover:bg-orange-50"
                    onClick={() => setActiveTab('rewards')}
                  >
                    <Gift className="h-6 w-6 text-orange-600" />
                    <span className="text-sm">Rewards</span>
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center space-x-3 p-2 bg-green-50 rounded-lg">
                  <Award className="h-5 w-5 text-green-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Training completed</p>
                    <p className="text-xs text-gray-500">+50 points earned</p>
                  </div>
                  <Badge variant="secondary" className="bg-green-100 text-green-700">+50</Badge>
                </div>

                <div className="flex items-center space-x-3 p-2 bg-blue-50 rounded-lg">
                  <Camera className="h-5 w-5 text-blue-600" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">Waste reported</p>
                    <p className="text-xs text-gray-500">Status: In Progress</p>
                  </div>
                  <Badge variant="outline" className="border-blue-200 text-blue-700">Pending</Badge>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="training">
            <TrainingModule userProfile={userProfile} onUpdateProfile={updateProfile} />
          </TabsContent>

          <TabsContent value="report">
            <ReportWaste />
          </TabsContent>

          <TabsContent value="marketplace">
            <Marketplace userProfile={userProfile} onUpdateProfile={updateProfile} />
          </TabsContent>

          <TabsContent value="rewards">
            <RewardsSection userProfile={userProfile} />
          </TabsContent>
        </Tabs>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
        <div className="grid grid-cols-5 h-16">
          <Button
            variant={activeTab === 'home' ? 'default' : 'ghost'}
            className="rounded-none h-full flex-col space-y-1"
            onClick={() => setActiveTab('home')}
          >
            <Home className="h-5 w-5" />
            <span className="text-xs">Home</span>
          </Button>

          <Button
            variant={activeTab === 'training' ? 'default' : 'ghost'}
            className="rounded-none h-full flex-col space-y-1"
            onClick={() => setActiveTab('training')}
          >
            <GraduationCap className="h-5 w-5" />
            <span className="text-xs">Training</span>
          </Button>

          <Button
            variant={activeTab === 'report' ? 'default' : 'ghost'}
            className="rounded-none h-full flex-col space-y-1"
            onClick={() => setActiveTab('report')}
          >
            <Camera className="h-5 w-5" />
            <span className="text-xs">Report</span>
          </Button>

          <Button
            variant={activeTab === 'marketplace' ? 'default' : 'ghost'}
            className="rounded-none h-full flex-col space-y-1"
            onClick={() => setActiveTab('marketplace')}
          >
            <ShoppingBag className="h-5 w-5" />
            <span className="text-xs">Shop</span>
          </Button>

          <Button
            variant={activeTab === 'rewards' ? 'default' : 'ghost'}
            className="rounded-none h-full flex-col space-y-1"
            onClick={() => setActiveTab('rewards')}
          >
            <Trophy className="h-5 w-5" />
            <span className="text-xs">Rewards</span>
          </Button>
        </div>
      </div>
    </div>
  );
}