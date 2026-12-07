import React from 'react';
import { Card } from '../../../components/Card/Card';
import { Percent, Info, AlertOctagon, Calculator } from 'lucide-react';
import { useLanguage } from '../../../context/LanguageContext';
import styles from '../Settings.module.scss';

export const FeePenaltySettingsCard = ({ formValues, onChange, originalValues }) => {
  const { isEn } = useLanguage();
  const getFieldDiff = (key) => originalValues[key] !== formValues[key];
  const modifiedLabel = isEn ? '• Modified' : '• Đã sửa';

  return (
    <div className={styles.settingsGrid}>
      <Card className={styles.configCard}>
        <div className={styles.cardHeader}>
          <div className={styles.cardIconBox}><Percent size={20} /></div>
          <div>
            <h3 className={styles.cardTitle}>
              {isEn ? 'Platform Fee Schedule & Overdue Penalty' : 'Biểu Phí Nền Tảng & Lãi Phạt Quá Hạn'}
            </h3>
            <p className={styles.cardSubtitle}>
              {isEn
                ? 'Set appraisal fee rate, periodic management fee and overdue debt penalty mechanism'
                : 'Thiết lập tỷ lệ phí dịch vụ thẩm định, phí quản lý định kỳ và cơ chế phạt nợ quá hạn'}
            </p>
          </div>
        </div>

        <div className={styles.formFields}>
          {/* Phí thẩm định */}
          <div className={styles.fieldGroup}>
            <div className={styles.labelRow}>
              <label className={styles.fieldLabel}>
                {isEn ? 'Appraisal & asset valuation fee rate (%)' : 'Tỷ lệ phí thẩm định hồ sơ & định giá tài sản (%)'}
                {getFieldDiff('FEE_APPRAISAL_PERCENT') && <span className={styles.modifiedDot}>{modifiedLabel}</span>}
              </label>
              <span className={styles.previewFormatted}>
                {formValues.FEE_APPRAISAL_PERCENT || 0}% / {isEn ? 'disbursement value' : 'giá trị giải ngân'}
              </span>
            </div>
            <div className={styles.inputWrapper}>
              <input
                type="number"
                name="FEE_APPRAISAL_PERCENT"
                value={formValues.FEE_APPRAISAL_PERCENT || ''}
                onChange={(e) => onChange('FEE_APPRAISAL_PERCENT', e.target.value)}
                className={styles.textInput}
                placeholder="1.5"
                min="0"
                max="10"
                step="0.1"
              />
            </div>
            <p className={styles.fieldHint}>
              {isEn
                ? 'Deducted once directly from the disbursement amount to the wallet or collected before contract signing.'
                : 'Khấu trừ một lần trực tiếp vào số tiền giải ngân vào ví hoặc thu trước khi ký hợp đồng.'}
            </p>
          </div>

          {/* Phí quản lý nền tảng */}
          <div className={styles.fieldGroup}>
            <div className={styles.labelRow}>
              <label className={styles.fieldLabel}>
                {isEn ? 'Periodic account management fee rate (%)' : 'Tỷ lệ phí quản lý tài khoản vay định kỳ (%)'}
                {getFieldDiff('FEE_MANAGEMENT_PERCENT') && <span className={styles.modifiedDot}>{modifiedLabel}</span>}
              </label>
              <span className={styles.previewFormatted}>
                {formValues.FEE_MANAGEMENT_PERCENT || 0}% / {isEn ? 'month' : 'tháng'}
              </span>
            </div>
            <div className={styles.inputWrapper}>
              <input
                type="number"
                name="FEE_MANAGEMENT_PERCENT"
                value={formValues.FEE_MANAGEMENT_PERCENT || ''}
                onChange={(e) => onChange('FEE_MANAGEMENT_PERCENT', e.target.value)}
                className={styles.textInput}
                placeholder="0.5"
                min="0"
                max="5"
                step="0.05"
              />
            </div>
            <p className={styles.fieldHint}>
              {isEn
                ? 'System maintenance and automated debt reminder costs charged on outstanding principal each installment.'
                : 'Chi phí bảo trì hệ thống và dịch vụ nhắc nợ tự động tính trên dư nợ gốc mỗi kỳ trả góp.'}
            </p>
          </div>

          {/* Overdue penalty rate */}
          <div className={styles.fieldGroup}>
            <div className={styles.labelRow}>
              <label className={styles.fieldLabel}>
                <AlertOctagon size={15} className={styles.penaltyIcon} />
                {isEn ? 'Overdue debt penalty rate (% / day)' : 'Tỷ lệ phạt nợ quá hạn (% / ngày)'}
                {getFieldDiff('PENALTY_OVERDUE_DAILY_RATE') && <span className={styles.modifiedDot}>{modifiedLabel}</span>}
              </label>
              <span className={styles.previewFormatted}>
                {formValues.PENALTY_OVERDUE_DAILY_RATE || 0}% / {isEn ? 'day overdue' : 'ngày trễ hạn'}
              </span>
            </div>
            <div className={styles.inputWrapper}>
              <input
                type="number"
                name="PENALTY_OVERDUE_DAILY_RATE"
                value={formValues.PENALTY_OVERDUE_DAILY_RATE || ''}
                onChange={(e) => onChange('PENALTY_OVERDUE_DAILY_RATE', e.target.value)}
                className={styles.textInput}
                placeholder="0.05"
                min="0"
                max="1"
                step="0.01"
              />
            </div>
            <p className={styles.fieldHint}>
              {isEn
                ? 'Applied cumulatively each day from the contract due date when the customer has not fully paid principal/interest.'
                : 'Áp dụng tính lũy kế mỗi ngày kể từ ngày đến hạn hợp đồng mà khách hàng chưa thanh toán đầy đủ gốc/lãi.'}
            </p>
          </div>
        </div>
      </Card>

      {/* Thông tin hỗ trợ */}
      <Card className={styles.infoCard}>
        <div className={styles.infoHeader}>
          <Calculator size={18} />
          <h4>{isEn ? 'Legal Framework & Penalty Rate Cap' : 'Khung Pháp Lý & Trần Lãi Phạt'}</h4>
        </div>
        <div className={styles.infoBody}>
          <div className={styles.infoItem}>
            <strong>{isEn ? 'Civil Code ceiling:' : 'Giới hạn trần theo Bộ luật Dân sự:'}</strong>
            <p>
              {isEn
                ? 'Overdue interest by agreement cannot exceed 150% of the agreed in-term loan interest rate.'
                : 'Lãi suất quá hạn theo thỏa thuận nhưng không được vượt quá 150% mức lãi suất cho vay trong hạn của kỳ tương ứng.'}
            </p>
          </div>
          <div className={styles.infoItem}>
            <strong>{isEn ? 'Revenue ledger recognition:' : 'Ghi nhận sổ cái doanh thu:'}</strong>
            <p>
              {isEn
                ? 'All appraisal fees and penalty interest collected are auto-credited (CREDIT) to REVENUE_ACCOUNT in Payment Service.'
                : 'Mọi khoản phí thẩm định và lãi phạt thu được sẽ tự động hạch toán ghi có (CREDIT) vào tài khoản REVENUE_ACCOUNT trong Payment Service.'}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};
