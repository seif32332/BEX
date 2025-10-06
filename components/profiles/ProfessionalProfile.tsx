import React from 'react';
import type { ProfessionalProfile } from '../../types';
import { TagIcon } from '../icons/Icons';
import { useI18n } from '../../hooks/useI18n';

interface ProfessionalProfileDetailsProps {
    profile: ProfessionalProfile;
    activeTab: string;
}

const Chip: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <span className="bg-bex-accent/10 text-bex-accent text-sm font-semibold px-3 py-1.5 rounded-full">{children}</span>
);

export const ProfessionalProfileDetails: React.FC<ProfessionalProfileDetailsProps> = ({ profile, activeTab }) => {
    const { t } = useI18n();

    if (activeTab === 'profileTabServices') {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {profile.services.map(service => (
                    <div key={service.title} className="bg-bex-lighter dark:bg-bex-darker p-4 rounded-lg">
                        <div className="flex justify-between items-start">
                            <h4 className="font-bold text-lg">{service.title}</h4>
                            <p className="font-semibold text-bex-accent">{service.rate}</p>
                        </div>
                        <p className="text-sm text-bex-gray-text dark:text-bex-gray mt-1">{service.description}</p>
                    </div>
                ))}
            </div>
        );
    }

    if (activeTab === 'profileTabSkills') {
        return (
             <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <TagIcon className="w-6 h-6 text-bex-accent" />
                    <h3 className="text-xl font-bold">{t('skills')}</h3>
                </div>

                {profile.skills && profile.skills.length > 0 ? (
                     <div className="flex flex-wrap gap-3">
                       {profile.skills.map(skill => <Chip key={skill}>{skill}</Chip>)}
                    </div>
                ) : (
                    <p className="text-bex-gray-text dark:text-bex-gray">{t('noSkillsAdded')}</p>
                )}
               
                <div className="pt-4 border-t border-gray-200 dark:border-gray-800/50">
                     <p className="font-semibold">{t('yearsOfExperience', { count: profile.yearsOfExperience })}</p>
                </div>
             </div>
        );
    }

    return null;
};