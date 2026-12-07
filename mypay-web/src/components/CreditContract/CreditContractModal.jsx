import React from 'react';
import { X, Printer, ShieldCheck, FileCheck, CheckCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import styles from './CreditContractModal.module.scss';

export const CreditContractModal = ({ loan, onClose }) => {
  const { isEn } = useLanguage();
  if (!loan) return null;

  const handlePrint = () => {
    window.print();
  };

  const formatVnd = (val) => {
    return (val || 0).toLocaleString('vi-VN') + ' ₫';
  };

  const formatDate = (isoString) => {
    if (!isoString) return new Date().toLocaleDateString(isEn ? 'en-US' : 'vi-VN');
    try {
      return new Date(isoString).toLocaleDateString(isEn ? 'en-US' : 'vi-VN');
    } catch {
      return isoString;
    }
  };

  const principal = Number(loan.principalAmount || loan.amount || 0);
  const interestRate = Number(loan.interestRate || 12);
  const termMonths = Number(loan.termMonths || 12);
  const monthlyPayment = Number(
    loan.monthlyPayment ||
      Math.round(principal / termMonths + principal * (interestRate / 100 / 12))
  );

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContainer} onClick={(e) => e.stopPropagation()}>
        {/* MODAL HEADER */}
        <div className={styles.modalHeader}>
          <div className={styles.headerTitle}>
            <FileCheck size={20} className={styles.icon} />
            <h3>{isEn ? 'Electronic Credit Agreement' : 'Hợp Đồng Tín Dụng Điện Tử'}</h3>
            <span className={styles.badge}>
              {isEn ? 'Verified Digital Signature' : 'Chữ Ký Số Hợp Lệ'}
            </span>
          </div>
          <button className={styles.closeBtn} onClick={onClose} aria-label={isEn ? 'Close' : 'Đóng'}>
            <X size={18} />
          </button>
        </div>

        {/* SCROLLABLE CONTRACT PAPER */}
        <div className={styles.contractScrollArea}>
          <div className={styles.contractPaper}>
            {/* National Header */}
            <div className={styles.nationalHeader}>
              <div className={styles.countryName}>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</div>
              <div className={styles.motto}>Độc lập - Tự do - Hạnh phúc</div>
              {isEn && (
                <div style={{ fontSize: '0.75rem', color: '#666666', fontStyle: 'italic', marginTop: '2px' }}>
                  (SOCIALIST REPUBLIC OF VIETNAM - Independence - Freedom - Happiness)
                </div>
              )}
              <div className={styles.dividerLine} />
            </div>

            {/* Title Block */}
            <div className={styles.contractTitleBlock}>
              <h1>HỢP ĐỒNG TÍN DỤNG TIÊU DÙNG ĐIỆN TỬ</h1>
              {isEn && (
                <div style={{ fontSize: '0.9rem', fontWeight: 600, color: '#334155', textTransform: 'uppercase', marginBottom: '4px' }}>
                  ELECTRONIC CONSUMER CREDIT AGREEMENT
                </div>
              )}
              <div className={styles.contractNumber}>
                {isEn ? 'Contract ID:' : 'Mã Hợp Đồng:'} <strong>HDTD-{loan.loanId || loan.id || '2026-001'}</strong>
              </div>
              <div className={styles.legalBasis}>
                {isEn
                  ? '(Pursuant to Civil Code 2015, Law on Credit Institutions & Law on Electronic Transactions)'
                  : '(Căn cứ Bộ Luật Dân Sự 2015, Luật Các Tổ Chức Tín Dụng & Luật Giao Dịch Điện Tử)'}
              </div>
            </div>

            {/* Contract Date */}
            <p style={{ fontSize: '0.82rem', textAlign: 'right', fontStyle: 'italic', color: '#64748b' }}>
              {isEn
                ? `Date executed: ${formatDate(loan.createdAt || new Date())}, the Parties include:`
                : `Hôm nay, ngày ${formatDate(loan.createdAt || new Date())}, các Bên gồm có:`}
            </p>

            {/* Section 1: Các bên tham gia */}
            <div className={styles.sectionTitle}>
              {isEn ? 'I. CONTRACTING PARTIES' : 'I. CÁC BÊN THAM GIA KÝ KẾT'}
            </div>
            <div className={styles.partiesGrid}>
              {/* Bên A: Cho vay */}
              <div className={styles.partyCard}>
                <h4>{isEn ? 'LENDER (PARTY A)' : 'BÊN CHO VAY (BÊN A)'}</h4>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>{isEn ? 'Institution:' : 'Tên tổ chức:'}</span>
                  <span className={styles.infoValue}>CÔNG TY CP TÀI CHÍNH MYPAY</span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>{isEn ? 'Tax ID (MST):' : 'Mã số thuế:'}</span>
                  <span className={styles.infoValue}>0317899999</span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>{isEn ? 'Headquarters:' : 'Trụ sở chính:'}</span>
                  <span className={styles.infoValue}>
                    {isEn ? 'MyPay Tower, District 1, Ho Chi Minh City' : 'Tòa nhà MyPay Tower, Q.1, TP. HCM'}
                  </span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>{isEn ? 'Authorized Rep:' : 'Đại diện:'}</span>
                  <span className={styles.infoValue}>
                    {isEn ? 'Digital Credit Committee' : 'Hội đồng Phê duyệt Tín dụng Số'}
                  </span>
                </div>
              </div>

              {/* Bên B: Người vay */}
              <div className={styles.partyCard}>
                <h4>{isEn ? 'BORROWER (PARTY B)' : 'BÊN VAY (BÊN B)'}</h4>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>{isEn ? 'Full Name:' : 'Họ và tên:'}</span>
                  <span className={styles.infoValue}>{loan.accountName || (isEn ? 'Borrower' : 'Khách hàng vay')}</span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>{isEn ? 'Account ID:' : 'Mã tài khoản:'}</span>
                  <span className={styles.infoValue}>{loan.accountId || 'CUS-USER'}</span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>{isEn ? 'eKYC Verification:' : 'Phương thức eKYC:'}</span>
                  <span className={styles.infoValue}>
                    {isEn ? 'Chip-based Citizen ID / Biometric eKYC' : 'Định danh CCCD gắn chip / Sinh trắc học'}
                  </span>
                </div>
                <div className={styles.infoRow}>
                  <span className={styles.infoLabel}>{isEn ? 'Disbursement Target:' : 'Tài khoản nhận:'}</span>
                  <span className={styles.infoValue}>
                    {isEn ? 'MyPay Digital Wallet' : 'Ví điện tử MyPay'}
                  </span>
                </div>
              </div>
            </div>

            {/* Section 2: Điều khoản vay vốn */}
            <div className={styles.sectionTitle}>
              {isEn ? 'II. CREDIT TERMS & REPAYMENT' : 'II. ĐIỀU KHOẢN VAY VỐN & TRẢ NỢ'}
            </div>
            <table className={styles.termsTable}>
              <tbody>
                <tr>
                  <th>{isEn ? 'Principal Credit Line:' : 'Số tiền vốn vay (Hạn mức):'}</th>
                  <td className={styles.highlightAmount}>{formatVnd(principal)}</td>
                </tr>
                <tr>
                  <th>{isEn ? 'Loan Purpose:' : 'Mục đích sử dụng vốn:'}</th>
                  <td>{isEn ? 'Personal living & consumer expenses' : 'Tiêu dùng cá nhân phục vụ đời sống'}</td>
                </tr>
                <tr>
                  <th>{isEn ? 'Tenor / Duration:' : 'Thời hạn cho vay:'}</th>
                  <td>{termMonths} {isEn ? 'months from disbursement date' : 'tháng kể từ ngày giải ngân'}</td>
                </tr>
                <tr>
                  <th>{isEn ? 'Nominal Interest Rate:' : 'Lãi suất danh nghĩa:'}</th>
                  <td>{interestRate}% {isEn ? '/ year' : '/ năm'}</td>
                </tr>
                <tr>
                  <th>{isEn ? 'Interest Calculation Method:' : 'Phương thức tính lãi:'}</th>
                  <td style={{ fontWeight: 600 }}>
                    {loan.interestMethod === 'FLAT_RATE'
                      ? (isEn
                          ? 'Flat Rate (Fixed monthly repayment amount)'
                          : 'Lãi suất trên dư nợ gốc ban đầu (Flat Rate - Số tiền trả hàng tháng cố định)')
                      : (isEn
                          ? 'Reducing Balance Method (Interest decreases as principal is repaid)'
                          : 'Lãi suất trên dư nợ giảm dần (Reducing Balance Method - Giảm dần theo nợ gốc còn lại)')}
                  </td>
                </tr>
                <tr>
                  <th>{isEn ? 'Estimated Monthly Payment:' : 'Ước tính trả góp hàng tháng:'}</th>
                  <td>
                    {loan.interestMethod === 'FLAT_RATE'
                      ? `${formatVnd(monthlyPayment)} / ${isEn ? 'month (Fixed all cycles)' : 'tháng (Cố định mọi kỳ)'}`
                      : `${isEn ? 'From' : 'Từ'} ${formatVnd(monthlyPayment)} / ${isEn ? 'month (Declining gradually)' : 'tháng (Giảm dần đều)'}`}
                  </td>
                </tr>
                <tr>
                  <th>{isEn ? 'Disbursement Channel:' : 'Phương thức giải ngân:'}</th>
                  <td>{isEn ? 'Automated release into Party B MyPay Digital Wallet upon execution' : 'Cấp vốn tự động vào Ví điện tử MyPay của Bên B ngay khi ký duyệt'}</td>
                </tr>
                <tr>
                  <th>{isEn ? 'Auto-Debit Source:' : 'Tài khoản trích nợ tự động:'}</th>
                  <td>{isEn ? 'Party B MyPay Digital Wallet / Linked Bank Account' : 'Ví điện tử MyPay / Tài khoản ngân hàng liên kết của Bên B'}</td>
                </tr>
              </tbody>
            </table>

            {/* Section 3: Cam kết pháp lý */}
            <div className={styles.sectionTitle}>
              {isEn ? 'III. LEGAL COMMITMENTS & DIGITAL SIGNATURES' : 'III. CAM KẾT & CHỮ KÝ ĐIỆN TỬ'}
            </div>
            <p className={styles.clauseText}>
              {isEn
                ? '1. Party B agrees to use the loan strictly for legitimate consumer purposes and assumes the legal obligation to make full, timely periodic repayments of principal and interest as established by the system Repayment Schedule.'
                : '1. Bên B cam kết sử dụng vốn vay đúng mục đích tiêu dùng hợp pháp và có nghĩa vụ thanh toán đầy đủ, đúng hạn gốc và lãi theo Lịch Trả Nợ đã được hệ thống công bố.'}
            </p>
            <p className={styles.clauseText}>
              {isEn
                ? '2. This agreement is executed electronically with equal legal validity to physical written documents under the Law on Electronic Transactions. Both parties recognize digital signatures, OTP verification codes, and biometric tokens as conclusive proof of mutual agreement.'
                : '2. Hợp đồng này được lập dưới dạng điện tử, có giá trị pháp lý tương đương văn bản giấy theo quy định của Luật Giao dịch điện tử. Hai bên thừa nhận chữ ký số, mã xác thực OTP và sinh trắc học là bằng chứng xác thực việc đồng thuận ký kết.'}
            </p>

            {/* Signatures Block */}
            <div className={styles.signaturesBlock}>
              {/* Bên A */}
              <div className={styles.sigCol}>
                <div className={styles.sigTitle}>{isEn ? 'REPRESENTATIVE OF LENDER (PARTY A)' : 'ĐẠI DIỆN BÊN CHO VAY (BÊN A)'}</div>
                <div className={styles.sigSub}>{isEn ? 'Digitally certified by MyPay Core' : 'Đã chứng thực số bởi MyPay Core'}</div>
                <div className={styles.digitalBadge}>
                  <ShieldCheck size={28} />
                  <span className={styles.badgeText}>MYPAY DIGITAL SIGNATURE</span>
                  <span className={styles.badgeMeta}>{isEn ? 'Executed on:' : 'Ký duyệt điện tử:'} {formatDate(loan.createdAt)}</span>
                </div>
                <div className={styles.sigName}>{isEn ? 'Credit Committee' : 'Ban Phê Duyệt Tín Dụng'}</div>
              </div>

              {/* Bên B */}
              <div className={styles.sigCol}>
                <div className={styles.sigTitle}>{isEn ? 'BORROWER (PARTY B)' : 'NGƯỜI VAY (BÊN B)'}</div>
                <div className={styles.sigSub}>{isEn ? 'Authenticated via OTP & Biometric' : 'Đã xác thực chữ ký điện tử qua OTP/Biometric'}</div>
                <div className={styles.digitalBadge}>
                  <CheckCircle size={28} />
                  <span className={styles.badgeText}>CUSTOMER VERIFIED</span>
                  <span className={styles.badgeMeta}>{isEn ? 'Valid Digital Consent' : 'Xác nhận điện tử hợp lệ'}</span>
                </div>
                <div className={styles.sigName}>{loan.accountName || (isEn ? 'Customer' : 'Khách hàng')}</div>
              </div>
            </div>
          </div>
        </div>

        {/* MODAL FOOTER */}
        <div className={styles.modalFooter}>
          <button className={styles.printBtn} onClick={handlePrint}>
            <Printer size={16} /> {isEn ? 'Print / Save PDF Agreement' : 'In / Lưu PDF Hợp Đồng'}
          </button>
          <button className={styles.closeActionBtn} onClick={onClose}>
            {isEn ? 'Close' : 'Đóng'}
          </button>
        </div>
      </div>
    </div>
  );
};
