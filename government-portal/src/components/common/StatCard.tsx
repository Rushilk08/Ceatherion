import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number | string;
  subtitle?: string;
  icon: LucideIcon;
  tone?: 'navy' | 'blue' | 'teal' | 'orange' | 'red' | 'slate';
  onClick?: () => void;
}

const TONE_CLASSES: Record<
  NonNullable<StatCardProps['tone']>,
  { iconBg: string; iconText: string; border: string; cardBg: string }
> = {
  navy: {
    iconBg: 'bg-[#101E32]/10',
    iconText: 'text-[#101E32]',
    border: 'border-[#E2D9C5]',
    cardBg: 'bg-white/95',
  },
  blue: {
    iconBg: 'bg-[#101E32]/8',
    iconText: 'text-[#101E32]',
    border: 'border-[#E2D9C5]',
    cardBg: 'bg-[#FAF7F0]/95',
  },
  teal: {
    iconBg: 'bg-[#E7F2EC]',
    iconText: 'text-[#32866B]',
    border: 'border-[#C6E2D4]',
    cardBg: 'bg-white/95',
  },
  orange: {
    iconBg: 'bg-[#FEF3DD]',
    iconText: 'text-[#B87514]',
    border: 'border-[#F3D89F]',
    cardBg: 'bg-white/95',
  },
  red: {
    iconBg: 'bg-[#FDECEC]',
    iconText: 'text-[#D74747]',
    border: 'border-[#F4C4C4]',
    cardBg: 'bg-white/95',
  },
  slate: {
    iconBg: 'bg-[#F5F1E8]',
    iconText: 'text-[#101E32]',
    border: 'border-[#E2D9C5]',
    cardBg: 'bg-white/95',
  },
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  icon: Icon,
  tone = 'navy',
  onClick,
}) => {
  const styles = TONE_CLASSES[tone];
  const Component = onClick ? 'button' : 'div';

  return (
    <Component
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={`w-full h-full text-left ${styles.cardBg} rounded-2xl border ${styles.border} p-4 shadow-sm transition-all duration-200 ${
        onClick
          ? 'hover:-translate-y-0.5 hover:shadow-md hover:border-[#101E32]/35 cursor-pointer'
          : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#4A5568] leading-snug break-words">
            {title}
          </p>
          <p className="mt-2 text-3xl font-bold text-[#101E32] tabular-nums leading-none">
            {value}
          </p>
          {subtitle && (
            <p className="mt-2 text-xs text-slate-600 leading-snug break-words">{subtitle}</p>
          )}
        </div>
        <div className={`shrink-0 rounded-xl p-2.5 ${styles.iconBg} ${styles.iconText}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      </div>
    </Component>
  );
};
