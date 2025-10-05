import React, { useState } from 'react';
import type { UserRole } from '../types';
import { LightBulbIcon, BanknotesIcon, BuildingOfficeIcon, WrenchScrewdriverIcon } from './icons/Icons';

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
    className="w-full text-center p-6 bg-bex-dark border border-gray-700 rounded-2xl hover:bg-gray-800 hover:border-bex-accent transition-all duration-300 transform hover:-translate-y-1 space-y-4 hover:shadow-lg dark:hover:shadow-bex-accent/10"
  >
    <div className="mx-auto w-16 h-16 flex items-center justify-center bg-bex-darker rounded-full text-bex-accent">
      {icon}
    </div>
    <h3 className="text-xl font-bold text-bex-light-gray">{title}</h3>
  </button>
);

const FormInput: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string }> = ({ label, ...props }) => (
  <div>
    <label className="block text-sm font-medium text-bex-gray mb-1">{label}</label>
    <input
      {...props}
      className="block w-full rounded-lg bg-bex-darker border border-gray-700 py-2.5 px-4 text-bex-light-gray placeholder-bex-gray focus:outline-none focus:ring-2 focus:ring-bex-accent focus:border-bex-accent"
    />
  </div>
);

const ROLES: { id: UserRole; title: string; icon: React.ReactNode }[] = [
  { id: 'entrepreneur', title: 'رائد أعمال', icon: <LightBulbIcon className="w-8 h-8" /> },
  { id: 'investor', title: 'مستثمر', icon: <BanknotesIcon className="w-8 h-8" /> },
  { id: 'company', title: 'شركة', icon: <BuildingOfficeIcon className="w-8 h-8" /> },
  { id: 'professional', title: 'محترف / مستقل', icon: <WrenchScrewdriverIcon className="w-8 h-8" /> },
];

export const Auth: React.FC<AuthProps> = ({ onLogin, error }) => {
  const [view, setView] = useState<'login' | 'register'>('register');
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleRoleSelect = (role: UserRole) => {
    setSelectedRole(role);
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin({ email, password });
  }

  const DynamicFields: React.FC<{ role: UserRole }> = ({ role }) => {
    switch (role) {
      case 'entrepreneur':
        return (
          <>
            <FormInput label="اسم المشروع" placeholder="مثال: منصة Bex" required />
            <FormInput label="المجال" placeholder="مثال: تكنولوجيا مالية" required />
            <FormInput label="مرحلة التمويل" placeholder="مثال: جولة بذرة" required />
          </>
        );
      case 'investor':
        return (
          <>
            <FormInput label="حجم الاستثمار" placeholder="مثال: 500,000 ريال" required />
            <FormInput label="القطاعات المفضلة" placeholder="مثال: التقنية، الصحة" required />
          </>
        );
      case 'company':
        return (
          <>
            <FormInput label="رقم السجل التجاري" placeholder="1234567890" required />
            <FormInput label="عدد الموظفين" placeholder="مثال: 50-100" required />
            <FormInput label="الموقع الإلكتروني" type="url" placeholder="https://example.com" />
          </>
        );
      case 'professional':
        return (
          <>
            <FormInput label="المهارات" placeholder="مثال: تطوير الواجهات، التسويق الرقمي" required />
            <FormInput label="المجال" placeholder="مثال: تطوير البرمجيات" required />
            <FormInput label="سنوات الخبرة" type="number" placeholder="5" required />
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
                <h2 className="text-3xl font-bold text-center mb-2">انضم إلى Bex</h2>
                <p className="text-bex-gray text-center mb-8">اختر الدور الذي يمثلك لبدء رحلتك.</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {ROLES.map(role => (
                        <RoleCard key={role.id} icon={role.icon} title={role.title} onClick={() => handleRoleSelect(role.id)} />
                    ))}
                </div>
            </>
        ) : (
             <div className="bg-bex-dark p-8 rounded-2xl border border-gray-800/50">
                <button onClick={() => setSelectedRole(null)} className="text-sm text-bex-gray hover:text-bex-accent mb-4">&larr; العودة لاختيار الدور</button>
                <h2 className="text-2xl font-bold mb-1">إنشاء حساب جديد</h2>
                <p className="text-bex-accent font-semibold mb-6">{ROLES.find(r => r.id === selectedRole)?.title}</p>
                 <form className="space-y-4" onSubmit={handleSubmit}>
                     <FormInput label="الاسم الكامل" type="text" placeholder="خالد الأحمدي" required />
                     <FormInput label="البريد الإلكتروني" type="email" placeholder="khalid@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
                     <FormInput label="رقم الجوال" type="tel" placeholder="+966 50 123 4567" required />
                     <FormInput label="كلمة المرور" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
                     <FormInput label="تأكيد كلمة المرور" type="password" required />
                     <FormInput label="الدولة / المدينة" type="text" placeholder="الرياض, السعودية" required />
                     <DynamicFields role={selectedRole} />
                     <div className="pt-2">
                         <label className="flex items-center space-x-2 space-x-reverse">
                             <input type="checkbox" className="rounded bg-bex-darker border-gray-600 text-bex-accent focus:ring-bex-accent" required />
                             <span className="text-sm text-bex-gray">أوافق على <a href="#" className="text-bex-accent hover:underline">الشروط والأحكام</a> و <a href="#" className="text-bex-accent hover:underline">سياسة الخصوصية</a></span>
                         </label>
                     </div>
                      {error && (
                        <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm rounded-lg p-3 text-center">
                          {error}
                        </div>
                      )}
                     <button type="submit" className="w-full mt-4 rounded-full bg-bex-accent py-3 font-bold text-bex-darker transition-all duration-300 hover:bg-bex-accent-hover focus:outline-none focus:ring-2 focus:ring-bex-accent focus:ring-offset-2 focus:ring-offset-bex-darker transform hover:scale-105">
                        إنشاء الحساب
                     </button>
                 </form>
            </div>
        )}
        <p className="text-center text-bex-gray mt-8">
            {view === 'register' ? 'لديك حساب بالفعل؟' : 'ليس لديك حساب؟'}{' '}
            <button onClick={() => { setView(view === 'login' ? 'register' : 'login'); setSelectedRole(null); }} className="font-semibold text-bex-accent hover:underline">
                {view === 'register' ? 'سجل الدخول' : 'أنشئ حسابًا'}
            </button>
        </p>
    </div>
  );

  const LoginForm = () => (
     <div className="w-full max-w-md mx-auto">
        <div className="bg-bex-dark p-8 rounded-2xl border border-gray-800/50">
            <h2 className="text-3xl font-bold text-center mb-2">مرحبًا بعودتك</h2>
            <p className="text-bex-gray text-center mb-8">سجل الدخول للمتابعة في Bex.</p>
            <form className="space-y-5" onSubmit={handleSubmit}>
                <FormInput label="البريد الإلكتروني" type="email" placeholder="khalid@example.com" value={email} onChange={e => setEmail(e.target.value)} required />
                <FormInput label="كلمة المرور" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
                <div className="text-right">
                    <a href="#" className="text-sm font-medium text-bex-accent hover:underline">نسيت كلمة المرور؟</a>
                </div>
                 {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-500 text-sm rounded-lg p-3 text-center">
                      {error}
                    </div>
                  )}
                <button type="submit" className="w-full mt-4 rounded-full bg-bex-accent py-3 font-bold text-bex-darker transition-all duration-300 hover:bg-bex-accent-hover focus:outline-none focus:ring-2 focus:ring-bex-accent focus:ring-offset-2 focus:ring-offset-bex-darker transform hover:scale-105">
                    تسجيل الدخول
                </button>
            </form>
        </div>
        <p className="text-center text-bex-gray mt-8">
            {view === 'login' ? 'ليس لديك حساب؟' : 'لديك حساب بالفعل؟'}{' '}
            <button onClick={() => setView(view === 'login' ? 'register' : 'login')} className="font-semibold text-bex-accent hover:underline">
                {view === 'login' ? 'أنشئ حسابًا' : 'سجل الدخول'}
            </button>
        </p>
     </div>
  );

  return (
    <div className="min-h-screen bg-bex-darker font-sans flex flex-col items-center justify-center p-4">
      <h1 className="text-4xl font-bold text-bex-accent mb-10">Bex</h1>
      {view === 'register' ? <RegisterForm /> : <LoginForm />}
    </div>
  );
};