import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { Button } from "./ui/button";
import {
  Trophy,
  Star,
  Award,
  Target,
  TrendingUp,
  Crown,
  Medal,
  Gift,
  Users,
  Recycle,
  Leaf
} from 'lucide-react';
import { projectId, publicAnonKey } from '../utils/supabase/info';

interface RewardsSectionProps {
  userProfile: any;
}

const badges = [
  {
    id: 'first-report',
    name: 'First Reporter',
    description: 'Submitted your first waste report',
    icon: Target,
    requirement: 'Submit 1 waste report',
    points: 25,
    color: 'bg-blue-100 text-blue-700 border-blue-200'
  },
  {
    id: 'training-graduate',
    name: 'Eco Scholar',
    description: 'Completed all training modules',
    icon: Award,
    requirement: 'Complete all training modules',
    points: 100,
    color: 'bg-green-100 text-green-700 border-green-200'
  },
  {
    id: 'segregation-pro',
    name: 'Segregation Pro',
    description: 'Achieved 90% segregation score',
    icon: Recycle,
    requirement: 'Maintain 90% segregation score',
    points: 150,
    color: 'bg-purple-100 text-purple-700 border-purple-200'
  },
  {
    id: 'community-helper',
    name: 'Community Helper',
    description: 'Reported 10+ waste locations',
    icon: Users,
    requirement: 'Submit 10 waste reports',
    points: 200,
    color: 'bg-orange-100 text-orange-700 border-orange-200'
  },
  {
    id: 'eco-warrior',
    name: 'Eco Warrior',
    description: 'Earned 1000+ reward points',
    icon: Crown,
    requirement: 'Earn 1000 reward points',
    points: 500,
    color: 'bg-yellow-100 text-yellow-700 border-yellow-200'
  },
  {
    id: 'sustainability-champion',
    name: 'Sustainability Champion',
    description: 'Top performer in the community',
    icon: Medal,
    requirement: 'Rank in top 3 on leaderboard',
    points: 300,
    color: 'bg-red-100 text-red-700 border-red-200'
  }
];

const achievements = [
  {
    title: 'Weekly Goal',
    description: 'Earn 100 points this week',
    current: 75,
    target: 100,
    reward: 25,
    type: 'weekly'
  },
  {
    title: 'Monthly Challenge',
    description: 'Complete 5 training modules',
    current: 2,
    target: 5,
    reward: 100,
    type: 'monthly'
  },
  {
    title: 'Streak Master',
    description: 'Report waste for 7 consecutive days',
    current: 3,
    target: 7,
    reward: 150,
    type: 'streak'
  }
];

export function RewardsSection({ userProfile }: RewardsSectionProps) {
  const [leaderboard, setLeaderboard] = useState([]);
  const [userRank, setUserRank] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-94192b22/leaderboard`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setLeaderboard(data.leaderboard || []);

        // Find user's rank
        const userPosition = data.leaderboard?.findIndex(user => user.name === userProfile?.name);
        if (userPosition !== -1) {
          setUserRank(userPosition + 1);
        }
      }
    } catch (error) {
      console.error('Error fetching leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const getUserBadges = () => {
    const userPoints = userProfile?.reward_points || 0;
    const segregationScore = userProfile?.segregation_score || 0;
    const completedModules = userProfile?.completed_training_modules?.length || 0;

    return badges.filter(badge => {
      switch (badge.id) {
        case 'first-report':
          return true; // Assume they have reported if they have any points
        case 'training-graduate':
          return completedModules >= 3; // All modules completed
        case 'segregation-pro':
          return segregationScore >= 90;
        case 'community-helper':
          return userPoints >= 500; // Approximate for 10+ reports
        case 'eco-warrior':
          return userPoints >= 1000;
        case 'sustainability-champion':
          return userRank && userRank <= 3;
        default:
          return false;
      }
    });
  };

  const getNextBadge = () => {
    const earnedBadges = getUserBadges();
    const earnedIds = earnedBadges.map(b => b.id);
    return badges.find(badge => !earnedIds.includes(badge.id));
  };

  const earnedBadges = getUserBadges();
  const nextBadge = getNextBadge();

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Rewards & Achievements</h2>
        <p className="text-gray-600">Track your progress and compete with your community</p>
      </div>

      {/* Points Summary */}
      <Card className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold mb-1">Total Reward Points</h3>
              <p className="text-3xl font-bold">{userProfile?.reward_points || 0}</p>
              <p className="text-sm opacity-90">Earn points by completing activities</p>
            </div>
            <div className="text-right">
              <Trophy className="h-12 w-12 opacity-80 mb-2" />
              {userRank && (
                <Badge className="bg-white/20 text-white border-white/30">
                  Rank #{userRank}
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Earned Badges */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Award className="h-5 w-5 text-yellow-600" />
            <span>Your Badges ({earnedBadges.length})</span>
          </CardTitle>
          <CardDescription>
            Achievements you've unlocked through your eco-friendly actions
          </CardDescription>
        </CardHeader>
        <CardContent>
          {earnedBadges.length === 0 ? (
            <div className="text-center py-8">
              <Medal className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No badges earned yet</p>
              <p className="text-sm text-gray-400">Complete activities to earn your first badge!</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {earnedBadges.map((badge) => {
                const Icon = badge.icon;
                return (
                  <div key={badge.id} className={`p-4 rounded-lg border ${badge.color}`}>
                    <div className="flex items-center space-x-3">
                      <Icon className="h-6 w-6" />
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm">{badge.name}</p>
                        <p className="text-xs opacity-75 truncate">{badge.description}</p>
                        <Badge variant="outline" className="text-xs mt-1">
                          +{badge.points} pts
                        </Badge>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Next Badge Goal */}
      {nextBadge && (
        <Card className="border-dashed border-2 border-gray-300">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-gray-600">
              <Target className="h-5 w-5" />
              <span>Next Achievement</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-gray-100 rounded-full">
                <nextBadge.icon className="h-6 w-6 text-gray-600" />
              </div>
              <div className="flex-1">
                <h4 className="font-medium">{nextBadge.name}</h4>
                <p className="text-sm text-gray-600 mb-2">{nextBadge.description}</p>
                <p className="text-xs text-gray-500">{nextBadge.requirement}</p>
                <Badge variant="outline" className="text-xs mt-1">
                  Reward: +{nextBadge.points} pts
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Current Challenges */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5 text-blue-600" />
            <span>Active Challenges</span>
          </CardTitle>
          <CardDescription>
            Complete these challenges to earn bonus points
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {achievements.map((achievement, index) => (
            <div key={index} className="p-4 border rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">{achievement.title}</h4>
                <Badge variant="outline" className="text-xs">
                  +{achievement.reward} pts
                </Badge>
              </div>
              <p className="text-sm text-gray-600 mb-3">{achievement.description}</p>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Progress</span>
                  <span>{achievement.current}/{achievement.target}</span>
                </div>
                <Progress value={(achievement.current / achievement.target) * 100} className="h-2" />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Community Leaderboard */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Crown className="h-5 w-5 text-yellow-600" />
            <span>Community Leaderboard</span>
          </CardTitle>
          <CardDescription>
            See how you rank against other community members
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-4">
              <div className="w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto"></div>
            </div>
          ) : leaderboard.length === 0 ? (
            <div className="text-center py-8">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No leaderboard data available</p>
            </div>
          ) : (
            <div className="space-y-3">
              {leaderboard.slice(0, 10).map((user, index) => (
                <div
                  key={index}
                  className={`flex items-center space-x-3 p-3 rounded-lg ${
                    user.name === userProfile?.name ? 'bg-green-50 border border-green-200' : 'bg-gray-50'
                  }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    index === 0 ? 'bg-yellow-100 text-yellow-700' :
                    index === 1 ? 'bg-gray-100 text-gray-700' :
                    index === 2 ? 'bg-orange-100 text-orange-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <p className={`font-medium ${user.name === userProfile?.name ? 'text-green-800' : ''}`}>
                      {user.name} {user.name === userProfile?.name && '(You)'}
                    </p>
                    <p className="text-sm text-gray-500">
                      {user.segregation_score}% segregation score
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-green-600">{user.reward_points}</p>
                    <p className="text-xs text-gray-500">points</p>
                  </div>
                  {index < 3 && (
                    <div className="flex-shrink-0">
                      {index === 0 && <Crown className="h-5 w-5 text-yellow-600" />}
                      {index === 1 && <Medal className="h-5 w-5 text-gray-600" />}
                      {index === 2 && <Award className="h-5 w-5 text-orange-600" />}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Points Earning Guide */}
      <Card className="bg-blue-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-blue-800">
            <Gift className="h-5 w-5" />
            <span>How to Earn Points</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Complete training: <strong>50 pts</strong></span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Report waste: <strong>25 pts</strong></span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Proper segregation: <strong>10 pts/day</strong></span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Earn badges: <strong>25-500 pts</strong></span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}