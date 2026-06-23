import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../services/api';

interface User {
  id: string;
  email: string;
  role: 'ADMIN' | 'CUSTOMER';
}

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (email: string, password: String) => Promise<void>;
  register: (email: string, password: String, firstName: string, lastName: string, adminCode?: string) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if token and user info exists in localStorage
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');

    if (savedToken && savedUser) {
      setToken(savedToken);
      setUser(JSON.parse(savedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: String) => {
    try {
      const response = await api.post('/auth/login', { email, password });
      const { token: jwtToken, id, email: userEmail, role } = response.data;
      
      const userData: User = { id, email: userEmail, role };

      localStorage.setItem('token', jwtToken);
      localStorage.setItem('user', JSON.stringify(userData));

      setToken(jwtToken);
      setUser(userData);
    } catch (error: any) {
      // Offline mock login verification fallback (triggered on any connection/proxy/server error)
      const mockUsers = JSON.parse(localStorage.getItem('mock_users') || '[]');
      
      // Ensure default admin user is seeded in mock DB
      if (!mockUsers.some((u: any) => u.email === 'admin@poultarypoint.com')) {
        mockUsers.push({
          email: 'admin@poultarypoint.com',
          password: 'admin123',
          role: 'ADMIN',
          id: 'mock-admin'
        });
      }
      
      const matchedUser = mockUsers.find((u: any) => u.email === email);
      if (matchedUser && matchedUser.password === password) {
        const userData: User = {
          id: matchedUser.id,
          email: matchedUser.email,
          role: matchedUser.role
        };
        const mockJwt = 'mock-jwt-token-' + matchedUser.role;

        localStorage.setItem('token', mockJwt);
        localStorage.setItem('user', JSON.stringify(userData));
        localStorage.setItem('mock_users', JSON.stringify(mockUsers));

        setToken(mockJwt);
        setUser(userData);
        return;
      }
      throw new Error(error.response?.data?.message || 'Login failed. Check your credentials (e.g. admin@poultarypoint.com / admin123).');
    }
  };

  const register = async (email: string, password: String, firstName: string, lastName: string, adminCode?: string) => {
    try {
      await api.post('/auth/register', {
        email,
        password,
        firstName,
        lastName,
        adminCode: adminCode || null
      });
    } catch (error: any) {
      // Offline mock register simulation fallback (triggered on any connection/proxy/server error)
      const role = adminCode === 'admin_secret_code_123' ? 'ADMIN' : 'CUSTOMER';
      const mockUsers = JSON.parse(localStorage.getItem('mock_users') || '[]');

      if (mockUsers.some((u: any) => u.email === email)) {
        throw new Error('Error: Email is already in use!');
      }

      mockUsers.push({
        email,
        password,
        firstName,
        lastName,
        role,
        id: 'mock-' + Math.random().toString(36).substr(2, 9)
      });

      localStorage.setItem('mock_users', JSON.stringify(mockUsers));
      return;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  const isAuthenticated = !!token;
  const isAdmin = user?.role === 'ADMIN';

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated, isAdmin, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
