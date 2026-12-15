-- Sheba Database Schema
-- Compatible with PostgreSQL / Neon

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'attendee' CHECK (role IN ('attendee', 'organizer', 'admin', 'ATTENDEE', 'ORGANIZER', 'ADMIN')),
    phone VARCHAR(50),
    bio TEXT,
    organization VARCHAR(255),
    avatar_url TEXT,
    visibility VARCHAR(20) NOT NULL DEFAULT 'public' CHECK (visibility IN ('public', 'private')),
    member_since VARCHAR(50) DEFAULT 'August 2026',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    approval_status VARCHAR(50) NOT NULL DEFAULT 'approved' CHECK (approval_status IN ('pending', 'approved', 'rejected')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Alter table commands to safely update existing users table without data loss
ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS visibility VARCHAR(20) NOT NULL DEFAULT 'public';
ALTER TABLE users ADD COLUMN IF NOT EXISTS member_since VARCHAR(50) DEFAULT 'August 2026';
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_active BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS approval_status VARCHAR(50) NOT NULL DEFAULT 'approved';
ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id VARCHAR(255) UNIQUE;
ALTER TABLE users ALTER COLUMN password_hash DROP NOT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_organizer BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS organizer_approval_status VARCHAR(50) NOT NULL DEFAULT 'none';
ALTER TABLE users ADD COLUMN IF NOT EXISTS organizer_bio TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS organizer_socials JSONB DEFAULT '{}'::jsonb;
ALTER TABLE users ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN NOT NULL DEFAULT FALSE;
UPDATE users SET is_organizer = TRUE, organizer_approval_status = approval_status WHERE role = 'organizer' AND organizer_approval_status = 'none';

-- Sponsor Profile Columns & Role check update
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_name VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS industry_category VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_website VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS company_phone VARCHAR(50);
ALTER TABLE users ADD COLUMN IF NOT EXISTS sponsor_preferences JSONB DEFAULT '{}'::jsonb;
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD COLUMN IF NOT EXISTS exhibitor_description TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS is_exhibitor BOOLEAN NOT NULL DEFAULT FALSE;
UPDATE users SET is_exhibitor = TRUE WHERE LOWER(role) = 'exhibitor' AND is_exhibitor = FALSE;
ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('attendee', 'organizer', 'admin', 'sponsor', 'exhibitor', 'ATTENDEE', 'ORGANIZER', 'ADMIN', 'SPONSOR', 'EXHIBITOR'));

-- Organizer Formalization Columns
ALTER TABLE users ADD COLUMN IF NOT EXISTS applicant_type VARCHAR(50);
ALTER TABLE users ADD COLUMN IF NOT EXISTS organization_type VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS applicant_position VARCHAR(255);
ALTER TABLE users ADD COLUMN IF NOT EXISTS organization_description TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS organization_website VARCHAR(500);
ALTER TABLE users ADD COLUMN IF NOT EXISTS organization_logo TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS organizer_rejection_reason TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS organizer_info_requested_notes TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS organizer_applied_at TIMESTAMPTZ;

-- Events Table (Single-day tech events only: hackathon, workshop, meetup)
CREATE TABLE IF NOT EXISTS events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organizer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    event_type VARCHAR(50) NOT NULL DEFAULT 'workshop',
    category VARCHAR(100) DEFAULT 'Tech',
    event_date TIMESTAMPTZ NOT NULL,
    end_date TIMESTAMPTZ,
    start_time VARCHAR(50) DEFAULT '09:00 AM',
    end_time VARCHAR(50) DEFAULT '05:00 PM',
    time_str VARCHAR(100) DEFAULT '09:00 AM - 05:00 PM EAT',
    location VARCHAR(255) NOT NULL,
    venue_name VARCHAR(255),
    capacity INTEGER NOT NULL CHECK (capacity > 0),
    status VARCHAR(50) NOT NULL DEFAULT 'open',
    is_paid BOOLEAN NOT NULL DEFAULT FALSE,
    ticket_price NUMERIC(10, 2) NOT NULL DEFAULT 0,
    currency VARCHAR(10) NOT NULL DEFAULT 'ETB',
    share_link_token VARCHAR(100) UNIQUE,
    custom_questions JSONB NOT NULL DEFAULT '[]'::jsonb,
    banner_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Alter table commands for events
ALTER TABLE events ADD COLUMN IF NOT EXISTS poster_image_url TEXT;
ALTER TABLE events ADD COLUMN IF NOT EXISTS event_type VARCHAR(50) NOT NULL DEFAULT 'workshop';
ALTER TABLE events DROP CONSTRAINT IF EXISTS events_event_type_check;
ALTER TABLE events ADD COLUMN IF NOT EXISTS start_time VARCHAR(50) DEFAULT '09:00 AM';
ALTER TABLE events ADD COLUMN IF NOT EXISTS end_time VARCHAR(50) DEFAULT '05:00 PM';
ALTER TABLE events ADD COLUMN IF NOT EXISTS time_str VARCHAR(100) DEFAULT '09:00 AM - 05:00 PM EAT';
ALTER TABLE events ADD COLUMN IF NOT EXISTS venue_name VARCHAR(255);
ALTER TABLE events ADD COLUMN IF NOT EXISTS is_paid BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE events ADD COLUMN IF NOT EXISTS ticket_price NUMERIC(10, 2) NOT NULL DEFAULT 0;
ALTER TABLE events ADD COLUMN IF NOT EXISTS currency VARCHAR(10) NOT NULL DEFAULT 'ETB';
ALTER TABLE events ADD COLUMN IF NOT EXISTS share_link_token VARCHAR(100);
ALTER TABLE events ADD COLUMN IF NOT EXISTS custom_questions JSONB NOT NULL DEFAULT '[]'::jsonb;
ALTER TABLE events ADD COLUMN IF NOT EXISTS poster_image_url TEXT;
ALTER TABLE events ADD COLUMN IF NOT EXISTS requires_approval BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE events DROP CONSTRAINT IF EXISTS events_status_check;
ALTER TABLE events ADD CONSTRAINT events_status_check CHECK (status IN ('open', 'closed', 'completed', 'canceled', 'cancelled', 'postponed', 'draft', 'published'));
ALTER TABLE events ADD COLUMN IF NOT EXISTS is_publicized BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE events ADD COLUMN IF NOT EXISTS payment_methods JSONB NOT NULL DEFAULT '[]'::jsonb;
CREATE INDEX IF NOT EXISTS idx_events_is_publicized ON events(is_publicized) WHERE is_publicized = TRUE;

-- Registrations Table
CREATE TABLE IF NOT EXISTS registrations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL DEFAULT 'registered' CHECK (status IN ('registered', 'cancelled')),
    approval_status VARCHAR(50) NOT NULL DEFAULT 'approved' CHECK (approval_status IN ('pending', 'approved', 'rejected')),
    answers JSONB NOT NULL DEFAULT '{}'::jsonb,
    payment_reference VARCHAR(255),
    payment_status VARCHAR(50) NOT NULL DEFAULT 'settled',
    registered_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_event_user_registration UNIQUE (event_id, user_id)
);

-- Alter table commands for registrations
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS approval_status VARCHAR(50) NOT NULL DEFAULT 'approved';
ALTER TABLE registrations DROP CONSTRAINT IF EXISTS registrations_approval_status_check;
ALTER TABLE registrations ADD CONSTRAINT registrations_approval_status_check CHECK (approval_status IN ('pending', 'approved', 'rejected'));
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS answers JSONB NOT NULL DEFAULT '{}'::jsonb;
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS payment_reference VARCHAR(255);
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS payment_status VARCHAR(50) NOT NULL DEFAULT 'settled';
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS notification_status VARCHAR(50) DEFAULT 'pending';
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS notification_sent_at TIMESTAMPTZ;
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS notification_error TEXT;
ALTER TABLE registrations DROP CONSTRAINT IF EXISTS unique_event_user_registration;
-- unique constraint migrated to partial unique index idx_unique_active_registration WHERE deleted_at IS NULL

-- Password Reset Tokens Table
CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_password_reset_tokens_token ON password_reset_tokens(token);

-- OTP Verifications Table (For 6-digit Email OTPs)
CREATE TABLE IF NOT EXISTS otp_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) NOT NULL,
    otp_code VARCHAR(10) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    attempts INT DEFAULT 0,
    is_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_otp_verifications_email ON otp_verifications(email);
ALTER TABLE otp_verifications ADD COLUMN IF NOT EXISTS purpose VARCHAR(50) DEFAULT 'password_reset';
ALTER TABLE otp_verifications ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;

-- Check-Ins Table (Section 4: Door Duty check-ins with soft-void Undo support)
CREATE TABLE IF NOT EXISTS check_ins (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registration_id UUID NOT NULL REFERENCES registrations(id) ON DELETE CASCADE,
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    approved_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    approved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    voided_at TIMESTAMPTZ,
    voided_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Tickets Table
CREATE TABLE IF NOT EXISTS tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ticket_code VARCHAR(50),
    registration_id UUID NOT NULL REFERENCES registrations(id) ON DELETE CASCADE UNIQUE,
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    qr_token TEXT UNIQUE NOT NULL,
    qr_code_data_url TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'ISSUED' CHECK (status IN ('ISSUED', 'CHECKED_IN', 'CANCELLED', 'EXPIRED', 'Valid', 'Used', 'Cancelled', 'Expired')),
    is_paid BOOLEAN NOT NULL DEFAULT FALSE,
    ticket_price NUMERIC(10, 2) NOT NULL DEFAULT 0,
    currency VARCHAR(10) NOT NULL DEFAULT 'ETB',
    expires_at TIMESTAMPTZ,
    checked_in_at TIMESTAMPTZ,
    checked_in_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Alter table commands for tickets
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS ticket_code VARCHAR(50);
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS is_paid BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS ticket_price NUMERIC(10, 2) NOT NULL DEFAULT 0;
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS currency VARCHAR(10) NOT NULL DEFAULT 'ETB';
ALTER TABLE tickets ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ;
ALTER TABLE tickets DROP CONSTRAINT IF EXISTS tickets_status_check;
ALTER TABLE tickets ADD CONSTRAINT tickets_status_check CHECK (status IN ('ISSUED', 'CHECKED_IN', 'CANCELLED', 'EXPIRED', 'Valid', 'Used', 'Cancelled', 'Expired'));

-- Badge Awards Table (SRS Section 7: Attended, Participant, Winner, Speaker)
CREATE TABLE IF NOT EXISTS badge_awards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    badge_code VARCHAR(50) NOT NULL CHECK (badge_code IN ('attended', 'participant', 'winner', 'speaker')),
    badge_label VARCHAR(100) NOT NULL,
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    awarded_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    awarded_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    revoked_at TIMESTAMPTZ,
    revoked_by UUID REFERENCES users(id),
    revocation_reason TEXT,
    organizer_note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_event_user_badge UNIQUE (event_id, user_id, badge_code)
);

ALTER TABLE badge_awards ADD COLUMN IF NOT EXISTS organizer_note TEXT;
ALTER TABLE check_ins ADD COLUMN IF NOT EXISTS notes TEXT;

-- Payments / Chapa Settlement Table (SRS Section 5 & 11.1)
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id VARCHAR(100) UNIQUE NOT NULL,
    event_id UUID REFERENCES events(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    amount NUMERIC(10, 2) NOT NULL,
    commission_amount NUMERIC(10, 2) NOT NULL,
    organizer_payout NUMERIC(10, 2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'ETB',
    status VARCHAR(50) NOT NULL DEFAULT 'SETTLED' CHECK (status IN ('SETTLED', 'FAILED', 'PENDING', 'REFUNDED')),
    payment_type VARCHAR(30) NOT NULL DEFAULT 'ticket' CHECK (payment_type IN ('ticket', 'exhibitor_booth')),
    vendor_id UUID,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Alter table commands for payments
ALTER TABLE payments ADD COLUMN IF NOT EXISTS payment_method VARCHAR(50);
ALTER TABLE payments ADD COLUMN IF NOT EXISTS screenshot_url TEXT;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS provider_response JSONB;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS failure_reason TEXT;
ALTER TABLE payments ADD COLUMN IF NOT EXISTS payment_type VARCHAR(30) NOT NULL DEFAULT 'ticket';
ALTER TABLE payments ADD COLUMN IF NOT EXISTS vendor_id UUID;
CREATE INDEX IF NOT EXISTS idx_payments_transaction_id ON payments(transaction_id);
CREATE INDEX IF NOT EXISTS idx_payments_payment_type ON payments(payment_type);
CREATE INDEX IF NOT EXISTS idx_payments_vendor_id ON payments(vendor_id);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_events_organizer_id ON events(organizer_id);
CREATE INDEX IF NOT EXISTS idx_events_event_date ON events(event_date);
CREATE INDEX IF NOT EXISTS idx_events_status ON events(status);
CREATE INDEX IF NOT EXISTS idx_events_share_link_token ON events(share_link_token);
CREATE INDEX IF NOT EXISTS idx_registrations_event_id ON registrations(event_id);
CREATE INDEX IF NOT EXISTS idx_registrations_user_id ON registrations(user_id);
CREATE INDEX IF NOT EXISTS idx_tickets_event_id ON tickets(event_id);
CREATE INDEX IF NOT EXISTS idx_tickets_user_id ON tickets(user_id);
CREATE INDEX IF NOT EXISTS idx_tickets_qr_token ON tickets(qr_token);
CREATE INDEX IF NOT EXISTS idx_tickets_status ON tickets(status);
CREATE INDEX IF NOT EXISTS idx_badge_awards_user_id ON badge_awards(user_id);
CREATE INDEX IF NOT EXISTS idx_badge_awards_event_id ON badge_awards(event_id);
CREATE INDEX IF NOT EXISTS idx_badge_awards_badge_code ON badge_awards(badge_code);
CREATE INDEX IF NOT EXISTS idx_check_ins_event_id ON check_ins(event_id);
CREATE INDEX IF NOT EXISTS idx_check_ins_user_id ON check_ins(user_id);
CREATE INDEX IF NOT EXISTS idx_check_ins_registration_id ON check_ins(registration_id);
CREATE INDEX IF NOT EXISTS idx_check_ins_voided_at ON check_ins(voided_at);
CREATE INDEX IF NOT EXISTS idx_payments_event_id ON payments(event_id);
CREATE INDEX IF NOT EXISTS idx_payments_user_id ON payments(user_id);

-- Sponsorship Applications Table (Organizers pitch upcoming events seeking funding)
CREATE TABLE IF NOT EXISTS sponsorship_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organizer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_title VARCHAR(255) NOT NULL,
    event_type VARCHAR(50) NOT NULL DEFAULT 'hackathon',
    category VARCHAR(100) NOT NULL DEFAULT 'Tech',
    expected_date VARCHAR(100) NOT NULL,
    location VARCHAR(255) NOT NULL,
    expected_attendees INT NOT NULL DEFAULT 100,
    target_audience TEXT NOT NULL,
    funding_goal NUMERIC(12, 2) NOT NULL DEFAULT 0,
    currency VARCHAR(10) NOT NULL DEFAULT 'ETB',
    description TEXT NOT NULL,
    packages JSONB NOT NULL DEFAULT '[]'::jsonb,
    contact_name VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(50) NOT NULL,
    contact_email VARCHAR(255) NOT NULL,
    contact_telegram VARCHAR(100),
    pitch_deck_url TEXT,
    socials JSONB DEFAULT '{}'::jsonb,
    affiliations JSONB DEFAULT '{}'::jsonb,
    status VARCHAR(50) NOT NULL DEFAULT 'OPEN' CHECK (status IN ('OPEN', 'UNDER_REVIEW', 'FUNDED', 'CLOSED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Sponsorship Deals Table (Connects sponsors to applications with status INTERESTED or DECLINED)
CREATE TABLE IF NOT EXISTS sponsorship_deals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_id UUID NOT NULL REFERENCES sponsorship_applications(id) ON DELETE CASCADE,
    sponsor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL DEFAULT 'INTERESTED',
    package_name VARCHAR(100),
    pledged_amount NUMERIC(12, 2),
    sponsor_notes TEXT,
    proposal_message TEXT,
    rejection_reason TEXT,
    reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_sponsor_application_deal UNIQUE (application_id, sponsor_id)
);

ALTER TABLE sponsorship_deals ADD COLUMN IF NOT EXISTS proposal_message TEXT;
ALTER TABLE sponsorship_deals ADD COLUMN IF NOT EXISTS rejection_reason TEXT;
ALTER TABLE sponsorship_deals ADD COLUMN IF NOT EXISTS reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE sponsorship_deals ADD COLUMN IF NOT EXISTS reviewed_at TIMESTAMPTZ;
ALTER TABLE sponsorship_deals DROP CONSTRAINT IF EXISTS sponsorship_deals_status_check;
ALTER TABLE sponsorship_deals ADD CONSTRAINT sponsorship_deals_status_check CHECK (status IN ('PENDING', 'APPROVED', 'REJECTED', 'INTERESTED', 'DECLINED'));

CREATE INDEX IF NOT EXISTS idx_sponsorship_applications_organizer_id ON sponsorship_applications(organizer_id);
CREATE INDEX IF NOT EXISTS idx_sponsorship_applications_category ON sponsorship_applications(category);
CREATE INDEX IF NOT EXISTS idx_sponsorship_applications_status ON sponsorship_applications(status);
CREATE INDEX IF NOT EXISTS idx_sponsorship_deals_application_id ON sponsorship_deals(application_id);
CREATE INDEX IF NOT EXISTS idx_sponsorship_deals_sponsor_id ON sponsorship_deals(sponsor_id);
CREATE INDEX IF NOT EXISTS idx_sponsorship_deals_status ON sponsorship_deals(status);

ALTER TABLE sponsorship_applications ADD COLUMN IF NOT EXISTS socials JSONB DEFAULT '{}'::jsonb;
ALTER TABLE sponsorship_applications ADD COLUMN IF NOT EXISTS affiliations JSONB DEFAULT '{}'::jsonb;

-- Event Reports Table (Persists organizer customizations & notes for event impact reports)
CREATE TABLE IF NOT EXISTS event_reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    ai_narrative JSONB NOT NULL DEFAULT '{}'::jsonb,
    custom_notes TEXT,
    custom_sections JSONB DEFAULT '[]'::jsonb,
    updated_by UUID REFERENCES users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_event_report UNIQUE (event_id)
);

ALTER TABLE event_reports ADD COLUMN IF NOT EXISTS custom_sections JSONB DEFAULT '[]'::jsonb;

CREATE INDEX IF NOT EXISTS idx_event_reports_event_id ON event_reports(event_id);

CREATE TABLE IF NOT EXISTS contact_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    subject VARCHAR(255) DEFAULT 'General Inquiry',
    category VARCHAR(100) DEFAULT 'General',
    message TEXT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'unread' CHECK (status IN ('unread', 'read', 'replied', 'archived')),
    ip_address VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE contact_messages ALTER COLUMN subject DROP NOT NULL;
ALTER TABLE contact_messages ALTER COLUMN subject SET DEFAULT 'General Inquiry';

CREATE INDEX IF NOT EXISTS idx_contact_messages_email ON contact_messages(email);
CREATE INDEX IF NOT EXISTS idx_contact_messages_created_at ON contact_messages(created_at);
CREATE INDEX IF NOT EXISTS idx_contact_messages_status ON contact_messages(status);

-- Exhibitor Calls Table (Organizer configuration per event)
CREATE TABLE IF NOT EXISTS exhibitor_calls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(50) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'open', 'closed', 'DRAFT', 'OPEN', 'CLOSED')),
    description TEXT,
    pricing_mode VARCHAR(20) NOT NULL DEFAULT 'per_sqm' CHECK (pricing_mode IN ('per_sqm', 'fixed', 'free')),
    is_paid BOOLEAN NOT NULL DEFAULT TRUE,
    total_space_sqm NUMERIC(10, 2) NOT NULL DEFAULT 0,
    price_per_sqm NUMERIC(10, 2) NOT NULL DEFAULT 0,
    fixed_fee NUMERIC(10, 2) NOT NULL DEFAULT 0,
    sheeba_cut_percent NUMERIC(5, 2) NOT NULL DEFAULT 30.00,
    max_exhibitors INT DEFAULT 10,
    specifications TEXT,
    custom_questions JSONB DEFAULT '[]'::jsonb,
    payment_config JSONB DEFAULT '{}'::jsonb,
    application_deadline TIMESTAMPTZ,
    has_booth_numbers BOOLEAN NOT NULL DEFAULT FALSE,
    has_vendor_checkin BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_event_exhibitor_call UNIQUE (event_id)
);

ALTER TABLE exhibitor_calls ADD COLUMN IF NOT EXISTS pricing_mode VARCHAR(20) NOT NULL DEFAULT 'per_sqm';
ALTER TABLE exhibitor_calls ADD COLUMN IF NOT EXISTS fixed_fee NUMERIC(10, 2) NOT NULL DEFAULT 0;
ALTER TABLE exhibitor_calls ADD COLUMN IF NOT EXISTS custom_questions JSONB DEFAULT '[]'::jsonb;
ALTER TABLE exhibitor_calls ADD COLUMN IF NOT EXISTS payment_config JSONB DEFAULT '{}'::jsonb;

ALTER TABLE exhibitor_calls ADD COLUMN IF NOT EXISTS is_paid BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE exhibitor_calls DROP CONSTRAINT IF EXISTS exhibitor_calls_pricing_mode_check;
ALTER TABLE exhibitor_calls ADD CONSTRAINT exhibitor_calls_pricing_mode_check CHECK (pricing_mode IN ('per_sqm', 'fixed', 'free'));

CREATE INDEX IF NOT EXISTS idx_exhibitor_calls_event_id ON exhibitor_calls(event_id);
CREATE INDEX IF NOT EXISTS idx_exhibitor_calls_status ON exhibitor_calls(status);

-- Event Vendors / Exhibitor Applications Table
CREATE TABLE IF NOT EXISTS event_vendors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    exhibitor_call_id UUID REFERENCES exhibitor_calls(id) ON DELETE SET NULL,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    source VARCHAR(50) NOT NULL DEFAULT 'applied' CHECK (source IN ('applied', 'manual', 'sponsorship')),
    business_name VARCHAR(255) NOT NULL,
    category VARCHAR(100),
    contact_name VARCHAR(255) NOT NULL,
    contact_email VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(50),
    showcase_description TEXT,
    special_requirements TEXT,
    pricing_mode VARCHAR(20) NOT NULL DEFAULT 'per_sqm' CHECK (pricing_mode IN ('per_sqm', 'fixed', 'free')),
    is_paid BOOLEAN NOT NULL DEFAULT TRUE,
    space_sqm NUMERIC(10, 2) NOT NULL DEFAULT 1,
    organizer_price_per_sqm NUMERIC(10, 2) NOT NULL DEFAULT 0,
    sheeba_cut_percent NUMERIC(5, 2) NOT NULL DEFAULT 30.00,
    total_organizer_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    total_cut_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    total_final_amount NUMERIC(12, 2) NOT NULL DEFAULT 0,
    question_answers JSONB DEFAULT '{}'::jsonb,
    booth_number VARCHAR(50),
    status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted_awaiting_payment', 'confirmed', 'rejected', 'cancelled')),
    rejection_reason TEXT,
    payment_reference VARCHAR(255),
    payment_status VARCHAR(50) DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'paid', 'refunded')),
    paid_at TIMESTAMPTZ,
    logo_url TEXT,
    website_url TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE event_vendors ADD COLUMN IF NOT EXISTS pricing_mode VARCHAR(20) NOT NULL DEFAULT 'per_sqm';
ALTER TABLE event_vendors ADD COLUMN IF NOT EXISTS is_paid BOOLEAN NOT NULL DEFAULT TRUE;
ALTER TABLE event_vendors ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;
ALTER TABLE event_vendors ADD COLUMN IF NOT EXISTS deleted_by UUID DEFAULT NULL;
ALTER TABLE event_vendors ADD COLUMN IF NOT EXISTS question_answers JSONB DEFAULT '{}'::jsonb;
ALTER TABLE event_vendors DROP CONSTRAINT IF EXISTS event_vendors_pricing_mode_check;
ALTER TABLE event_vendors ADD CONSTRAINT event_vendors_pricing_mode_check CHECK (pricing_mode IN ('per_sqm', 'fixed', 'free'));

CREATE INDEX IF NOT EXISTS idx_event_vendors_event_id ON event_vendors(event_id);
CREATE INDEX IF NOT EXISTS idx_event_vendors_user_id ON event_vendors(user_id);
CREATE INDEX IF NOT EXISTS idx_event_vendors_status ON event_vendors(status);
CREATE INDEX IF NOT EXISTS idx_event_vendors_source ON event_vendors(source);
DROP INDEX IF EXISTS idx_event_vendors_active_user;
CREATE UNIQUE INDEX IF NOT EXISTS idx_event_vendors_active_user ON event_vendors (event_id, user_id) WHERE user_id IS NOT NULL AND status NOT IN ('rejected', 'cancelled') AND deleted_at IS NULL;
DROP INDEX IF EXISTS idx_event_vendors_active_email;
CREATE UNIQUE INDEX IF NOT EXISTS idx_event_vendors_active_email ON event_vendors (event_id, LOWER(contact_email)) WHERE status NOT IN ('rejected', 'cancelled') AND deleted_at IS NULL;

-- Segregated exhibitor booth payment reference constraint
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'fk_payments_vendor'
    ) THEN
        ALTER TABLE payments
        ADD CONSTRAINT fk_payments_vendor
        FOREIGN KEY (vendor_id) REFERENCES event_vendors(id) ON DELETE SET NULL;
    END IF;
END $$;

-- Exhibitor Booth Visitors Table (Lead capture at events)
CREATE TABLE IF NOT EXISTS exhibitor_booth_visitors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    vendor_id UUID NOT NULL REFERENCES event_vendors(id) ON DELETE CASCADE,
    visitor_name VARCHAR(255) NOT NULL,
    visitor_email VARCHAR(255),
    visitor_phone VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_exhibitor_booth_visitors_vendor_id ON exhibitor_booth_visitors(vendor_id);

-- Event Reviews & Feedback Table (Attendees review events; only author can edit)
CREATE TABLE IF NOT EXISTS event_reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT NOT NULL,
    is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_user_event_review UNIQUE (event_id, user_id)
);

CREATE INDEX IF NOT EXISTS idx_event_reviews_event_id ON event_reviews(event_id);
CREATE INDEX IF NOT EXISTS idx_event_reviews_user_id ON event_reviews(user_id);

-- Notification Outbox Table (Durable transactional queue for background email delivery)
CREATE TABLE IF NOT EXISTS notification_outbox (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    registration_id UUID REFERENCES registrations(id) ON DELETE CASCADE,
    recipient_email VARCHAR(255) NOT NULL,
    recipient_name VARCHAR(255),
    job_type VARCHAR(50) NOT NULL,
    payload JSONB NOT NULL DEFAULT '{}'::jsonb,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'sent', 'failed', 'retry')),
    attempts INT NOT NULL DEFAULT 0,
    max_attempts INT NOT NULL DEFAULT 5,
    next_run_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    last_error TEXT,
    locked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notification_outbox_poll ON notification_outbox(status, next_run_at);
CREATE INDEX IF NOT EXISTS idx_notification_outbox_reg_id ON notification_outbox(registration_id);

-- =========================================================================
-- Recycle Bin & Data Restoration Architecture (Soft Deletion & Retention)
-- =========================================================================

-- Events soft deletion
ALTER TABLE events ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;
ALTER TABLE events ADD COLUMN IF NOT EXISTS deleted_by UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE events ADD COLUMN IF NOT EXISTS delete_reason TEXT;
CREATE INDEX IF NOT EXISTS idx_events_deleted_at ON events(deleted_at);

-- Registrations soft deletion
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS deleted_by UUID REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE registrations ADD COLUMN IF NOT EXISTS delete_reason TEXT;
CREATE INDEX IF NOT EXISTS idx_registrations_deleted_at ON registrations(deleted_at);

-- Sponsorship Applications soft deletion
ALTER TABLE sponsorship_applications ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;
ALTER TABLE sponsorship_applications ADD COLUMN IF NOT EXISTS deleted_by UUID REFERENCES users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_sponsorship_applications_deleted_at ON sponsorship_applications(deleted_at);

-- Sponsorship Deals soft deletion
ALTER TABLE sponsorship_deals ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;
ALTER TABLE sponsorship_deals ADD COLUMN IF NOT EXISTS deleted_by UUID REFERENCES users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_sponsorship_deals_deleted_at ON sponsorship_deals(deleted_at);

-- Event Vendors / Exhibitor Applications soft deletion
ALTER TABLE event_vendors ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;
ALTER TABLE event_vendors ADD COLUMN IF NOT EXISTS deleted_by UUID REFERENCES users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_event_vendors_deleted_at ON event_vendors(deleted_at);

-- Users soft deletion
ALTER TABLE users ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;
ALTER TABLE users ADD COLUMN IF NOT EXISTS deleted_by UUID REFERENCES users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_users_deleted_at ON users(deleted_at);

-- Event Reviews soft deletion
ALTER TABLE event_reviews ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;
ALTER TABLE event_reviews ADD COLUMN IF NOT EXISTS deleted_by UUID REFERENCES users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_event_reviews_deleted_at ON event_reviews(deleted_at);

-- Recycle Bin Audit Logs Table
CREATE TABLE IF NOT EXISTS recycle_bin_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    entity_type VARCHAR(50) NOT NULL, -- 'event', 'registration', 'sponsorship_application', 'sponsorship_deal', 'event_vendor', 'user', 'review'
    entity_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL, -- 'soft_delete', 'restore', 'permanent_delete', 'purge_expired'
    performed_by UUID REFERENCES users(id) ON DELETE SET NULL,
    entity_title VARCHAR(255),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_recycle_bin_audit_logs_entity ON recycle_bin_audit_logs(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_recycle_bin_audit_logs_performed_by ON recycle_bin_audit_logs(performed_by);
CREATE INDEX IF NOT EXISTS idx_recycle_bin_audit_logs_created_at ON recycle_bin_audit_logs(created_at);

-- Partial Unique Indexes for Soft Deletion (Allow re-entry/re-registration when deleted_at IS NOT NULL)
ALTER TABLE registrations DROP CONSTRAINT IF EXISTS unique_event_user_registration;
DROP INDEX IF EXISTS idx_unique_active_registration;
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_registration ON registrations (event_id, user_id) WHERE deleted_at IS NULL;

ALTER TABLE sponsorship_deals DROP CONSTRAINT IF EXISTS unique_sponsor_application_deal;
DROP INDEX IF EXISTS idx_unique_active_sponsor_deal;
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_sponsor_deal ON sponsorship_deals (application_id, sponsor_id) WHERE deleted_at IS NULL AND status IN ('PENDING', 'APPROVED', 'INTERESTED');

ALTER TABLE event_reviews DROP CONSTRAINT IF EXISTS unique_user_event_review;
DROP INDEX IF EXISTS idx_unique_active_review;
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_active_review ON event_reviews (event_id, user_id) WHERE deleted_at IS NULL;




-- Stage 4: Sponsor Deliverables Persistence
CREATE TABLE IF NOT EXISTS sponsorship_deliverables (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    deal_id UUID REFERENCES sponsorship_deals(id) ON DELETE CASCADE,
    sponsor_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_name VARCHAR(255) NOT NULL,
    website VARCHAR(255),
    tagline VARCHAR(255),
    primary_color VARCHAR(50) DEFAULT '#63474D',
    secondary_color VARCHAR(50) DEFAULT '#FFA686',
    media_kit_url TEXT,
    bio TEXT,
    booth_preference TEXT,
    av_requirements TEXT,
    ticket_vouchers_needed TEXT,
    rep_name VARCHAR(255) NOT NULL,
    rep_title VARCHAR(255) NOT NULL,
    rep_phone VARCHAR(50) NOT NULL,
    rep_email VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'SUBMITTED' CHECK (status IN ('DRAFT', 'SUBMITTED', 'IN_PROGRESS', 'FULFILLED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sponsorship_deliverables_deal_id ON sponsorship_deliverables(deal_id);
CREATE INDEX IF NOT EXISTS idx_sponsorship_deliverables_sponsor_id ON sponsorship_deliverables(sponsor_id);
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_deal_deliverable ON sponsorship_deliverables (deal_id) WHERE deal_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS idx_unique_sponsor_default_deliverable ON sponsorship_deliverables (sponsor_id) WHERE deal_id IS NULL;

-- =========================================================================
-- Stage 5: Event Gate Delegation & Scanner Staff Management (Specification v2.1)
-- =========================================================================

-- 1. Opt-in scanner requirement flag on events
ALTER TABLE events ADD COLUMN IF NOT EXISTS requires_scanners BOOLEAN NOT NULL DEFAULT FALSE;

-- 2. Event-specific scanner assignments table
CREATE TABLE IF NOT EXISTS event_scanners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    scanner_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    assigned_by UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Fast lookup index for active gate verification
CREATE INDEX IF NOT EXISTS idx_event_scanners_active_lookup 
ON event_scanners(event_id, scanner_user_id) 
WHERE is_active = TRUE;

-- Fast index for user active assignments count (powers the navbar Scanner Portal link)
CREATE INDEX IF NOT EXISTS idx_event_scanners_user_active 
ON event_scanners(scanner_user_id) 
WHERE is_active = TRUE;

-- =========================================================================
-- CONTENT MODERATION SYSTEM (Publicized Events & Organizer Sponsorship Pitches)
-- =========================================================================

-- 1. Event Public Discovery Moderation Fields
ALTER TABLE events ADD COLUMN IF NOT EXISTS is_publicity_moderated BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE events ADD COLUMN IF NOT EXISTS publicity_takedown_reason TEXT;
ALTER TABLE events ADD COLUMN IF NOT EXISTS publicity_moderated_at TIMESTAMPTZ;
ALTER TABLE events ADD COLUMN IF NOT EXISTS publicity_moderated_by UUID REFERENCES users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_events_publicity_moderated ON events(is_publicity_moderated) WHERE is_publicity_moderated = TRUE;

-- 2. Sponsorship Pitch Moderation Fields
ALTER TABLE sponsorship_applications ADD COLUMN IF NOT EXISTS is_taken_down BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE sponsorship_applications ADD COLUMN IF NOT EXISTS takedown_reason TEXT;
ALTER TABLE sponsorship_applications ADD COLUMN IF NOT EXISTS taken_down_at TIMESTAMPTZ;
ALTER TABLE sponsorship_applications ADD COLUMN IF NOT EXISTS taken_down_by UUID REFERENCES users(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS idx_sponsorship_applications_taken_down ON sponsorship_applications(is_taken_down) WHERE is_taken_down = TRUE;

-- 3. Dedicated Immutable Content Moderation Logs Table
CREATE TABLE IF NOT EXISTS content_moderation_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content_type VARCHAR(50) NOT NULL, -- 'publicized_event' | 'sponsorship_pitch'
    content_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL,       -- 'takedown' | 'restore'
    reason TEXT NOT NULL,
    performed_by UUID REFERENCES users(id) ON DELETE SET NULL,
    content_title VARCHAR(255),
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_content_moderation_logs_content ON content_moderation_logs(content_type, content_id);
CREATE INDEX IF NOT EXISTS idx_content_moderation_logs_created_at ON content_moderation_logs(created_at);

-- 4. Central Immutable System Audit Logs Table
CREATE TABLE IF NOT EXISTS system_audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    action VARCHAR(100) NOT NULL,
    category VARCHAR(50) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id VARCHAR(255) NOT NULL,
    entity_title VARCHAR(255),
    performed_by UUID REFERENCES users(id) ON DELETE SET NULL,
    performed_by_name VARCHAR(255),
    performed_by_email VARCHAR(255),
    performed_by_role VARCHAR(50),
    details TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_system_audit_logs_created_at ON system_audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_system_audit_logs_category ON system_audit_logs(category);
CREATE INDEX IF NOT EXISTS idx_system_audit_logs_action ON system_audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_system_audit_logs_entity ON system_audit_logs(entity_type, entity_id);





-- =========================================================================
-- ORGANIZER SUBSCRIPTION & EVENT CREATION ALLOWANCE MANAGEMENT
-- =========================================================================

CREATE TABLE IF NOT EXISTS organizer_subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organizer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_name VARCHAR(100) NOT NULL DEFAULT 'Starter (1 Event)',
    max_events INTEGER NOT NULL DEFAULT 1 CHECK (max_events >= 0),
    events_used INTEGER NOT NULL DEFAULT 0 CHECK (events_used >= 0),
    payment_status VARCHAR(50) NOT NULL DEFAULT 'paid' CHECK (payment_status IN ('paid', 'pending', 'waived', 'overdue')),
    subscription_status VARCHAR(50) NOT NULL DEFAULT 'active' CHECK (subscription_status IN ('active', 'suspended', 'expired', 'depleted')),
    agreement_reference VARCHAR(255),
    notes TEXT,
    assigned_by UUID REFERENCES users(id) ON DELETE SET NULL,
    valid_until TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_organizer_subscription UNIQUE (organizer_id)
);

CREATE INDEX IF NOT EXISTS idx_organizer_subscriptions_organizer_id ON organizer_subscriptions(organizer_id);
CREATE INDEX IF NOT EXISTS idx_organizer_subscriptions_status ON organizer_subscriptions(subscription_status);
CREATE INDEX IF NOT EXISTS idx_organizer_subscriptions_payment ON organizer_subscriptions(payment_status);

CREATE TABLE IF NOT EXISTS organizer_allowance_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organizer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    changed_by UUID REFERENCES users(id) ON DELETE SET NULL,
    previous_max_events INTEGER NOT NULL DEFAULT 0,
    new_max_events INTEGER NOT NULL,
    previous_plan VARCHAR(100),
    new_plan VARCHAR(100),
    change_type VARCHAR(50) NOT NULL, -- 'INITIAL_ASSIGNMENT', 'ALLOWANCE_INCREASE', 'ALLOWANCE_DECREASE', 'CREDIT_GRANT', 'PLAN_CHANGE', 'STATUS_CHANGE'
    reason TEXT,
    metadata JSONB DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_organizer_allowance_history_organizer ON organizer_allowance_history(organizer_id);
CREATE INDEX IF NOT EXISTS idx_organizer_allowance_history_created_at ON organizer_allowance_history(created_at DESC);

-- Safe idempotent backfill for existing organizers
INSERT INTO organizer_subscriptions (organizer_id, plan_name, max_events, events_used, payment_status, subscription_status)
SELECT 
    u.id,
    CASE 
        WHEN COALESCE(e_cnt.cnt, 0) > 3 THEN 'Enterprise (' || GREATEST(e_cnt.cnt, 5) || ' Events)'
        WHEN COALESCE(e_cnt.cnt, 0) > 1 THEN 'Growth (' || GREATEST(e_cnt.cnt, 3) || ' Events)'
        ELSE 'Starter (1 Event)'
    END AS plan_name,
    GREATEST(COALESCE(e_cnt.cnt, 0), 1) AS max_events,
    COALESCE(e_cnt.cnt, 0) AS events_used,
    'paid' AS payment_status,
    'active' AS subscription_status
FROM users u
LEFT JOIN (
    SELECT organizer_id, COUNT(*)::INTEGER as cnt 
    FROM events 
    WHERE deleted_at IS NULL 
    GROUP BY organizer_id
) e_cnt ON u.id = e_cnt.organizer_id
WHERE (u.role = 'organizer' OR u.is_organizer = TRUE) AND u.deleted_at IS NULL
ON CONFLICT (organizer_id) DO NOTHING;

-- =========================================================================
-- Dynamic Landing Page Management (Draft/Published Content & Version History)
-- =========================================================================

CREATE TABLE IF NOT EXISTS landing_page_configs (
    page_key VARCHAR(50) PRIMARY KEY DEFAULT 'home',
    draft_content JSONB NOT NULL,
    published_content JSONB NOT NULL,
    baseline_content JSONB NOT NULL,
    published_version_number INTEGER NOT NULL DEFAULT 1 CHECK (published_version_number >= 1),
    has_unpublished_changes BOOLEAN NOT NULL DEFAULT FALSE,
    draft_updated_by UUID REFERENCES users(id) ON DELETE SET NULL,
    draft_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    published_by UUID REFERENCES users(id) ON DELETE SET NULL,
    published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS landing_page_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    page_key VARCHAR(50) NOT NULL DEFAULT 'home' REFERENCES landing_page_configs(page_key) ON DELETE CASCADE,
    version_number INTEGER NOT NULL CHECK (version_number >= 1),
    action_type VARCHAR(30) NOT NULL CHECK (action_type IN ('baseline', 'publish', 'restore_baseline', 'rollback')),
    content JSONB NOT NULL,
    change_summary TEXT,
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_by_name VARCHAR(255),
    created_by_email VARCHAR(255),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT unique_landing_page_version UNIQUE (page_key, version_number)
);

CREATE INDEX IF NOT EXISTS idx_landing_page_versions_page_created
    ON landing_page_versions(page_key, created_at DESC);
