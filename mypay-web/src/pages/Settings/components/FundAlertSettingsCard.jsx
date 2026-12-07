import React from 'react';
import { Card } from '../../../components/Card/Card';
import { ShieldAlert, Info, AlertTriangle, Power, Server } from 'lucide-react';
import clsx from 'clsx';
import { useLanguage } from '../../../context/LanguageContext';
import styles from '../Settings.module.scss';

import { CurrencyInput } from '../../../components/CurrencyInput/CurrencyInput';

export const FundAlertSettingsCard = ({ formValues, onChange, originalValues }) => {
  const { isEn } = useLanguage();
  const getFieldDiff = (key) => originalValues[key] !== formValues[key];
  const modifiedLabel = isEn ? '• Modified' : '• Đã sửa';

  const isSystemMaintenance = formValues.SYSTEM_MAINTENANCE_MODE === 'true' || formValues.SYSTEM_MAINTENANCE_MODE === true;
  const isGatewayMaintenance = formValues.PAYMENT_GATEWAY_MAINTENANCE === 'true' || formValues.PAYMENT_GATEWAY_MAINTENANCE === true;

  const formatCurrencyPreview = (val) => {
    if (!val) return '0 ₫';
    const num = Number(val);
    if (isNaN(num)) return val;
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num);
  };

  return (
    <div className={styles.settingsGrid}>
      <Card className={styles.configCard}>
        <div className={styles.cardHeader}>
          <div className={styles.cardIconBox}><ShieldAlert size={20} /></div>
          <div>
            <h3 className={styles.cardTitle}>
              {isEn ? 'Fund Liquidity Safety & Maintenance Mode' : 'An Toàn Thanh Khoản Quỹ & Chế Độ Bảo Trì'}
            </h3>
            <p className={styles.cardSubtitle}>
              {isEn
                ? 'Set red-alert thresholds for financial funds and activate emergency service suspensions'
                : 'Thiết lập ngưỡng cảnh báo đỏ cho các Quỹ tài chính và kích hoạt tạm dừng dịch vụ khẩn cấp'}
            </p>
          </div>
        </div>

        <div className={styles.formFields}>
          {/* Ngưỡng cảnh báo Quỹ cho vay */}
          <div className={styles.fieldGroup}>
            <div className={styles.labelRow}>
              <label className={styles.fieldLabel}>
                <AlertTriangle size={15} className={styles.alertIcon} />
                {isEn ? 'Loan Fund (LOAN_FUND) minimum alert threshold' : 'Ngưỡng cảnh báo an toàn Quỹ giải ngân (LOAN_FUND)'}
                {getFieldDiff('FUND_LOAN_MIN_ALERT') && <span className={styles.modifiedDot}>{modifiedLabel}</span>}
              </label>
              <span className={styles.previewFormatted}>
                {formatCurrencyPreview(formValues.FUND_LOAN_MIN_ALERT)}
              </span>
            </div>
            <div className={styles.inputWrapper}>
              <CurrencyInput name="FUND_LOAN_MIN_ALERT" value={formValues.FUND_LOAN_MIN_ALERT || ''} onChange={onChange} placeholder="1000000000" />
            </div>
            <p className={styles.fieldHint}>
              {isEn
                ? 'When the Loan Fund balance drops below this level, the Accountant Dashboard turns RED ALERT and requests capital injection.'
                : 'Khi số dư Quỹ giải ngân tụt xuống dưới mức này, Dashboard Kế toán sẽ chuyển sang trạng thái CẢNH BÁO ĐỌ và yêu cầu bơm vốn.'}
            </p>
          </div>

          {/* Ngưỡng cảnh báo Quỹ trả lương */}
          <div className={styles.fieldGroup}>
            <div className={styles.labelRow}>
              <label className={styles.fieldLabel}>
                <AlertTriangle size={15} className={styles.alertIcon} />
                {isEn ? 'Payroll Fund (PAYROLL_FUND) minimum alert threshold' : 'Ngưỡng cảnh báo Quỹ chi trả lương & vận hành (PAYROLL_FUND)'}
                {getFieldDiff('FUND_PAYROLL_MIN_ALERT') && <span className={styles.modifiedDot}>{modifiedLabel}</span>}
              </label>
              <span className={styles.previewFormatted}>
                {formatCurrencyPreview(formValues.FUND_PAYROLL_MIN_ALERT)}
              </span>
            </div>
            <div className={styles.inputWrapper}>
              <CurrencyInput name="FUND_PAYROLL_MIN_ALERT" value={formValues.FUND_PAYROLL_MIN_ALERT || ''} onChange={onChange} placeholder="500000000" />
            </div>
            <p className={styles.fieldHint}>
              {isEn
                ? 'Ensures liquidity is ready to pay Net salaries for all company staff each month.'
                : 'Đảm bảo thanh khoản sẵn sàng chi trả lương Net cho toàn bộ nhân sự công ty định kỳ mỗi tháng.'}
            </p>
          </div>

          {/* Toggles bảo trì */}
          <div className={styles.maintenanceSection}>
            <h4 className={styles.sectionTitle}>{isEn ? 'Emergency Maintenance Mode' : 'Chế Độ Bảo Trì Khẩn Cấp'}</h4>

            {/* Toggle bảo trì hệ thống */}
            <div className={clsx(styles.toggleCard, isSystemMaintenance && styles.toggleActiveDanger)}>
                <div className={styles.toggleInfo}>
                  <div className={styles.toggleTitleRow}>
                    <Server size={18} />
                    <strong>{isEn ? 'Full MyPay ecosystem maintenance mode' : 'Chế độ bảo trì toàn hệ sinh thái MyPay'}</strong>
                  </div>
                  <p>{isEn ? 'Temporarily lock financial features on the Mobile App and notify users of maintenance.' : 'Tạm khóa các tính năng tài chính trên Mobile App và thông báo người dùng đang bảo trì.'}</p>
                </div>
                <button
                  type="button"
                  className={clsx(styles.toggleBtn, isSystemMaintenance ? styles.activeOn : styles.activeOff)}
                  onClick={() => onChange('SYSTEM_MAINTENANCE_MODE', isSystemMaintenance ? 'false' : 'true')}
                >
                  <Power size={14} />
                  {isSystemMaintenance ? (isEn ? 'ON' : 'Đang BẬT') : (isEn ? 'OFF' : 'Đang TẮT')}
                </button>
            </div>

            {/* Toggle bảo trì cổng thanh toán */}
            <div className={clsx(styles.toggleCard, isGatewayMaintenance && styles.toggleActiveWarning)}>
                <div className={styles.toggleInfo}>
                  <div className={styles.toggleTitleRow}>
                    <Power size={18} />
                    <strong>{isEn ? 'Suspend Interbank Top-up / Withdrawal flow' : 'Bảo trì luồng Nạp / Rút tiền liên ngân hàng'}</strong>
                  </div>
                  <p>{isEn ? 'Only suspends bank gateway top-up/withdrawal APIs (internal wallet and loan flows remain active).' : 'Chỉ tạm khóa các API nạp rút tiền qua cổng ngân hàng (các luồng vay, ví nội bộ vẫn hoạt động).'}</p>
                </div>
                <button
                  type="button"
                  className={clsx(styles.toggleBtn, isGatewayMaintenance ? styles.activeOn : styles.activeOff)}
                  onClick={() => onChange('PAYMENT_GATEWAY_MAINTENANCE', isGatewayMaintenance ? 'false' : 'true')}
                >
                  <Power size={14} />
                  {isGatewayMaintenance ? (isEn ? 'ON' : 'Đang BẬT') : (isEn ? 'OFF' : 'Đang TẮT')}
                </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Thông tin hỗ trợ */}
      <Card className={styles.infoCard}>
        <div className={styles.infoHeader}>
          <Info size={18} />
          <h4>{isEn ? 'Emergency Lock & Segregated Funds' : 'Cơ Chế Khóa Khẩn Cấp & Quỹ Tách Biệt'}</h4>
        </div>
        <div className={styles.infoBody}>
          <div className={styles.infoItem}>
            <strong>{isEn ? 'No fund mixing:' : 'Không lẫn lộn nguồn vốn:'}</strong>
            <p>
              {isEn
                ? 'LOAN_FUND is a separate disbursement fund. PAYROLL_FUND is for salary expenses. Alerts operate independently to prevent loan capital shortfalls.'
                : 'LOAN_FUND là quỹ giải ngân riêng biệt. PAYROLL_FUND là quỹ chi phí lương. Cảnh báo hoạt động độc lập để tránh nguy cơ thâm hụt nguồn vốn cho vay.'}
            </p>
          </div>
          <div className={styles.infoItem}>
            <strong>{isEn ? 'Immediate no-restart enforcement:' : 'Áp dụng tức thời không cần restart:'}</strong>
            <p>
              {isEn
                ? 'When maintenance mode is activated, API Gateway and microservices check the Redis flag and reject requests with HTTP 503 Service Unavailable.'
                : 'Khi bật chế độ bảo trì, API Gateway và các Microservices kiểm tra Redis Flag và từ chối các yêu cầu phát sinh với mã lỗi 503 Service Unavailable kèm thông điệp phù hợp.'}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};
