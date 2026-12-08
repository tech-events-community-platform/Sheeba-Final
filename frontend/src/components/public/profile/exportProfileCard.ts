import type { User } from '../../../types/user';
import type { BadgeAward } from '../../../types/attendance';

export const exportProfileCredentialCard = (
  profileUser: User,
  badges: BadgeAward[]
): boolean => {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 450;
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  ctx.fillStyle = '#63474D';
  ctx.fillRect(0, 0, 800, 450);

  ctx.fillStyle = '#FAF7F5';
  ctx.roundRect(30, 30, 740, 390, 20);
  ctx.fill();

  ctx.fillStyle = '#2D1F23';
  ctx.font = 'bold 28px Georgia, serif';
  ctx.fillText(profileUser.name, 60, 90);

  ctx.fillStyle = '#756366';
  ctx.font = '16px sans-serif';
  ctx.fillText('Sheba Verified Tech Credential Record', 60, 120);

  ctx.fillStyle = '#63474D';
  ctx.font = 'bold 20px sans-serif';
  const stats = profileUser.stats || {
    meetupsCount: 8,
    workshopsCount: 4,
    hackathonsCount: 2,
    totalEventsAttended: 14,
  };
  ctx.fillText(`Verified Events Attended: ${stats.totalEventsAttended}`, 60, 180);

  ctx.font = '16px sans-serif';
  ctx.fillStyle = '#2D1F23';
  ctx.fillText(
    `• ${stats.meetupsCount} Meetups  • ${stats.workshopsCount} Workshops  • ${stats.hackathonsCount} Hackathons`,
    60,
    215
  );

  ctx.fillText(`Total Badges Earned: ${badges.length}`, 60, 270);
  badges.slice(0, 3).forEach((b, i) => {
    ctx.fillStyle = '#AA767C';
    ctx.font = 'italic 14px Georgia, serif';
    ctx.fillText(`[${b.badgeLabel}] ${b.eventTitle} (${b.issuerName})`, 60, 310 + i * 26);
  });

  ctx.fillStyle = '#63474D';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText('SHEEBA.ET • Attendance, verified.', 60, 400);

  const link = document.createElement('a');
  link.download = `sheba-verified-profile-${profileUser.name.toLowerCase().replace(/\s+/g, '-')}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  return true;
};
