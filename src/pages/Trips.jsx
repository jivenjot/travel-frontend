import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  MapPin,
  Calendar,
  Plus,
  Search,
  Filter,
  Globe,
  Lock,
  Users,
  Eye,
  Edit,
  Trash2,
  MoreVertical
} from 'lucide-react';
import { format } from 'date-fns';
import { getUserTrips, deleteTrip } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const Trips = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPrivacy, setFilterPrivacy] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    if (!authLoading) {
      if (user && user.id) {
        fetchTrips();
      } else {
        // Handle case where user is not authenticated or not loaded
        setError("Please log in to view your trips.");
        setTrips([]);
        setLoading(false);
      }
    }
  }, [user, authLoading]);

  const fetchTrips = async () => {
    try {
      setLoading(true);
      setError('');
      console.log("Fetching trips for user ID:", user.id);
      const response = await getUserTrips(user.id);
      if (response.success) {
        setTrips(response.data || []);
        console.log("Trips fetched successfully:", response.data);
      } else {
        console.warn("Failed to fetch trips:", response.message);
        setTrips([]);
        // Don't set error for empty results, just show empty state
        if (response.message && !response.message.includes('No trips found')) {
          setError(response.message);
        }
      }
    } catch (err) {
      console.error("Error fetching trips:", err);
      setError(err.message);
      setTrips([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTrip = async (tripId) => {
    if (window.confirm('Are you sure you want to delete this trip? This action cannot be undone.')) {
      try {
        const response = await deleteTrip(tripId);
        if (response.success) {
          setTrips(trips.filter(trip => trip._id !== tripId));
        } else {
          throw new Error(response.message || 'Failed to delete trip');
        }
      } catch (err) {
        setError(err.message);
      }
    }
  };

  const getPrivacyIcon = (privacy) => {
    switch (privacy) {
      case 'public':
        return <Globe className="h-4 w-4" />;
      case 'private':
        return <Lock className="h-4 w-4" />;
      case 'friends-only':
        return <Users className="h-4 w-4" />;
      default:
        return <Globe className="h-4 w-4" />;
    }
  };

  const getPrivacyColor = (privacy) => {
    switch (privacy) {
      case 'public':
        return 'bg-green-100 text-green-800';
      case 'private':
        return 'bg-red-100 text-red-800';
      case 'friends-only':
        return 'bg-blue-100 text-blue-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredAndSortedTrips = trips
    .filter(trip => {
      const matchesSearch = trip.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           trip.destination.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPrivacy = filterPrivacy === 'all' || trip.privacy === filterPrivacy;
      return matchesSearch && matchesPrivacy;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'oldest':
          return new Date(a.createdAt) - new Date(b.createdAt);
        case 'startDate':
          return new Date(a.startDate) - new Date(b.startDate);
        case 'alphabetical':
          return a.title.localeCompare(b.title);
        default:
          return 0;
      }
    });

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="text-lg text-gray-600">Loading your trips...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">My Trips</h1>
          <p className="text-gray-600 mt-2">Manage and view all your travel adventures</p>
        </div>
        <Button onClick={() => navigate('/trips/create')} className="flex items-center gap-2">
          <Plus className="h-4 w-4" />
          New Trip
        </Button>
      </div>

      {/* Filters and Search */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search trips by title or destination..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={filterPrivacy} onValueChange={setFilterPrivacy}>
                <SelectTrigger className="w-40">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Privacy</SelectItem>
                  <SelectItem value="public">Public</SelectItem>
                  <SelectItem value="private">Private</SelectItem>
                  <SelectItem value="friends-only">Friends Only</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="startDate">By Start Date</SelectItem>
                  <SelectItem value="alphabetical">Alphabetical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Trips Grid */}
      {filteredAndSortedTrips.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {trips.length === 0 ? 'No trips yet' : 'No trips match your filters'}
            </h3>
            <p className="text-gray-600 mb-4">
              {trips.length === 0 
                ? 'Start planning your first adventure!' 
                : 'Try adjusting your search or filter criteria.'
              }
            </p>
            {trips.length === 0 && (
              <Button onClick={() => navigate('/trips/create')}>
                Create Your First Trip
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAndSortedTrips.map((trip) => (
            <Card key={trip._id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <CardTitle className="text-lg line-clamp-2">{trip.title}</CardTitle>
                    <CardDescription className="flex items-center gap-1 mt-1">
                      <MapPin className="h-3 w-3" />
                      {trip.destination}
                    </CardDescription>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="sm">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onClick={() => navigate(`/trips/${trip._id}`)}>
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate(`/trips/${trip._id}/edit`)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Trip
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={() => handleDeleteTrip(trip._id)}
                        className="text-red-600"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Delete Trip
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {trip.description && (
                    <p className="text-sm text-gray-600 line-clamp-2">{trip.description}</p>
                  )}
                  
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <Calendar className="h-3 w-3" />
                    {format(new Date(trip.startDate), 'MMM d')} - {format(new Date(trip.endDate), 'MMM d, yyyy')}
                  </div>

                  <div className="flex items-center justify-between">
                    <Badge 
                      variant="secondary" 
                      className={`flex items-center gap-1 ${getPrivacyColor(trip.privacy)}`}
                    >
                      {getPrivacyIcon(trip.privacy)}
                      {trip.privacy.charAt(0).toUpperCase() + trip.privacy.slice(1).replace('-', ' ')}
                    </Badge>
                    <div className="text-xs text-gray-500">
                      {trip.entries?.length || 0} entries
                    </div>
                  </div>

                  {trip.tags && trip.tags.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {trip.tags.slice(0, 3).map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                      {trip.tags.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{trip.tags.length - 3} more
                        </Badge>
                      )}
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
};

export default Trips;

