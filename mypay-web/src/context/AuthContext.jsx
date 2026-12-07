import React, { createContext, useContext, useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';
import api from '../config/axios';
import { API_ENDPOINTS } from '../config/apiEndpoint.js';
const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = () => {
      const token = localStorage.getItem('mypay_token');
      if (token) {
        try {
          const decoded = jwtDecode(token);
          setUser({
            id: decoded.accountId || decoded.sub,
            accountId: decoded.accountId,
            username: decoded.sub,
            sub: decoded.sub,
            roles: decoded.roles
          });
          setRole(decoded.roles); // Assuming roles is returned in JWT as a space separated string based on Identity Service
        } catch (error) {
          localStorage.removeItem('mypay_token');
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (username, password) => {
    try {
      // Đảm bảo Payload gửi lên khớp hoàn toàn với cấu trúc LoginRequest của Spring Boot
      const payload = {
        username: username,
        password: password
      };

      // Đã config baseURL trong axios.js rồi nên gọi '/auth/login' là đủ
      // Hoặc nếu dùng biến API_ENDPOINTS thì dùng như bên dưới (tùy cách bạn setup)
      const response = await api.post('/auth/login', payload);

      const token = response.data.data.accessToken;

      localStorage.setItem('mypay_token', token);

      const decoded = jwtDecode(token);
      setUser({
        id: decoded.accountId || decoded.sub,
        accountId: decoded.accountId,
        username: decoded.sub,
        sub: decoded.sub,
        roles: decoded.roles
      });
      setRole(decoded.roles);
      return true;
    } catch (error) {
      console.error('Login error:', error);
      // Hiển thị chi tiết lỗi từ Backend trả về để dễ debug hơn
      if (error.response) {
        console.error("Backend message:", error.response.data);
      }
      return false;
    }
  };

  const logout = () => {
    localStorage.removeItem('mypay_token');
    setUser(null);
    setRole(null);
  };

  const value = {
    user,
    role,
    loading,
    login,
    logout,
    token: localStorage.getItem('mypay_token')
  };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
};
