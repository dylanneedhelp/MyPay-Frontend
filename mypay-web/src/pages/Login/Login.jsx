import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, QrCode, LogIn, Clock, RefreshCw, ShieldCheck, Sun, Moon } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { Card } from '../../components/Card/Card';
import { Button } from '../../components/Button/Button';
import { FlagIcon } from '../../components/FlagIcon/FlagIcon';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useTheme } from '../../context/ThemeContext';
import api from '../../config/axios';
import { API_ENDPOINTS } from '../../config/apiEndpoint';
import styles from './Login.module.scss';
import logo from '../../assets/LOGOMYPAY3.jpg';

export const Login = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { t, language, setLanguage, isEn } = useLanguage();
  const { isDark, toggleTheme } = useTheme();

  // Active tab: 'login' or 'kiosk'
  const [activeTab, setActiveTab] = useState('login');

  // Login form states
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Kiosk QR States
  const [currentTime, setCurrentTime] = useState(new Date());
  const [qrData, setQrData] = useState(null);
  const [countdown, setCountdown] = useState(60);
  const [loadingQr, setLoadingQr] = useState(false);

  // Digital clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch rolling QR token
  const fetchRollingQr = useCallback(async () => {
    try {
      setLoadingQr(true);
      const res = await api.get(API_ENDPOINTS.ATTENDANCE.DAILY_QR);
      if (res.data?.code === 200) {
        setQrData(res.data.data);
        setCountdown(res.data.data?.expiresInSeconds || 60);
      }
    } catch (err) {
      console.error('Lỗi lấy mã QR chấm công:', err);
    } finally {
      setLoadingQr(false);
    }
  }, []);

  // Fetch QR on entering Kiosk tab
  useEffect(() => {
    if (activeTab === 'kiosk') {
      fetchRollingQr();
    }
  }, [activeTab, fetchRollingQr]);

  // Rolling countdown timer: auto-refreshes when reaching 0
  useEffect(() => {
    if (activeTab !== 'kiosk') return;

    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          fetchRollingQr();
          return 60;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [activeTab, fetchRollingQr]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    const success = await login(username, password);
    if (success) {
      navigate('/');
    } else {
      setError(t('auth.loginError', 'Tên đăng nhập hoặc mật khẩu không chính xác'));
    }
    setIsLoading(false);
  };

  return (
    <div className={styles.container}>
      {/* Quick Controls Bar: Language Switcher & Theme Toggle */}
      <div className={styles.topControls}>
        <div className={styles.langSegmented}>
          <button
            type="button"
            className={`${styles.langBtn} ${language === 'vi' ? styles.activeLang : ''}`}
            onClick={() => setLanguage('vi')}
            title={isEn ? "Tiếng Việt (Vietnamese)" : "Tiếng Việt"}
            aria-label="Tiếng Việt"
          >
            <FlagIcon code="vi" size={15} />
            <span className={styles.langText}>VI</span>
          </button>
          <button
            type="button"
            className={`${styles.langBtn} ${language === 'en' ? styles.activeLang : ''}`}
            onClick={() => setLanguage('en')}
            title={isEn ? "English" : "Tiếng Anh (English)"}
            aria-label="English"
          >
            <FlagIcon code="en" size={15} />
            <span className={styles.langText}>EN</span>
          </button>
        </div>

        <button
          type="button"
          className={styles.themeToggleBtn}
          onClick={toggleTheme}
          title={isDark ? (isEn ? 'Switch to Light Theme' : 'Chuyển sang Giao diện Sáng') : (isEn ? 'Switch to Dark Theme' : 'Chuyển sang Giao diện Tối')}
          aria-label="Toggle Theme"
        >
          {isDark ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>

      <Card className={styles.loginCard}>
        {/* TAB SWITCHER */}
        <div className={styles.tabHeader}>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'login' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('login')}
          >
            <LogIn size={16} />
            <span>{t('auth.tabLogin', 'Đăng Nhập')}</span>
          </button>
          <button
            type="button"
            className={`${styles.tabBtn} ${activeTab === 'kiosk' ? styles.tabActive : ''}`}
            onClick={() => setActiveTab('kiosk')}
          >
            <QrCode size={16} />
            <span>{t('auth.tabKiosk', 'Trạm QR Chấm Công')}</span>
          </button>
        </div>

        {activeTab === 'login' ? (
          /* TAB 1: LOGIN FORM */
          <>
            <div className={styles.header}>
              <img src={logo} alt="logo" className={styles.logo} />
              <h1>{t('auth.welcomeBack', 'Chào Mừng Trở Lại')}</h1>
              <p>{t('auth.backofficeSubtitle', 'Đăng nhập hệ thống Backoffice MyPay')}</p>
            </div>

            {error && <div className={styles.error}>{error}</div>}

            <form className={styles.form} onSubmit={handleLogin}>
              <div className={styles.inputGroup}>
                <label htmlFor="username">{t('auth.username', 'Tên đăng nhập')}</label>
                <input
                  type="text"
                  id="username"
                  placeholder={t('auth.usernamePlaceholder', 'Nhập tên đăng nhập của bạn')}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="password">{t('auth.password', 'Mật khẩu')}</label>
                <div className={styles.passwordInputWrapper}>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id="password"
                    placeholder={t('auth.passwordPlaceholder', 'Nhập mật khẩu')}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className={styles.eyeButton}
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <Button type="submit" className={styles.submitBtn} disabled={isLoading}>
                {isLoading ? t('auth.loggingIn', 'Đang xác thực...') : t('auth.loginBtn', 'Đăng Nhập')}
              </Button>
            </form>
          </>
        ) : (
          /* TAB 2: KIOSK ROLLING QR CODE */
          <div className={styles.kioskContainer}>
            <div className={styles.kioskHeader}>
              <div className={styles.clockBox}>
                <Clock size={20} className={styles.clockIcon} />
                <span className={styles.clockTime}>
                  {currentTime.toLocaleTimeString(isEn ? 'en-US' : 'vi-VN', { hour12: false })}
                </span>
              </div>
              <div className={styles.kioskDate}>
                {currentTime.toLocaleDateString(isEn ? 'en-US' : 'vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' })}
              </div>
            </div>

            <div className={styles.qrWrapper}>
              <div className={styles.qrCornerTopLeft}></div>
              <div className={styles.qrCornerTopRight}></div>
              <div className={styles.qrCornerBottomLeft}></div>
              <div className={styles.qrCornerBottomRight}></div>

              {loadingQr ? (
                <div className={styles.qrLoadingBox}>
                  <RefreshCw size={32} className={styles.spinning} />
                  <span>{t('auth.loadingQr', 'Đang tải mã QR...')}</span>
                </div>
              ) : (
                <div className={styles.qrCodeSvg}>
                  <QRCodeSVG
                    value={qrData?.qrToken || `MYPAY:ATTENDANCE:${currentTime.toISOString().split('T')[0]}`}
                    size={210}
                    level="H"
                    includeMargin={false}
                  />
                </div>
              )}
            </div>

            {/* EXPIRY & ROTATING INDICATOR */}
            <div className={styles.rotationRow}>
              <div className={styles.countdownPill}>
                <span className={styles.pulseDot}></span>
                <span>{t('auth.refreshIn', 'Tự đổi sau')} <strong>{countdown}s</strong></span>
              </div>
              <button
                type="button"
                className={styles.manualRefreshBtn}
                onClick={fetchRollingQr}
                disabled={loadingQr}
                title={t('auth.refreshTooltip', 'Đổi mã QR ngay lập tức')}
              >
                <RefreshCw size={14} className={loadingQr ? styles.spinning : ''} />
                <span>{t('auth.refreshNow', 'Đổi mã')}</span>
              </button>
            </div>

            {/* ANTI-CHEAT EXPLANATION */}
            <div className={styles.kioskNotice}>
              <ShieldCheck size={16} className={styles.shieldIcon} />
              <p>
                <strong>{t('auth.antiFraudTitle', 'Bảo mật chống gian lận:')}</strong> {t('auth.antiFraudDesc', 'Mã QR là mã dùng 1 lần (Single-use) và tự động thay đổi sau mỗi lượt quét thành công để tránh gửi mã cho người khác điểm danh hộ.')}
              </p>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
};