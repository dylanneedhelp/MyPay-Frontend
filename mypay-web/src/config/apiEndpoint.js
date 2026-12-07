// Lấy baseUrl từ biến môi trường của Vite, nếu không có thì dùng localhost
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api/v1';

export const API_ENDPOINTS = {
    // Auth
    LOGIN: '/auth/login',

    // Admin Loan Endpoints
    ADMIN_LOANS: {
        APPRAISE: (id) => `/admin/loans/applications/${id}/appraise`, // POST (APPRAISER)
        DECISION: (id) => `/admin/loans/applications/${id}/decision`, // PUT (APPROVER)
        DISBURSE: (loanId) => `/admin/loans/${loanId}/disburse`, // POST (ACCOUNTANT)
        GET_APPLICATIONS: `/admin/loans/applications`, // GET (APPRAISER, APPROVER)
        GET_LOANS: `/admin/loans/loans`, // GET (ACCOUNTANT)
        GET_VALUATIONS: `/admin/loans/applications/valuations`, // GET (APPROVER)
        GET_VALUATION_BY_ID: (applicationId) => `/admin/loans/applications/${applicationId}/valuations` // GET (USER, APPROVER)
    },
    
    // Other Endpoints
    EMPLOYEES: '/employees',
    EMPLOYEE_PROFILE: (id) => id ? `/employees/${id}/profile` : '/employees/profile',
    ADMIN_INTEREST_RATES: '/admin/interest-rates',
    ADMIN_INTEREST_RATE_BY_ID: (id) => `/admin/interest-rates/${id}`,
    STATISTICS_USERS: '/statistics/users',
    STATISTICS_LOANS: '/statistics/loans',
    STATISTICS_DASHBOARD_SUMMARY: '/statistics/dashboard/summary',
    STATISTICS_DASHBOARD_USERS: '/statistics/dashboard/users',
    STATISTICS_DASHBOARD_LOANS: '/statistics/dashboard/loans/status',
    STATISTICS_DASHBOARD_NPL: '/statistics/dashboard/loans/npl-distribution',
    STATISTICS_DASHBOARD_REVENUE_TREND: (days = 7) => `/statistics/dashboard/revenue/trend?days=${days}`,
    STATISTICS_DASHBOARD_OVERVIEW: (days = 7) => `/statistics/dashboard/overview?days=${days}`,

    // Customer Management Endpoints
    CUSTOMERS: '/employees/customers',
    CUSTOMER_360: (accountId) => `/employees/customers/${accountId}/360`,
    CUSTOMER_TOGGLE_LOCK: (accountId) => `/employees/customers/${accountId}/toggle-lock`,

    // Transactions & Cashflow Endpoints
    TRANSACTIONS: '/payments/admin/transactions',
    TRANSACTION_DETAIL: (id) => `/payments/admin/transactions/${id}`,
    TRANSACTION_CASHFLOW_SUMMARY: '/payments/admin/transactions/cashflow-summary',
    TRANSACTION_EXPORT_EXCEL: '/payments/admin/transactions/export-excel',

    // Personal Productivity Endpoints
    STATISTICS_PERFORMANCE: (employeeId) => `/statistics/performance/${employeeId}`,
    STATISTICS_PERFORMANCE_SUMMARY: (employeeId) => `/statistics/performance/summary/${employeeId}`,
    CUSTOMER_KYC_PENDING: '/appraiser/pending-kycs',

    // Unified Role Dashboard KPI Endpoints (Value + Note + Period)
    STATISTICS_DASHBOARD_KPI_APPRAISER: (employeeId, period = 'DAY') =>
        `/statistics/dashboard/kpi/appraiser?${employeeId ? `employeeId=${employeeId}&` : ''}period=${period}`,
    STATISTICS_DASHBOARD_KPI_APPROVER: (employeeId, period = 'DAY') =>
        `/statistics/dashboard/kpi/approver?${employeeId ? `employeeId=${employeeId}&` : ''}period=${period}`,
    STATISTICS_DASHBOARD_KPI_ACCOUNTANT: (employeeId, period = 'DAY') =>
        `/statistics/dashboard/kpi/accountant?${employeeId ? `employeeId=${employeeId}&` : ''}period=${period}`,

    // Timekeeping & Attendance Endpoints
    ATTENDANCE: {
        CHECK_IN: '/employees/attendance/check-in',
        CHECK_OUT: '/employees/attendance/check-out',
        SCAN: (employeeId) => `/employees/attendance/scan${employeeId ? `?employeeId=${employeeId}` : ''}`,
        DAILY_QR: '/employees/attendance/daily-qr',
        SCAN_DYNAMIC_QR: '/employees/attendance/scan-dynamic-qr',
        SEED_DATA: (month, year) => `/employees/attendance/seed-data?month=${month}&year=${year}`,
        LEAVE: '/employees/attendance/leave',
        TODAY: (employeeId) => `/employees/attendance/today${employeeId ? `?employeeId=${employeeId}` : ''}`,
        MY_HISTORY: (month, year, employeeId) =>
            `/employees/attendance/my-history?month=${month}&year=${year}${employeeId ? `&employeeId=${employeeId}` : ''}`,
        SUMMARY: (month, year, department) =>
            `/employees/attendance/summary?month=${month}&year=${year}${department ? `&department=${department}` : ''}`,
        MY_SUMMARY: (month, year) =>
            `/employees/attendance/my-summary?month=${month}&year=${year}`,
        LOGS: (month, year, department, employeeId) =>
            `/employees/attendance/logs?month=${month}&year=${year}${department ? `&department=${department}` : ''}${employeeId ? `&employeeId=${employeeId}` : ''}`
    },

    // Payroll Ledger & Automatic KPI Endpoints
    PAYROLL: {
        CALCULATE: '/employees/payroll/calculate',
        OVERVIEW: (month, year) => `/employees/payroll/overview?month=${month}&year=${year}`,
        DETAIL: (id) => `/employees/payroll/${id}`,
        MY_PAYSLIP: (month, year) => `/employees/payroll/my-payslip?month=${month}&year=${year}`,
        MY_PERFORMANCE: (month, year) => `/employees/payroll/my-performance?month=${month}&year=${year}`,
        APPROVE: (id) => `/employees/payroll/${id}/approve`,
        APPROVE_ALL: (month, year) => `/employees/payroll/approve-all?month=${month}&year=${year}`,
        PAY: (id) => `/employees/payroll/${id}/pay`,
        EXPORT_EXCEL: (month, year) => `${API_BASE_URL}/employees/payroll/export-excel?month=${month}&year=${year}`
    },

    // Helpdesk & Support Ticket Endpoints
    HELPDESK: {
        OVERVIEW: '/customers/admin/tickets/overview',
        TICKETS: (params = {}) => {
            const query = new URLSearchParams(
                Object.entries(params).filter(([_, v]) => v != null && v !== '' && v !== 'ALL')
            ).toString();
            return `/customers/admin/tickets${query ? `?${query}` : ''}`;
        },
        DETAIL: (id) => `/customers/admin/tickets/${id}`,
        UPDATE_STATUS: (id) => `/customers/admin/tickets/${id}/status`,
        SEND_MESSAGE: (id) => `/customers/admin/tickets/${id}/messages`
    },

    // System Settings & Admin Audit Log Endpoints
    SETTINGS: {
        GET_ALL: '/employees/settings',
        UPDATE_BATCH: '/employees/settings'
    },
    AUDIT_LOGS: (params = {}) => {
        const query = new URLSearchParams(
            Object.entries(params).filter(([_, v]) => v != null && v !== '' && v !== 'ALL')
        ).toString();
        return `/employees/audit-logs${query ? `?${query}` : ''}`;
    }
};
