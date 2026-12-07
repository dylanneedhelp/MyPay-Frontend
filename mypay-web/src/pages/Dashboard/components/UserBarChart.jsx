import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useTheme } from '../../../context/ThemeContext';
import { useLanguage } from '../../../context/LanguageContext';

const UserBarTooltip = ({ active, payload, label }) => {
  const { isDark } = useTheme();
  const { isEn } = useLanguage();

  if (active && payload && payload.length) {
    return (
      <div style={{
        background: isDark ? '#15161e' : '#ffffff',
        padding: '8px 12px',
        borderRadius: '6px',
        boxShadow: isDark ? '0 8px 24px rgba(0,0,0,0.5)' : '0 4px 12px rgba(0,0,0,0.08)',
        border: `1px solid ${isDark ? '#282a39' : '#e2e8f0'}`,
        fontSize: '12px',
        fontVariantNumeric: 'tabular-nums'
      }}>
        <div style={{ color: isDark ? '#9ba1b0' : '#64748b', marginBottom: '2px' }}>{label}</div>
        <div style={{ fontWeight: 600, color: isDark ? '#f4f5f8' : '#0f172a' }}>
          {isEn ? 'New Users' : 'Người dùng mới'}: {payload[0].value}
        </div>
      </div>
    );
  }
  return null;
};

export const UserBarChart = ({ data }) => {
  const { isDark } = useTheme();
  const { isEn } = useLanguage();

  return (
    <div style={{ width: '100%', height: 260 }}>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart
          data={data}
          margin={{ top: 12, right: 16, left: -14, bottom: 0 }}
        >
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? '#282a39' : '#f1f5f9'} />
          <XAxis
            dataKey="label"
            tick={{ fill: isDark ? '#9ba1b0' : '#64748b', fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: isDark ? '#282a39' : '#e2e8f0' }}
          />
          <YAxis
            tick={{ fill: isDark ? '#9ba1b0' : '#64748b', fontSize: 11, fontVariantNumeric: 'tabular-nums' }}
            tickLine={false}
            axisLine={false}
            allowDecimals={false}
          />
          <Tooltip content={<UserBarTooltip />} cursor={{ fill: isDark ? 'rgba(211, 251, 82, 0.08)' : '#f8fafc' }} />
          <Bar
            dataKey="value"
            fill={isDark ? '#d3fb52' : '#0f172a'}
            radius={[3, 3, 0, 0]}
            barSize={28}
            name={isEn ? "New Users" : "Người dùng mới"}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
