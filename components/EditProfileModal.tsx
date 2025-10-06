import React, { useState, useRef } from 'react';
import type { AnyProfile, EntrepreneurProfile, InvestorProfile, CompanyProfile, ProfessionalProfile } from '../types';
import { useUpdateProfile } from '../hooks/useMutations';
import { XMarkIcon, CameraIcon } from './icons/Icons';
import { useI18n } from '../hooks/useI18n';

interface EditProfileModalProps {
    profile: AnyProfile;
    onClose: () => void;
    onSave: (updatedData: Partial<AnyProfile>) => void;
}

// Utility type to get all possible keys from a union type
type AllKeys<T> = T extends any ? keyof T : never;

// FormErrors now correctly includes all possible profile fields, 'name' and 'title' from user, and nested fields.
type FormErrors = Partial<Record<AllKeys<AnyProfile> | 'name' | 'title' | 'thesis.note' | 'thesis.checkSizeMin' | 'thesis.checkSizeMax' | 'thesis.sectors' | 'thesis.geoFocus', string>>;

const FormInput: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }> = ({ label, error, ...props }) => (
  <div>
    <label className="block text-sm font-medium text-bex-gray-text dark:text-bex-gray mb-1">{label}</label>
    <input
      {...props}
      className={`block w-full rounded-lg bg-bex-lighter dark:bg-bex-darker border py-2.5 px-4 text-bex-dark-text dark:text-bex-light-gray placeholder-bex-gray focus:outline-none focus:ring-1 transition-colors ${error ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 dark:border-gray-700 focus:ring-bex-accent'}`}
    />
    {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
  </div>
);

const FormTextarea: React.FC<React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string }> = ({ label, error, ...props }) => (
  <div>
    <label className="block text-sm font-medium text-bex-gray-text dark:text-bex-gray mb-1">{label}</label>
    <textarea
      {...props}
      className={`block w-full rounded-lg bg-bex-lighter dark:bg-bex-darker border py-2.5 px-4 text-bex-dark-text dark:text-bex-light-gray placeholder-bex-gray focus:outline-none focus:ring-1 transition-colors ${error ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 dark:border-gray-700 focus:ring-bex-accent'}`}
      rows={3}
    />
    {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
  </div>
);

const ChipEditor: React.FC<{
    label: string;
    items: string[];
    setItems: (items: string[]) => void;
    placeholder: string;
    error?: string;
}> = ({ label, items, setItems, placeholder, error }) => {
    const [newItem, setNewItem] = useState('');
    const { t } = useI18n();

    const handleAddItem = () => {
        const trimmedItem = newItem.trim();
        if (trimmedItem && !items.includes(trimmedItem)) {
            setItems([...items, trimmedItem]);
            setNewItem('');
        }
    };

    const handleRemoveItem = (itemToRemove: string) => {
        setItems(items.filter(i => i !== itemToRemove));
    };

    return (
        <div>
            <label className="block text-sm font-medium text-bex-gray-text dark:text-bex-gray mb-1">{label}</label>
            <div className="flex items-center gap-2 mb-2">
                <input
                    type="text"
                    value={newItem}
                    onChange={(e) => setNewItem(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); handleAddItem(); } }}
                    placeholder={placeholder}
                    className="block w-full rounded-lg bg-bex-lighter dark:bg-bex-darker border border-gray-300 dark:border-gray-700 py-2.5 px-4 text-bex-dark-text dark:text-bex-light-gray placeholder-bex-gray focus:outline-none focus:ring-1 focus:ring-bex-accent"
                />
                <button type="button" onClick={handleAddItem} className="px-4 py-2.5 bg-bex-accent text-bex-darker font-semibold rounded-lg shrink-0 hover:bg-bex-accent-hover">{t('add')}</button>
            </div>
            <div className="flex flex-wrap gap-2 p-2 bg-bex-lighter dark:bg-bex-darker rounded-lg min-h-[40px] border border-gray-300 dark:border-gray-700">
                {items.map(item => (
                    <span key={item} className="flex items-center gap-2 bg-bex-accent/10 text-bex-accent text-sm font-semibold px-3 py-1.5 rounded-full">
                        {item}
                        <button type="button" onClick={() => handleRemoveItem(item)} className="text-bex-accent hover:text-red-500">
                            <XMarkIcon className="w-4 h-4" />
                        </button>
                    </span>
                ))}
            </div>
            {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
        </div>
    );
};


export const EditProfileModal: React.FC<EditProfileModalProps> = ({ profile, onClose, onSave }) => {
    const [formData, setFormData] = useState<AnyProfile>(profile);
    const [errors, setErrors] = useState<FormErrors>({});
    const { isPending } = useUpdateProfile();
    const { t } = useI18n();

    const avatarInputRef = useRef<HTMLInputElement>(null);
    const bannerInputRef = useRef<HTMLInputElement>(null);

    const clearError = (fieldName: keyof FormErrors) => {
        if (errors[fieldName]) {
            setErrors(prev => {
                const newErrors = { ...prev };
                delete newErrors[fieldName];
                return newErrors;
            });
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        const finalValue = type === 'number' ? parseFloat(value) || 0 : value;

        clearError(name as keyof FormErrors);
        
        if (name === 'name' || name === 'title') {
            setFormData(prev => ({ ...prev, user: { ...prev.user, [name]: finalValue } }));
        } else if (name.startsWith('thesis.')) {
            const thesisKey = name.split('.')[1];
            setFormData(prev => {
                const p = prev as InvestorProfile;
                return {
                    ...p,
                    thesis: {
                        ...p.thesis,
                        [thesisKey]: finalValue,
                    },
                };
            });
        }
        else {
            setFormData(prev => ({ ...prev, [name]: finalValue }));
        }
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'avatar' | 'banner') => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.onload = (event) => {
                const dataUrl = event.target?.result as string;
                if (type === 'avatar') {
                    setFormData(prev => ({ ...prev, user: { ...prev.user, avatarUrl: dataUrl } }));
                } else {
                    setFormData(prev => ({ ...prev, bannerUrl: dataUrl }));
                }
            };
            reader.readAsDataURL(file);
        }
    };
    
    const validate = (): boolean => {
      const newErrors: FormErrors = {};
      const { user, role } = formData;

      if (!user.name.trim()) newErrors.name = t('fullName') + ' ' + 'مطلوب';
      if (!user.title.trim()) newErrors.title = t('jobTitleLabel') + ' ' + 'مطلوب';
      if (!formData.bio.trim()) newErrors.bio = t('bio') + ' ' + 'مطلوبة';
      if (!formData.country.trim()) newErrors.country = t('countryCity') + ' ' + 'مطلوبة';
      
      switch(role) {
        case 'entrepreneur':
          if (!(formData as EntrepreneurProfile).startupName.trim()) {
            newErrors.startupName = t('startupName') + ' ' + 'مطلوب';
          }
          break;
        case 'investor':
          const investorData = formData as InvestorProfile;
          if (investorData.thesis.checkSizeMin < 0) newErrors['thesis.checkSizeMin'] = "لا يمكن أن يكون سالبًا";
          if (investorData.thesis.checkSizeMax < investorData.thesis.checkSizeMin) newErrors['thesis.checkSizeMax'] = "يجب أن يكون أكبر من الحد الأدنى";
          if (investorData.thesis.sectors.length === 0) newErrors['thesis.sectors'] = "يجب تحديد قطاع واحد على الأقل";
          break;
        case 'company':
          const website = (formData as CompanyProfile).website;
          if (!website.trim()) {
            newErrors.website = t('companyWebsite') + ' ' + 'مطلوب';
          } else if (!/^(https?:\/\/)/.test(website)) {
            newErrors.website = 'يجب أن يبدأ الرابط بـ http:// أو https://';
          }
          break;
        case 'professional':
          if ((formData as ProfessionalProfile).skills.length === 0) {
            newErrors.skills = 'يجب إدخال مهارة واحدة على الأقل';
          }
          break;
      }
      
      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    };

    const handleSaveClick = () => {
        if (validate()) {
            onSave(formData);
        }
    };

    const renderRoleSpecificFields = () => {
        switch(formData.role) {
            case 'entrepreneur':
                const p = formData as EntrepreneurProfile;
                return (
                    <FormInput label={t('startupName')} name="startupName" value={p.startupName} onChange={handleInputChange} error={errors.startupName} />
                );
            case 'investor':
                 const i = formData as InvestorProfile;
                return (
                    <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                             <FormInput label={t('minCheckSize')} name="thesis.checkSizeMin" type="number" value={i.thesis.checkSizeMin} onChange={handleInputChange} error={errors['thesis.checkSizeMin']} />
                             <FormInput label={t('maxCheckSize')} name="thesis.checkSizeMax" type="number" value={i.thesis.checkSizeMax} onChange={handleInputChange} error={errors['thesis.checkSizeMax']} />
                        </div>
                        <ChipEditor
                            label={t('interestedSectors')}
                            items={i.thesis.sectors}
                            setItems={(items) => handleInputChange({ target: { name: 'thesis.sectors', value: items } } as any)}
                            placeholder={t('addSector')}
                            error={errors['thesis.sectors']}
                        />
                         <ChipEditor
                            label={t('geoFocus')}
                            items={i.thesis.geoFocus}
                            setItems={(items) => handleInputChange({ target: { name: 'thesis.geoFocus', value: items } } as any)}
                            placeholder={t('addCountryOrRegion')}
                        />
                        <FormTextarea label={t('thesisNotes')} name="thesis.note" value={i.thesis.note} onChange={handleInputChange} />
                    </div>
                );
            case 'company':
                const c = formData as CompanyProfile;
                return (
                    <FormInput label={t('companyWebsite')} name="website" type="url" value={c.website} onChange={handleInputChange} error={errors.website}/>
                );
            case 'professional':
                const prof = formData as ProfessionalProfile;
                return (
                     <ChipEditor
                        label={t('skills')}
                        items={prof.skills}
                        setItems={(items) => handleInputChange({ target: { name: 'skills', value: items } } as any)}
                        placeholder={t('addNewSkill')}
                        error={errors.skills}
                    />
                );
            default:
                return null;
        }
    };


    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
            <div className="relative w-full max-w-2xl bg-bex-light dark:bg-bex-dark rounded-2xl border border-gray-200 dark:border-gray-800/50 shadow-lg m-4" onClick={e => e.stopPropagation()}>
                <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800">
                    <h2 className="text-xl font-bold">{t('editProfileTitle')}</h2>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>
                
                <div className="p-6 max-h-[70vh] overflow-y-auto space-y-4">
                    {/* Image Uploads */}
                    <input type="file" ref={bannerInputRef} onChange={(e) => handleFileChange(e, 'banner')} accept="image/*" style={{ display: 'none' }} />
                    <input type="file" ref={avatarInputRef} onChange={(e) => handleFileChange(e, 'avatar')} accept="image/*" style={{ display: 'none' }} />
                    
                    <div className="h-36 bg-gray-200 dark:bg-gray-700 rounded-lg relative">
                        <img src={formData.bannerUrl} alt="Cover" className="w-full h-full object-cover rounded-lg" />
                        <button onClick={() => bannerInputRef.current?.click()} className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition-opacity rounded-lg">
                           <CameraIcon className="w-8 h-8 text-white"/>
                        </button>
                    </div>
                     <div className="relative -mt-16 ml-6 w-24 h-24">
                        <img src={formData.user.avatarUrl} alt={formData.user.name} className="h-full w-full rounded-full object-cover border-4 border-bex-light dark:border-bex-dark" />
                         <button onClick={() => avatarInputRef.current?.click()} className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 hover:opacity-100 transition-opacity rounded-full">
                           <CameraIcon className="w-8 h-8 text-white"/>
                        </button>
                    </div>

                    {/* Form Fields */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                        <FormInput label={t('fullName')} name="name" value={formData.user.name} onChange={handleInputChange} error={errors.name} />
                        <FormInput label={t('jobTitleLabel')} name="title" value={formData.user.title} onChange={handleInputChange} error={errors.title}/>
                    </div>
                    <FormTextarea label={t('bio')} name="bio" value={formData.bio} onChange={handleInputChange} error={errors.bio}/>
                    <FormInput label={t('countryCity')} name="country" value={formData.country} onChange={handleInputChange} error={errors.country}/>
                    
                    <div className="pt-2 border-t border-gray-200 dark:border-gray-800">
                        <h3 className="text-lg font-semibold mt-2 mb-3">{t('specializedInfo')}</h3>
                        {renderRoleSpecificFields()}
                    </div>

                </div>

                <div className="flex justify-end p-4 border-t border-gray-200 dark:border-gray-800 space-x-2 space-x-reverse">
                    <button onClick={onClose} className="px-5 py-2 text-sm font-semibold rounded-full border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
                        {t('cancel')}
                    </button>
                    <button 
                        onClick={handleSaveClick} 
                        disabled={isPending}
                        className="px-5 py-2 text-sm font-bold rounded-full bg-bex-accent text-bex-darker hover:bg-bex-accent-hover transition-colors disabled:opacity-50 disabled:cursor-wait">
                        {isPending ? t('saving') : t('saveChanges')}
                    </button>
                </div>
            </div>
        </div>
    );
};