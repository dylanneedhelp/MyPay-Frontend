import React, { useState } from 'react';
import { X, FileText, User, Briefcase, Users, FileImage, Download, CheckCircle, AlertTriangle, ShieldCheck, RefreshCw } from 'lucide-react';
import { Button } from '../../components/Button/Button';
import styles from './LoanAppraisalModal.module.scss';
import api from '../../config/axios';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, BorderStyle, WidthType } from 'docx';
import { saveAs } from 'file-saver';

export const LoanAppraisalModal = ({ applicationData, onClose, onAppraiseSuccess }) => {
  const { user } = useAuth();
  const { isEn } = useLanguage();
  const currentAppraiserName = user?.fullName || user?.name || user?.username || (isEn ? 'Credit Appraiser' : 'Chuyên viên thẩm định');
  const [valuationMethod, setValuationMethod] = useState('DIRECT_COMPARISON');
  const [estimatedValue, setEstimatedValue] = useState('');
  const [approvedAmount, setApprovedAmount] = useState('');
  const [creditScore, setCreditScore] = useState(720);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [zoomedImage, setZoomedImage] = useState(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  if (!applicationData) return null;

  const formatCurrencyInput = (value) => {
    if (!value) return '';
    const numericValue = value.replace(/\D/g, '');
    return numericValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  };

  const parseCurrencyString = (value) => {
    if (!value) return 0;
    return parseInt(value.replace(/\./g, ''), 10);
  };

  const calcDtiAndSuggestScore = (approvedVal) => {
    const rawApproved = parseCurrencyString(approvedVal) || applicationData?.requestedAmount || 0;
    const income = Number(applicationData?.monthlyIncome) || 10000000;
    const term = Number(applicationData?.termMonths) || 12;
    const monthlyPmt = rawApproved / term;
    const dtiRatio = (monthlyPmt / income) * 100;
    let suggested = 720;
    if (dtiRatio <= 20) suggested = 780;
    else if (dtiRatio <= 35) suggested = 720;
    else if (dtiRatio <= 50) suggested = 620;
    else suggested = 510;
    return { dti: dtiRatio.toFixed(1), suggested };
  };

  const handleEstimatedChange = (e) => setEstimatedValue(formatCurrencyInput(e.target.value));
  const handleApprovedChange = (e) => {
    const formatted = formatCurrencyInput(e.target.value);
    setApprovedAmount(formatted);
    const { suggested } = calcDtiAndSuggestScore(formatted);
    setCreditScore(suggested);
  };

  const appendMillions = (setter, currentValue) => {
    const currentNum = parseCurrencyString(currentValue);
    if (currentNum > 0) setter(formatCurrencyInput((currentNum * 1000000).toString()));
  };

  const handleCopyRequestedAmount = () => {
    if (applicationData.requestedAmount) {
      setApprovedAmount(formatCurrencyInput(applicationData.requestedAmount.toString()));
    }
  };

  const handleExportDocx = () => {
    const rawEstimated = parseCurrencyString(estimatedValue);
    const rawApproved = parseCurrencyString(approvedAmount);

    if (!rawEstimated || !rawApproved) {
      alert(isEn ? "Please fill in 'Estimated Collateral Value' and 'Proposed Credit Limit' before exporting report." : "Vui lòng điền đủ 'Giá trị ước tính' và 'Đề xuất duyệt' trước khi xuất báo cáo.");
      return;
    }

    // Map Enum thành tên hiển thị
    const methodNames = isEn ? {
      'DIRECT_COMPARISON': 'Direct Comparison Method',
      'INCOME_BASED': 'Income-based Valuation',
      'CREDIT_SCORE': 'Credit Score Method'
    } : {
      'DIRECT_COMPARISON': 'So sánh trực tiếp (Direct Comparison)',
      'INCOME_BASED': 'Dựa trên thu nhập (Income Based)',
      'CREDIT_SCORE': 'Điểm tín dụng (Credit Score)'
    };

    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          // Tiêu đề báo cáo
          new Paragraph({
            text: isEn ? "LOAN APPRAISAL & VALUATION REPORT" : "BÁO CÁO THẨM ĐỊNH CHO VAY",
            heading: HeadingLevel.TITLE,
            alignment: "center",
            spacing: { after: 400 },
          }),

          // THÔNG TIN HỒ SƠ
          new Paragraph({ text: isEn ? "1. Application Dossier Summary" : "1. Thông Tin Hồ Sơ", heading: HeadingLevel.HEADING_1, spacing: { before: 200, after: 100 } }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              createTableRow(isEn ? "Application ID" : "Mã Hồ Sơ (App ID)", applicationData.id),
              createTableRow(isEn ? "Customer Name" : "Tên Khách Hàng", applicationData.accountName),
              createTableRow(isEn ? "Submission Date" : "Ngày Nộp Hồ Sơ", new Date(applicationData.createdAt).toLocaleDateString(isEn ? 'en-US' : 'vi-VN')),
              createTableRow(isEn ? "Loan Purpose" : "Mục Đích Vay", applicationData.purpose),
              createTableRow(isEn ? "Requested Amount" : "Số Tiền Yêu Cầu", `${applicationData.requestedAmount?.toLocaleString(isEn ? 'en-US' : 'vi-VN')} VND`),
              createTableRow(isEn ? "Loan Term" : "Kỳ Hạn Vay", isEn ? `${applicationData.termMonths} months` : `${applicationData.termMonths} tháng`),
            ],
          }),

          // THÔNG TIN TÀI CHÍNH & THAM CHIẾU
          new Paragraph({ text: isEn ? "2. Customer Profile & References" : "2. Thông Tin Khách Hàng & Tham Chiếu", heading: HeadingLevel.HEADING_1, spacing: { before: 300, after: 100 } }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              createTableRow(isEn ? "Occupation" : "Nghề Nghiệp", applicationData.occupation || 'N/A'),
              createTableRow(isEn ? "Monthly Income" : "Thu Nhập Hàng Tháng", `${applicationData.monthlyIncome?.toLocaleString(isEn ? 'en-US' : 'vi-VN') || 'N/A'} VND`),
              createTableRow(isEn ? "Reference Contact" : "Người Tham Chiếu", applicationData.referenceName || 'N/A'),
              createTableRow(isEn ? "Reference Phone" : "SĐT Tham Chiếu", applicationData.referencePhone || 'N/A'),
            ],
          }),

          // KẾT QUẢ ĐỊNH GIÁ TỪ APPRAISER
          new Paragraph({ text: isEn ? "3. Valuation Findings (For Credit Committee)" : "3. Kết Quả Định Giá (Phần dành cho Bộ Phận Phê Duyệt)", heading: HeadingLevel.HEADING_1, spacing: { before: 300, after: 100 } }),
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              createTableRow(isEn ? "Appraiser Specialist" : "Chuyên Viên Thẩm Định", currentAppraiserName),
              createTableRow(isEn ? "Valuation Method" : "Phương Pháp Định Giá", methodNames[valuationMethod]),
              createTableRow(isEn ? "Credit Score (DTI)" : "Điểm Tín Dụng (Credit Score)", isEn ? `${creditScore} pts` : `${creditScore} điểm`),
              createTableRow(isEn ? "Estimated Collateral Value" : "Giá Trị Ước Tính", `${rawEstimated.toLocaleString(isEn ? 'en-US' : 'vi-VN')} VND`),
              createTableRow(isEn ? "Proposed Credit Limit" : "Đề Xuất Duyệt (Hạn Mức)", `${rawApproved.toLocaleString(isEn ? 'en-US' : 'vi-VN')} VND`),
            ],
          }),

          // GHI CHÚ
          new Paragraph({ text: isEn ? "4. Risk Evaluation & Underwriting Notes" : "4. Ghi Chú & Đánh Giá Rủi Ro", heading: HeadingLevel.HEADING_1, spacing: { before: 300, after: 100 } }),
          new Paragraph({
            children: [new TextRun(notes || (isEn ? "Eligible for loan approval. No adverse underwriting risks detected." : "Đủ điều kiện cho vay. Không phát hiện rủi ro bất thường."))],
            spacing: { before: 100, after: 400 },
          }),

          // CHỮ KÝ
          new Paragraph({
            children: [
              new TextRun({ text: isEn ? `Report Exported: ${new Date().toLocaleDateString('en-US')}` : `Ngày xuất báo cáo: ${new Date().toLocaleDateString('vi-VN')}`, italics: true }),
            ],
            alignment: "right",
            spacing: { before: 200 }
          }),
          new Paragraph({
            spacing: { before: 100 }
          }),
          new Paragraph({
            children: [new TextRun({ text: currentAppraiserName, bold: true })],
            alignment: "right",
            spacing: { before: 500, after: 50 }
          }),
          new Paragraph({
            children: [new TextRun(isEn ? "(Signature and full name)" : "(Ký và ghi rõ họ tên)")],
            alignment: "right",
          }),
        ],
      }]
    });

    Packer.toBlob(doc).then((blob) => {
      saveAs(blob, `Bao_Cao_Tham_Dinh_${applicationData.accountName.replace(/\s+/g, '_')}_${applicationData.id.substring(0, 6)}.docx`);
    });
  };

  // Hàm Helper để tạo Table Row chuẩn cho DOCX
  const createTableRow = (label, value) => {
    return new TableRow({
      children: [
        new TableCell({
          width: { size: 30, type: WidthType.PERCENTAGE },
          children: [new Paragraph({ children: [new TextRun({ text: label, bold: true })] })],
          margins: { top: 100, bottom: 100, left: 100, right: 100 }
        }),
        new TableCell({
          width: { size: 70, type: WidthType.PERCENTAGE },
          children: [new Paragraph({ text: String(value) })],
          margins: { top: 100, bottom: 100, left: 100, right: 100 }
        }),
      ],
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const rawEstimated = parseCurrencyString(estimatedValue);
    const rawApproved = parseCurrencyString(approvedAmount);

    if (!rawEstimated || !rawApproved) {
      alert('Vui lòng nhập đầy đủ giá trị ước tính và số tiền đề xuất duyệt');
      return;
    }
    if (rawApproved > rawEstimated) {
      alert('Lỗi: Số tiền duyệt không được lớn hơn Giá trị ước tính!');
      return;
    }

    setShowConfirmDialog(true);
  };

  const handleConfirmSubmit = async () => {
    const rawEstimated = parseCurrencyString(estimatedValue);
    const rawApproved = parseCurrencyString(approvedAmount);

    try {
      setLoading(true);
      const payload = {
        valuationMethod: valuationMethod,
        estimatedValue: rawEstimated,
        approvedAmount: rawApproved,
        creditScore: Number(creditScore) || 720,
        notes: notes || (isEn ? 'Eligible for loan approval' : 'Đủ điều kiện cho vay')
      };
      await api.post(`/admin/loans/applications/${applicationData.id}/appraise`, payload);
      setShowConfirmDialog(false);
      onAppraiseSuccess();
    } catch (error) {
      console.error('Failed to appraise application:', error);
      alert(isEn ? ('Appraisal submission error: ' + (error.response?.data?.message || 'Server Error')) : ('Lỗi khi thẩm định đơn vay: ' + (error.response?.data?.message || 'Server Error')));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className={styles.modalOverlay} onClick={onClose}>
        <div className={styles.modalContent} onClick={e => e.stopPropagation()}>

          <div className={styles.modalHeader}>
            <div className={styles.headerTitle}>
              <FileText size={24} color="#131517" />
              <div>
                <h2>{isEn ? 'Loan Appraisal Dossier Details' : 'Chi Tiết Thẩm Định Hồ Sơ'}</h2>
                <span className={styles.appId}>ID: {applicationData.id.substring(0, 13).toUpperCase()}</span>
              </div>
            </div>
            <button className={styles.closeBtn} onClick={onClose}><X size={24} /></button>
          </div>

          <div className={styles.modalBody}>
            {/* ====== CỘT TRÁI: THÔNG TIN HỒ SƠ ====== */}
            <div className={styles.leftColumn}>

              <div className={styles.infoGroup}>
                <h3><User size={18} /> {isEn ? 'Basic Information' : 'Thông tin cơ bản'}</h3>
                <div className={styles.grid2Col}>
                  <div className={styles.infoBlock}>
                    <span className={styles.label}>{isEn ? 'Customer' : 'Khách hàng'}</span>
                    <span className={styles.value}>{applicationData.accountName}</span>
                  </div>
                  <div className={styles.infoBlock}>
                    <span className={styles.label}>{isEn ? 'Status' : 'Trạng thái'}</span>
                    <span className={`${styles.statusBadge} ${styles[applicationData.status.toLowerCase()] || ''}`}>
                      {applicationData.status}
                    </span>
                  </div>
                  <div className={styles.infoBlock}>
                    <span className={styles.label}>{isEn ? 'Application Date' : 'Ngày nộp hồ sơ'}</span>
                    <span className={styles.value}>{new Date(applicationData.createdAt).toLocaleDateString(isEn ? 'en-US' : 'vi-VN')}</span>
                  </div>
                  <div className={styles.infoBlock}>
                    <span className={styles.label}>{isEn ? 'Last Updated' : 'Cập nhật lần cuối'}</span>
                    <span className={styles.value}>{new Date(applicationData.updatedAt).toLocaleDateString(isEn ? 'en-US' : 'vi-VN')}</span>
                  </div>
                </div>
              </div>

              <div className={styles.infoGroup}>
                <h3><Briefcase size={18} /> {isEn ? 'Loan Demand & Financials' : 'Nhu cầu vay & Tài chính'}</h3>
                <div className={styles.grid2Col}>
                  <div className={styles.infoBlock}>
                    <span className={styles.label}>{isEn ? 'Requested Amount' : 'Số tiền yêu cầu'}</span>
                    <span className={styles.highlightValue}>{applicationData.requestedAmount?.toLocaleString('vi-VN')} VND</span>
                  </div>
                  <div className={styles.infoBlock}>
                    <span className={styles.label}>{isEn ? 'Term' : 'Kỳ hạn'}</span>
                    <span className={styles.value}>{applicationData.termMonths} {isEn ? 'months' : 'tháng'}</span>
                  </div>
                  <div className={styles.infoBlock}>
                    <span className={styles.label}>{isEn ? 'Interest Method' : 'Phương thức tính lãi'}</span>
                    <span className={styles.value} style={{ fontWeight: 650, color: 'var(--text-main, #14151c)' }}>
                      {applicationData.interestMethod === 'FLAT_RATE' ? (isEn ? '📊 Fixed Flat Rate' : '📊 Lãi phẳng cố định') : (isEn ? '📉 Reducing Balance' : '📉 Dư nợ giảm dần')}
                    </span>
                  </div>
                  <div className={styles.infoBlock}>
                    <span className={styles.label}>{isEn ? 'Occupation' : 'Nghề nghiệp'}</span>
                    <span className={styles.value}>{applicationData.occupation || 'N/A'}</span>
                  </div>
                  <div className={styles.infoBlock}>
                    <span className={styles.label}>{isEn ? 'Monthly Income' : 'Thu nhập hàng tháng'}</span>
                    <span className={styles.value}>{applicationData.monthlyIncome?.toLocaleString('vi-VN') || 'N/A'} VND</span>
                  </div>
                  <div className={`${styles.infoBlock} ${styles.fullWidth}`}>
                    <span className={styles.label}>{isEn ? 'Loan Purpose' : 'Mục đích vay'}</span>
                    <span className={styles.value}>{applicationData.purpose}</span>
                  </div>
                </div>
              </div>

              <div className={styles.infoGroup}>
                <h3><Users size={18} /> {isEn ? 'Reference Contact' : 'Người tham chiếu'}</h3>
                <div className={styles.grid2Col}>
                  <div className={styles.infoBlock}>
                    <span className={styles.label}>{isEn ? 'Full Name' : 'Họ và tên'}</span>
                    <span className={styles.value}>{applicationData.referenceName || 'N/A'}</span>
                  </div>
                  <div className={styles.infoBlock}>
                    <span className={styles.label}>{isEn ? 'Phone Number' : 'Số điện thoại'}</span>
                    <span className={styles.value}>{applicationData.referencePhone || 'N/A'}</span>
                  </div>
                </div>
              </div>

              <div className={styles.imageSection}>
                <h3><FileImage size={18} /> {isEn ? 'Income Verification Document' : 'Chứng minh thu nhập'}</h3>
                <div className={styles.imageBox}>
                  {applicationData.incomeProofUrl ? (
                    <img
                      src={applicationData.incomeProofUrl}
                      alt={isEn ? "Income proof" : "Chứng minh thu nhập"}
                      onClick={() => setZoomedImage(applicationData.incomeProofUrl)}
                    />
                  ) : (
                    <div className={styles.emptyImage}>{isEn ? 'No proof document uploaded' : 'Không có ảnh chứng minh'}</div>
                  )}
                </div>
              </div>
            </div>

            {/* ====== CỘT PHẢI: FORM THẨM ĐỊNH ====== */}
            <div className={styles.rightColumn}>
              <form className={styles.formSection} onSubmit={handleSubmit}>
                <div className={styles.formHeader}>
                  <h3>{isEn ? 'VALUATION & APPRAISAL REPORT' : 'BÁO CÁO ĐỊNH GIÁ'}</h3>
                  <p>{isEn ? 'Complete the underwriting appraisal form below.' : 'Hoàn tất các bước dưới đây để chốt hồ sơ.'}</p>
                </div>

                <div className={styles.inputGroup}>
                  <label htmlFor="valuationMethod">{isEn ? 'Valuation Method' : 'Phương pháp định giá'}</label>
                  <select id="valuationMethod" value={valuationMethod} onChange={(e) => setValuationMethod(e.target.value)} disabled={loading}>
                    <option value="DIRECT_COMPARISON">{isEn ? 'Direct Comparison' : 'So sánh trực tiếp'}</option>
                    <option value="INCOME_BASED">{isEn ? 'Income Based' : 'Dựa trên thu nhập'}</option>
                    <option value="CREDIT_SCORE">{isEn ? 'Credit Score' : 'Điểm tín dụng'}</option>
                  </select>
                </div>

                <div className={styles.inputGroup}>
                  <div className={styles.labelRow}>
                    <label htmlFor="estimatedValue">{isEn ? 'Estimated Collateral Value (VND)' : 'Giá trị ước tính (VND)'}</label>
                    <button type="button" className={styles.quickAddBtn} onClick={() => appendMillions(setEstimatedValue, estimatedValue)}>+ 000.000</button>
                  </div>
                  <input type="text" id="estimatedValue" placeholder={isEn ? "e.g. 20,000,000" : "VD: 20.000.000"} value={estimatedValue} onChange={handleEstimatedChange} disabled={loading} required />
                </div>

                <div className={styles.inputGroup}>
                  <div className={styles.labelRow}>
                    <label htmlFor="approvedAmount">{isEn ? 'Proposed Approved Amount (VND)' : 'Đề xuất duyệt (VND)'}</label>
                    <div className={styles.quickActionGroup}>
                      <button type="button" className={styles.quickAddBtn} onClick={() => appendMillions(setApprovedAmount, approvedAmount)}>+ 000.000</button>
                      <button type="button" className={styles.copyBtn} onClick={handleCopyRequestedAmount}>{isEn ? 'Full Max' : 'Duyệt Full'}</button>
                    </div>
                  </div>
                  <input type="text" id="approvedAmount" placeholder={isEn ? "e.g. 15,000,000" : "VD: 15.000.000"} value={approvedAmount} onChange={handleApprovedChange} disabled={loading} required />
                </div>

                <div className={styles.inputGroup}>
                  <div className={styles.labelRow}>
                    <label htmlFor="creditScore">{isEn ? 'Underwritten Credit Score (300 - 850)' : 'Điểm Tín Dụng Chấm Điểm (300 - 850)'}</label>
                    <span style={{ fontSize: 12, color: '#2563eb', fontWeight: 600 }}>
                      {isEn ? 'Estimated DTI: ' : 'DTI ước tính: '}{calcDtiAndSuggestScore(approvedAmount).dti}%
                    </span>
                  </div>
                  <input
                    type="number"
                    id="creditScore"
                    min="300"
                    max="850"
                    value={creditScore}
                    onChange={(e) => setCreditScore(e.target.value)}
                    disabled={loading}
                    required
                  />
                </div>

                <div className={styles.inputGroup}>
                  <label htmlFor="notes">{isEn ? 'Appraisal Notes & Remarks' : 'Ghi chú & Đánh giá'}</label>
                  <textarea id="notes" placeholder={isEn ? "Enter risk evaluation, general assessment..." : "Nhập đánh giá rủi ro, nhận xét chung..."} value={notes} onChange={(e) => setNotes(e.target.value)} disabled={loading} rows={4} />
                </div>

                <div className={styles.actionSection}>
                  <Button type="button" variant="secondary" className={styles.cancelBtn} onClick={onClose} disabled={loading}>
                    {isEn ? 'Cancel' : 'Hủy'}
                  </Button>

                  {/* THÊM NÚT XUẤT DOCX */}
                  <Button
                    type="button"
                    variant="outline"
                    className={styles.exportBtn}
                    onClick={handleExportDocx}
                    disabled={loading}
                    title={isEn ? "Export Word report (.docx)" : "Xuất file báo cáo Word"}
                  >
                    <Download size={18} />
                  </Button>

                  <Button type="submit" className={styles.submitBtn} disabled={loading}>
                    {loading ? (isEn ? 'Processing...' : 'Đang xử lý...') : (isEn ? 'COMPLETE APPRAISAL' : 'HOÀN TẤT THẨM ĐỊNH')}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL XÁC NHẬN KÉP KẾT QUẢ ĐỊNH GIÁ & CHUYỂN PHÊ DUYỆT */}
      {showConfirmDialog && (
        <div className={styles.subModalOverlay} onClick={() => !loading && setShowConfirmDialog(false)}>
          <div className={styles.subDialogContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.subDialogHeader}>
              <h3>{isEn ? 'Confirm Valuation Report & Forward to Approver' : 'Xác Nhận Nộp Báo Cáo Định Giá & Chuyển Duyệt'}</h3>
              <button className={styles.closeBtn} onClick={() => setShowConfirmDialog(false)} disabled={loading}>
                <X size={18} />
              </button>
            </div>

            <div className={styles.subDialogBody}>
              <div className={styles.summaryCard}>
                <div className={styles.summaryRow}>
                  <span className={styles.sLabel}>{isEn ? 'Customer:' : 'Khách hàng:'}</span>
                  <span className={styles.sValue}>{applicationData.accountName}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span className={styles.sLabel}>{isEn ? 'Valuation Method:' : 'Phương pháp định giá:'}</span>
                  <span className={styles.sValue}>{valuationMethod}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span className={styles.sLabel}>{isEn ? 'Estimated Collateral Value:' : 'Giá trị ước tính tài sản:'}</span>
                  <span className={styles.sValue}>{estimatedValue} ₫</span>
                </div>
                <div className={styles.summaryRow}>
                  <span className={styles.sLabel}>{isEn ? 'Proposed Credit Limit:' : 'Hạn mức đề xuất duyệt:'}</span>
                  <span className={styles.sHighlight}>{approvedAmount} ₫</span>
                </div>
                <div className={styles.summaryRow}>
                  <span className={styles.sLabel}>{isEn ? 'Proposed Credit Score:' : 'Điểm tín dụng đề xuất:'}</span>
                  <span className={styles.sValue}>★ {creditScore}</span>
                </div>
                <div className={styles.summaryRow}>
                  <span className={styles.sLabel}>{isEn ? 'Appraisal Notes:' : 'Ghi chú thẩm định:'}</span>
                  <span className={styles.sValue}>{notes || (isEn ? 'Eligible for loan' : 'Đủ điều kiện cho vay')}</span>
                </div>
              </div>

              <div className={styles.warningBox}>
                <AlertTriangle size={18} />
                <div>
                  <strong>{isEn ? 'Appraisal Accountability Notice:' : 'Lưu ý trách nhiệm thẩm định:'}</strong> {isEn ? 'This valuation report will be recorded in audit logs and forwarded to the Credit Approver. You will not be able to edit the valuation after confirmation.' : 'Báo cáo định giá này sẽ được lưu vết kiểm toán và chuyển tiếp đến Trưởng phòng tín dụng (Approver). Bạn sẽ không thể chỉnh sửa kết quả định giá sau khi xác nhận gửi.'}
                </div>
              </div>
            </div>

            <div className={styles.subDialogFooter}>
              <button
                type="button"
                className={styles.dialogCancelBtn}
                onClick={() => setShowConfirmDialog(false)}
                disabled={loading}
              >
                {isEn ? 'Review again' : 'Kiểm tra lại'}
              </button>
              <button
                type="button"
                className={styles.dialogSubmitBtn}
                onClick={handleConfirmSubmit}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <RefreshCw size={14} className={styles.spinning} />
                    <span>{isEn ? 'Submitting...' : 'Đang nộp...'}</span>
                  </>
                ) : (
                  <>
                    <CheckCircle size={14} />
                    <span>{isEn ? 'Confirm & Forward Report' : 'Xác Nhận Nộp Báo Cáo'}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {zoomedImage && (
        <div className={styles.imageZoomOverlay} onClick={() => setZoomedImage(null)}>
          <img src={zoomedImage} alt={isEn ? "Enlarged document" : "Phóng to"} onClick={(e) => e.stopPropagation()} />
        </div>
      )}
    </>
  );
};