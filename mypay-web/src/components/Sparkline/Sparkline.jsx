import React from 'react';
import { useTheme } from '../../context/ThemeContext';

/**
 * Sparkline - Component vẽ biểu đồ micro sparkline dạng SVG thuần túy
 * Tối ưu hiệu năng tối đa (zero overhead, không dùng canvas/thư viện nặng),
 * mang phong cách thiết kế dữ liệu tài chính chuyên sâu (Stripe/Linear/Bloomberg).
 */
export const Sparkline = ({
  data = [10, 15, 13, 17, 20, 19, 24],
  color = '#0f172a',
  width = 64,
  height = 24,
  strokeWidth = 1.75,
  isPositive = true
}) => {
  const { isDark } = useTheme();

  if (!data || data.length < 2) return null;

  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min === 0 ? 1 : max - min;
  const paddingX = 2;
  const paddingY = 3;

  const points = data
    .map((val, idx) => {
      const x = (idx / (data.length - 1)) * (width - paddingX * 2) + paddingX;
      const y = height - paddingY - ((val - min) / range) * (height - paddingY * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  // Điểm kết thúc của đường kẻ
  const lastVal = data[data.length - 1];
  const lastX = width - paddingX;
  const lastY = height - paddingY - ((lastVal - min) / range) * (height - paddingY * 2);

  let resolvedColor = color || (isPositive ? '#16a34a' : '#dc2626');
  if (isDark) {
    if (color === '#0f172a' || color === '#14151c') {
      resolvedColor = '#d3fb52'; // Voltage lime on dark
    } else if (color === '#64748b' || color === '#475569' || color === '#334155') {
      resolvedColor = '#9ba1b0'; // Bright slate on dark
    }
  }

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}>
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        style={{ overflow: 'visible', display: 'block' }}
        aria-hidden="true"
      >
        <polyline
          fill="none"
          stroke={resolvedColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
        <circle
          cx={lastX}
          cy={lastY}
          r={2.2}
          fill={resolvedColor}
        />
      </svg>
    </div>
  );
};
