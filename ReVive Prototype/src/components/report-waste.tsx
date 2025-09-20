import React, { useState, useEffect } from 'react';
import { Button } from "./ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Textarea } from "./ui/textarea";
import { Label } from "./ui/label";
import { Alert, AlertDescription } from "./ui/alert";
import {
  Camera,
  MapPin,
  Upload,
  AlertCircle,
  CheckCircle,
  Clock,
  Navigation,
  Image as ImageIcon
} from 'lucide-react';
import { projectId } from '../utils/supabase/info';
import { supabase } from '../utils/supabase/client';

export function ReportWaste() {
  const [complaints, setComplaints] = useState([]);
  const [showReportForm, setShowReportForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [formData, setFormData] = useState({
    photo: '',
    location: '',
    description: ''
  });

  useEffect(() => {
    fetchComplaints();
    getCurrentLocation();
  }, []);

  const fetchComplaints = async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) {
        const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-94192b22/complaints`, {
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
    }
  };

  const getCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setFormData(prev => ({
            ...prev,
            location: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`
          }));
        },
        (error) => {
          console.error('Error getting location:', error.message);
          let errorMessage = 'Location not available';
          switch(error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Location access denied by user';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Location information unavailable';
              break;
            case error.TIMEOUT:
              errorMessage = 'Location request timed out';
              break;
            default:
              errorMessage = `Location error: ${error.message}`;
              break;
          }
          setFormData(prev => ({
            ...prev,
            location: errorMessage
          }));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
    } else {
      setFormData(prev => ({
        ...prev,
        location: 'Geolocation not supported by this browser'
      }));
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setFormData(prev => ({ ...prev, photo: e.target.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.access_token) {
        const response = await fetch(`https://${projectId}.supabase.co/functions/v1/make-server-94192b22/complaints`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${session.access_token}`
          },
          body: JSON.stringify(formData)
        });

        if (response.ok) {
          setSubmitSuccess(true);
          setFormData({ photo: '', location: '', description: '' });
          getCurrentLocation(); // Reset location
          fetchComplaints(); // Refresh complaints list
          setTimeout(() => {
            setSubmitSuccess(false);
            setShowReportForm(false);
          }, 3000);
        }
      }
    } catch (error) {
      console.error('Error submitting complaint:', error);
    } finally {
      setLoading(false);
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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (showReportForm) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Report Waste</h2>
          <Button variant="ghost" onClick={() => setShowReportForm(false)}>
            Cancel
          </Button>
        </div>

        {submitSuccess && (
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-700">
              Your waste report has been submitted successfully! We'll track the cleanup progress.
            </AlertDescription>
          </Alert>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Camera className="h-5 w-5 text-blue-600" />
                <span>Photo Evidence</span>
              </CardTitle>
              <CardDescription>
                Take a clear photo of the waste accumulation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Label htmlFor="photo">Upload Photo</Label>
                <div className="flex items-center space-x-4">
                  <input
                    id="photo"
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('photo').click()}
                    className="flex items-center space-x-2"
                  >
                    <Upload className="h-4 w-4" />
                    <span>Choose Photo</span>
                  </Button>

                  {formData.photo && (
                    <div className="flex items-center space-x-2 text-green-600">
                      <ImageIcon className="h-4 w-4" />
                      <span className="text-sm">Photo uploaded</span>
                    </div>
                  )}
                </div>

                {formData.photo && (
                  <div className="mt-4">
                    <img
                      src={formData.photo}
                      alt="Waste report"
                      className="w-full max-w-sm h-48 object-cover rounded-lg border"
                    />
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-red-600" />
                <span>Location</span>
              </CardTitle>
              <CardDescription>
                Auto-detected GPS coordinates
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-2">
                    <Navigation className="h-4 w-4 text-gray-500" />
                    <span className="text-sm text-gray-600">
                      {formData.location || 'Getting location...'}
                    </span>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={getCurrentLocation}
                  className="flex items-center space-x-2"
                >
                  <MapPin className="h-4 w-4" />
                  <span>Refresh Location</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Description</CardTitle>
              <CardDescription>
                Provide additional details about the waste situation
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Describe the type and amount of waste, accessibility, and any other relevant details..."
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={4}
                required
              />
            </CardContent>
          </Card>

          <div className="flex space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setShowReportForm(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading || !formData.photo || !formData.description}
              className="flex-1"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Submitting...
                </>
              ) : (
                'Submit Report'
              )}
            </Button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Waste Reports</h2>
        <Button onClick={() => setShowReportForm(true)} className="flex items-center space-x-2">
          <Camera className="h-4 w-4" />
          <span>New Report</span>
        </Button>
      </div>

      <Card className="bg-gradient-to-r from-blue-500 to-green-500 text-white">
        <CardContent className="p-6">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-white/20 rounded-full">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-semibold">Help Keep Your Community Clean</h3>
              <p className="text-sm opacity-90">
                Report waste accumulation and track cleanup progress in real-time
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {complaints.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Camera className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Reports Yet</h3>
            <p className="text-gray-500 mb-4">
              Start by reporting waste in your area to help keep the community clean.
            </p>
            <Button onClick={() => setShowReportForm(true)}>
              Create First Report
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          <h3 className="font-semibold text-gray-900">Your Reports ({complaints.length})</h3>

          {complaints.map((complaint) => (
            <Card key={complaint.id} className="border-l-4 border-l-blue-500">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-base">
                      Waste Report #{complaint.id.split(':')[1]}
                    </CardTitle>
                    <CardDescription>
                      Reported on {formatDate(complaint.created_at)}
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
                <div className="space-y-3">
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

                  {complaint.status === 'resolved' && (
                    <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg">
                      <div className="flex items-center space-x-2">
                        <CheckCircle className="h-4 w-4 text-green-600" />
                        <span className="text-sm font-medium text-green-800">
                          Cleanup completed successfully!
                        </span>
                      </div>
                    </div>
                  )}

                  {complaint.assigned_worker && (
                    <div className="text-xs text-gray-500">
                      Assigned to: Worker {complaint.assigned_worker}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}