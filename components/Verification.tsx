import React, { useState } from 'react';
import type { ViewType, VerificationTier } from '../types';
import { useVerificationStatus, useSubmitVerification } from '../hooks/useVerification';
import { VerificationBadge } from './VerificationBadge';
import { CheckBadgeIcon } from './icons/Icons';
import { authService } from '../services/authService';

interface VerificationProps {
    setActiveView: (view: ViewType) => void;
}

const TierCard: React.FC<{
    tier: 'blue' | 'gold' | 'black';
    title: string;
    description: string;
    features: string[];
    onApply?: () => void;
    isAppliedFor?: boolean;
    isCurrentUserTier?: boolean;
}> = ({ tier, title, description, features, onApply, isAppliedFor, isCurrentUserTier }) => {

    const tierClasses = {
        blue: {
            bg: 'bg-blue-500/10 dark:bg-blue-500/20',
            border: 'border-blue-500',
            text: 'text-blue-500',
            button: 'bg-blue-500 hover:bg-blue-600',
        },
        gold: {
            bg: 'bg-bex-accent/10 dark:bg-bex-accent/20',
            border: 'border-bex-accent',
            text: 'text-bex-accent',
            button: 'bg-bex-accent hover:bg-bex-accent-hover',
        },
        black: {
            bg: 'bg-gray-800/10 dark:bg-gray-500/20',
            border: 'border-gray-500',
            text: 'text-gray-800 dark:text-gray-300',
            button: 'bg-gray-800 dark:bg-gray-600 cursor-not-allowed',
        }
    };

    const styles = tierClasses[tier];

    return (
        <div className={`rounded-2xl p-6 border-2 transition-all duration-300 ${isCurrentUserTier ? styles.border : 'border-gray-200 dark:border-gray-800/50'} ${styles.bg}`}>
            <div className="flex items-center gap-3">
                <VerificationBadge tier={tier} className="w-8 h-8"/>
                <h3 className={`text-2xl font-bold ${styles.text}`}>{title}</h3>
            </div>
            <p className="text-bex-gray-text dark:text-bex-gray mt-2">{description}</p>
            <ul className="mt-4 space-y-2 text-sm">
                {features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-2">
                        <CheckBadgeIcon className={`w-5 h-5 flex-shrink-0 ${styles.text}`} />
                        <span>{feature}</span>
                    </li>
                ))}
            </ul>
            <div className="mt-6">
                {isCurrentUserTier ? (
                    <p className="text-center font-bold py-2 rounded-lg bg-green-500/20 text-green-500">هذا هو مستواك الحالي</p>
                ) : onApply ? (
                    <button onClick={onApply} disabled={isAppliedFor} className={`w-full py-2.5 font-bold text-white rounded-lg transition-colors ${styles.button} disabled:opacity-50 disabled:cursor-wait`}>
                        {isAppliedFor ? 'تم التقديم' : `التقديم على الشارة ${title}`}
                    </button>
                ) : (
                     <button disabled className={`w-full py-2.5 font-bold text-white/80 rounded-lg ${styles.button}`}>
                        عبر دعوة فقط
                    </button>
                )}
            </div>
        </div>
    );
};

const VerificationForm: React.FC<{
    tier: 'blue' | 'gold';
    onBack: () => void;
    onSubmitSuccess: () => void;
}> = ({ tier, onBack, onSubmitSuccess }) => {
    
    const { mutate: submit, isPending } = useSubmitVerification();
    const [idDoc, setIdDoc] = useState<File | null>(null);
    const [bizDoc, setBizDoc] = useState<File | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const documents = {
            id_document: idDoc,
            business_license: bizDoc
        };
        submit({ tier, documents }, {
          onSuccess: () => {
            onSubmitSuccess();
          }
        });
    }

    return (
        <div className="bg-bex-light dark:bg-bex-dark rounded-2xl p-6 border border-gray-200 dark:border-gray-800/50">
            <button onClick={onBack} className="text-sm text-bex-gray hover:text-bex-accent mb-4">&larr; العودة لاختيار الباقة</button>
            <h2 className="text-2xl font-bold">تقديم طلب توثيق - الشارة {tier === 'blue' ? 'الزرقاء' : 'الذهبية'}</h2>
            <p className="text-bex-gray-text dark:text-bex-gray mt-1 mb-6">يرجى رفع المستندات المطلوبة. ستتم مراجعتها خلال 24-48 ساعة.</p>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-1">إثبات الهوية (هوية وطنية / جواز سفر)</label>
                    <input type="file" onChange={(e) => e.target.files && setIdDoc(e.target.files[0])} required className="block w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-bex-accent/10 file:text-bex-accent hover:file:bg-bex-accent/20"/>
                </div>
                {tier === 'gold' && (
                     <div>
                        <label className="block text-sm font-medium mb-1">إثبات العمل (سجل تجاري / وثيقة عمل حر)</label>
                        <input type="file" onChange={(e) => e.target.files && setBizDoc(e.target.files[0])} required className="block w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-bex-accent/10 file:text-bex-accent hover:file:bg-bex-accent/20"/>
                    </div>
                )}
                <button type="submit" disabled={isPending} className="w-full mt-4 rounded-full bg-bex-accent py-3 font-bold text-bex-darker transition-all duration-300 hover:bg-bex-accent-hover disabled:opacity-50">
                    {isPending ? 'جاري الإرسال...' : 'إرسال الطلب'}
                </button>
            </form>
        </div>
    );
}

export const Verification: React.FC<VerificationProps> = ({ setActiveView }) => {
    const { data: request, isLoading, error, refetch } = useVerificationStatus();
    const [formTier, setFormTier] = useState<'blue' | 'gold' | null>(null);
    const currentUser = authService.getCurrentUser();
    
    if (isLoading) {
        return <div className="text-center p-10">جاري تحميل حالة التوثيق...</div>
    }

    if (error) {
        return <div className="text-center p-10 text-red-500">{error}</div>
    }

    if (formTier) {
        return <VerificationForm tier={formTier} onBack={() => setFormTier(null)} onSubmitSuccess={() => {
            setFormTier(null);
            refetch();
        }}/>
    }

    if (request?.status === 'pending') {
         return (
            <div className="text-center bg-bex-light dark:bg-bex-dark rounded-2xl p-10 border border-gray-200 dark:border-gray-800/50">
                <h2 className="text-2xl font-bold text-bex-accent">طلبك قيد المراجعة</h2>
                <p className="text-bex-gray-text dark:text-bex-gray mt-2">لقد استلمنا طلبك للحصول على الشارة {request.tier === 'blue' ? 'الزرقاء' : 'الذهبية'}.<br/> سنقوم بمراجعته وإعلامك بالنتيجة قريباً.</p>
            </div>
        );
    }
    
    return (
        <div className="space-y-8">
            <h2 className="text-3xl font-bold">توثيق الحساب</h2>
            <p className="text-bex-gray-text dark:text-bex-gray">اختر المستوى الذي يناسبك لتعزيز مصداقيتك على المنصة.</p>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <TierCard 
                    tier="blue"
                    title="الزرقاء"
                    description="للأفراد المحترفين والمبدعين."
                    features={['شارة تحقق زرقاء', 'أولوية في الظهور', 'أدوات تحليل أساسية']}
                    onApply={() => setFormTier('blue')}
                    isCurrentUserTier={currentUser?.verificationTier === 'blue'}
                />
                <TierCard 
                    tier="gold"
                    title="الذهبية"
                    description="للشركات والمؤسسات الرسمية."
                    features={['شارة تحقق ذهبية', 'صفحات شركة موسعة', 'أولوية بحث وترتيب أعلى']}
                    onApply={() => setFormTier('gold')}
                    isCurrentUserTier={currentUser?.verificationTier === 'gold'}
                />
                <TierCard 
                    tier="black"
                    title="السوداء"
                    description="للنخبة والمؤثرين وكبار المستثمرين."
                    features={['شارة تحقق سوداء فاخرة', 'ظهور معزز (Boost)', 'دعوات حصرية للفعاليات']}
                    isCurrentUserTier={currentUser?.verificationTier === 'black'}
                />
            </div>
        </div>
    );
};