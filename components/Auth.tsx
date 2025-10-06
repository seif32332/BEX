import React, { useState } from 'react';
import type { UserRole } from '../types';
import { LightBulbIcon, BanknotesIcon, BuildingOfficeIcon, WrenchScrewdriverIcon } from './icons/Icons';
import { useI18n } from '../hooks/useI18n';

interface AuthProps {
  onLogin: (credentials: {email: string, password: string}) => void;
  error: string | null;
}

const RoleCard: React.FC<{
  icon: React.ReactNode;
  title: string;
  onClick: () => void;
}> = ({ icon, title, onClick }) => (
  <button
    onClick={onClick}
    className="w-full text-center p-6 bg-gray-900 border border-gray-800 rounded-2xl hover:bg-gray-800 hover:border-green-400 transition-all duration-300 transform hover:-translate-y-1 space-y-4 hover:shadow-lg dark:hover:shadow-green-400/10"
  >
    <div className="mx-auto w-16 h-16 flex items-center justify-center bg-gray-800 rounded-full text-green-400">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-gray-200">{title}</h3>
  </button>
);

const FormInput: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, ...props }) => (
  <div>
    <label className="block text-sm font-medium text-gray-400 mb-1">{label}</label>
    <input
      {...props}
      className="block w-full rounded-lg bg-gray-800 border border-gray-700 py-2.5 px-4 text-gray-200 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-400 focus:border-green-400"
    />
  </div>
);

export const Auth: React.FC<AuthProps> = ({ onLogin, error }) => {
  const [view, setView] = useState<'login' | 'register'>('register');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { t } = useI18n();

  const ROLES: { id: UserRole; title: string; icon: React.ReactNode }[] = [
    { id: 'entrepreneur', title: t('roleEntrepreneur'), icon: <LightBulbIcon className="w-8 h-8" /> },
    { id: 'investor', title: t('roleInvestor'), icon: <BanknotesIcon className="w-8 h-8" /> },
    { id: 'company', title: t('roleCompany'), icon: <BuildingOfficeIcon className="w-8 h-8" /> },
    { id: 'professional', title: t('roleProfessional'), icon: <WrenchScrewdriverIcon className="w-8 h-8" /> },
  ];

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin({ email, password });
  }

  const DynamicFields: React.FC<{ role: UserRole }> = ({ role }) => {
    // This part remains in English for placeholders as it's technical, can be translated if needed.
    switch (role) {
      case 'entrepreneur':
        return (
          <>
            <FormInput label={t('startupName')} placeholder="e.g., Bex Platform" required />
            <FormInput label={t('industry')} placeholder="e.g., FinTech" required />
            <FormInput label={t('fundingStage')} placeholder="e.g., Seed Round" required />
          </>
        );
      case 'investor':
        return (
          <>
            <FormInput label="Investment Size" placeholder="e.g., 500,000 SAR" required />
            <FormInput label="Preferred Sectors" placeholder="e.g., Tech, Health" required />
          </>
        );
      case 'company':
        return (
          <>
            <FormInput label="Commercial Registration No." placeholder="1234567890" required />
            <FormInput label="Number of Employees" placeholder="e.g., 50-100" required />
            <FormInput label={t('companyWebsite')} type="url" placeholder="https://example.com" />
          </>
        );
      case 'professional':
        return (
          <>
            <FormInput label={t('skills')} placeholder="e.g., Frontend Development, Digital Marketing" required />
            <FormInput label="Field" placeholder="e.g., Software Development" required />
            <FormInput label="Years of Experience" type="number" placeholder="5" required />
          </>
        );
      default:
        return null;
    }
  };
  
  const RegisterForm = () => (
    <div className="w-full max-w-md mx-auto">
        {!selectedRole ? (
            <>
                <h2 className="text-3xl font-bold text-center mb-2">{t('joinBex')}</h2>
                <p className="text-gray-400 text-center mb-8">{t('chooseYourRole')}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {ROLES.map(role => (
                        <RoleCard key={role.id} icon={role.icon} title={role.title} onClick={() => handleRoleSelect(role.id)} />
                    ))}
                </div>
            </>
        ) : (
             <div className="bg-gray-900 p-8 rounded-2xl border border-gray-800">
                <button onClick={() => setSelectedRole(null)} className="text-sm text-gray-400 hover:text-green-400 mb-4">{t('backToRoleSelection')}</button>
                <h2 className="text-2xl font-bold mb-1">{t('createNewAccount')}</h2>
                <p className="text-green-400 font-semibold mb-6">{ROLES.find(r => r.id === selectedRole)?.title}</p>
                 <form className="space-y-4" onSubmit={handleSubmit}>
                     <FormInput label={t('fullName')} type="text" placeholder="Khalid Al-Ahmadi" required />
                     <FormInput label={t('email')} type="email" placeholder="khalid@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
                     <FormInput label={t('phone')} type="tel" placeholder="+966 50 123 4567" required />
                     <FormInput label={t('password')} type="password" value={password} onChange={e => setPassword(e.target.value)} required />
                     <FormInput label={t('confirmPassword')} type="password" required />
                     <FormInput label={t('countryCity')} type="text" placeholder="Riyadh, Saudi Arabia" required />
                     <DynamicFields role={selectedRole} />
                     <div className="pt-2">
                         <label className="flex items-center gap-2">
                             <input type="checkbox" className="rounded bg-gray-800 border-gray-600 text-green-400 focus:ring-green-400" required />
                             <span className="text-sm text-gray-400">{t('agreeToTerms')} <a href="#" className="text-green-400 hover:underline">{t('termsAndConditions')}</a> & <a href="#" className="text-green-400 hover:underline">{t('privacyPolicy')}</a></span>
                         </label>
                     </div>
                      {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm rounded-lg p-3 text-center">
                          {error}
                        </div>
                      )}
                     <button type="submit" className="w-full mt-4 rounded-full bg-green-400 py-3 font-bold text-gray-950 transition-all duration-300 hover:bg-green-500 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-offset-2 focus:ring-offset-gray-900 transform hover:scale-105">
                        {t('createAccount')}
                     </button>
                 </form>
            </div>
        )}
        <p className="text-center text-gray-400 mt-8">
            {view === 'register' ? t('alreadyHaveAccount') : t('dontHaveAccount')}{' '}
            <button onClick={() => { setView(view === 'login' ? 'register' : 'login'); setSelectedRole(null); }} className="font-semibold text-green-400 hover:underline">
                {view === 'register' ? t('login') : t('createAccount')}
            </button>
        </p>
    </div>
  );

  const LoginForm = () => (
     <div className="w-full max-w-md mx-auto">
        <div className="bg-gray-900 p-8 rounded-2xl border border-gray-800">
            <h2 className="text-3xl font-bold text-center mb-2">{t('welcomeBack')}</h2>
            <p className="text-gray-400 text-center mb-8">{t('loginToContinue')}</p>
            <form className="space-y-5" onSubmit={handleSubmit}>
                <FormInput label={t('email')} type="email" placeholder="khalid@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
                <FormInput label={t('password')} type="password" value={password} onChange={e => setPassword(e.target.value)} required />
                <div className="text-end">
                    <a href="#" className="text-sm font-medium text-green-400 hover:underline">{t('forgotPassword')}</a>
                </div>
                 {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm rounded-lg p-3 text-center">
                      {error}
                    </div>
                  )}
                <button type="submit" className="w-full mt-4 rounded-full bg-green-400 py-3 font-bold text-gray-950 transition-all duration-300 hover:bg-green-500 focus:outline-none focus:ring-2 focus:ring-green-400 focus:ring-offset-2 focus:ring-offset-gray-900 transform hover:scale-105">
                    {t('login')}
                </button>
            </form>
        </div>
        <p className="text-center text-gray-400 mt-8">
            {view === 'login' ? t('dontHaveAccount') : t('alreadyHaveAccount')}{' '}
            <button onClick={() => setView(view === 'login' ? 'register' : 'login')} className="font-semibold text-green-400 hover:underline">
                {view === 'login' ? t('createAccount') : t('login')}
            </button>
        </p>
     </div>
  );

  return (
    <div className="min-h-screen bg-gray-950 font-sans flex flex-col items-center justify-center p-4">
      <h1 className="text-4xl font-bold text-green-400 mb-10">Bex</h1>
      {view === 'register' ? <RegisterForm /> : <LoginForm />}
    </div>
  );
};