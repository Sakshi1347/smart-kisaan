-- Real Government Scheme Application Automation Migration
-- Supports real farmer data vault, document repository, scheme applications, and consent audit logs

-- 1. Extend profiles or create dedicated farmer_profiles table
CREATE TABLE IF NOT EXISTS public.farmer_profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  mobile_number TEXT,
  aadhaar_hash TEXT, -- SHA-256 for non-reversible deduplication
  aadhaar_masked TEXT, -- Stored masked (e.g. XXXX-XXXX-1234)
  dob DATE,
  gender TEXT,
  father_or_spouse_name TEXT,
  address_village TEXT,
  address_sub_district TEXT,
  address_block TEXT,
  address_district TEXT,
  address_state TEXT,
  address_pincode TEXT,
  bank_name TEXT,
  bank_branch TEXT,
  bank_account_masked TEXT,
  bank_ifsc TEXT,
  is_aadhaar_dbt_linked BOOLEAN DEFAULT true,
  land_state TEXT,
  land_district TEXT,
  land_sub_district TEXT,
  land_village TEXT,
  land_khata_no TEXT,
  land_khasra_no TEXT,
  land_area_hectares NUMERIC,
  land_ownership_type TEXT DEFAULT 'SINGLE',
  land_transfer_status TEXT DEFAULT 'BEFORE_2019',
  social_category TEXT DEFAULT 'OBC',
  farmer_type TEXT DEFAULT 'SMALL_MARGINAL',
  annual_income TEXT,
  ration_card_no TEXT,
  preferred_language TEXT DEFAULT 'hi',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.farmer_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own farmer profile"
  ON public.farmer_profiles
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 2. Farmer Documents Vault
CREATE TABLE IF NOT EXISTS public.farmer_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  document_type TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_size TEXT NOT NULL,
  file_type TEXT NOT NULL,
  storage_path TEXT,
  is_verified BOOLEAN DEFAULT true,
  ocr_extracted_text TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.farmer_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own documents"
  ON public.farmer_documents
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- 3. Real Government Scheme Applications
CREATE TABLE IF NOT EXISTS public.scheme_applications (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tracking_id TEXT NOT NULL UNIQUE,
  official_reference_id TEXT,
  scheme_id TEXT NOT NULL,
  scheme_title TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  farmer_id TEXT NOT NULL,
  farmer_name TEXT NOT NULL,
  mobile_number TEXT,
  status TEXT NOT NULL DEFAULT 'prepared' CHECK (
    status IN (
      'draft',
      'prepared',
      'awaiting_consent',
      'submitted_to_portal',
      'under_officer_verification',
      'approved',
      'rejected'
    )
  ),
  submission_channel TEXT NOT NULL DEFAULT 'ASSISTED_PORTAL',
  prepared_payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  rejection_reason TEXT,
  submitted_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.scheme_applications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own applications"
  ON public.scheme_applications
  FOR SELECT
  USING (auth.uid() = user_id OR auth.uid() IS NULL);

CREATE POLICY "Users can insert own applications"
  ON public.scheme_applications
  FOR INSERT
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can update own applications"
  ON public.scheme_applications
  FOR UPDATE
  USING (auth.uid() = user_id OR user_id IS NULL);

-- 4. Farmer Consent Audit Logs
CREATE TABLE IF NOT EXISTS public.farmer_consent_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  consent_id TEXT NOT NULL UNIQUE,
  application_id TEXT NOT NULL,
  farmer_id TEXT NOT NULL,
  scheme_id TEXT NOT NULL,
  masked_aadhaar TEXT NOT NULL,
  agreed_terms JSONB NOT NULL DEFAULT '[]'::jsonb,
  consent_timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  ip_address TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.farmer_consent_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Consent logs are insertable and viewable"
  ON public.farmer_consent_logs
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_farmer_profiles_user ON public.farmer_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_farmer_documents_user ON public.farmer_documents(user_id);
CREATE INDEX IF NOT EXISTS idx_scheme_applications_tracking ON public.scheme_applications(tracking_id);
CREATE INDEX IF NOT EXISTS idx_scheme_applications_user ON public.scheme_applications(user_id);
CREATE INDEX IF NOT EXISTS idx_scheme_applications_status ON public.scheme_applications(status);
