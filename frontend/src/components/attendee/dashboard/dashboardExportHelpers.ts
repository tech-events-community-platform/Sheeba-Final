import type { Ticket } from '../../../types/ticket';
import type { User } from '../../../types/user';

export const getBadgeImage = (type?: string): string => {
  const t = (type || '').toLowerCase();
  if (t.includes('hackathon')) return '/badges/hackathon-badge.webp';
  if (t.includes('workshop')) return '/badges/workshop-badge.webp';
  if (t.includes('meetup')) return '/badges/meetup-badge.webp';
  return '/badges/other.webp';
};

export const downloadAttendanceRecordJpg = (
  user: User | null | undefined,
  userProfession: string,
  tickets: Ticket[]
): void => {
  const canvas = document.createElement('canvas');
  canvas.width = 1200;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 1200, 900);

  const gradient = ctx.createLinearGradient(0, 0, 1200, 0);
  gradient.addColorStop(0, '#f45866');
  gradient.addColorStop(0.5, '#631a86');
  gradient.addColorStop(1, '#1e0b97');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1200, 14);

  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 30, 1140, 840);

  ctx.fillStyle = '#0e0622';
  ctx.font = 'bold 24px Lora, Georgia, serif';
  ctx.fillText('SHEEBA', 60, 80);

  ctx.fillStyle = '#a2666f';
  ctx.font = 'bold 11px Nunito, sans-serif';
  ctx.fillText('VERIFIED EVENT INFRASTRUCTURE & CREDENTIALS', 60, 100);

  ctx.strokeStyle = '#4f0820';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(60, 120);
  ctx.lineTo(1140, 120);
  ctx.stroke();

  ctx.fillStyle = '#0e0622';
  ctx.font = 'bold 36px Lora, Georgia, serif';
  ctx.fillText(user?.name || 'Abebe Kebede', 60, 180);

  ctx.fillStyle = '#6b7280';
  ctx.font = '500 18px Nunito, sans-serif';
  ctx.fillText(userProfession, 60, 215);

  ctx.fillStyle = '#2A7B5F';
  ctx.font = 'bold 14px Nunito, sans-serif';
  ctx.fillText(`✓ Verified Attendee • Member since ${user?.memberSince || '2026'}`, 60, 245);

  ctx.fillStyle = '#0e0622';
  ctx.font = 'bold 22px Lora, Georgia, serif';
  ctx.fillText('OFFICIAL EVENT ATTENDANCE & BADGES', 60, 310);

  const displayItems = tickets.slice(0, 5);
  let yPos = 360;

  displayItems.forEach((item, index) => {
    ctx.fillStyle = index % 2 === 0 ? '#d4c5d6' : '#ded1df';
    ctx.fillRect(60, yPos - 30, 1080, 60);

    ctx.strokeStyle = '#c3b0c5';
    ctx.lineWidth = 1;
    ctx.strokeRect(60, yPos - 30, 1080, 60);

    ctx.fillStyle = '#4f0820';
    ctx.font = 'bold 15px Nunito, sans-serif';
    ctx.fillText(item.eventType.toUpperCase(), 80, yPos + 7);

    ctx.fillStyle = '#0e0622';
    ctx.font = 'bold 17px Lora, Georgia, serif';
    ctx.fillText(item.eventTitle, 230, yPos + 7);

    ctx.fillStyle = '#4f0820';
    ctx.font = 'bold 14px Nunito, sans-serif';
    ctx.fillText(`${item.eventType.toUpperCase()} • ${item.eventDate}`, 650, yPos + 7);

    ctx.fillStyle = '#1b4332';
    ctx.font = 'bold 14px Nunito, sans-serif';
    ctx.fillText('VERIFIED ATTENDED ✓', 960, yPos + 7);

    yPos += 72;
  });

  ctx.strokeStyle = '#e5e7eb';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(60, 810);
  ctx.lineTo(1140, 810);
  ctx.stroke();

  ctx.fillStyle = '#9ca3af';
  ctx.font = '13px Nunito, sans-serif';
  ctx.fillText('Issued via Sheeba Event Platform • Verifiable at sheeba.events', 60, 840);
  ctx.fillText(`Generated on ${new Date().toLocaleDateString('en-US', { dateStyle: 'long' })}`, 900, 840);

  const link = document.createElement('a');
  link.download = `${(user?.name || 'sheeba-attendee').toLowerCase().replace(/\s+/g, '-')}-record.jpg`;
  link.href = canvas.toDataURL('image/jpeg', 0.95);
  link.click();
};

export const shareRecordToSocial = (
  platform: 'linkedin' | 'twitter' | 'telegram',
  publicShareUrl: string
): void => {
  if (platform === 'linkedin') {
    const text = encodeURIComponent(
      `Excited to share my verified event attendance record and developer badges on Sheeba! Check out my official credentials: ${publicShareUrl}`
    );
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(publicShareUrl)}&text=${text}`, '_blank');
  } else if (platform === 'twitter') {
    const text = encodeURIComponent(
      `Verified attendance & permanent credentials from Ethiopia's developer ecosystem on @SheebaEvents 🏆✨\n\nCheck out my record: ${publicShareUrl}`
    );
    window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank');
  } else {
    const text = encodeURIComponent(
      `Check out my verified developer attendance record on Sheeba: ${publicShareUrl}`
    );
    window.open(`https://t.me/share/url?url=${encodeURIComponent(publicShareUrl)}&text=${text}`, '_blank');
  }
};
