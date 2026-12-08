export const getPackageBadgeClasses = (pkgName?: string | null) => {
  const name = (pkgName || '').toLowerCase();
  if (name.includes('plat') || name.includes('pl')) {
    return {
      container: 'bg-[#F4F6F8] border border-[#E1E5EA]',
      nameText: 'text-[#334155]',
      amountText: 'text-[#0F172A]',
    };
  }
  if (name.includes('gold')) {
    return {
      container: 'bg-[#FEF9EE] border border-[#FBEAC4]',
      nameText: 'text-[#7D5413]',
      amountText: 'text-[#92400E]',
    };
  }
  if (name.includes('silver')) {
    return {
      container: 'bg-[#F8F9FA] border border-[#E5E7EB]',
      nameText: 'text-[#4B5563]',
      amountText: 'text-[#1F2937]',
    };
  }
  if (name.includes('bronz')) {
    return {
      container: 'bg-[#FAF5F0] border border-[#EEDBCA]',
      nameText: 'text-[#7C4A27]',
      amountText: 'text-[#5C3214]',
    };
  }
  return {
    container: 'bg-stone-50 border border-stone-200',
    nameText: 'text-stone-700',
    amountText: 'text-[#63474D]',
  };
};

export const getOrganizerInitials = (name?: string | null) => {
  if (!name) return 'EV';
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return name.slice(0, 2).toUpperCase();
};
