import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { AdminDashboard } from './components/AdminDashboard';
import { AppraiserDashboard } from './components/AppraiserDashboard';
import { ApproverDashboard } from './components/ApproverDashboard';
import { AccountantDashboard } from './components/AccountantDashboard';

export const Dashboard = () => {
  const { role } = useAuth();
  const currentRole = role || '';

  // 1. Nếu là ADMIN -> Dashboard Quản trị toàn diện
  if (currentRole.includes('ADMIN')) {
    return <AdminDashboard />;
  }

  // 2. Nếu là APPRAISER -> Dashboard Chuyên viên Thẩm định
  if (currentRole.includes('APPRAISER')) {
    return <AppraiserDashboard />;
  }

  // 3. Nếu là APPROVER -> Dashboard Trưởng phòng Phê duyệt
  if (currentRole.includes('APPROVER')) {
    return <ApproverDashboard />;
  }

  // 4. Nếu là ACCOUNTANT -> Dashboard Kế toán Giải ngân & Dòng tiền
  if (currentRole.includes('ACCOUNTANT')) {
    return <AccountantDashboard />;
  }

  // Fallback mặc định
  return <AdminDashboard />;
};
