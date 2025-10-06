import React from 'react';

// Base component for all Google Material Symbols
const GoogleIcon: React.FC<{ iconName: string; className?: string; [key: string]: any }> = ({ iconName, className, ...props }) => (
  <span className={`material-symbols-outlined ${className || ''}`} {...props}>
    {iconName}
  </span>
);

type IconProps = React.HTMLAttributes<HTMLSpanElement>;

// Map old icon names to new Google Material Symbols
export const HomeIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="home" {...props} />;
export const BriefcaseIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="business_center" {...props} />;
export const MicrophoneIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="mic" {...props} />;
export const ChatBubbleLeftRightIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="forum" {...props} />;
export const BuildingOfficeIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="corporate_fare" {...props} />;
export const UserIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="person" {...props} />;
// FIX: Add UserCircleIcon for use in candidate details view.
export const UserCircleIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="account_circle" {...props} />;
export const BellIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="notifications" {...props} />;
export const ChatBubbleOvalLeftEllipsisIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="chat" {...props} />;
export const CheckBadgeIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="verified" {...props} className={`material-symbols-outlined--filled ${props.className || ''}`} />;
export const HeartIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="favorite" {...props} />;
export const HeartIconSolid: React.FC<IconProps> = (props) => <GoogleIcon iconName="favorite" className={`material-symbols-outlined--filled ${props.className || ''}`} {...props} />;
export const ChatBubbleOvalLeftIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="chat_bubble" {...props} />;
export const ArrowPathRoundedSquareIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="sync" {...props} />;
export const ShareIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="share" {...props} />;
export const LinkIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="link" {...props} />;
export const SparklesIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="auto_awesome" {...props} />;
export const UserGroupIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="group" {...props} />;
export const ChevronLeftIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="chevron_left" {...props} />;
export const MagnifyingGlassIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="search" {...props} />;
export const SunIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="light_mode" {...props} />;
export const MoonIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="dark_mode" {...props} />;
export const MessageSquareIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="sms" {...props} />;
export const LogoutIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="logout" {...props} />;
export const Bars3Icon: React.FC<IconProps> = (props) => <GoogleIcon iconName="menu" {...props} />;
export const XMarkIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="close" {...props} />;
export const LightBulbIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="lightbulb" {...props} />;
export const BanknotesIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="payments" {...props} />;
export const WrenchScrewdriverIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="build" {...props} />;
export const PaperClipIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="attach_file" {...props} />;
export const PaperAirplaneIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="send" {...props} />;
export const CpuChipIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="memory" {...props} />;
export const CameraIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="photo_camera" {...props} />;
export const DocumentTextIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="article" {...props} />;
export const ShieldCheckIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="shield" {...props} />;
export const CalendarDaysIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="calendar_today" {...props} />;
export const ClockIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="schedule" {...props} />;
export const PlusIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="add" {...props} />;
export const VideoCameraIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="videocam" {...props} />;
export const EllipsisVerticalIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="more_vert" {...props} />;
export const PencilIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="edit" {...props} />;
export const TrashIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="delete" {...props} />;
export const CheckIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="check" {...props} />;
export const TagIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="label" {...props} />;
export const WalletIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="wallet" {...props} />;
export const FunnelIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="filter_alt" {...props} />;
export const GlobeIcon: React.FC<IconProps> = (props) => <GoogleIcon iconName="language" {...props} />;