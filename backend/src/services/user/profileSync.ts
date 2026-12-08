import { query } from '../../config/db';
import { AuditService } from '../audit.service';
import { CacheService } from '../cache.service';

export async function syncUserToEventVendors(userId: string, rawUser: any): Promise<void> {
  try {
    const vendorUpdates: string[] = [];
    const vendorParams: any[] = [];
    let vIndex = 1;

    const compName = rawUser.company_name || rawUser.organization;
    const mappings: Array<[string, any]> = [
      ['business_name', compName],
      ['category', rawUser.industry_category],
      ['contact_name', rawUser.full_name],
      ['contact_phone', rawUser.company_phone || rawUser.phone],
      ['website_url', rawUser.company_website],
      ['logo_url', rawUser.avatar_url],
    ];

    for (const [col, val] of mappings) {
      if (val) {
        vendorUpdates.push(`${col} = $${vIndex++}`);
        vendorParams.push(val);
      }
    }

    if (vendorUpdates.length > 0) {
      vendorUpdates.push(`updated_at = NOW()`);
      vendorParams.push(userId);
      await query(
        `UPDATE event_vendors SET ${vendorUpdates.join(', ')} WHERE user_id = $${vIndex}`,
        vendorParams
      );
      await CacheService.delPattern('*http:*/api/exhibitors/*');
      await CacheService.delPattern('exhibitors:*');
    }
  } catch (e) {
    console.warn('Could not sync user profile to event_vendors:', e);
  }
}

export async function auditProfileUpdate(rawUser: any): Promise<void> {
  const isOrg = rawUser.is_organizer || rawUser.role?.toLowerCase() === 'organizer';
  const isSpn = rawUser.role?.toLowerCase() === 'sponsor';
  if (!isOrg && !isSpn) return;

  await AuditService.logAction({
    action: isOrg ? 'ORGANIZER_PROFILE_UPDATED' : 'SPONSOR_PROFILE_UPDATED',
    category: 'ORGANIZER_SPONSOR',
    entityType: 'user',
    entityId: rawUser.id,
    entityTitle: rawUser.organization || rawUser.company_name || rawUser.full_name,
    performedBy: rawUser.id,
    performedByName: rawUser.full_name,
    performedByEmail: rawUser.email,
    performedByRole: rawUser.role,
    details: isOrg
      ? `Organizer profile & onboarding info updated by ${rawUser.full_name}`
      : `Sponsor profile updated by ${rawUser.full_name}`,
    metadata: {
      organization: rawUser.organization,
      companyName: rawUser.company_name,
      applicantType: rawUser.applicant_type,
      organizationType: rawUser.organization_type,
      industryCategory: rawUser.industry_category,
    },
  });
}
