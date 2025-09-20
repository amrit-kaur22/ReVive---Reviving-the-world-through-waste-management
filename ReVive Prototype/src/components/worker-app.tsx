import React, { useState, useEffect } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Checkbox } from "./ui/checkbox";
import { Progress } from "./ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import {
  Home,
  Map,
  CheckSquare,
  HardHat,
  Navigation,
  MapPin,
  Clock,
  User,
  LogOut,
  AlertTriangle,
  Shield,
  Truck,
  CheckCircle,
  XCircle
} from 'lucide-react';

interface WorkerAppProps {
  user: any;
  onSignOut: () => void;
}

const mockRoutes = [
  {
    id: 'route-001',
    name: 'Zone A - Residential',
    points: [
      { id: 'p1', name: 'Green Valley Apartments', address: '123 Green St', collected: true, lat: 12.9716, lng: 77.5946 },
      { id: 'p2', name: 'Sunrise Complex', address: '456 Sun Ave', collected: true, lat: 12.9730, lng: 77.5960 },
      { id: 'p3', name: 'Oak Tree Society', address: '789 Oak Rd', collected: false, lat: 12.9750, lng: 77.5980 },
      { id: 'p4', name: 'Pine Grove Homes', address: '321 Pine St', collected: false, lat: 12.9770, lng: 77.6000 }
    ],
    estimatedTime: '3 hours',
    distance: '12 km'
  },
  {
    id: 'route-002',
    name: 'Zone B - Commercial',
    points: [
      { id: 'p5', name: 'Business Plaza', address: '555 Commerce St', collected: false, lat: 12.9800, lng: 77.6020 },
      { id: 'p6', name: 'Tech Park', address: '777 Tech Ave', collected: false, lat: 12.9820, lng: 77.6040 },
      { id: 'p7', name: 'Shopping Complex', address: '999 Mall Rd', collected: false, lat: 12.9840, lng: 77.6060 }
    ],
    estimatedTime: '2 hours',
    distance: '8 km'
  }
];

const ppeItems = [
  { id: 'helmet', name: 'Safety Helmet', required: true },
  { id: 'gloves', name: 'Work Gloves', required: true },
  { id: 'mask', name: 'Face Mask', required: true },
  { id: 'boots', name: 'Safety Boots', required: true },
  { id: 'vest', name: 'Reflective Vest', required: true },
  { id: 'goggles', name: 'Safety Goggles', required: false }
];

const trainingModules = [
  {
    id: 'ppe-basics',
    title: 'PPE Usage Guidelines',
    description: 'Essential safety equipment for waste collection workers',
    completed: true,
    content: [
      'Always wear your safety helmet to protect from falling objects',
      'Use work gloves to prevent cuts and contamination',
      'Face masks are mandatory to avoid inhaling harmful particles',
      'Safety boots protect your feet from sharp objects and spills',
      'Reflective vests ensure visibility during early morning collections'
    ]
  },
  {
    id: 'safety-procedures',
    title: 'Safety Procedures',
    description: 'Standard operating procedures for safe waste collection',
    completed: false,
    content: [
      'Always inspect collection vehicle before starting route',
      'Follow proper lifting techniques to avoid back injury',
      'Never handle hazardous waste without special equipment',
      'Report any injuries or incidents immediately',
      'Maintain safe distance from traffic during roadside collection'
    ]
  }
];

export function WorkerApp({ user, onSignOut }: WorkerAppProps) {
  const [activeTab, setActiveTab] = useState('home');
  const [routes, setRoutes] = useState(mockRoutes);
  const [ppeChecklist, setPpeChecklist] = useState({});
  const [todaysPpeSubmitted, setTodaysPpeSubmitted] = useState(false);

  useEffect(() => {
    // Check if PPE checklist was already submitted today
    const today = new Date().toDateString();
    const submitted = localStorage.getItem(`ppe-submitted-${today}`);
    setTodaysPpeSubmitted(!!submitted);
  }, []);

  const toggleCollectionPoint = (routeId, pointId) => {
    setRoutes(prev => prev.map(route =>
      route.id === routeId
        ? {
            ...route,
            points: route.points.map(point =>
              point.id === pointId
                ? { ...point, collected: !point.collected }
                : point
            )
          }
        : route
    ));
  };

  const getRouteCompletion = (route) => {
    const completed = route.points.filter(p => p.collected).length;
    return Math.round((completed / route.points.length) * 100);
  };

  const getTotalCompletion = () => {
    const allPoints = routes.flatMap(route => route.points);
    const completedPoints = allPoints.filter(p => p.collected).length;
    return Math.round((completedPoints / allPoints.length) * 100);
  };

  const handlePpeItemChange = (itemId, checked) => {
    setPpeChecklist(prev => ({ ...prev, [itemId]: checked }));
  };

  const submitPpeChecklist = () => {
    const today = new Date().toDateString();
    localStorage.setItem(`ppe-submitted-${today}`, 'true');
    localStorage.setItem(`ppe-checklist-${today}`, JSON.stringify(ppeChecklist));
    setTodaysPpeSubmitted(true);
  };

  const getPpeCompliance = () => {
    const requiredItems = ppeItems.filter(item => item.required);
    const checkedRequired = requiredItems.filter(item => ppeChecklist[item.id]).length;
    return Math.round((checkedRequired / requiredItems.length) * 100);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50 pb-20">
      {/* Header */}
      <div className="bg-white shadow-sm border-b border-blue-100 sticky top-0 z-50">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                <HardHat className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="font-semibold text-gray-900">{user?.user_metadata?.name || 'Worker'}</h1>
                <p className="text-sm text-gray-500">Waste Collection Worker</p>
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
            {/* Dashboard Stats */}
            <div className="grid grid-cols-2 gap-4">
              <Card className="bg-gradient-to-r from-blue-500 to-blue-600 text-white">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 text-sm">Route Progress</p>
                      <p className="text-2xl font-bold">{getTotalCompletion()}%</p>
                    </div>
                    <Truck className="h-8 w-8 text-blue-200" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100 text-sm">PPE Compliance</p>
                      <p className="text-2xl font-bold">{todaysPpeSubmitted ? '100' : getPpeCompliance()}%</p>
                    </div>
                    <Shield className="h-8 w-8 text-green-200" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Today's Tasks</CardTitle>
                <CardDescription>Complete your daily activities</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className={`flex items-center space-x-3 p-3 rounded-lg ${
                    todaysPpeSubmitted ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'
                  }`}>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      todaysPpeSubmitted ? 'bg-green-100' : 'bg-yellow-100'
                    }`}>
                      {todaysPpeSubmitted ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : (
                        <HardHat className="h-5 w-5 text-yellow-600" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">PPE Safety Checklist</p>
                      <p className="text-sm text-gray-500">
                        {todaysPpeSubmitted ? 'Completed for today' : 'Submit your daily PPE check'}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant={todaysPpeSubmitted ? "outline" : "default"}
                      onClick={() => setActiveTab('ppe')}
                      disabled={todaysPpeSubmitted}
                    >
                      {todaysPpeSubmitted ? 'Done' : 'Check'}
                    </Button>
                  </div>

                  <div className="flex items-center space-x-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                      <Map className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">Collection Routes</p>
                      <p className="text-sm text-gray-500">
                        {getTotalCompletion()}% of collection points completed
                      </p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => setActiveTab('routes')}
                    >
                      View Routes
                    </Button>
                  </div>

                  <div className="flex items-center space-x-3 p-3 bg-purple-50 border border-purple-200 rounded-lg">
                    <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                      <HardHat className="h-5 w-5 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <p className="font-medium">Safety Training</p>
                      <p className="text-sm text-gray-500">
                        Review safety procedures and guidelines
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setActiveTab('training')}
                    >
                      Learn
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Route Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Today's Routes</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {routes.map((route) => (
                  <div key={route.id} className="p-3 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{route.name}</h4>
                      <Badge variant={getRouteCompletion(route) === 100 ? "default" : "outline"}>
                        {getRouteCompletion(route)}%
                      </Badge>
                    </div>
                    <Progress value={getRouteCompletion(route)} className="h-2 mb-2" />
                    <div className="flex items-center space-x-4 text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4" />
                        <span>{route.estimatedTime}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Navigation className="h-4 w-4" />
                        <span>{route.distance}</span>
                      </div>
                      <span>{route.points.filter(p => p.collected).length}/{route.points.length} collected</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="routes" className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Collection Routes</h2>

            {routes.map((route) => (
              <Card key={route.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>{route.name}</CardTitle>
                      <CardDescription>
                        {route.estimatedTime} • {route.distance} • {route.points.length} stops
                      </CardDescription>
                    </div>
                    <Badge variant={getRouteCompletion(route) === 100 ? "default" : "outline"}>
                      {getRouteCompletion(route)}% Complete
                    </Badge>
                  </div>
                  <Progress value={getRouteCompletion(route)} className="mt-2" />
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {route.points.map((point, index) => (
                      <div key={point.id} className={`flex items-center space-x-3 p-3 border rounded-lg ${
                        point.collected ? 'bg-green-50 border-green-200' : 'bg-gray-50'
                      }`}>
                        <div className="flex items-center space-x-2">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${
                            point.collected ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'
                          }`}>
                            {index + 1}
                          </div>
                          <MapPin className={`h-4 w-4 ${point.collected ? 'text-green-600' : 'text-gray-400'}`} />
                        </div>

                        <div className="flex-1">
                          <p className="font-medium">{point.name}</p>
                          <p className="text-sm text-gray-500">{point.address}</p>
                        </div>

                        <Button
                          size="sm"
                          variant={point.collected ? "outline" : "default"}
                          onClick={() => toggleCollectionPoint(route.id, point.id)}
                        >
                          {point.collected ? (
                            <>
                              <CheckCircle className="h-4 w-4 mr-1" />
                              Collected
                            </>
                          ) : (
                            'Mark Collected'
                          )}
                        </Button>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="ppe" className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900">PPE Safety Checklist</h2>
              {todaysPpeSubmitted && (
                <Badge className="bg-green-100 text-green-700">
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Submitted Today
                </Badge>
              )}
            </div>

            <Card className="bg-yellow-50 border-yellow-200">
              <CardContent className="p-4">
                <div className="flex items-center space-x-3">
                  <AlertTriangle className="h-6 w-6 text-yellow-600" />
                  <div>
                    <h3 className="font-medium text-yellow-800">Safety First!</h3>
                    <p className="text-sm text-yellow-700">
                      Complete your daily PPE checklist before starting work. Your safety is our priority.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Personal Protective Equipment</CardTitle>
                <CardDescription>
                  Confirm you have all required safety equipment before starting your shift
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {ppeItems.map((item) => (
                    <div key={item.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                      <Checkbox
                        id={item.id}
                        checked={ppeChecklist[item.id] || false}
                        onCheckedChange={(checked) => handlePpeItemChange(item.id, checked)}
                        disabled={todaysPpeSubmitted}
                      />
                      <div className="flex-1">
                        <label htmlFor={item.id} className="font-medium cursor-pointer">
                          {item.name}
                        </label>
                        {item.required && (
                          <Badge variant="outline" className="ml-2 text-xs border-red-200 text-red-700">
                            Required
                          </Badge>
                        )}
                      </div>
                      {ppeChecklist[item.id] ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : item.required ? (
                        <XCircle className="h-5 w-5 text-red-600" />
                      ) : (
                        <div className="w-5 h-5" />
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium">Compliance Score</span>
                    <span className="text-lg font-bold text-blue-600">{getPpeCompliance()}%</span>
                  </div>
                  <Progress value={getPpeCompliance()} className="h-2" />
                </div>

                {!todaysPpeSubmitted && (
                  <Button
                    onClick={submitPpeChecklist}
                    disabled={getPpeCompliance() < 100}
                    className="w-full mt-4"
                  >
                    {getPpeCompliance() < 100
                      ? 'Complete all required items to submit'
                      : 'Submit PPE Checklist'
                    }
                  </Button>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="training" className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900">Safety Training</h2>

            {trainingModules.map((module) => (
              <Card key={module.id} className={module.completed ? 'border-green-200 bg-green-50' : ''}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center space-x-2">
                        <HardHat className={`h-5 w-5 ${module.completed ? 'text-green-600' : 'text-blue-600'}`} />
                        <span>{module.title}</span>
                      </CardTitle>
                      <CardDescription>{module.description}</CardDescription>
                    </div>
                    {module.completed && (
                      <Badge className="bg-green-100 text-green-700">
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Completed
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {module.content.map((item, index) => (
                      <div key={index} className="flex items-start space-x-3">
                        <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0"></div>
                        <p className="text-sm text-gray-700">{item}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-50">
        <div className="grid grid-cols-4 h-16">
          <Button
            variant={activeTab === 'home' ? 'default' : 'ghost'}
            className="rounded-none h-full flex-col space-y-1"
            onClick={() => setActiveTab('home')}
          >
            <Home className="h-5 w-5" />
            <span className="text-xs">Home</span>
          </Button>

          <Button
            variant={activeTab === 'routes' ? 'default' : 'ghost'}
            className="rounded-none h-full flex-col space-y-1"
            onClick={() => setActiveTab('routes')}
          >
            <Map className="h-5 w-5" />
            <span className="text-xs">Routes</span>
          </Button>

          <Button
            variant={activeTab === 'ppe' ? 'default' : 'ghost'}
            className="rounded-none h-full flex-col space-y-1"
            onClick={() => setActiveTab('ppe')}
          >
            <Shield className="h-5 w-5" />
            <span className="text-xs">PPE Check</span>
          </Button>

          <Button
            variant={activeTab === 'training' ? 'default' : 'ghost'}
            className="rounded-none h-full flex-col space-y-1"
            onClick={() => setActiveTab('training')}
          >
            <HardHat className="h-5 w-5" />
            <span className="text-xs">Training</span>
          </Button>
        </div>
      </div>
    </div>
  );
}