import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MapPin, Calendar, Users, Globe, Lock, Heart, MessageCircle, Camera, Edit } from 'lucide-react';
import { getUserProfile, getUserTrips, followUser, unfollowUser } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';

const Profile = () => {
  const { userId } = useParams();
  const { user: currentUser, loading: authLoading } = useAuth();
  const [profile, setProfile] = useState(null);
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [following, setFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);

  const isOwnProfile = !userId || userId === currentUser?.id;

  useEffect(() => {
    if (!authLoading) {
      if (currentUser || userId) {
        fetchProfileData();
      } else {
        // If not loading auth, no current user, and no userId in params, it's an unauthenticated attempt to view own profile
        setError("Please log in to view your profile.");
        setLoading(false);
      }
    }
  }, [userId, currentUser, authLoading]);

  const fetchProfileData = async () => {
    try {
      setLoading(true);
      setError('');

      // Determine which user's profile to fetch
      const targetUserId = userId || currentUser?.id;

      // Fetch user profile
      const profileResponse = await getUserProfile(targetUserId);
      if (profileResponse.success) {
        setProfile(profileResponse.data);
        setFollowing(profileResponse.data.isFollowing || false);
      } else {
        throw new Error(profileResponse.message || 'Failed to fetch profile');
      }

      // Fetch user trips
      const tripsResponse = await getUserTrips(targetUserId);
      if (tripsResponse.success) {
        setTrips(tripsResponse.data);
      } else {
        console.warn('Failed to fetch trips:', tripsResponse.message);
        setTrips([]);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowToggle = async () => {
    if (!userId || isOwnProfile) return;

    try {
      setFollowLoading(true);
      const response = following 
        ? await unfollowUser(userId)
        : await followUser(userId);

      if (response.success) {
        setFollowing(!following);
        setProfile(prev => ({
          ...prev,
          followersCount: following 
            ? prev.followersCount - 1 
            : prev.followersCount + 1
        }));
      } else {
        throw new Error(response.message || 'Failed to update follow status');
      }
    } catch (err) {
      console.error('Follow error:', err);
    } finally {
      setFollowLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center h-64">
          <div className="text-lg text-gray-600">Loading profile...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          {error}
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center text-gray-600">Profile not found</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Profile Header */}
      <Card className="mb-8">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            {/* Avatar */}
            <div className="relative">
              <Avatar className="w-32 h-32">
                <AvatarImage src={profile.avatar} alt={profile.username} />
                <AvatarFallback className="text-2xl">
                  {getInitials(profile.firstName + ' ' + profile.lastName)}
                </AvatarFallback>
              </Avatar>
              {isOwnProfile && (
                <Button
                  size="sm"
                  variant="outline"
                  className="absolute -bottom-2 -right-2 rounded-full w-8 h-8 p-0"
                >
                  <Camera className="h-4 w-4" />
                </Button>
              )}
            </div>

            {/* Profile Info */}
            <div className="flex-1">
              <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">
                    {profile.firstName} {profile.lastName}
                  </h1>
                  <p className="text-lg text-gray-600">@{profile.username}</p>
                </div>
                
                {!isOwnProfile && (
                  <Button
                    onClick={handleFollowToggle}
                    disabled={followLoading}
                    variant={following ? "outline" : "default"}
                    className="md:ml-auto"
                  >
                    {followLoading ? 'Loading...' : following ? 'Unfollow' : 'Follow'}
                  </Button>
                )}

                {isOwnProfile && (
                  <Button variant="outline" className="md:ml-auto">
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Profile
                  </Button>
                )}
              </div>

              {/* Bio */}
              {profile.bio && (
                <p className="text-gray-700 mb-4">{profile.bio}</p>
              )}

              {/* Location */}
              {profile.location && (
                <div className="flex items-center gap-2 text-gray-600 mb-4">
                  <MapPin className="h-4 w-4" />
                  <span>{profile.location}</span>
                </div>
              )}

              {/* Stats */}
              <div className="flex gap-6 text-sm">
                <div className="text-center">
                  <div className="font-bold text-lg">{profile.travelStatistics?.totalTrips || 0}</div>
                  <div className="text-gray-600">Trips</div>
                </div>
                <div className="text-center">
                  <div className="font-bold text-lg">{profile.travelStatistics?.countriesVisited || 0}</div>
                  <div className="text-gray-600">Countries</div>
                </div>
                <div className="text-center">
                  <div className="font-bold text-lg">{profile.followersCount || 0}</div>
                  <div className="text-gray-600">Followers</div>
                </div>
                <div className="text-center">
                  <div className="font-bold text-lg">{profile.followingCount || 0}</div>
                  <div className="text-gray-600">Following</div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Content Tabs */}
      <Tabs defaultValue="trips" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="trips">Trips</TabsTrigger>
          <TabsTrigger value="favorites">Favorites</TabsTrigger>
          <TabsTrigger value="about">About</TabsTrigger>
        </TabsList>

        {/* Trips Tab */}
        <TabsContent value="trips" className="mt-6">
          {trips.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {isOwnProfile ? "No trips yet" : "No public trips"}
                </h3>
                <p className="text-gray-600 mb-4">
                  {isOwnProfile 
                    ? "Start planning your first adventure!" 
                    : "This user hasn't shared any public trips yet."}
                </p>
                {isOwnProfile && (
                  <Button>Create Your First Trip</Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trips.map((trip) => (
                <Card key={trip._id} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{trip.title}</CardTitle>
                        <CardDescription className="flex items-center gap-1 mt-1">
                          <MapPin className="h-3 w-3" />
                          {trip.destination}
                        </CardDescription>
                      </div>
                      <div className="flex items-center gap-1">
                        {trip.privacy === 'public' ? (
                          <Globe className="h-4 w-4 text-green-600" />
                        ) : (
                          <Lock className="h-4 w-4 text-gray-400" />
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                      <Calendar className="h-3 w-3" />
                      <span>
                        {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
                      </span>
                    </div>
                    
                    {trip.description && (
                      <p className="text-sm text-gray-700 mb-3 line-clamp-2">
                        {trip.description}
                      </p>
                    )}

                    {trip.tags && trip.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-3">
                        {trip.tags.slice(0, 3).map((tag, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {trip.tags.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{trip.tags.length - 3}
                          </Badge>
                        )}
                      </div>
                    )}

                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1">
                          <Heart className="h-3 w-3" />
                          {trip.likesCount || 0}
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageCircle className="h-3 w-3" />
                          {trip.commentsCount || 0}
                        </span>
                      </div>
                      <span>{formatDate(trip.createdAt)}</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Favorites Tab */}
        <TabsContent value="favorites" className="mt-6">
          <Card>
            <CardContent className="text-center py-12">
              <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No favorites yet</h3>
              <p className="text-gray-600">
                {isOwnProfile 
                  ? "Trips you like will appear here" 
                  : "This user hasn't favorited any trips yet"}
                </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* About Tab */}
        <TabsContent value="about" className="mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Travel Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {profile.travelPreferences?.favoriteDestinations?.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Favorite Destinations</h4>
                    <div className="flex flex-wrap gap-2">
                      {profile.travelPreferences.favoriteDestinations.map((dest, index) => (
                        <Badge key={index} variant="outline">{dest}</Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {profile.travelPreferences?.travelStyle && (
                  <div>
                    <h4 className="font-medium mb-2">Travel Style</h4>
                    <Badge>{profile.travelPreferences.travelStyle}</Badge>
                  </div>
                )}

                {profile.travelPreferences?.interests?.length > 0 && (
                  <div>
                    <h4 className="font-medium mb-2">Interests</h4>
                    <div className="flex flex-wrap gap-2">
                      {profile.travelPreferences.interests.map((interest, index) => (
                        <Badge key={index} variant="secondary">{interest}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Travel Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">
                      {profile.travelStatistics?.totalTrips || 0}
                    </div>
                    <div className="text-sm text-gray-600">Total Trips</div>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">
                      {profile.travelStatistics?.countriesVisited || 0}
                    </div>
                    <div className="text-sm text-gray-600">Countries</div>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">
                      {profile.travelStatistics?.totalDistance || 0}
                    </div>
                    <div className="text-sm text-gray-600">Miles Traveled</div>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">
                      {profile.travelStatistics?.totalDays || 0}
                    </div>
                    <div className="text-sm text-gray-600">Days Traveled</div>
                  </div>
                </div>

                {profile.joinedAt && (
                  <div className="pt-4 border-t">
                    <div className="text-sm text-gray-600">
                      Member since {formatDate(profile.joinedAt)}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default Profile;

