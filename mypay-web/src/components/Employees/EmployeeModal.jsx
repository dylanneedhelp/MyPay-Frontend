import React, { useState, useEffect } from 'react';
import { X, Upload, Camera } from 'lucide-react';
import api from '../../config/axios';
import { API_ENDPOINTS } from '../../config/apiEndpoint';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import styles from './EmployeeModal.module.scss';

export const EmployeeModal = ({ employeeData, onClose, onSuccess }) => {
  const { language } = useLanguage();
  const { isDark } = useTheme();
  const isEn = language === 'en';

  const isEditing = !!employeeData;
  const { token } = useAuth();

  const [formData, setFormData] = useState({
    username: '',
    password: '',
    email: '',
    fullName: '',
    baseSalary: 10000000,
    department: 'Phòng Thẩm Định',
    role: 'APPRAISER',
    joinDate: new Date().toISOString().split('T')[0],
    status: 'ACTIVE',
    bankName: 'MB Bank',
    bankAccountNumber: '',
    bankAccountName: ''
  });

  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isEditing && employeeData) {
      setFormData({
        username: employeeData.username || '',
        password: '',
        email: employeeData.email || '',
        fullName: employeeData.fullName || '',
        baseSalary: employeeData.baseSalary || 10000000,
        department: employeeData.department || 'Phòng Thẩm Định',
        role: employeeData.role || 'APPRAISER',
        joinDate: employeeData.joinDate || new Date().toISOString().split('T')[0],
        status: employeeData.status || 'ACTIVE',
        bankName: employeeData.bankName || 'MB Bank',
        bankAccountNumber: employeeData.bankAccountNumber || '',
        bankAccountName: employeeData.bankAccountName || ''
      });
      setAvatarPreview(employeeData.avatar || null);
      setAvatarFile(null);
    }
  }, [employeeData, isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ 
      ...prev, 
      [name]: name === 'bankAccountName' ? value.toUpperCase() : value 
    }));
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isEditing) {
        // Gửi multipart/form-data khi cập nhật để hỗ trợ file ảnh avatar
        const submitData = new FormData();
        submitData.append('fullName', formData.fullName);
        submitData.append('email', formData.email);
        submitData.append('baseSalary', formData.baseSalary);
        submitData.append('department', formData.department);
        submitData.append('role', formData.role);
        submitData.append('joinDate', formData.joinDate);
        submitData.append('bankName', formData.bankName || '');
        submitData.append('bankAccountNumber', formData.bankAccountNumber || '');
        submitData.append('bankAccountName', formData.bankAccountName || formData.fullName.toUpperCase());
        if (avatarFile) {
          submitData.append('avatar', avatarFile);
        }

        await api.put(API_ENDPOINTS.EMPLOYEE_PROFILE(employeeData.id), submitData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
      } else {
        const payload = {
          ...formData,
          baseSalary: parseFloat(formData.baseSalary),
          bankAccountName: formData.bankAccountName || formData.fullName.toUpperCase()
        };
        await api.post(API_ENDPOINTS.EMPLOYEE_PROFILE(), payload);
      }

      onSuccess();
    } catch (err) {
      console.error('Lỗi lưu nhân viên:', err);
      setError(err.response?.data?.message || (isEn ? 'An error occurred, please try again.' : 'Có lỗi xảy ra, vui lòng thử lại.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <div className={styles.modalHeader}>
          <h2>{isEditing ? (isEn ? 'Update Staff Member' : 'Cập Nhật Nhân Viên') : (isEn ? 'Add New Staff Member' : 'Thêm Nhân Viên Mới')}</h2>
          <button className={styles.closeBtn} onClick={onClose} title={isEn ? 'Close' : 'Đóng'}>
            <X size={20} />
          </button>
        </div>

        {error && <div className={styles.errorMessage}>{error}</div>}

        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Avatar Upload */}
          {isEditing && (
            <div className={styles.avatarSection}>
              <div className={styles.avatarPreviewWrapper}>
                {avatarPreview ? (
                  <img src={avatarPreview} alt="Avatar" className={styles.avatarImg} />
                ) : (
                  <div className={styles.avatarPlaceholder}>
                    {formData.fullName ? formData.fullName.charAt(0).toUpperCase() : 'NV'}
                  </div>
                )}
                <label className={styles.avatarUploadBtn} title={isEn ? 'Choose new avatar' : 'Chọn ảnh avatar mới'}>
                  <Camera size={16} />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
              <div className={styles.avatarHint}>
                <strong>{isEn ? 'Staff Profile Avatar' : 'Ảnh đại diện nhân viên'}</strong>
                <p>{isEn ? 'Click camera icon to upload new photo' : 'Nhấp vào biểu tượng camera để tải lên ảnh mới (Cloudinary)'}</p>
              </div>
            </div>
          )}

          {!isEditing && (
            <div className={styles.formGroup}>
              <label>{isEn ? 'Username *' : 'Tên Đăng Nhập *'}</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                required
              />
            </div>
          )}

          <div className={styles.formGroup}>
            <label>{isEn ? 'Full Name *' : 'Họ và Tên *'}</label>
            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </div>

          <div className={styles.formGroup}>
            <label>Email *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>{isEn ? 'Base Contract Salary (VND) *' : 'Lương Cơ Bản (VNĐ) *'}</label>
              <input
                type="number"
                name="baseSalary"
                value={formData.baseSalary}
                onChange={handleChange}
                required
              />
            </div>

            <div className={styles.formGroup}>
              <label>{isEn ? 'Department' : 'Phòng Ban'}</label>
              <select name="department" value={formData.department} onChange={handleChange}>
                <option value="Phòng Kế Toán">{isEn ? 'Accounting Dept' : 'Phòng Kế Toán'}</option>
                <option value="Phòng Điều Hành">{isEn ? 'Operations Dept' : 'Phòng Điều Hành'}</option>
                <option value="Phòng Thẩm Định">{isEn ? 'Underwriting Dept' : 'Phòng Thẩm Định'}</option>
                <option value="Phòng Tín Dụng">{isEn ? 'Credit Dept' : 'Phòng Tín Dụng'}</option>
              </select>
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>{isEn ? 'System Role' : 'Vai Trò'}</label>
              <select name="role" value={formData.role} onChange={handleChange}>
                <option value="APPRAISER">Appraiser</option>
                <option value="APPROVER">Approver</option>
                <option value="ACCOUNTANT">Accountant</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>

            <div className={styles.formGroup}>
              <label>{isEn ? 'Status' : 'Trạng Thái'}</label>
              <select name="status" value={formData.status} onChange={handleChange}>
                <option value="ACTIVE">{isEn ? 'Active' : 'Hoạt động'}</option>
                <option value="INACTIVE">{isEn ? 'Inactive' : 'Tạm khóa'}</option>
              </select>
            </div>
          </div>

          <div className={styles.formRow}>
            <div className={styles.formGroup}>
              <label>{isEn ? 'Join Date *' : 'Ngày Gia Nhập *'}</label>
              <input
                type="date"
                name="joinDate"
                value={formData.joinDate}
                onChange={handleChange}
                required
              />
            </div>
            
            {!isEditing && (
              <div className={styles.formGroup}>
                <label>{isEn ? 'Initial Password *' : 'Mật Khẩu Khởi Tạo *'}</label>
                <input
                  type="password"
                  name="password"
                  value={formData.password || ''}
                  onChange={handleChange}
                  required
                />
              </div>
            )}
          </div>

          <div style={{ 
            marginTop: '8px', 
            marginBottom: '8px', 
            padding: '12px', 
            background: isDark ? '#1b1c26' : '#f8fafc', 
            borderRadius: '12px', 
            border: `1px solid ${isDark ? '#282a39' : '#e2e8f0'}` 
          }}>
            <div style={{ 
              fontSize: '12px', 
              fontWeight: 700, 
              color: isDark ? '#d3fb52' : '#334155', 
              textTransform: 'uppercase', 
              marginBottom: '8px' 
            }}>
              💳 {isEn ? 'Beneficiary Payroll Bank Account' : 'Tài Khoản Ngân Hàng Thụ Hưởng (Nhận Lương)'}
            </div>
            <div className={styles.formRow}>
              <div className={styles.formGroup}>
                <label>{isEn ? 'Linked Bank' : 'Ngân Hàng Liên Kết'}</label>
                <select name="bankName" value={formData.bankName} onChange={handleChange}>
                  <option value="MB Bank">{isEn ? 'MB Bank (Military Bank)' : 'MB Bank (Quân Đội)'}</option>
                  <option value="Vietcombank">Vietcombank</option>
                  <option value="Techcombank">Techcombank</option>
                  <option value="VPBank">VPBank</option>
                  <option value="ACB">ACB</option>
                  <option value="BIDV">BIDV</option>
                  <option value="Agribank">Agribank</option>
                  <option value="TPBank">TPBank</option>
                  <option value="Sacombank">Sacombank</option>
                </select>
              </div>
              <div className={styles.formGroup}>
                <label>{isEn ? 'Account Number' : 'Số Tài Khoản'}</label>
                <input
                  type="text"
                  name="bankAccountNumber"
                  placeholder="VD: 0988776655"
                  value={formData.bankAccountNumber}
                  onChange={handleChange}
                />
              </div>
            </div>
            <div className={styles.formGroup} style={{ marginTop: '8px' }}>
              <label>{isEn ? 'Account Holder (Uppercase)' : 'Tên Chủ Tài Khoản (In Hoa)'}</label>
              <input
                type="text"
                name="bankAccountName"
                placeholder="VD: NGUYEN VAN A"
                value={formData.bankAccountName}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className={styles.modalActions}>
            <button type="button" className={styles.cancelBtn} onClick={onClose} disabled={loading}>
              {isEn ? 'Cancel' : 'Hủy'}
            </button>
            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading ? (isEn ? 'Saving...' : 'Đang lưu...') : (isEn ? 'Save Profile' : 'Lưu Thông Tin')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
