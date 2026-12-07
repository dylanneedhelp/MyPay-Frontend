import React from 'react';

/**
 * Component FlagIcon vẽ cờ quốc gia bằng SVG chuẩn vector:
 * Đảm bảo hiển thị 100% hình ảnh lá cờ sắc nét trên mọi hệ điều hành (kể cả Windows
 * vốn không hỗ trợ font emoji cờ và thường bị lỗi hiển thị thành chữ VN/GB).
 */
export const FlagIcon = ({ code, size = 16, className = '' }) => {
  if (code === 'vi') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        style={{ borderRadius: '50%', flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }}
      >
        {/* Nền đỏ cờ Việt Nam */}
        <rect width="32" height="32" rx="16" fill="#DA251D" />
        {/* Ngôi sao vàng năm cánh */}
        <polygon
          points="16,6.5 19,13.5 26.5,13.8 20.5,18.5 22.8,25.5 16,21 9.2,25.5 11.5,18.5 5.5,13.8 13,13.5"
          fill="#FFFF00"
        />
      </svg>
    );
  }

  // Cờ Tiếng Anh (UK Union Jack) tròn sắc nét
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ borderRadius: '50%', flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }}
    >
      <defs>
        <clipPath id="circle-clip-en">
          <circle cx="16" cy="16" r="16" />
        </clipPath>
      </defs>
      <g clipPath="url(#circle-clip-en)">
        {/* Nền xanh Navy */}
        <rect width="32" height="32" fill="#012169" />
        {/* Chéo trắng */}
        <line x1="0" y1="0" x2="32" y2="32" stroke="#FFFFFF" strokeWidth="6" />
        <line x1="32" y1="0" x2="0" y2="32" stroke="#FFFFFF" strokeWidth="6" />
        {/* Chéo đỏ */}
        <line x1="0" y1="0" x2="32" y2="32" stroke="#C8102E" strokeWidth="3.5" />
        <line x1="32" y1="0" x2="0" y2="32" stroke="#C8102E" strokeWidth="3.5" />
        {/* Thập trắng */}
        <rect x="11.5" y="0" width="9" height="32" fill="#FFFFFF" />
        <rect x="0" y="11.5" width="32" height="9" fill="#FFFFFF" />
        {/* Thập đỏ St. George */}
        <rect x="13" y="0" width="6" height="32" fill="#C8102E" />
        <rect x="0" y="13" width="32" height="6" fill="#C8102E" />
      </g>
    </svg>
  );
};
