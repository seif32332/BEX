import React, { useState } from 'react';
import type { JobOpening } from '../types';
import { useCreateJob } from '../hooks/useMutations';
import { XMarkIcon } from './icons/Icons';

interface CreateJobFormProps {
    onClose: () => void;
    onSuccess: (newJob: JobOpening) => void;
}

// FIX: Omit backend-managed status fields from FormData.
// Also handle responsibilities and benefits as strings in the form state.
type FormData = Omit<JobOpening, 'id' | 'companyId' | 'pipeline' | 'totalCandidates' | 'newCandidates' | 'requirements' | 'responsibilities' | 'benefits' | 'reviewStatus' | 'rejectionReason'> & { 
    requirements: string;
    responsibilities: string;
    benefits: string;
};
type FormErrors = Partial<Record<keyof FormData, string>>;


const initialFormData: FormData = {
    title: '',
    location: '',
    type: 'Full-time',
    salaryMin: 0,
    salaryMax: 0,
    description: '',
    requirements: '',
    responsibilities: '',
    benefits: '',
    seniorityLevel: 'Mid-Level',
    reportingTo: '',
    closingDate: '',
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


export const CreateJobForm: React.FC<CreateJobFormProps> = ({ onClose, onSuccess }) => {
    const [formData, setFormData] = useState<FormData>(initialFormData);
    const [errors, setErrors] = useState<FormErrors>({});
    const { mutate: createJob, isPending } = useCreateJob();
    
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setErrors(prev => ({...prev, [name]: undefined}));
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const validate = (): boolean => {
      const newErrors: FormErrors = {};
      if (!formData.title.trim()) newErrors.title = "المسمى الوظيفي مطلوب";
      if (!formData.location.trim()) newErrors.location = "الموقع مطلوب";
      if (!formData.description.trim()) newErrors.description = "الوصف الوظيفي مطلوب";
      if (!formData.responsibilities.trim()) newErrors.responsibilities = "المسؤوليات مطلوبة";
      if (!formData.closingDate) newErrors.closingDate = "موعد إغلاق التقديم مطلوب";
      if (formData.salaryMin < 0 || formData.salaryMax < 0) newErrors.salaryMin = "الراتب لا يمكن أن يكون سالبًا";
      if (formData.salaryMax > 0 && formData.salaryMin > formData.salaryMax) newErrors.salaryMax = "الراتب الأقصى يجب أن يكون أكبر من الأدنى";
      
      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (validate()) {
            const { requirements, responsibilities, benefits, ...restOfData } = formData;
            // FIX: Structure requirements as an object and convert responsibilities/benefits to arrays on submit.
            const finalData = {
                ...restOfData,
                requirements: { 
                    mustHave: requirements.split('\n').filter(r => r.trim() !== ''),
                    niceToHave: []
                },
                responsibilities: responsibilities.split('\n').filter(r => r.trim() !== ''),
                benefits: benefits.split('\n').filter(b => b.trim() !== ''),
            };
            createJob(finalData, {
                onSuccess: (newJob) => {
                    onSuccess(newJob);
                }
            });
        }
    };
    
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
            <div className="relative w-full max-w-2xl bg-bex-dark rounded-2xl border border-gray-800/50 shadow-lg m-4" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between p-4 border-b border-gray-800">
                    <h2 className="text-xl font-bold">إنشاء وظيفة جديدة</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-800">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>
                
                <form onSubmit={handleSubmit}>
                    <div className="p-6 max-h-[70vh] overflow-y-auto space-y-4">
                        <FormInput label="المسمى الوظيفي" name="title" value={formData.title} onChange={handleInputChange} error={errors.title} required />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <FormInput label="الموقع" name="location" value={formData.location} onChange={handleInputChange} error={errors.location} required />
                           <FormSelect label="نوع الدوام" name="type" value={formData.type} onChange={handleInputChange}>
                                <option value="Full-time">دوام كامل</option>
                                <option value="Part-time">دوام جزئي</option>
                                <option value="Contract">عقد</option>
                            </FormSelect>
                        </div>
                         <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <FormInput label="الراتب (الحد الأدنى)" name="salaryMin" type="number" value={formData.salaryMin || ''} onChange={handleInputChange} error={errors.salaryMin} />
                           <FormInput label="الراتب (الحد الأقصى)" name="salaryMax" type="number" value={formData.salaryMax || ''} onChange={handleInputChange} error={errors.salaryMax} />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <FormSelect label="مستوى الأقدمية" name="seniorityLevel" value={formData.seniorityLevel} onChange={handleInputChange}>
                                <option value="Junior">Junior</option>
                                <option value="Mid-Level">Mid-Level</option>
                                <option value="Senior">Senior</option>
                                <option value="Lead">Lead</option>
                            </FormSelect>
                            <FormInput label="يتبع لـ (Reporting To)" name="reportingTo" value={formData.reportingTo} onChange={handleInputChange} />
                        </div>
                        <FormInput label="موعد إغلاق التقديم" name="closingDate" type="date" value={formData.closingDate} onChange={handleInputChange} error={errors.closingDate} required />
                        <FormTextarea label="الوصف الوظيفي" name="description" value={formData.description} onChange={handleInputChange} error={errors.description} required />
                        <FormTextarea label="المسؤوليات (كل مسؤولية في سطر)" name="responsibilities" value={formData.responsibilities} onChange={handleInputChange} error={errors.responsibilities} required />
                        <FormTextarea label="المتطلبات (كل متطلب في سطر)" name="requirements" value={formData.requirements} onChange={handleInputChange} error={errors.requirements} />
                        <FormTextarea label="المزايا (كل ميزة في سطر)" name="benefits" value={formData.benefits} onChange={handleInputChange} error={errors.benefits} />
                    </div>

                    <div className="flex justify-end p-4 border-t border-gray-800 space-x-2 space-x-reverse">
                        <button type="button" onClick={onClose} className="px-5 py-2 text-sm font-semibold rounded-full border border-gray-600 hover:bg-gray-800 transition-colors">
                            إلغاء
                        </button>
                        <button type="submit" disabled={isPending} className="px-5 py-2 text-sm font-bold rounded-full bg-bex-accent text-bex-darker hover:bg-bex-accent-hover transition-colors disabled:opacity-50">
                            {isPending ? 'جاري الإنشاء...' : 'إنشاء الوظيفة'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};