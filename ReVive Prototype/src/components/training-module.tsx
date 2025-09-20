import React, { useState, useEffect } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Progress } from "./ui/progress";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Label } from "./ui/label";
import { Alert, AlertDescription } from "./ui/alert";
import {
  PlayCircle,
  CheckCircle,
  Award,
  BookOpen,
  Clock,
  Star,
  ArrowRight,
  Trophy
} from 'lucide-react';
import { projectId } from '../utils/supabase/info';
import { supabase } from '../utils/supabase/client';

interface TrainingModuleProps {
  userProfile: any;
  onUpdateProfile: (updates: any) => void;
}

const trainingModules = [
  {
    id: 'waste-segregation',
    title: 'Waste Segregation Basics',
    description: 'Learn the fundamentals of proper waste segregation',
    duration: '15 minutes',
    difficulty: 'Beginner',
    points: 50,
    content: [
      {
        type: 'text',
        content: 'Waste segregation is the process of separating different types of waste materials at the source to enable proper recycling and disposal.'
      },
      {
        type: 'text',
        content: 'There are three main categories of waste: Biodegradable (wet waste), Non-biodegradable (dry waste), and Hazardous waste.'
      },
      {
        type: 'text',
        content: 'Biodegradable waste includes food scraps, vegetable peels, and garden waste. These can be composted.'
      },
      {
        type: 'text',
        content: 'Non-biodegradable waste includes plastic, glass, metal, and paper. These should be clean and dry for recycling.'
      },
      {
        type: 'text',
        content: 'Hazardous waste includes batteries, electronic waste, and chemicals. These require special disposal methods.'
      }
    ],
    quiz: [
      {
        question: 'Which type of waste can be composted?',
        options: ['Plastic bottles', 'Food scraps', 'Batteries', 'Glass jars'],
        correct: 1
      },
      {
        question: 'What should you do with plastic containers before recycling?',
        options: ['Leave them as is', 'Clean and dry them', 'Break them into pieces', 'Mix with other waste'],
        correct: 1
      },
      {
        question: 'How should batteries be disposed of?',
        options: ['Regular trash', 'Compost bin', 'Special hazardous waste disposal', 'Recycling bin'],
        correct: 2
      }
    ]
  },
  {
    id: 'composting',
    title: 'Home Composting',
    description: 'Turn your kitchen waste into nutrient-rich compost',
    duration: '20 minutes',
    difficulty: 'Intermediate',
    points: 75,
    content: [
      {
        type: 'text',
        content: 'Composting is a natural process that transforms organic waste into valuable fertilizer for plants.'
      },
      {
        type: 'text',
        content: 'You need a mix of green materials (nitrogen-rich) and brown materials (carbon-rich) for successful composting.'
      },
      {
        type: 'text',
        content: 'Green materials include fruit and vegetable scraps, coffee grounds, and fresh grass clippings.'
      },
      {
        type: 'text',
        content: 'Brown materials include dry leaves, newspaper, cardboard, and twigs.'
      },
      {
        type: 'text',
        content: 'Maintain proper moisture (like a wrung-out sponge) and turn the compost regularly for best results.'
      }
    ],
    quiz: [
      {
        question: 'What is the ideal carbon to nitrogen ratio for composting?',
        options: ['1:1', '2:1', '3:1', '4:1'],
        correct: 2
      },
      {
        question: 'Which of these is considered a "brown" material?',
        options: ['Banana peels', 'Coffee grounds', 'Dry leaves', 'Grass clippings'],
        correct: 2
      },
      {
        question: 'How often should you turn your compost?',
        options: ['Daily', 'Weekly', 'Monthly', 'Never'],
        correct: 1
      }
    ]
  },
  {
    id: 'plastic-reuse',
    title: 'Creative Plastic Reuse',
    description: 'Innovative ways to reuse plastic containers and materials',
    duration: '18 minutes',
    difficulty: 'Beginner',
    points: 60,
    content: [
      {
        type: 'text',
        content: 'Before recycling plastic, consider reusing it to extend its life and reduce waste.'
      },
      {
        type: 'text',
        content: 'Plastic containers can be transformed into planters, storage solutions, and craft materials.'
      },
      {
        type: 'text',
        content: 'Large plastic bottles make excellent self-watering planters for herbs and small vegetables.'
      },
      {
        type: 'text',
        content: 'Plastic bags can be reused for shopping, storage, or even crocheted into durable items.'
      },
      {
        type: 'text',
        content: 'Always clean plastic items thoroughly before reusing to ensure hygiene and safety.'
      }
    ],
    quiz: [
      {
        question: 'What should you do before reusing plastic containers?',
        options: ['Paint them', 'Clean them thoroughly', 'Heat them', 'Nothing special'],
        correct: 1
      },
      {
        question: 'Which plastic reuse idea helps with gardening?',
        options: ['Storage boxes', 'Self-watering planters', 'Decorative items', 'Shopping bags'],
        correct: 1
      },
      {
        question: 'What is the main benefit of reusing plastic?',
        options: ['Saves money only', 'Extends material life', 'Changes color', 'Makes it stronger'],
        correct: 1
      }
    ]
  }
];

export function TrainingModule({ userProfile, onUpdateProfile }: TrainingModuleProps) {
  const [selectedModule, setSelectedModule] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [completedModules, setCompletedModules] = useState(new Set());

  useEffect(() => {
    // Load completed modules from user profile
    if (userProfile?.completed_training_modules) {
      setCompletedModules(new Set(userProfile.completed_training_modules));
    }
  }, [userProfile]);

  const handleModuleSelect = (module) => {
    setSelectedModule(module);
    setCurrentStep(0);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);
  };

  const handleNextStep = () => {
    if (selectedModule && currentStep < selectedModule.content.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // Move to quiz
      setCurrentStep(selectedModule.content.length);
    }
  };

  const handlePrevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleQuizAnswer = (questionIndex, answerIndex) => {
    setQuizAnswers(prev => ({
      ...prev,
      [questionIndex]: answerIndex
    }));
  };

  const submitQuiz = async () => {
    const module = selectedModule;
    let score = 0;

    module.quiz.forEach((question, index) => {
      if (quizAnswers[index] === question.correct) {
        score++;
      }
    });

    const percentage = Math.round((score / module.quiz.length) * 100);
    setQuizScore(percentage);
    setQuizSubmitted(true);

    // Update progress on server
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) {
        await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-94192b22/training/progress`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`
          },
          body: JSON.stringify({
            module_id: module.id,
            completed: percentage >= 80,
            quiz_score: percentage
          })
        });

        // If passed, mark as completed and update profile
        if (percentage >= 80) {
          const newCompletedModules = [...Array.from(completedModules), module.id];
          setCompletedModules(new Set(newCompletedModules));

          // Update local profile
          onUpdateProfile({
            completed_training_modules: newCompletedModules,
            reward_points: (userProfile?.reward_points || 0) + module.points
          });
        }
      }
    } catch (error) {
      console.error('Error submitting quiz:', error);
    }
  };

  const resetModule = () => {
    setSelectedModule(null);
    setCurrentStep(0);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(0);
  };

  if (!selectedModule) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-green-800 mb-2">Training Modules</h2>
          <p className="text-gray-600">Learn sustainable ReVive practices</p>
        </div>

        <div className="grid gap-4">
          {trainingModules.map((module) => {
            const isCompleted = completedModules.has(module.id);

            return (
              <Card
                key={module.id}
                className={`cursor-pointer transition-all ${
                  isCompleted ? 'border-green-200 bg-green-50' : 'hover:shadow-md'
                }`}
                onClick={() => handleModuleSelect(module)}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="flex items-center space-x-2">
                        {isCompleted ? (
                          <CheckCircle className="h-5 w-5 text-green-600" />
                        ) : (
                          <PlayCircle className="h-5 w-5 text-blue-600" />
                        )}
                        <span>{module.title}</span>
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {module.description}
                      </CardDescription>
                    </div>
                    <div className="flex flex-col items-end space-y-1">
                      <Badge variant={module.difficulty === 'Beginner' ? 'secondary' : 'outline'}>
                        {module.difficulty}
                      </Badge>
                      {isCompleted && (
                        <Badge className="bg-green-100 text-green-700">
                          <Trophy className="h-3 w-3 mr-1" />
                          Completed
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-1">
                        <Clock className="h-4 w-4" />
                        <span>{module.duration}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4" />
                        <span>{module.points} points</span>
                      </div>
                    </div>
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Progress Summary */}
        <Card className="bg-gradient-to-r from-green-500 to-blue-500 text-white">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Award className="h-5 w-5" />
              <span>Training Progress</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Modules Completed</span>
                  <span>{completedModules.size}/{trainingModules.length}</span>
                </div>
                <Progress
                  value={(completedModules.size / trainingModules.length) * 100}
                  className="h-2 bg-white/20"
                />
              </div>
              <div className="text-sm opacity-90">
                Total Points Earned: {completedModules.size * 50} points
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Training module content view
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="ghost" onClick={resetModule}>
          ← Back to Modules
        </Button>
        <Badge variant="outline">
          {selectedModule.difficulty}
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{selectedModule.title}</CardTitle>
          <CardDescription>{selectedModule.description}</CardDescription>
          <Progress
            value={((currentStep + 1) / (selectedModule.content.length + 1)) * 100}
            className="mt-2"
          />
        </CardHeader>
        <CardContent>
          {currentStep < selectedModule.content.length ? (
            // Content step
            <div className="space-y-6">
              <div className="text-center text-sm text-gray-500">
                Step {currentStep + 1} of {selectedModule.content.length}
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                <div className="flex items-start space-x-3">
                  <BookOpen className="h-6 w-6 text-blue-600 mt-1 flex-shrink-0" />
                  <p className="text-gray-700 leading-relaxed">
                    {selectedModule.content[currentStep].content}
                  </p>
                </div>
              </div>

              <div className="flex justify-between">
                <Button
                  variant="outline"
                  onClick={handlePrevStep}
                  disabled={currentStep === 0}
                >
                  Previous
                </Button>
                <Button onClick={handleNextStep}>
                  {currentStep === selectedModule.content.length - 1 ? 'Take Quiz' : 'Next'}
                </Button>
              </div>
            </div>
          ) : (
            // Quiz step
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-lg font-semibold mb-2">Knowledge Check</h3>
                <p className="text-gray-600">Test your understanding with this quick quiz</p>
              </div>

              {!quizSubmitted ? (
                <div className="space-y-6">
                  {selectedModule.quiz.map((question, questionIndex) => (
                    <Card key={questionIndex} className="border-blue-200">
                      <CardHeader>
                        <CardTitle className="text-base">
                          Question {questionIndex + 1}: {question.question}
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <RadioGroup
                          value={quizAnswers[questionIndex]?.toString() || ''}
                          onValueChange={(value) => handleQuizAnswer(questionIndex, parseInt(value))}
                        >
                          {question.options.map((option, optionIndex) => (
                            <div key={optionIndex} className="flex items-center space-x-2">
                              <RadioGroupItem
                                value={optionIndex.toString()}
                                id={`q${questionIndex}_o${optionIndex}`}
                              />
                              <Label htmlFor={`q${questionIndex}_o${optionIndex}`}>
                                {option}
                              </Label>
                            </div>
                          ))}
                        </RadioGroup>
                      </CardContent>
                    </Card>
                  ))}

                  <div className="flex justify-between">
                    <Button variant="outline" onClick={handlePrevStep}>
                      Back to Content
                    </Button>
                    <Button
                      onClick={submitQuiz}
                      disabled={Object.keys(quizAnswers).length !== selectedModule.quiz.length}
                    >
                      Submit Quiz
                    </Button>
                  </div>
                </div>
              ) : (
                // Quiz results
                <div className="text-center space-y-6">
                  <div className={`p-6 rounded-lg ${quizScore >= 80 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
                    <div className="flex items-center justify-center mb-4">
                      {quizScore >= 80 ? (
                        <Trophy className="h-12 w-12 text-green-600" />
                      ) : (
                        <div className="h-12 w-12 bg-red-100 rounded-full flex items-center justify-center">
                          <span className="text-red-600 text-xl">✕</span>
                        </div>
                      )}
                    </div>

                    <h3 className={`text-2xl font-bold mb-2 ${quizScore >= 80 ? 'text-green-800' : 'text-red-800'}`}>
                      {quizScore}% Score
                    </h3>

                    {quizScore >= 80 ? (
                      <div>
                        <p className="text-green-700 mb-2">Congratulations! You passed the quiz.</p>
                        <p className="text-sm text-green-600">
                          You've earned {selectedModule.points} reward points!
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-red-700 mb-2">You need 80% to pass. Please review and try again.</p>
                        <p className="text-sm text-red-600">
                          Score needed: 80% | Your score: {quizScore}%
                        </p>
                      </div>
                    )}
                  </div>

                  <Button onClick={resetModule} className="w-full">
                    {quizScore >= 80 ? 'Continue Training' : 'Try Again'}
                  </Button>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}