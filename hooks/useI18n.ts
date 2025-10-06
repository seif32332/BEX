import React, { createContext, useContext } from 'react';
import type { i18n, Locale } from '../i18n';

type I18nFunction = ReturnType<typeof i18n>;

interface I18nContextType {
    locale: Locale;
    setLocale: (locale: Locale) => void;
    t: I18nFunction;
}

export const I18nContext = createContext<I18nContextType | undefined>(undefined);

export const useI18n = (): I18nContextType => {
    const context = useContext(I18nContext);
    if (!context) {
        throw new Error('useI18n must be used within an I18nProvider');
    }
    return context;
};

export const I18nProvider: React.FC<{ children: React.ReactNode, value: I18nContextType }> = ({ children, value }) => {
    return React.createElement(I18nContext.Provider, { value: value }, children);
};
