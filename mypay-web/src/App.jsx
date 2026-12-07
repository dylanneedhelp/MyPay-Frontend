import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './context/LanguageContext';
import { DashboardLayout } from './layouts/DashboardLayout/DashboardLayout';
import { Login } from './pages/Login/Login';
import { Dashboard } from './pages/Dashboard/Dashboard';
import { Disbursements } from './pages/Disbursements/Disbursements';
import { AppraiseQueue } from './pages/AppraiseQueue/AppraiseQueue';
import { ApprovalQueue } from './pages/ApprovalQueue/ApprovalQueue';
import { EkycQueue } from './pages/EkycQueue/EkycQueue';
import { Employees } from './pages/Employees/Employees';
import { Customers } from './pages/Customers/Customers';
import { InterestRates } from './pages/InterestRates/InterestRates';
import { Transactions } from './pages/Transactions/Transactions';
import { Attendance } from './pages/Attendance/Attendance';
import { Payroll } from './pages/Payroll/Payroll';
import { MyWorkspace } from './pages/MyWorkspace/MyWorkspace';
import { Helpdesk } from './pages/Helpdesk/Helpdesk';
import { Settings } from './pages/Settings/Settings';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, role } = useAuth();
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Check if role string contains any of the allowed roles
  if (allowedRoles && role && !allowedRoles.some(r => role.includes(r))) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <Router>
            <Routes>
              <Route path="/login" element={<Login />} />
              
              {/* Protected Dashboard Routes */}
              <Route path="/" element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
                <Route index element={<Dashboard />} />
                <Route path="ekyc" element={<ProtectedRoute allowedRoles={['ADMIN', 'APPRAISER']}><EkycQueue /></ProtectedRoute>} />
                <Route path="appraise" element={<ProtectedRoute allowedRoles={['ADMIN', 'APPRAISER']}><AppraiseQueue /></ProtectedRoute>} />
                <Route path="approve" element={<ProtectedRoute allowedRoles={['ADMIN', 'APPROVER']}><ApprovalQueue /></ProtectedRoute>} />
                <Route path="disburse" element={<ProtectedRoute allowedRoles={['ADMIN', 'ACCOUNTANT']}><Disbursements /></ProtectedRoute>} />
                <Route path="transactions" element={<ProtectedRoute allowedRoles={['ADMIN', 'ACCOUNTANT']}><Transactions /></ProtectedRoute>} />
                <Route path="customers" element={<ProtectedRoute allowedRoles={['ADMIN', 'APPRAISER', 'APPROVER', 'ACCOUNTANT']}><Customers /></ProtectedRoute>} />
                <Route path="employees" element={<ProtectedRoute allowedRoles={['ADMIN']}><Employees /></ProtectedRoute>} />
                <Route path="interest-rates" element={<ProtectedRoute allowedRoles={['ADMIN']}><InterestRates /></ProtectedRoute>} />
                <Route path="my-workspace" element={<ProtectedRoute allowedRoles={['ADMIN', 'APPRAISER', 'APPROVER', 'ACCOUNTANT']}><MyWorkspace /></ProtectedRoute>} />
                <Route path="attendance" element={<ProtectedRoute allowedRoles={['ADMIN', 'ACCOUNTANT']}><Attendance /></ProtectedRoute>} />
                <Route path="payroll" element={<ProtectedRoute allowedRoles={['ADMIN', 'ACCOUNTANT']}><Payroll /></ProtectedRoute>} />
                <Route path="helpdesk" element={<ProtectedRoute allowedRoles={['ADMIN', 'APPRAISER', 'APPROVER', 'ACCOUNTANT']}><Helpdesk /></ProtectedRoute>} />
                <Route path="settings" element={<ProtectedRoute allowedRoles={['ADMIN', 'APPRAISER', 'APPROVER', 'ACCOUNTANT']}><Settings /></ProtectedRoute>} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
