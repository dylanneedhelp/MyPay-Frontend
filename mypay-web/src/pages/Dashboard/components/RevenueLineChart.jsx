import React, { useMemo } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts';
import { useTheme } from '../../../context/ThemeContext';
import { useLanguage } from '../../../context/LanguageContext';

const RevenueTooltip = ({ active, payload, label }) => {
  const { isDark } = useTheme();
  const { t, isEn } = useLanguage();

  if (active && payload && payload.length) {
    const item = payload[0].payload;
    return (
      <div style={{
        background: isDark ? '#15161e' : '#ffffff',
        padding: '12px 16px',
        borderRadius: '12px',
        boxShadow: isDark ? '0 12px 32px rgba(0, 0, 0, 0.6)' : '0 8px 24px rgba(20, 21, 28, 0.08)',
        border: isDark ? '1px solid #282a39' : '1px solid #e5e5e5',
        fontSize: '13px',
        fontVariantNumeric: 'tabular-nums',
        minWidth: '180px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '8px',
          paddingBottom: '6px',
          borderBottom: isDark ? '1px solid #282a39' : '1px solid #f4f4f5'
        }}>
          <span style={{ fontSize: '11px', fontWeight: 600, color: isDark ? '#9ba1b0' : '#666666', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {isEn ? 'Record Date' : 'Ngày ghi nhận'}
          </span>
          <span style={{ fontSize: '12px', fontWeight: 600, color: isDark ? '#f4f5f8' : '#14151c' }}>
            {label}
          </span>
        </div>

        <div style={{ marginBottom: '6px' }}>
          <div style={{ fontSize: '11px', color: isDark ? '#9ba1b0' : '#666666', marginBottom: '2px' }}>
            {isEn ? 'Daily Revenue' : 'Doanh thu trong ngày'}
          </div>
          <div style={{
            fontSize: '18px',
            fontWeight: 800,
            color: isDark ? '#f4f5f8' : '#14151c',
            letterSpacing: '-0.02em',
            fontVariantNumeric: 'tabular-nums'
          }}>
            ₫{Number(item.revenue || 0).toLocaleString()}
          </div>
        </div>

        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '6px',
          marginTop: '4px',
          padding: '3px 8px',
          borderRadius: '9999px',
          background: isDark ? '#1e202b' : '#f4f4f5',
          fontSize: '11.5px',
          color: isDark ? '#f4f5f8' : '#14151c',
          fontWeight: 500
        }}>
          <span style={{
            width: '6px',
            height: '6px',
            borderRadius: '50%',
            background: '#d3fb52',
            border: isDark ? '1px solid #d3fb52' : '1px solid #14151c'
          }}></span>
          <span>{item.transactionCount || 0} {isEn ? 'transactions' : 'giao dịch phát sinh'}</span>
        </div>
      </div>
    );
  }
  return null;
};

// Custom Active Dot mang phong cách Handshake (Monochrome ring with Voltage Lime core)
const HandshakeActiveDot = (props) => {
  const { cx, cy } = props;
  if (!cx || !cy) return null;
  return (
    <g>
      <circle cx={cx} cy={cy} r={6} fill="#ffffff" stroke="#d3fb52" strokeWidth={2.5} />
      <circle cx={cx} cy={cy} r={3} fill="#14151c" />
    </g>
  );
};

export const RevenueLineChart = ({ data, days, onDaysChange, loading }) => {
  const { isDark } = useTheme();
  const { t, isEn } = useLanguage();

  const chartColor = isDark ? '#d3fb52' : '#14151c';
  const gridColor = isDark ? '#282a39' : '#f0f0f0';
  const axisColor = isDark ? '#282a39' : '#e5e5e5';
  const tickColor = isDark ? '#9ba1b0' : '#666666';

  const formatYAxis = (val) => {
    if (val >= 1000000000) return `${(val / 1000000000).toFixed(1)}B`;
    if (val >= 1000000) return `${(val / 1000000).toFixed(1)}M`;
    if (val >= 1000) return `${(val / 1000).toFixed(0)}k`;
    return val;
  };

  const formatXAxis = (dateStr) => {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}`;
    return dateStr;
  };

  // Tính toán các chỉ số tóm tắt chuyên sâu
  const { totalRevenue, dailyAvg, peakRevenue, peakDate, totalTransactions } = useMemo(() => {
    const list = data || [];
    const total = list.reduce((sum, item) => sum + (Number(item.revenue) || 0), 0);
    const txCount = list.reduce((sum, item) => sum + (Number(item.transactionCount) || 0), 0);
    const avg = list.length > 0 ? Math.round(total / list.length) : 0;
    
    let max = 0;
    let maxDate = '--';
    list.forEach(item => {
      const rev = Number(item.revenue || 0);
      if (rev > max) {
        max = rev;
        maxDate = item.date ? item.date.slice(5) : '--';
      }
    });

    return {
      totalRevenue: total,
      dailyAvg: avg,
      peakRevenue: max,
      peakDate: maxDate,
      totalTransactions: txCount
    };
  }, [data]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: '14px' }}>
      {/* 1. Header Analytics Strip: KPI tóm tắt + Bộ lọc kỳ Handshake */}
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '12px',
        paddingBottom: '12px',
        borderBottom: isDark ? '1px solid #282a39' : '1px solid #f4f4f5'
      }}>
        {/* KPI Summaries */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '11px', fontWeight: 600, color: isDark ? '#9ba1b0' : '#666666', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {isEn ? `Total Revenue (${days} Days)` : `Tổng doanh thu kỳ (${days} ngày)`}
            </div>
            <div style={{
              fontSize: '22px',
              fontWeight: 800,
              color: isDark ? '#f4f5f8' : '#14151c',
              letterSpacing: '-0.02em',
              fontVariantNumeric: 'tabular-nums'
            }}>
              ₫{totalRevenue.toLocaleString()}
            </div>
          </div>

          <div style={{ borderLeft: isDark ? '1px solid #282a39' : '1px solid #e5e5e5', paddingLeft: '16px' }}>
            <div style={{ fontSize: '11px', color: isDark ? '#9ba1b0' : '#666666', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
              {isEn ? 'Average / Day' : 'Trung bình / ngày'}
            </div>
            <div style={{
              fontSize: '15px',
              fontWeight: 700,
              color: isDark ? '#f4f5f8' : '#14151c',
              fontVariantNumeric: 'tabular-nums'
            }}>
              ₫{dailyAvg.toLocaleString()}
            </div>
          </div>

          {peakRevenue > 0 && (
            <div style={{ borderLeft: isDark ? '1px solid #282a39' : '1px solid #e5e5e5', paddingLeft: '16px' }}>
              <div style={{ fontSize: '11px', color: isDark ? '#9ba1b0' : '#666666', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {isEn ? 'Peak' : 'Đỉnh điểm'} ({peakDate})
              </div>
              <div style={{
                fontSize: '15px',
                fontWeight: 700,
                color: isDark ? '#f4f5f8' : '#14151c',
                fontVariantNumeric: 'tabular-nums'
              }}>
                ₫{peakRevenue.toLocaleString()}
              </div>
            </div>
          )}
        </div>

        {/* Handshake Segmented Period Toggle Pills */}
        <div style={{
          display: 'inline-flex',
          background: isDark ? '#1e202b' : '#f4f4f5',
          borderRadius: '8px',
          padding: '3px',
          border: isDark ? '1px solid #282a39' : '1px solid #e5e5e5',
          gap: '3px'
        }}>
          <button
            type="button"
            onClick={() => onDaysChange(7)}
            style={{
              padding: '5px 14px',
              fontSize: '12px',
              fontWeight: days === 7 ? 700 : 500,
              border: days === 7 ? (isDark ? '1px solid #d3fb52' : '1px solid #14151c') : '1px solid transparent',
              borderRadius: '6px',
              cursor: 'pointer',
              background: days === 7 ? '#d3fb52' : 'transparent',
              color: days === 7 ? '#000000' : (isDark ? '#9ba1b0' : '#666666'),
              transition: 'all 0.15s ease'
            }}
          >
            7 {isEn ? 'Days' : 'Ngày'}
          </button>
          <button
            type="button"
            onClick={() => onDaysChange(14)}
            style={{
              padding: '5px 14px',
              fontSize: '12px',
              fontWeight: days === 14 ? 700 : 500,
              border: days === 14 ? (isDark ? '1px solid #d3fb52' : '1px solid #14151c') : '1px solid transparent',
              borderRadius: '6px',
              cursor: 'pointer',
              background: days === 14 ? '#d3fb52' : 'transparent',
              color: days === 14 ? '#000000' : (isDark ? '#9ba1b0' : '#666666'),
              transition: 'all 0.15s ease'
            }}
          >
            14 {isEn ? 'Days' : 'Ngày'}
          </button>
          <button
            type="button"
            onClick={() => onDaysChange(30)}
            style={{
              padding: '5px 14px',
              fontSize: '12px',
              fontWeight: days === 30 ? 700 : 500,
              border: days === 30 ? (isDark ? '1px solid #d3fb52' : '1px solid #14151c') : '1px solid transparent',
              borderRadius: '6px',
              cursor: 'pointer',
              background: days === 30 ? '#d3fb52' : 'transparent',
              color: days === 30 ? '#000000' : (isDark ? '#9ba1b0' : '#666666'),
              transition: 'all 0.15s ease'
            }}
          >
            30 {isEn ? 'Days' : 'Ngày'}
          </button>
        </div>
      </div>

      {/* 2. Main Area Chart View */}
      <div style={{ flex: 1, minHeight: 260, position: 'relative' }}>
        {loading ? (
          <div style={{
            height: 260,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: isDark ? '#9ba1b0' : '#666666',
            fontSize: '13px'
          }}>
            {t('common.loading', 'Đang cập nhật biểu đồ doanh thu...')}
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={data} margin={{ top: 12, right: 12, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="handshakeMonochromeFade" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={chartColor} stopOpacity={isDark ? 0.35 : 0.12} />
                  <stop offset="95%" stopColor={chartColor} stopOpacity={0.00} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="4 4" vertical={false} stroke={gridColor} />
              <XAxis
                dataKey="date"
                tickFormatter={formatXAxis}
                tick={{ fill: tickColor, fontSize: 11, fontVariantNumeric: 'tabular-nums' }}
                tickLine={false}
                axisLine={{ stroke: axisColor }}
              />
              <YAxis
                tickFormatter={formatYAxis}
                tick={{ fill: tickColor, fontSize: 11, fontVariantNumeric: 'tabular-nums' }}
                tickLine={false}
                axisLine={false}
              />
              <Tooltip content={<RevenueTooltip />} />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke={chartColor}
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#handshakeMonochromeFade)"
                activeDot={<HandshakeActiveDot />}
                name="Doanh thu"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
};
