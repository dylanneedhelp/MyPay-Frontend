import React, { useState } from 'react';
import { Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../../configs/theme';

export const BankLogo = ({ bankCode, size = 36 }) => {
  const [imgError, setImgError] = useState(false);
  
  if (imgError) {
    return <Ionicons name="card-outline" size={size * 0.7} color={theme.colors.textPrimary} />;
  }
  return (
    <Image 
      source={{ uri: `https://api.vietqr.io/img/${bankCode.toUpperCase()}.png` }} 
      style={{ width: size, height: size }}
      resizeMode="contain"
      onError={() => setImgError(true)}
    />
  );
};
