'use client';

import { ThemeLanguageProvider } from '../contexts/ThemeLanguageContext';
import { AuthProvider } from '../contexts/AuthContext';
import { StoreDataProvider } from '../contexts/StoreDataContext';

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeLanguageProvider>
      <AuthProvider>
        <StoreDataProvider>{children}</StoreDataProvider>
      </AuthProvider>
    </ThemeLanguageProvider>
  );
}
