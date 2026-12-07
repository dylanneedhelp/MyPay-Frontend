import React, { useState, useEffect } from 'react';
import { X, CheckCircle, XCircle, AlertTriangle, ShieldCheck, RefreshCw, Printer } from 'lucide-react';
import { Button } from '../../components/Button/Button';
import styles from './ApprovalModal.module.scss';
import api from '../../config/axios';
import { useLanguage } from '../../context/LanguageContext';

export const ApprovalModal = ({ application, onClose, onDecisionSuccess }) => {
    const { isEn } = useLanguage();
    const [valuation, setValuation] = useState(null);
    const [loadingValuation, setLoadingValuation] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        const fetchValuation = async () => {
            try {
                const res = await api.get(`/admin/loans/applications/${application.id}/valuations`);
                if (res.data?.code === 1000) {
                    setValuation(res.data.data);
                }
            } catch (error) {
                console.error("Failed to fetch valuation:", error);
            } finally {
                setLoadingValuation(false);
            }
        };
        fetchValuation();
    }, [application.id]);

    const [showApproveDialog, setShowApproveDialog] = useState(false);
    const [showRejectDialog, setShowRejectDialog] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [rejectError, setRejectError] = useState('');

    const REJECTION_PRESETS = isEn ? [
        'DTI exceeds safe threshold (> 50%)',
        'Insufficient verifiable income to cover repayment',
        'Adverse CIC credit history / Low credit score',
        'Unverified applicant or reference contact information'
    ] : [
        'DTI vượt quá ngưỡng an toàn (> 50%)',
        'Thu nhập không đủ chứng minh khả năng chi trả',
        'Lịch sử nợ xấu trên CIC / Điểm tín dụng thấp',
        'Thông tin nhân thân hoặc người tham chiếu không xác thực được'
    ];

    const handleConfirmApprove = async () => {
        setSubmitting(true);
        try {
            await api.put(`/admin/loans/applications/${application.id}/decision`, {
                isApproved: true,
                rejectionReason: 'Đã phê duyệt cấp hạn mức'
            });
            setShowApproveDialog(false);
            onDecisionSuccess();
        } catch (error) {
            console.error('Decision error:', error);
            alert('Lỗi khi phê duyệt hồ sơ: ' + (error.response?.data?.message || 'Server Error'));
        } finally {
            setSubmitting(false);
        }
    };

    const handleConfirmReject = async () => {
        if (!rejectionReason.trim()) {
            setRejectError('Vui lòng nhập hoặc chọn lý do từ chối hồ sơ vay!');
            return;
        }

        setSubmitting(true);
        setRejectError('');
        try {
            await api.put(`/admin/loans/applications/${application.id}/decision`, {
                isApproved: false,
                rejectionReason: rejectionReason.trim()
            });
            setShowRejectDialog(false);
            onDecisionSuccess();
        } catch (error) {
            console.error('Decision error:', error);
            setRejectError('Lỗi khi từ chối hồ sơ: ' + (error.response?.data?.message || 'Server Error'));
        } finally {
            setSubmitting(false);
        }
    };

    const formatCurrency = (val) => val?.toLocaleString('vi-VN') + ' VND';

    return (
        <div className={styles.modalOverlay} onClick={onClose}>
            <div className={styles.modalContent} onClick={e => e.stopPropagation()}>
                <div className={styles.modalHeader}>
                    <div>
                        <h2>{isEn ? 'Loan Application Final Approval' : 'Phê Duyệt Hồ Sơ Vay'}</h2>
                        <p className={styles.subtitle}>App ID: {application.id}</p>
                    </div>
                    <button className={styles.closeBtn} onClick={onClose}><X size={24} /></button>
                </div>

                <div className={styles.modalBody}>
                    {/* CỘT TRÁI: THÔNG TIN HỒ SƠ */}
                    <div className={styles.leftColumn}>
                        <div className={styles.section}>
                            <h3>{isEn ? 'Customer Information' : 'Thông Tin Khách Hàng'}</h3>
                            <div className={styles.infoRow}><span className={styles.label}>{isEn ? 'Full Name:' : 'Họ tên:'}</span> <span className={styles.value}>{application.accountName}</span></div>
                            <div className={styles.infoRow}><span className={styles.label}>{isEn ? 'Occupation:' : 'Nghề nghiệp:'}</span> <span className={styles.value}>{application.occupation || 'N/A'}</span></div>
                            <div className={styles.infoRow}><span className={styles.label}>{isEn ? 'Income:' : 'Thu nhập:'}</span> <span className={styles.value}>{formatCurrency(application.monthlyIncome)}</span></div>
                            <div className={styles.infoRow}><span className={styles.label}>{isEn ? 'Reference:' : 'Người tham chiếu:'}</span> <span className={styles.value}>{application.referenceName} ({application.referencePhone})</span></div>
                        </div>

                        <div className={styles.section}>
                            <h3>{isEn ? 'Loan Information' : 'Thông Tin Khoản Vay'}</h3>
                            <div className={styles.infoRow}><span className={styles.label}>{isEn ? 'Purpose:' : 'Mục đích:'}</span> <span className={styles.value}>{application.purpose}</span></div>
                            <div className={styles.infoRow}><span className={styles.label}>{isEn ? 'Term:' : 'Kỳ hạn:'}</span> <span className={styles.value}>{application.termMonths} {isEn ? 'months' : 'tháng'}</span></div>
                            <div className={styles.infoRow}>
                                <span className={styles.label}>{isEn ? 'Interest Method:' : 'Phương thức tính lãi:'}</span>
                                <span className={styles.value} style={{ fontWeight: 650, color: 'var(--text-main, #14151c)' }}>
                                    {application.interestMethod === 'FLAT_RATE' ? (isEn ? '📊 Fixed Flat Rate' : '📊 Lãi phẳng cố định') : (isEn ? '📉 Reducing Balance' : '📉 Dư nợ giảm dần')}
                                </span>
                            </div>
                            <div className={styles.infoRow}>
                                <span className={styles.label}>{isEn ? 'Requested Amount:' : 'Số tiền yêu cầu:'}</span>
                                <span className={styles.highlightValue}>{formatCurrency(application.requestedAmount)}</span>
                            </div>
                        </div>

                        <div className={styles.section}>
                            <h3>{isEn ? 'Income Proof Document' : 'Chứng Minh Thu Nhập'}</h3>
                            {application.incomeProofUrl ? (
                                <img src={application.incomeProofUrl} alt={isEn ? "Proof" : "Chứng minh"} className={styles.proofImage} />
                            ) : (
                                <div className={styles.emptyImage}>{isEn ? 'No proof image provided' : 'Khách hàng không cung cấp ảnh'}</div>
                            )}
                        </div>
                    </div>

                    {/* CỘT PHẢI: BÁO CÁO THẨM ĐỊNH */}
                    <div className={styles.rightColumn}>
                        <div className={styles.valuationSection}>
                            <h3>{isEn ? 'Valuation Report (Appraiser)' : 'Báo Cáo Định Giá (Appraiser)'}</h3>
                            {loadingValuation ? (
                                <p className={styles.loadingText}>{isEn ? 'Loading appraisal report...' : 'Đang tải báo cáo thẩm định...'}</p>
                            ) : valuation ? (
                                <div className={styles.valuationCard}>
                                    <div className={styles.valRow}>
                                        <span className={styles.valLabel}>{isEn ? 'Appraiser:' : 'Chuyên viên thẩm định:'}</span>
                                        <span className={styles.valValue} style={{ fontWeight: 600, color: 'var(--text-main, #0f172a)' }}>
                                            {valuation.appraiserName || valuation.appraiserId || (isEn ? 'Credit Appraiser' : 'Chuyên viên thẩm định')}
                                        </span>
                                    </div>
                                    <div className={styles.valRow}><span className={styles.valLabel}>{isEn ? 'Method:' : 'PP Định giá:'}</span> <span className={styles.valValue}>{valuation.valuationMethod}</span></div>
                                    <div className={styles.valRow}><span className={styles.valLabel}>{isEn ? 'Est. Value:' : 'Giá trị ước tính:'}</span> <span className={styles.valValue}>{formatCurrency(valuation.estimatedValue)}</span></div>
                                    <div className={styles.valRow}><span className={styles.valLabel}>{isEn ? 'Applied Rate:' : 'Lãi suất áp dụng:'}</span> <span className={styles.valValue}>{valuation.appliedInterestRate}% {isEn ? '/ yr' : '/ năm'}</span></div>
                                    {valuation.creditScore != null && (
                                        <div className={styles.valRow}>
                                            <span className={styles.valLabel}>{isEn ? 'Credit Score:' : 'Điểm tín dụng:'}</span>
                                            <span style={{
                                                fontWeight: 700,
                                                padding: '3px 8px',
                                                borderRadius: 6,
                                                fontSize: 12,
                                                backgroundColor: valuation.creditScore >= 750 ? '#dcfce7' : valuation.creditScore >= 650 ? '#dbeafe' : valuation.creditScore >= 550 ? '#fef3c7' : '#fee2e2',
                                                color: valuation.creditScore >= 750 ? '#15803d' : valuation.creditScore >= 650 ? '#1d4ed8' : valuation.creditScore >= 550 ? '#b45309' : '#b91c1c'
                                            }}>
                                                ★ {valuation.creditScore} {valuation.creditScore >= 750 ? (isEn ? '(Tier A - Prime)' : '(Hạng A - Rất tốt)') : valuation.creditScore >= 650 ? (isEn ? '(Tier B - Standard)' : '(Hạng B - Đạt chuẩn)') : valuation.creditScore >= 550 ? (isEn ? '(Tier C - Review)' : '(Hạng C - Cân nhắc)') : (isEn ? '(Tier D - High Risk)' : '(Hạng D - Rủi ro cao)')}
                                            </span>
                                        </div>
                                    )}

                                    <div className={styles.divider} />

                                    <div className={styles.valRow}>
                                        <span className={styles.valLabel}>{isEn ? 'Proposed Limit:' : 'Đề xuất duyệt:'}</span>
                                        <span className={styles.valHighlight}>{formatCurrency(valuation.approvedAmount)}</span>
                                    </div>

                                    <div className={styles.valNotes}>
                                        <strong>{isEn ? 'Notes from Appraiser:' : 'Ghi chú từ Appraiser:'}</strong>
                                        <p>{valuation.notes}</p>
                                    </div>
                                </div>
                            ) : (
                                <p className={styles.errorText}>{isEn ? 'Appraisal report not found!' : 'Không tìm thấy báo cáo thẩm định!'}</p>
                            )}
                        </div>

                        {/* VÙNG ACTION */}
                        <div className={styles.actionSection}>
                            <Button
                                variant="secondary"
                                className={styles.printBtn}
                                onClick={() => window.print()}
                                disabled={submitting || !valuation}
                                title={isEn ? "Print / Export appraisal memo as PDF" : "In / Xuất biên bản thẩm định giá ra PDF"}
                            >
                                <Printer size={16} /> {isEn ? 'Print Memo' : 'In Biên Bản'}
                            </Button>
                            <Button
                                variant="secondary"
                                className={styles.rejectBtn}
                                onClick={() => {
                                    setRejectError('');
                                    setShowRejectDialog(true);
                                }}
                                disabled={submitting}
                            >
                                <XCircle size={18} /> {isEn ? 'REJECT' : 'TỪ CHỐI'}
                            </Button>
                            <Button
                                className={styles.approveBtn}
                                onClick={() => setShowApproveDialog(true)}
                                disabled={submitting || !valuation}
                            >
                                <CheckCircle size={18} /> {isEn ? 'APPROVE DOSSIER' : 'PHÊ DUYỆT BỘ HỒ SƠ'}
                            </Button>
                        </div>
                    </div>
                </div>

                {/* 1. MODAL XÁC NHẬN PHÊ DUYỆT CẤP HẠN MỨC */}
                {showApproveDialog && (
                    <div className={styles.subModalOverlay} onClick={() => !submitting && setShowApproveDialog(false)}>
                        <div className={styles.subDialogContent} onClick={(e) => e.stopPropagation()}>
                            <div className={styles.subDialogHeader}>
                                <h3>{isEn ? 'Confirm Approval Decision & Limit Grant' : 'Xác Nhận Quyết Định Phê Duyệt Cấp Vay'}</h3>
                                <button className={styles.closeBtn} onClick={() => setShowApproveDialog(false)} disabled={submitting}>
                                    <X size={18} />
                                </button>
                            </div>

                            <div className={styles.subDialogBody}>
                                <div className={styles.summaryCard}>
                                    <div className={styles.summaryRow}>
                                        <span className={styles.sLabel}>{isEn ? 'Customer:' : 'Khách hàng:'}</span>
                                        <span className={styles.sValue}>{application.accountName}</span>
                                    </div>
                                    <div className={styles.summaryRow}>
                                        <span className={styles.sLabel}>{isEn ? 'Approved Credit Limit:' : 'Hạn mức đề xuất duyệt:'}</span>
                                        <span className={styles.sHighlight}>
                                            {formatCurrency(valuation?.approvedAmount || application.requestedAmount)}
                                        </span>
                                    </div>
                                    <div className={styles.summaryRow}>
                                        <span className={styles.sLabel}>{isEn ? 'Installment Term:' : 'Kỳ hạn trả góp:'}</span>
                                        <span className={styles.sValue}>{application.termMonths} {isEn ? 'months' : 'tháng'}</span>
                                    </div>
                                    <div className={styles.summaryRow}>
                                        <span className={styles.sLabel}>{isEn ? 'Applied Interest Rate:' : 'Lãi suất áp dụng:'}</span>
                                        <span className={styles.sValue}>{valuation?.appliedInterestRate || 12}% {isEn ? '/ yr' : '/ năm'}</span>
                                    </div>
                                    <div className={styles.summaryRow}>
                                        <span className={styles.sLabel}>{isEn ? 'Credit Score:' : 'Điểm tín dụng:'}</span>
                                        <span className={styles.sValue}>★ {valuation?.creditScore || 720}</span>
                                    </div>
                                    <div className={styles.summaryRow}>
                                        <span className={styles.sLabel}>{isEn ? 'Appraiser:' : 'Chuyên viên thẩm định:'}</span>
                                        <span className={styles.sValue}>{valuation?.appraiserName || (isEn ? 'Credit Appraiser' : 'Chuyên viên thẩm định')}</span>
                                    </div>
                                </div>

                                <div className={styles.warningBox}>
                                    <AlertTriangle size={18} />
                                    <div>
                                        <strong>{isEn ? 'Credit Decision Effect:' : 'Hiệu lực quyết định tín dụng:'}</strong> {isEn ? 'Once approved, the system will automatically activate the credit contract and transition to SIGNED status for Accountant disbursement.' : 'Hồ sơ sau khi phê duyệt sẽ tự động kích hoạt hợp đồng tín dụng và chuyển sang hàng chờ SIGNED để Kế toán thực hiện cấp vốn giải ngân.'}
                                    </div>
                                </div>
                            </div>

                            <div className={styles.subDialogFooter}>
                                <button
                                    className={styles.dialogCancelBtn}
                                    onClick={() => setShowApproveDialog(false)}
                                    disabled={submitting}
                                >
                                    {isEn ? 'Review again' : 'Kiểm tra lại'}
                                </button>
                                <button
                                    className={styles.dialogApproveBtn}
                                    onClick={handleConfirmApprove}
                                    disabled={submitting}
                                >
                                    {submitting ? (
                                        <>
                                            <RefreshCw size={14} className={styles.spinning} />
                                            <span>{isEn ? 'Processing...' : 'Đang xử lý...'}</span>
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle size={14} />
                                            <span>{isEn ? 'Confirm Approval & Grant Limit' : 'Xác Nhận Phê Duyệt Cấp Hạn Mức'}</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {/* 2. MODAL XÁC NHẬN TỪ CHỐI HỒ SƠ VAY (KÈM LÝ DO RÕ RÀNG) */}
                {showRejectDialog && (
                    <div className={styles.subModalOverlay} onClick={() => !submitting && setShowRejectDialog(false)}>
                        <div className={styles.subDialogContent} onClick={(e) => e.stopPropagation()}>
                            <div className={styles.subDialogHeader}>
                                <h3>{isEn ? 'Confirm Loan Application Rejection' : 'Xác Nhận Từ Chối Hồ Sơ Vay'}</h3>
                                <button className={styles.closeBtn} onClick={() => setShowRejectDialog(false)} disabled={submitting}>
                                    <X size={18} />
                                </button>
                            </div>

                            <div className={styles.subDialogBody}>
                                <div className={styles.dangerBox}>
                                    <AlertTriangle size={18} />
                                    <div>
                                        {isEn ? (
                                            <>Application of customer <strong>{application.accountName}</strong> will be rejected and terminated. The notice with this reason will be sent directly to the borrower's mobile app.</>
                                        ) : (
                                            <>Hồ sơ của khách hàng <strong>{application.accountName}</strong> sẽ bị từ chối và kết thúc. Thông báo kèm lý do này sẽ được gửi trực tiếp đến ứng dụng của người vay.</>
                                        )}
                                    </div>
                                </div>

                                {rejectError && (
                                    <div style={{ color: '#dc2626', fontSize: '0.84rem', fontWeight: 600 }}>
                                        {rejectError}
                                    </div>
                                )}

                                <div>
                                    <div className={styles.chipsLabel} style={{ marginBottom: 8 }}>
                                        {isEn ? 'Quick-select standard credit rejection reason:' : 'Chọn nhanh lý do từ chối chuẩn tín dụng:'}
                                    </div>
                                    <div className={styles.chipsGrid}>
                                        {REJECTION_PRESETS.map((preset, idx) => (
                                            <button
                                                key={idx}
                                                type="button"
                                                className={`${styles.chipBtn} ${rejectionReason === preset ? styles.chipBtnActive : ''}`}
                                                onClick={() => {
                                                    setRejectionReason(preset);
                                                    setRejectError('');
                                                }}
                                            >
                                                {preset}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <div className={styles.chipsLabel} style={{ marginBottom: 6 }}>
                                        {isEn ? 'Rejection reason content sent to customer (*):' : 'Nội dung lý do từ chối gửi khách hàng (*):'}
                                    </div>
                                    <textarea
                                        className={styles.reasonInput}
                                        placeholder={isEn ? "Enter detailed loan rejection reason..." : "Nhập chi tiết lý do từ chối hồ sơ vay..."}
                                        value={rejectionReason}
                                        onChange={(e) => {
                                            setRejectionReason(e.target.value);
                                            setRejectError('');
                                        }}
                                        disabled={submitting}
                                    />
                                </div>
                            </div>

                            <div className={styles.subDialogFooter}>
                                <button
                                    className={styles.dialogCancelBtn}
                                    onClick={() => setShowRejectDialog(false)}
                                    disabled={submitting}
                                >
                                    {isEn ? 'Cancel' : 'Hủy bỏ'}
                                </button>
                                <button
                                    className={styles.dialogRejectBtn}
                                    onClick={handleConfirmReject}
                                    disabled={submitting || !rejectionReason.trim()}
                                >
                                    {submitting ? (
                                        <>
                                            <RefreshCw size={14} className={styles.spinning} />
                                            <span>{isEn ? 'Rejecting...' : 'Đang từ chối...'}</span>
                                        </>
                                    ) : (
                                        <>
                                            <XCircle size={14} />
                                            <span>{isEn ? 'Confirm Rejection' : 'Xác Nhận Từ Chối Hồ Sơ'}</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};