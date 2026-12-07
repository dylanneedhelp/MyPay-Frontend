import React, { useState } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { ShieldCheck, AlertTriangle, AlertOctagon } from 'lucide-react';
import { useTheme } from '../../../context/ThemeContext';
import { useLanguage } from '../../../context/LanguageContext';

const LoanPieTooltip = ({ active, payload }) => {
  const { isDark } = useTheme();
  const { isEn } = useLanguage();

  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div style={{
        background: isDark ? '#15161e' : '#ffffff',
        padding: '10px 14px',
        borderRadius: '8px',
        boxShadow: isDark ? '0 12px 32px rgba(0,0,0,0.8)' : '0 8px 24px rgba(0,0,0,0.15)',
        border: `1px solid ${isDark ? '#282a39' : '#e2e8f0'}`,
        fontSize: '12px',
        fontVariantNumeric: 'tabular-nums',
        position: 'relative',
        zIndex: 99999
      }}>
        <p style={{ margin: '0 0 4px 0', fontWeight: 600, color: data.color }}>
          {data.fullName}
        </p>
        <div style={{ color: isDark ? '#9ba1b0' : '#475569', lineHeight: 1.5 }}>
          <div>{isEn ? 'Loans count' : 'Số khoản vay'}: <strong style={{ color: isDark ? '#f4f5f8' : '#14151c' }}>{data.value}</strong></div>
          <div>{isEn ? 'Outstanding' : 'Dư nợ'}: <strong style={{ color: isDark ? '#f4f5f8' : '#14151c' }}>₫{Number(data.amount || 0).toLocaleString()}</strong></div>
          <div>{isEn ? 'Share' : 'Tỷ trọng'}: <strong style={{ color: isDark ? '#f4f5f8' : '#14151c' }}>{data.percentage != null ? data.percentage.toFixed(1) : 0}%</strong></div>
          {data.isNpl && (
            <span style={{
              display: 'inline-block',
              marginTop: '4px',
              padding: '2px 6px',
              borderRadius: '4px',
              backgroundColor: isDark ? 'rgba(239, 68, 68, 0.2)' : '#fef2f2',
              color: '#ef4444',
              fontSize: '11px',
              fontWeight: 600,
              border: `1px solid ${isDark ? 'rgba(239, 68, 68, 0.4)' : '#fecaca'}`
            }}>
              {isEn ? 'Classified as NPL' : 'Thuộc nhóm Nợ Xấu (NPL)'}
            </span>
          )}
        </div>
      </div>
    );
  }
  return null;
};

export const LoanPieChart = ({ nplData }) => {
  const { isDark } = useTheme();
  const { isEn } = useLanguage();
  const [isHovered, setIsHovered] = useState(false);

  if (!nplData || !nplData.groups || nplData.groups.length === 0) {
    return (
      <div style={{ padding: '24px', textAlign: 'center', color: isDark ? '#9ba1b0' : '#94a3b8', fontSize: '13px' }}>
        {isEn ? 'No NPL distribution data' : 'Chưa có dữ liệu nợ xấu'}
      </div>
    );
  }

  const chartData = nplData.groups.map(g => ({
    name: g.shortName,
    fullName: g.name,
    value: (g.amount != null && g.amount > 0) ? g.amount : (g.count || 0),
    count: g.count || 0,
    amount: g.amount || 0,
    percentage: g.percentage != null ? g.percentage : 0,
    color: g.color,
    isNpl: g.isNpl
  }));

  const pieSlices = chartData.filter(item => item.value > 0);
  const displaySlices = pieSlices.length > 0 ? pieSlices : chartData;

  const nplRatio = nplData.nplRatio != null ? nplData.nplRatio.toFixed(2) : '0.00';
  const isSafe = nplData.nplRatio < 3.0;
  const isWarning = nplData.nplRatio >= 3.0 && nplData.nplRatio <= 5.0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'space-between' }}>
      {/* Top Banner: Tỷ lệ NPL và Đánh giá */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '8px 12px',
        backgroundColor: isDark ? '#15161e' : '#f8fafc',
        borderRadius: '6px',
        border: `1px solid ${isDark ? '#282a39' : '#e2e8f0'}`,
        marginBottom: '12px',
        fontVariantNumeric: 'tabular-nums'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
          {isSafe ? (
            <ShieldCheck size={16} color="#10b981" />
          ) : isWarning ? (
            <AlertTriangle size={16} color="#d97706" />
          ) : (
            <AlertOctagon size={16} color="#ef4444" />
          )}
          <span style={{
            fontSize: '12px',
            fontWeight: 600,
            color: isSafe ? (isDark ? '#10b981' : '#166534') : (isWarning ? (isDark ? '#f59e0b' : '#92400e') : (isDark ? '#ef4444' : '#991b1b'))
          }}>
            {isEn ? 'NPL Ratio' : 'Tỷ lệ NPL'}: {nplRatio}% ({nplData.riskAssessment})
          </span>
        </div>
        <span style={{ fontSize: '11.5px', color: isDark ? '#9ba1b0' : '#64748b' }}>
          {isEn ? 'Bad debt' : 'Dư nợ xấu'}: ₫{Number(nplData.nplAmount || 0).toLocaleString()}
        </span>
      </div>

      {/* Donut Chart */}
      <div style={{ width: '100%', height: 240, position: 'relative' }}>
        <ResponsiveContainer width="100%" height={240} style={{ position: 'relative', zIndex: 10 }}>
          <PieChart>
            <Pie
              data={displaySlices}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={92}
              paddingAngle={displaySlices.length > 1 ? 2 : 0}
              dataKey="value"
              nameKey="name"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              {displaySlices.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke={isDark ? '#15161e' : '#ffffff'} strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip content={<LoanPieTooltip />} wrapperStyle={{ zIndex: 99999, pointerEvents: 'none' }} />
            <Legend
              verticalAlign="bottom"
              height={32}
              iconType="circle"
              formatter={(value) => <span style={{ color: isDark ? '#9ba1b0' : '#475569', fontSize: '11.5px' }}>{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Center overlay in Donut */}
        <div style={{
          position: 'absolute',
          top: '42%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center',
          pointerEvents: 'none',
          fontVariantNumeric: 'tabular-nums',
          zIndex: 1,
          opacity: isHovered ? 0 : 1,
          transition: 'opacity 0.18s ease'
        }}>
          <div style={{
            fontSize: '20px',
            fontWeight: 700,
            color: isDark ? '#f4f5f8' : '#0f172a',
            lineHeight: 1.1
          }}>
            {nplRatio}%
          </div>
          <div style={{ fontSize: '10.5px', color: isDark ? '#9ba1b0' : '#64748b', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            {isEn ? 'NPL Ratio' : 'Tỷ lệ NPL'}
          </div>
        </div>
      </div>

      {/* Recommendation footer */}
      {nplData.recommendation && (
        <div style={{
          marginTop: '8px',
          padding: '8px 12px',
          backgroundColor: isDark ? '#15161e' : '#f8fafc',
          borderRadius: '6px',
          border: `1px solid ${isDark ? '#282a39' : '#e2e8f0'}`,
          borderLeft: `3px solid ${isSafe ? '#10b981' : (isWarning ? '#f59e0b' : '#ef4444')}`,
          fontSize: '11.5px',
          color: isDark ? '#9ba1b0' : '#475569',
          lineHeight: 1.4
        }}>
          <strong style={{ color: isDark ? '#f4f5f8' : '#0f172a' }}>{isEn ? 'Recommendation: ' : 'Khuyến nghị: '}</strong> {nplData.recommendation}
        </div>
      )}
    </div>
  );
};
