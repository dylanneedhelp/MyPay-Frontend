import React from 'react';
import { Card } from '../../../components/Card/Card';
import { Wallet, Info, ArrowDownCircle, ArrowUpCircle, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../../../context/LanguageContext';
import styles from '../Settings.module.scss';

import { CurrencyInput } from '../../../components/CurrencyInput/CurrencyInput';

export const WalletSettingsCard = ({ formValues, onChange, originalValues }) => {
  const { isEn } = useLanguage();

  const getFieldDiff = (key) => originalValues[key] !== formValues[key];

  const formatCurrencyPreview = (val) => {
    if (!val) return '0 ₫';
    const num = Number(val);
    if (isNaN(num)) return val;
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num);
  };

  const modifiedLabel = isEn ? '• Modified' : '• Đã sửa';

  return (
    <div className={styles.settingsGrid}>
      <Card className={styles.configCard}>
        <div className={styles.cardHeader}>
          <div className={styles.cardIconBox}>
            <Wallet size={20} />
          </div>
          <div>
            <h3 className={styles.cardTitle}>
              {isEn ? 'Wallet & Transfer Limits' : 'Hạn Mức Ví & Chuyển Tiền Cá Nhân'}
            </h3>
            <p className={styles.cardSubtitle}>
              {isEn
                ? 'Configure maximum balance and daily top-up/withdrawal thresholds to mitigate fraud risk'
                : 'Quy định số dư khả dụng tối đa và ngưỡng hạn mức nạp/rút để phòng chống rủi ro gian lận'}
            </p>
          </div>
        </div>

        <div className={styles.formFields}>
          {/* Default wallet balance limit */}
          <div className={styles.fieldGroup}>
            <div className={styles.labelRow}>
              <label className={styles.fieldLabel}>
                {isEn ? 'Default wallet balance limit (VND)' : 'Hạn mức số dư ví mặc định (VND)'}
                {getFieldDiff('WALLET_DEFAULT_LIMIT') && <span className={styles.modifiedDot}>{modifiedLabel}</span>}
              </label>
              <span className={styles.previewFormatted}>{formatCurrencyPreview(formValues.WALLET_DEFAULT_LIMIT)}</span>
            </div>
            <div className={styles.inputWrapper}>
              <CurrencyInput name="WALLET_DEFAULT_LIMIT" value={formValues.WALLET_DEFAULT_LIMIT || ''} onChange={onChange} placeholder="50000000" />
            </div>
            <p className={styles.fieldHint}>
              {isEn
                ? 'Customers without advanced eKYC cannot hold balances exceeding this threshold.'
                : 'Khách hàng chưa định danh eKYC nâng cao không thể lưu giữ số dư vượt ngưỡng này.'}
            </p>
          </div>

          {/* Daily max deposit */}
          <div className={styles.fieldGroup}>
            <div className={styles.labelRow}>
              <label className={styles.fieldLabel}>
                <ArrowDownCircle size={15} className={styles.depositIcon} />
                {isEn ? 'Daily max top-up limit (VND)' : 'Hạn mức nạp ví tối đa trong ngày (VND)'}
                {getFieldDiff('WALLET_DAILY_MAX_DEPOSIT') && <span className={styles.modifiedDot}>{modifiedLabel}</span>}
              </label>
              <span className={styles.previewFormatted}>{formatCurrencyPreview(formValues.WALLET_DAILY_MAX_DEPOSIT)}</span>
            </div>
            <div className={styles.inputWrapper}>
              <CurrencyInput name="WALLET_DAILY_MAX_DEPOSIT" value={formValues.WALLET_DAILY_MAX_DEPOSIT || ''} onChange={onChange} placeholder="100000000" />
            </div>
            <p className={styles.fieldHint}>
              {isEn
                ? 'Total amount allowed to be topped up from linked bank accounts within 24 hours.'
                : 'Tổng số tiền được phép nạp từ tài khoản ngân hàng liên kết vào ví trong vòng 24 giờ.'}
            </p>
          </div>

          {/* Daily max withdrawal */}
          <div className={styles.fieldGroup}>
            <div className={styles.labelRow}>
              <label className={styles.fieldLabel}>
                <ArrowUpCircle size={15} className={styles.withdrawIcon} />
                {isEn ? 'Daily max withdrawal limit (VND)' : 'Hạn mức rút tiền tối đa trong ngày (VND)'}
                {getFieldDiff('WALLET_DAILY_MAX_WITHDRAW') && <span className={styles.modifiedDot}>{modifiedLabel}</span>}
              </label>
              <span className={styles.previewFormatted}>{formatCurrencyPreview(formValues.WALLET_DAILY_MAX_WITHDRAW)}</span>
            </div>
            <div className={styles.inputWrapper}>
              <CurrencyInput name="WALLET_DAILY_MAX_WITHDRAW" value={formValues.WALLET_DAILY_MAX_WITHDRAW || ''} onChange={onChange} placeholder="50000000" />
            </div>
            <p className={styles.fieldHint}>
              {isEn
                ? 'Maximum total amount customers can withdraw to their linked bank account per day.'
                : 'Tổng số tiền tối đa khách hàng có thể trích rút về ngân hàng liên kết mỗi ngày.'}
            </p>
          </div>

          {/* Max single transaction */}
          <div className={styles.fieldGroup}>
            <div className={styles.labelRow}>
              <label className={styles.fieldLabel}>
                <ShieldCheck size={15} className={styles.shieldIcon} />
                {isEn ? 'Single transaction max limit (VND)' : 'Hạn mức tối đa cho 1 giao dịch đơn lẻ (VND)'}
                {getFieldDiff('WALLET_MAX_SINGLE_TX') && <span className={styles.modifiedDot}>{modifiedLabel}</span>}
              </label>
              <span className={styles.previewFormatted}>{formatCurrencyPreview(formValues.WALLET_MAX_SINGLE_TX)}</span>
            </div>
            <div className={styles.inputWrapper}>
              <CurrencyInput name="WALLET_MAX_SINGLE_TX" value={formValues.WALLET_MAX_SINGLE_TX || ''} onChange={onChange} placeholder="20000000" />
            </div>
            <p className={styles.fieldHint}>
              {isEn
                ? 'Transfers or payments exceeding this limit will be blocked and require additional biometric verification.'
                : 'Lệnh chuyển hoặc thanh toán vượt ngưỡng này sẽ bị chặn và yêu cầu xác thực sinh trắc học bổ sung.'}
            </p>
          </div>
        </div>
      </Card>

      {/* Info sidebar */}
      <Card className={styles.infoCard}>
        <div className={styles.infoHeader}>
          <Info size={18} />
          <h4>{isEn ? 'Wallet Safety Standards' : 'Quy Chuẩn An Toàn Dòng Tiền Ví'}</h4>
        </div>
        <div className={styles.infoBody}>
          <div className={styles.infoItem}>
            <strong>{isEn ? 'Circular 23/2019/TT-NHNN Compliance:' : 'Tuân thủ Thông tư 23/2019/TT-NHNN:'}</strong>
            <p>
              {isEn
                ? 'Regulates that total digital wallet payment transactions per individual must not exceed VND 100 million per month.'
                : 'Quy định hạn mức tổng số tiền thanh toán cho các giao dịch qua ví điện tử của cá nhân không quá 100 triệu đồng/tháng.'}
            </p>
          </div>
          <div className={styles.infoItem}>
            <strong>{isEn ? 'Automatic enforcement:' : 'Cơ chế tự động áp dụng:'}</strong>
            <p>
              {isEn
                ? 'Once saved, new parameters are immediately pushed to Redis and validated by Customer Service on every transaction.'
                : 'Ngay khi bấm Lưu, các tham số mới sẽ lập tức được cập nhật vào Redis và được Customer Service kiểm tra mỗi khi thực hiện giao dịch.'}
            </p>
          </div>
          <div className={styles.infoItem}>
            <strong>{isEn ? 'Security audit trail:' : 'Kiểm toán bảo mật:'}</strong>
            <p>
              {isEn
                ? 'All value changes are logged with IP address and adjustment reason for internal audit report export.'
                : 'Mọi thay đổi giá trị sẽ được lưu vết kèm địa chỉ IP và lý do điều chỉnh để xuất báo cáo kiểm toán nội bộ.'}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};
