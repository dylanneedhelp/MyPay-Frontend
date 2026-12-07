import React from 'react';
import { Card } from '../../../components/Card/Card';
import { Landmark, Info, Award, Gauge } from 'lucide-react';
import { useLanguage } from '../../../context/LanguageContext';
import styles from '../Settings.module.scss';

import { CurrencyInput } from '../../../components/CurrencyInput/CurrencyInput';

export const LoanSettingsCard = ({ formValues, onChange, originalValues }) => {
  const { isEn } = useLanguage();

  const getFieldDiff = (key) => originalValues[key] !== formValues[key];
  const modifiedLabel = isEn ? '• Modified' : '• Đã sửa';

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
          <div className={styles.cardIconBox}><Landmark size={20} /></div>
          <div>
            <h3 className={styles.cardTitle}>
              {isEn ? 'Credit Limits by Credit Score Tier' : 'Hạn Mức Tín Dụng Theo Thang Điểm Vay'}
            </h3>
            <p className={styles.cardSubtitle}>
              {isEn
                ? 'Configure loan ceilings by DTI credit score and customer rating tiers'
                : 'Cấu hình trần cho vay theo điểm tín dụng DTI và phân hạng uy tín của khách hàng'}
            </p>
          </div>
        </div>

        <div className={styles.formFields}>
          {/* Minimum credit score */}
          <div className={styles.fieldGroup}>
            <div className={styles.labelRow}>
              <label className={styles.fieldLabel}>
                <Gauge size={15} />
                {isEn ? 'Minimum credit score to accept applications' : 'Điểm tín dụng tối thiểu được tiếp nhận hồ sơ'}
                {getFieldDiff('LOAN_CREDIT_SCORE_MIN') && <span className={styles.modifiedDot}>{modifiedLabel}</span>}
              </label>
              <span className={styles.previewFormatted}>
                {formValues.LOAN_CREDIT_SCORE_MIN || 450} / 850 {isEn ? 'pts' : 'điểm'}
              </span>
            </div>
            <div className={styles.inputWrapper}>
              <input
                type="number"
                name="LOAN_CREDIT_SCORE_MIN"
                value={formValues.LOAN_CREDIT_SCORE_MIN || ''}
                onChange={(e) => onChange('LOAN_CREDIT_SCORE_MIN', e.target.value)}
                className={styles.textInput}
                placeholder="450"
                min="300"
                max="850"
              />
            </div>
            <p className={styles.fieldHint}>
              {isEn
                ? 'Applications with a calculated credit score below this level will be automatically rejected at submission.'
                : 'Hồ sơ có điểm tín dụng tính toán dưới mức này sẽ bị hệ thống tự động từ chối ngay tại khâu nộp đơn.'}
            </p>
          </div>

          {/* Tier 1 – Platinum (score >= 750) */}
          <div className={styles.fieldGroup}>
            <div className={styles.labelRow}>
              <label className={styles.fieldLabel}>
                <Award size={15} className={styles.tier1Icon} />
                {isEn ? 'Platinum Tier max limit (Score ≥ 750)' : 'Hạn mức tối đa Hạng Bạch Kim (Điểm ≥ 750)'}
                {getFieldDiff('LOAN_MAX_TIER_1') && <span className={styles.modifiedDot}>{modifiedLabel}</span>}
              </label>
              <span className={styles.previewFormatted}>{formatCurrencyPreview(formValues.LOAN_MAX_TIER_1)}</span>
            </div>
            <div className={styles.inputWrapper}>
              <CurrencyInput name="LOAN_MAX_TIER_1" value={formValues.LOAN_MAX_TIER_1 || ''} onChange={onChange} placeholder="100000000" />
            </div>
            <p className={styles.fieldHint}>
              {isEn
                ? 'Customers with clean credit history and DTI ratio < 25%.'
                : 'Khách hàng có lịch sử tín dụng sạch, tỷ lệ nợ/thu nhập DTI < 25%.'}
            </p>
          </div>

          {/* Tier 2 – Gold (score 600-749) */}
          <div className={styles.fieldGroup}>
            <div className={styles.labelRow}>
              <label className={styles.fieldLabel}>
                <Award size={15} className={styles.tier2Icon} />
                {isEn ? 'Gold Tier max limit (Score 600–749)' : 'Hạn mức tối đa Hạng Vàng (Điểm 600 - 749)'}
                {getFieldDiff('LOAN_MAX_TIER_2') && <span className={styles.modifiedDot}>{modifiedLabel}</span>}
              </label>
              <span className={styles.previewFormatted}>{formatCurrencyPreview(formValues.LOAN_MAX_TIER_2)}</span>
            </div>
            <div className={styles.inputWrapper}>
              <CurrencyInput name="LOAN_MAX_TIER_2" value={formValues.LOAN_MAX_TIER_2 || ''} onChange={onChange} placeholder="50000000" />
            </div>
            <p className={styles.fieldHint}>
              {isEn
                ? 'Standard customers with stable income, DTI between 25% and 40%.'
                : 'Khách hàng tiêu chuẩn, nguồn thu nhập ổn định, DTI từ 25% đến 40%.'}
            </p>
          </div>

          {/* Tier 3 – Silver (score 450-599) */}
          <div className={styles.fieldGroup}>
            <div className={styles.labelRow}>
              <label className={styles.fieldLabel}>
                <Award size={15} className={styles.tier3Icon} />
                {isEn ? 'Silver Tier max limit (Score 450–599)' : 'Hạn mức tối đa Hạng Bạc (Điểm 450 - 599)'}
                {getFieldDiff('LOAN_MAX_TIER_3') && <span className={styles.modifiedDot}>{modifiedLabel}</span>}
              </label>
              <span className={styles.previewFormatted}>{formatCurrencyPreview(formValues.LOAN_MAX_TIER_3)}</span>
            </div>
            <div className={styles.inputWrapper}>
              <CurrencyInput name="LOAN_MAX_TIER_3" value={formValues.LOAN_MAX_TIER_3 || ''} onChange={onChange} placeholder="20000000" />
            </div>
            <p className={styles.fieldHint}>
              {isEn
                ? 'New customers or variable income, DTI between 40% and 50%.'
                : 'Khách hàng mới hoặc thu nhập biến động, DTI từ 40% đến 50%.'}
            </p>
          </div>
        </div>
      </Card>

      {/* Info sidebar */}
      <Card className={styles.infoCard}>
        <div className={styles.infoHeader}>
          <Info size={18} />
          <h4>{isEn ? 'Credit Risk Management Principles' : 'Nguyên Tắc Quản Trị Rủi Ro Tín Dụng'}</h4>
        </div>
        <div className={styles.infoBody}>
          <div className={styles.infoItem}>
            <strong>{isEn ? 'Approval authority:' : 'Thẩm quyền phê duyệt:'}</strong>
            <p>
              {isEn
                ? 'The Approval Manager (APPROVER) cannot grant a loan limit exceeding the configured ceiling for the applicant\'s score tier.'
                : 'Trưởng phòng Tín dụng (APPROVER) khi duyệt đơn vay tại Hàng chờ sẽ không được phép cấp hạn mức vượt quá trần cấu hình theo phân hạng điểm này.'}
            </p>
          </div>
          <div className={styles.infoItem}>
            <strong>{isEn ? 'DTI algorithm:' : 'Thuật toán DTI:'}</strong>
            <p>
              {isEn
                ? 'Credit score is auto-calculated based on: occupation, proven income, overdue loan history and debt-to-income ratio (DTI).'
                : 'Điểm tín dụng được tính toán tự động dựa trên: Nghề nghiệp, Thu nhập chứng minh, Lịch sử nợ quá hạn và Tỷ lệ nợ trên thu nhập (DTI).'}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

