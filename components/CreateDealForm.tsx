import React, { useState, useEffect } from 'react';
import type { Deal, ViewType } from '../types';
import { useCreateDeal } from '../hooks/useMutations';

interface CreateDealFormProps {
    setActiveView: (view: ViewType) => void;
}

// FIX: Omit backend-managed status fields from FormData.
type FormData = Omit<Deal, 'id' | 'companyId' | 'companyLogoUrl' | 'raisedAmount' | 'interestedCount' | 'isVerified' | 'status' | 'reviewStatus' | 'rejectionReason'>;
type FormErrors = Partial<Record<keyof FormData | 'valuation' | 'fundingGoal' | 'minInvestment', string>>;

const DRAFT_KEY = 'bex-deal-creation-draft';

// FIX: Remove status from initial form data as it's managed by the backend.
const initialFormData: FormData = {
    title: '',
    tagline: '',
    industry: '',
    summary: '',
    stage: 'Seed',
    valuation: 0,
    fundingGoal: 0,
    minInvestment: 0,
    securityType: 'SAFE',
    closingDate: '',
    highlights: [''],
    deckUrl: '',
    location: '',
    coverImageUrl: '',
};


const FormInput: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }> = ({ label, error, ...props }) => (
  <div>
    <label className="block text-sm font-medium text-bex-gray-text dark:text-bex-gray mb-1">{label}</label>
    <input
      {...props}
      className={`block w-full rounded-lg bg-bex-darker border py-2.5 px-4 text-bex-light-gray placeholder-bex-gray focus:outline-none focus:ring-1 transition-colors ${error ? 'border-red-500 focus:ring-red-500' : 'border-gray-700 focus:ring-bex-accent'}`}
    />
    {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
  </div>
);

const FormTextarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string }> = ({ label, error, ...props }) => (
  <div>
    <label className="block text-sm font-medium text-bex-gray-text dark:text-bex-gray mb-1">{label}</label>
    <textarea
      {...props}
      className={`block w-full rounded-lg bg-bex-darker border py-2.5 px-4 text-bex-light-gray placeholder-bex-gray focus:outline-none focus:ring-1 transition-colors ${error ? 'border-red-500 focus:ring-red-500' : 'border-gray-700 focus:ring-bex-accent'}`}
      rows={3}
    />
    {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
  </div>
);

const FormSelect: React.FC<React.SelectHTMLAttributes<HTMLSelectElement> & { label: string; error?: string; children: React.ReactNode }> = ({ label, error, children, ...props }) => (
    <div>
      <label className="block text-sm font-medium text-bex-gray-text dark:text-bex-gray mb-1">{label}</label>
      <select
        {...props}
        className={`block w-full rounded-lg bg-bex-darker border py-2.5 px-4 text-bex-light-gray focus:outline-none focus:ring-1 transition-colors ${error ? 'border-red-500 focus:ring-red-500' : 'border-gray-700 focus:ring-bex-accent'}`}
      >
        {children}
      </select>
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
    </div>
);

const ProgressBar: React.FC<{ step: number; totalSteps: number }> = ({ step, totalSteps }) => {
    const percentage = ((step -1) / (totalSteps-1)) * 100;
    return (
        <div className="w-full bg-gray-700 rounded-full h-2 mb-8">
            <div className="bg-bex-accent h-2 rounded-full transition-all duration-500" style={{ width: `${percentage}%` }}></div>
        </div>
    );
};

export const CreateDealForm: React.FC<CreateDealFormProps> = ({ setActiveView }) => {
    const [step, setStep] = useState(1);
    const [formData, setFormData] = useState<FormData>(initialFormData);
    const [errors, setErrors] = useState<FormErrors>({});
    const [hasDraft, setHasDraft] = useState(false);
    const { mutate: createDeal, isPending } = useCreateDeal();
    
    // Load draft from localStorage on initial component mount
    useEffect(() => {
        const savedDraft = localStorage.getItem(DRAFT_KEY);
        if (savedDraft) {
            try {
                setFormData(JSON.parse(savedDraft));
                setHasDraft(true);
            } catch (e) {
                console.error("Could not parse deal draft from localStorage", e);
                localStorage.removeItem(DRAFT_KEY);
            }
        }
    }, []);

    // Save form data to localStorage whenever it changes
    useEffect(() => {
        // Avoid saving the initial empty state as a draft
        if (JSON.stringify(formData) !== JSON.stringify(initialFormData)) {
            localStorage.setItem(DRAFT_KEY, JSON.stringify(formData));
            if (!hasDraft) setHasDraft(true);
        }
    }, [formData, hasDraft]);


    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setErrors(prev => ({...prev, [name]: undefined}));
        setFormData(prev => ({ ...prev, [name]: value }));
    };
    
    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setErrors(prev => ({...prev, [name]: undefined}));
        setFormData(prev => ({ ...prev, [name]: Number(value) }));
    };

    const handleClearDraft = () => {
        if (window.confirm("هل أنت متأكد من مسح المسودة والبدء من جديد؟")) {
            localStorage.removeItem(DRAFT_KEY);
            setFormData(initialFormData);
            setStep(1);
            setErrors({});
            setHasDraft(false);
        }
    };


    const validateStep1 = () => {
        const newErrors: FormErrors = {};
        if (!formData.title.trim()) newErrors.title = "اسم الصفقة مطلوب";
        if (!formData.tagline.trim()) newErrors.tagline = "الشعار الموجز مطلوب";
        if (!formData.industry.trim()) newErrors.industry = "القطاع مطلوب";
        if (!formData.summary.trim()) newErrors.summary = "الملخص مطلوب";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }
    
    const validateStep2 = () => {
        const newErrors: FormErrors = {};
        if (formData.valuation <= 0) newErrors.valuation = "التقييم يجب أن يكون أكبر من صفر";
        if (formData.fundingGoal <= 0) newErrors.fundingGoal = "المبلغ المطلوب يجب أن يكون أكبر من صفر";
        if (formData.minInvestment <= 0) newErrors.minInvestment = "الحد الأدنى للاستثمار يجب أن يكون أكبر من صفر";
        if (!formData.closingDate) newErrors.closingDate = "تاريخ الإغلاق مطلوب";
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }

    const nextStep = () => {
        let isValid = false;
        if (step === 1) isValid = validateStep1();
        if (step === 2) isValid = validateStep2();
        if (step === 3) isValid = true; // No validation on last step before submit
        if (isValid) setStep(s => s + 1);
    };

    const prevStep = () => setStep(s => s - 1);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        // Final validation can be added here if needed
        createDeal(formData, {
            onSuccess: () => {
                alert("تم إنشاء الصفقة بنجاح!");
                localStorage.removeItem(DRAFT_KEY);
                setHasDraft(false);
                setActiveView('deals');
            }
        });
    };
    
    return (
        <div className="bg-bex-light dark:bg-bex-dark rounded-2xl p-6 md:p-8 border border-gray-200 dark:border-gray-800/50 max-w-3xl mx-auto">
            <div className="flex justify-between items-center mb-2">
                <h2 className="text-2xl font-bold">إنشاء صفقة جديدة</h2>
                {hasDraft && (
                    <button 
                        type="button" 
                        onClick={handleClearDraft}
                        className="px-3 py-1 text-xs font-semibold rounded-full border border-red-500/50 text-red-500 hover:bg-red-500/10 transition-colors"
                    >
                        مسح المسودة
                    </button>
                )}
            </div>
            <p className="text-bex-gray-text dark:text-bex-gray mb-6">يتم حفظ تقدمك تلقائيًا. يمكنك العودة لاحقًا لإكمال النموذج.</p>

            <ProgressBar step={step} totalSteps={3} />

            <form onSubmit={handleSubmit}>
                {step === 1 && (
                    <div className="space-y-4 animate-fade-in">
                        <h3 className="font-bold text-lg">الخطوة 1: معلومات عامة</h3>
                        <FormInput label="اسم المشروع / الصفقة" name="title" value={formData.title} onChange={handleInputChange} error={errors.title} required />
                        <FormInput label="شعار موجز (Tagline)" name="tagline" value={formData.tagline} onChange={handleInputChange} error={errors.tagline} required />
                        <FormInput label="القطاع الصناعي" name="industry" value={formData.industry} onChange={handleInputChange} error={errors.industry} required placeholder="مثال: تكنولوجيا مالية"/>
                        <FormTextarea label="ملخص الصفقة (Pitch)" name="summary" value={formData.summary} onChange={handleInputChange} error={errors.summary} required />
                    </div>
                )}
                {step === 2 && (
                    <div className="space-y-4 animate-fade-in">
                        <h3 className="font-bold text-lg">الخطوة 2: تفاصيل الاستثمار</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormSelect label="مرحلة التمويل" name="stage" value={formData.stage} onChange={handleInputChange}>
                                <option value="Pre-Seed">Pre-Seed</option>
                                <option value="Seed">Seed</option>
                                <option value="Series A">Series A</option>
                                <option value="Series B">Series B</option>
                            </FormSelect>
                             <FormSelect label="نوع الورقة المالية" name="securityType" value={formData.securityType} onChange={handleInputChange}>
                                <option value="SAFE">SAFE</option>
                                <option value="Convertible Note">Convertible Note</option>
                                <option value="Equity">Equity</option>
                            </FormSelect>
                        </div>
                         <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <FormInput label="التقييم (Valuation)" name="valuation" type="number" value={formData.valuation || ''} onChange={handleNumberChange} error={errors.valuation} required />
                            <FormInput label="التمويل المطلوب (Target)" name="fundingGoal" type="number" value={formData.fundingGoal || ''} onChange={handleNumberChange} error={errors.fundingGoal} required />
                            <FormInput label="الحد الأدنى للاستثمار" name="minInvestment" type="number" value={formData.minInvestment || ''} onChange={handleNumberChange} error={errors.minInvestment} required />
                         </div>
                         <FormInput label="موعد إغلاق الجولة" name="closingDate" type="date" value={formData.closingDate} onChange={handleInputChange} error={errors.closingDate} required />
                    </div>
                )}
                 {step === 3 && (
                    <div className="space-y-4 animate-fade-in">
                        <h3 className="font-bold text-lg">الخطوة 3: الوسائط والروابط</h3>
                         <FormInput label="رابط ملف المشروع (Deck)" name="deckUrl" type="url" value={formData.deckUrl} onChange={handleInputChange} placeholder="https://..." />
                        <div>
                           <FormInput label="رابط صورة الغلاف (Cover Image)" name="coverImageUrl" type="url" value={formData.coverImageUrl} onChange={handleInputChange} placeholder="https://images.unsplash.com/..."/>
                           {formData.coverImageUrl && <img src={formData.coverImageUrl} alt="معاينة الغلاف" className="mt-2 rounded-lg w-full h-32 object-cover" />}
                        </div>
                    </div>
                )}


                <div className="flex justify-between items-center mt-8 pt-4 border-t border-gray-200 dark:border-gray-800">
                    <div>
                        {step > 1 && <button type="button" onClick={prevStep} className="px-5 py-2 text-sm font-semibold rounded-full border border-gray-600 hover:bg-gray-800 transition-colors">السابق</button>}
                    </div>
                    <div>
                        {step < 3 && <button type="button" onClick={nextStep} className="px-5 py-2 text-sm font-bold rounded-full bg-bex-accent text-bex-darker hover:bg-bex-accent-hover transition-colors">التالي</button>}
                        {step === 3 && <button type="submit" disabled={isPending} className="px-5 py-2 text-sm font-bold rounded-full bg-bex-accent text-bex-darker hover:bg-bex-accent-hover transition-colors disabled:opacity-50">{isPending ? 'جاري النشر...' : 'نشر الصفقة'}</button>}
                    </div>
                </div>
            </form>
        </div>
    );
};
