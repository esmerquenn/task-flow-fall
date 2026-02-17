import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '../axios';

// Login
export const useLogin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (credentials) => {
      const response = await api.post('/login', credentials);
      return response.data;
    },
    onSuccess: (data) => {
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
};

// Register
export const useRegister = () => {
  return useMutation({
    mutationFn: async (userData) => {
      const response = await api.post('/register', userData);
      return response.data;
    },
  });
};

// Logout
export const useLogout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await api.post('/logout');
      return response.data;
    },
    onSuccess: () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      queryClient.clear();
    },
  });
};

// Get current user
export const useCurrentUser = () => {
  return useQuery({
    queryKey: ['user'],
    queryFn: async () => {
      const response = await api.get('/user');
      return response.data;
    },
    enabled: !!localStorage.getItem('token'),
    staleTime: 5 * 60 * 1000,
  });
};

// Update profile
export const useUpdateProfile = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (profileData) => {
      const response = await api.put('/user/profile', profileData);
      return response.data;
    },
    onSuccess: (data) => {
      localStorage.setItem('user', JSON.stringify(data.user));
      queryClient.invalidateQueries({ queryKey: ['user'] });
    },
  });
};

// Change password
export const useChangePassword = () => {
  return useMutation({
    mutationFn: async (passwordData) => {
      const response = await api.put('/user/password', passwordData);
      return response.data;
    },
  });
};

// Forgot password
export const useForgotPassword = () => {
  return useMutation({
    mutationFn: async (email) => {
      const response = await api.post('/forgot-password', { email });
      return response.data;
    },
  });
};

// Reset password
export const useResetPassword = () => {
  return useMutation({
    mutationFn: async (resetData) => {
      const response = await api.post('/reset-password', resetData);
      return response.data;
    },
  });
};
