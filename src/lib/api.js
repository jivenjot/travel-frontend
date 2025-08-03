const API_BASE_URL = import.meta.env.VITE_API_URL;

// Helper function for making API requests
const apiRequest = async (endpoint, options = {}) => {
  const url = `${API_BASE_URL}${endpoint}`;
  const token = localStorage.getItem('token');

  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.message || 'Something went wrong');
    }

    return { success: true, data };
  } catch (error) {
    console.error('API request failed:', error);
    return { success: false, message: error.message };
  }
};

// Authentication
export const login = async (credentials) => {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: JSON.stringify(credentials),
  });
};

export const signup = async (userData) => {
  return apiRequest('/api/auth/signup', {
    method: 'POST',
    body: JSON.stringify(userData),
  });
};

export const getCurrentUser = async () => {
  return apiRequest('/api/auth/me');
};

// User management
export const updateProfile = async (profileData) => {
  return apiRequest('/api/auth/profile', {
    method: 'PUT',
    body: JSON.stringify(profileData),
  });
};

export const followUser = async (userId) => {
  return apiRequest(`/api/users/${userId}/follow`, {
    method: 'POST',
  });
};

export const unfollowUser = async (userId) => {
  return apiRequest(`/api/users/${userId}/unfollow`, {
    method: 'POST',
  });
};

export const getFollowers = async (userId) => {
  return apiRequest(`/api/users/${userId}/followers`);
};

export const getFollowing = async (userId) => {
  return apiRequest(`/api/users/${userId}/following`);
};

export const searchUsers = async (query) => {
  const params = new URLSearchParams({ q: query });
  return apiRequest(`/api/users/search?${params}`);
};

// Trip management
export const createTrip = async (tripData) => {
  return apiRequest('/api/trips', {
    method: 'POST',
    body: JSON.stringify(tripData),
  });
};

export const getUserTrips = async (userId) => {
  return apiRequest(`/api/trips/user/${userId}`);
};

export const getTripById = async (tripId) => {
  return apiRequest(`/api/trips/${tripId}`);
};

export const updateTrip = async (tripId, tripData) => {
  return apiRequest(`/api/trips/${tripId}`, {
    method: 'PUT',
    body: JSON.stringify(tripData),
  });
};

export const deleteTrip = async (tripId) => {
  return apiRequest(`/api/trips/${tripId}`, {
    method: 'DELETE',
  });
};

export const getAllTrips = async () => {
  return apiRequest('/api/trips');
};

// Journal Entry management
export const getEntriesByTrip = async (tripId) => {
  return apiRequest(`/api/entries/trip/${tripId}`);
};

export const createEntry = async (entryData) => {
  return apiRequest('/api/entries', {
    method: 'POST',
    body: JSON.stringify(entryData),
  });
};

export const getEntryById = async (entryId) => {
  return apiRequest(`/api/entries/${entryId}`);
};

export const updateEntry = async (entryId, entryData) => {
  return apiRequest(`/api/entries/${entryId}`, {
    method: 'PUT',
    body: JSON.stringify(entryData),
  });
};

export const deleteEntry = async (entryId) => {
  return apiRequest(`/api/entries/${entryId}`, {
    method: 'DELETE',
  });
};

export const likeEntry = async (entryId) => {
  return apiRequest(`/api/entries/${entryId}/like`, {
    method: 'POST',
  });
};

export const addComment = async (entryId, commentData) => {
  return apiRequest(`/api/entries/${entryId}/comment`, {
    method: 'POST',
    body: JSON.stringify(commentData),
  });
};

export const deleteComment = async (entryId, commentId) => {
  return apiRequest(`/api/entries/${entryId}/comments/${commentId}`, {
    method: 'DELETE',
  });
};

// Search
export const searchTrips = async (query) => {
  const params = new URLSearchParams(query);
  return apiRequest(`/api/search/trips?${params}`);
};

export const searchEntries = async (query) => {
  const params = new URLSearchParams(query);
  return apiRequest(`/api/search/entries?${params}`);
};

// External APIs
export const getWeatherData = async (location, date) => {
  return apiRequest(`/api/external/weather/${encodeURIComponent(location)}/${date}`);
};

export const getCurrencyRate = async (from, to) => {
  return apiRequest(`/api/external/currency/${from}/${to}`);
};

export const uploadPhotos = async (formData) => {
  const token = localStorage.getItem('token');

  try {
    const response = await fetch(`${API_BASE_URL}/api/external/upload/photos`, {
      method: 'POST',
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        // Don't set Content-Type for FormData
      },
      body: formData,
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || data.message || 'Upload failed');
    }

    return { success: true, data };
  } catch (error) {
    console.error('Photo upload failed:', error);
    return { success: false, message: error.message };
  }
};

// User Profile management
export const getUserProfile = async (userId) => {
  const endpoint = userId ? `/api/users/${userId}` : '/api/users/profile';
  return apiRequest(endpoint);
};

export const updateUserProfile = async (profileData) => {
  return apiRequest('/api/users/profile', {
    method: 'PUT',
    body: JSON.stringify(profileData),
  });
};
