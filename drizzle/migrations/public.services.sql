
-- ============================================================
-- CORPORATE TAX BANGLADESH
-- SERVICES CMS: CATEGORIES, SERVICES & PAGE SETTINGS
-- ============================================================

-- ------------------------------------------------------------
-- 1. EXTEND THE EXISTING SERVICES TABLE
-- ------------------------------------------------------------

ALTER TABLE public.services
  ADD COLUMN IF NOT EXISTS category_slug text,
  ADD COLUMN IF NOT EXISTS availability text NOT NULL DEFAULT 'contact',
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now();

-- Ensure availability has a valid value.
ALTER TABLE public.services
  DROP CONSTRAINT IF EXISTS services_availability_check;

ALTER TABLE public.services
  ADD CONSTRAINT services_availability_check
  CHECK (availability IN ('available', 'contact', 'soon'));

-- ------------------------------------------------------------
-- 2. CREATE SERVICE CATEGORIES TABLE
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.service_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text NOT NULL UNIQUE,
  letter text NOT NULL DEFAULT '',
  icon text NOT NULL DEFAULT 'file',
  summary text NOT NULL DEFAULT '',
  note text,
  authority text[] NOT NULL DEFAULT '{}',
  who_needs text[] NOT NULL DEFAULT '{}',
  documents text[] NOT NULL DEFAULT '{}',
  why text NOT NULL DEFAULT '',
  benefits text[] NOT NULL DEFAULT '{}',
  process text[] NOT NULL DEFAULT '{}',
  display_order integer NOT NULL DEFAULT 0,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Make sure existing installations have all required columns.
ALTER TABLE public.service_categories
  ADD COLUMN IF NOT EXISTS letter text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS icon text NOT NULL DEFAULT 'file',
  ADD COLUMN IF NOT EXISTS summary text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS note text,
  ADD COLUMN IF NOT EXISTS authority text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS who_needs text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS documents text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS why text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS benefits text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS process text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS display_order integer NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS created_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

-- ------------------------------------------------------------
-- 3. RECONCILE OLD CATEGORY SLUGS
-- Keep the exact slugs used by src/content/catalog.ts.
-- ------------------------------------------------------------

UPDATE public.service_categories
SET slug = CASE slug
  WHEN 'taxation-services' THEN 'taxation'
  WHEN 'vat-services' THEN 'vat'
  WHEN 'business-startup-registration' THEN 'business-registration'
  WHEN 'accounting-auditing' THEN 'accounting'
  WHEN 'intellectual-property-rights' THEN 'intellectual-property'
  WHEN 'foreign-investment-business-setup' THEN 'foreign-investment'
  WHEN 'regulatory-licenses-corporate-affairs' THEN 'regulatory-licenses'
  WHEN 'legal-corporate-support' THEN 'legal-support'
  ELSE slug
END
WHERE slug IN (
  'taxation-services',
  'vat-services',
  'business-startup-registration',
  'accounting-auditing',
  'intellectual-property-rights',
  'foreign-investment-business-setup',
  'regulatory-licenses-corporate-affairs',
  'legal-corporate-support'
);

-- Update existing service relationships to the new category slugs.
UPDATE public.services
SET category_slug = CASE category_slug
  WHEN 'taxation-services' THEN 'taxation'
  WHEN 'vat-services' THEN 'vat'
  WHEN 'business-startup-registration' THEN 'business-registration'
  WHEN 'accounting-auditing' THEN 'accounting'
  WHEN 'intellectual-property-rights' THEN 'intellectual-property'
  WHEN 'foreign-investment-business-setup' THEN 'foreign-investment'
  WHEN 'regulatory-licenses-corporate-affairs' THEN 'regulatory-licenses'
  WHEN 'legal-corporate-support' THEN 'legal-support'
  ELSE category_slug
END
WHERE category_slug IN (
  'taxation-services',
  'vat-services',
  'business-startup-registration',
  'accounting-auditing',
  'intellectual-property-rights',
  'foreign-investment-business-setup',
  'regulatory-licenses-corporate-affairs',
  'legal-corporate-support'
);

-- ------------------------------------------------------------
-- 4. SEED THE EIGHT CATEGORIES
-- Existing category edits are preserved on conflict.
-- ------------------------------------------------------------

INSERT INTO public.service_categories (
  slug, letter, title, icon, summary,
  authority, who_needs, why, benefits,
  documents, process, note, display_order, enabled
)
VALUES

(
  'taxation', 'A', 'Taxation Services', 'receipt',
  'Individual and corporate income tax guidance, return preparation support and help with tax notices.',
  ARRAY['National Board of Revenue (NBR)', 'Taxes Zone and Circle offices'],
  ARRAY['Salaried individuals and professionals', 'Business owners and companies', 'Anyone who has received a tax notice'],
  'Income tax obligations depend on your income sources, the applicable income year and current legislation. Organized records and timely filing help reduce errors and avoid avoidable penalties.',
  ARRAY['Clear explanation of your obligations', 'Organized documents before filing', 'Fewer errors in your return', 'Better preparation for questions from tax authorities'],
  ARRAY['TIN certificate', 'Income records (salary statements, business accounts)', 'Investment and savings records, if any', 'Previous returns and assessment orders, if available'],
  ARRAY['Initial discussion of your situation', 'Document checklist shared', 'Review of records and calculations', 'Draft prepared for your review', 'Filing support through official channels', 'Follow-up on any queries'],
  NULL, 1, true
),

(
  'vat', 'B', 'VAT Services', 'percent',
  'VAT and BIN registration, monthly returns, documentation and compliance reviews.',
  ARRAY['National Board of Revenue (NBR) — VAT wing', 'VAT Commissionerates and Divisional offices'],
  ARRAY['Businesses supplying goods or services', 'Importers and exporters', 'New businesses unsure about VAT obligations'],
  'VAT compliance involves registration, invoicing, monthly returns and record-keeping. Mistakes can lead to notices, interest or penalties.',
  ARRAY['Clarity on registration requirements', 'Organized sales and purchase records', 'Consistent monthly return preparation', 'Better readiness for audits and notices'],
  ARRAY['Trade license and business registration', 'TIN certificate', 'Bank account details of the business', 'Sales and purchase records'],
  ARRAY['Review of business activity', 'Registration or compliance checklist', 'Records organized', 'Returns or documents prepared', 'Submission support through official systems', 'Ongoing compliance follow-up'],
  NULL, 2, true
),

(
  'business-registration', 'C', 'Business Startup & Registration', 'building',
  'Company formation, trade license, TIN, BIN, IRC/ERC and startup documentation support.',
  ARRAY['Registrar of Joint Stock Companies and Firms (RJSC)', 'City Corporations / local authorities (trade license)', 'NBR (TIN, BIN)', 'Office of the Chief Controller of Imports and Exports (IRC/ERC)'],
  ARRAY['Entrepreneurs and startups', 'Existing businesses changing structure', 'Businesses entering import or export'],
  'Choosing the right structure and completing registrations correctly gives your business a sound legal and tax foundation.',
  ARRAY['Guidance on the right business structure', 'Organized incorporation documents', 'Fewer delays from incomplete applications', 'Clear post-registration checklist'],
  ARRAY['Proposed business name(s)', 'Owner/director identification details', 'Proposed office address', 'Share structure and business objectives'],
  ARRAY['Initial consultation', 'Name search', 'Document preparation', 'Application and submission', 'Registration documents', 'Post-registration compliance'],
  NULL, 3, true
),

(
  'accounting', 'D', 'Accounting & Auditing', 'calculator',
  'Bookkeeping, financial statements, payroll reporting and audit preparation.',
  ARRAY['Financial Reporting Council (FRC) standards', 'NBR (for tax-related reporting)'],
  ARRAY['Small businesses without in-house accountants', 'Companies preparing for audit', 'Businesses adopting accounting software'],
  'Accurate books support tax filing, VAT compliance, financing decisions and audits.',
  ARRAY['Reliable, up-to-date records', 'Statements ready for tax and audit', 'Better financial visibility', 'Less year-end pressure'],
  ARRAY['Bank statements', 'Sales and purchase invoices', 'Expense receipts', 'Payroll records'],
  ARRAY['Review of current records', 'Agree scope and frequency', 'Set up or clean up books', 'Periodic processing', 'Reports prepared', 'Year-end and audit support'],
  'Statutory audit opinions are issued only by licensed audit firms. Services here cover preparation and support.',
  4, true
),

(
  'intellectual-property', 'E', 'Intellectual Property Rights', 'shield',
  'Documentation and guidance for trademarks, copyright, patents and industrial designs.',
  ARRAY['Department of Patents, Designs and Trademarks (DPDT)', 'Copyright Office Bangladesh'],
  ARRAY['Businesses building a brand', 'Creators and publishers', 'Inventors and product designers'],
  'Registering intellectual property helps establish ownership and supports enforcement against misuse.',
  ARRAY['Understanding of what can be protected', 'Organized application documents', 'Clear view of the official process'],
  ARRAY['Brand name, logo or work samples', 'Applicant details', 'Description of goods/services or the work'],
  ARRAY['Initial consultation', 'Search and assessment guidance', 'Application documents prepared', 'Filing support', 'Follow-up on official queries'],
  'Consultancy and documentation support only. Corporate Tax Bangladesh is not a law firm and does not provide legal representation.',
  5, true
),

(
  'foreign-investment', 'F', 'Foreign Investment & Business Setup', 'globe',
  'Guidance for foreign investors on company formation, BIDA processes, work permits and compliance.',
  ARRAY['Bangladesh Investment Development Authority (BIDA)', 'RJSC', 'Bangladesh Bank (foreign exchange reporting)', 'NBR'],
  ARRAY['Foreign investors entering Bangladesh', 'Foreign companies opening a branch or liaison office', 'Companies employing foreign nationals'],
  'Foreign investment involves several authorities and reporting requirements. Coordinated preparation reduces delays.',
  ARRAY['Clear overview of the setup journey', 'Coordinated document preparation', 'Awareness of reporting obligations'],
  ARRAY['Investor and parent company documents', 'Passport copies of directors', 'Proposed investment details', 'Board resolutions where applicable'],
  ARRAY['Initial consultation', 'Structure and approval mapping', 'Document preparation', 'Applications to relevant authorities', 'Registration and permits', 'Ongoing compliance'],
  'Visa and immigration matters are guidance and documentation support only.',
  6, true
),

(
  'regulatory-licenses', 'G', 'Regulatory Licenses & Corporate Affairs', 'file',
  'Licenses, permissions, company secretarial work and RJSC filings.',
  ARRAY['DIFE', 'Fire Service and Civil Defence', 'Department of Environment', 'BSTI', 'Export Promotion Bureau', 'Customs', 'RJSC'],
  ARRAY['Factories and manufacturers', 'Importers, exporters and buying houses', 'Companies with changes in shares or directors'],
  'Licenses and corporate filings keep your business operating legally and your company records up to date.',
  ARRAY['Checklist of applicable licenses', 'Timely renewals and filings', 'Accurate corporate records'],
  ARRAY['Company incorporation documents', 'Trade license', 'Premises documents', 'Board resolutions for corporate changes'],
  ARRAY['Identify applicable requirements', 'Prepare documents', 'Submit applications or filings', 'Follow up with authority', 'Maintain records'],
  NULL, 7, true
),

(
  'legal-support', 'H', 'Legal & Corporate Support', 'scale',
  'Consultancy and documentation support on company law and business contracts.',
  ARRAY['Companies Act and related regulations', 'Courts and tribunals (through qualified lawyers)'],
  ARRAY['Companies needing contract documentation', 'Businesses facing corporate disputes', 'Owners with company law questions'],
  'Clear documentation and early guidance help businesses manage legal risk.',
  ARRAY['Clarity on general legal requirements', 'Organized documentation', 'Referral pathway to qualified lawyers where needed'],
  ARRAY['Relevant agreements or correspondence', 'Company documents', 'Summary of the issue'],
  ARRAY['Initial consultation', 'Review of documents', 'Guidance or documentation prepared', 'Referral to a qualified lawyer where representation is required'],
  'Consultancy and documentation support only. Corporate Tax Bangladesh is not a law firm; litigation representation is provided only by licensed advocates.',
  8, true
)

ON CONFLICT (slug) DO NOTHING;

-- ------------------------------------------------------------
-- 5. SEED ALL 88 SERVICES
-- Existing service records and owner edits are preserved.
-- ------------------------------------------------------------

INSERT INTO public.services (
  title, slug, short_description, category_slug,
  availability, display_order, enabled
)
VALUES

-- A. TAXATION SERVICES
('Individual Income Tax Consultancy', 'individual-income-tax', 'Understand your personal income tax obligations and organize your records.', 'taxation', 'available', 1, true),
('Personal Income Tax Return Preparation', 'tax-return-preparation', 'Help organizing information and documents for your personal return.', 'taxation', 'available', 2, true),
('Corporate Income Tax Consultancy', 'corporate-income-tax', 'Guidance on corporate income tax obligations for companies.', 'taxation', 'contact', 3, true),
('Corporate Tax Return Preparation', 'corporate-tax-return', 'Support preparing the information needed for company tax returns.', 'taxation', 'contact', 4, true),
('Tax Planning and Advisory', 'tax-planning', 'Lawful planning within current rules for individuals and businesses.', 'taxation', 'contact', 5, true),
('Advance Tax Guidance', 'advance-tax', 'Explanation of advance tax requirements and record-keeping.', 'taxation', 'contact', 6, true),
('Investment Tax Rebate Guidance', 'investment-tax-rebate', 'General guidance on eligible investments and rebate documentation.', 'taxation', 'contact', 7, true),
('Salary Income Tax Calculation', 'salary-tax-calculation', 'Help calculating tax on salary income for the applicable year.', 'taxation', 'contact', 8, true),
('Tax Assessment Assistance', 'tax-assessment', 'Support organizing records during the assessment process.', 'taxation', 'contact', 9, true),
('Tax Notice and Documentation Assistance', 'tax-notice-assistance', 'Understand what a notice asks for and organize your response.', 'taxation', 'available', 10, true),
('Tax Compliance Review', 'compliance-review', 'A structured review of records to identify gaps and questions.', 'taxation', 'available', 11, true),
('Withholding Tax Consultancy', 'withholding-tax', 'Guidance on deducting, depositing and reporting withholding tax.', 'taxation', 'contact', 12, true),
('Business Tax Compliance', 'business-tax-compliance', 'Support for businesses organizing their tax compliance.', 'taxation', 'available', 13, true),
('TIN-Related Guidance', 'tin-guidance', 'General guidance on Taxpayer Identification Number questions.', 'taxation', 'available', 14, true),
('General Tax Consultation', 'general-consultation', 'A conversation about your tax questions and possible next steps.', 'taxation', 'available', 15, true),

-- B. VAT SERVICES
('VAT Consultancy', 'vat-consultancy', 'Practical guidance on VAT questions and ongoing compliance.', 'vat', 'available', 1, true),
('VAT Registration', 'vat-registration', 'Assistance with the VAT registration process.', 'vat', 'contact', 2, true),
('BIN Registration', 'bin-registration', 'Support obtaining a Business Identification Number.', 'vat', 'contact', 3, true),
('Monthly VAT Return Preparation', 'monthly-vat-return', 'Preparing monthly VAT return information from your records.', 'vat', 'contact', 4, true),
('VAT Return Submission Assistance', 'vat-return-submission', 'Support submitting returns through the official system.', 'vat', 'contact', 5, true),
('VAT Compliance Review', 'vat-compliance-review', 'Review of VAT records and practices to identify gaps.', 'vat', 'contact', 6, true),
('VAT Documentation', 'vat-documentation', 'Organizing invoices, registers and supporting documents.', 'vat', 'contact', 7, true),
('Input Tax Credit Guidance', 'input-tax-credit', 'General guidance on claiming input tax credit correctly.', 'vat', 'contact', 8, true),
('Withholding VAT Guidance', 'withholding-vat', 'Explanation of VAT deduction at source obligations.', 'vat', 'contact', 9, true),
('VAT Audit Assistance', 'vat-audit', 'Preparing records and explanations for a VAT audit.', 'vat', 'contact', 10, true),
('VAT Notice Response Assistance', 'vat-notice-response', 'Understanding and responding to VAT notices.', 'vat', 'contact', 11, true),
('VAT Compliance Advisory', 'vat-compliance-advisory', 'Ongoing advisory support for VAT compliance.', 'vat', 'contact', 12, true),

-- C. BUSINESS STARTUP & REGISTRATION
('Private Limited Company Formation', 'private-limited-company', 'Assistance with forming a private limited company.', 'business-registration', 'contact', 1, true),
('One Person Company Formation', 'one-person-company', 'Support registering a one person company.', 'business-registration', 'contact', 2, true),
('Partnership Registration', 'partnership-registration', 'Help registering a partnership firm.', 'business-registration', 'contact', 3, true),
('Society Registration', 'society-registration', 'Assistance with society registration requirements.', 'business-registration', 'contact', 4, true),
('Trade License Assistance', 'trade-license', 'Support obtaining or renewing a trade license.', 'business-registration', 'contact', 5, true),
('Company TIN Registration', 'company-tin', 'Help obtaining a TIN for your company.', 'business-registration', 'contact', 6, true),
('BIN Registration for New Businesses', 'company-bin', 'Assistance with BIN after incorporation.', 'business-registration', 'contact', 7, true),
('RJSC Registration Assistance', 'rjsc-registration', 'Support with RJSC registration steps.', 'business-registration', 'contact', 8, true),
('Company Name Clearance Assistance', 'name-clearance', 'Help checking and reserving a company name.', 'business-registration', 'contact', 9, true),
('Memorandum and Articles Preparation Assistance', 'moa-aoa', 'Drafting support for MoA and AoA.', 'business-registration', 'contact', 10, true),
('Import Registration Certificate (IRC)', 'irc', 'Assistance with IRC applications.', 'business-registration', 'contact', 11, true),
('Export Registration Certificate (ERC)', 'erc', 'Assistance with ERC applications.', 'business-registration', 'contact', 12, true),
('Startup Business Consultancy', 'startup-consultancy', 'Guidance for founders setting up a new business.', 'business-registration', 'contact', 13, true),
('Business Documentation', 'business-documentation', 'Organizing core business documents and records.', 'business-registration', 'contact', 14, true),

-- D. ACCOUNTING & AUDITING
('Bookkeeping Services', 'bookkeeping', 'Regular recording of business transactions.', 'accounting', 'contact', 1, true),
('Financial Statement Preparation', 'financial-statements', 'Preparing financial statements from your books.', 'accounting', 'contact', 2, true),
('Accounting Consultancy', 'accounting-consultancy', 'Advice on accounting practices and controls.', 'accounting', 'contact', 3, true),
('Internal Audit Assistance', 'internal-audit', 'Support reviewing internal processes and controls.', 'accounting', 'contact', 4, true),
('Financial Record Management', 'record-management', 'Organizing and maintaining financial records.', 'accounting', 'contact', 5, true),
('Small Business Accounting', 'small-business-accounting', 'Accounting support sized for small businesses.', 'accounting', 'contact', 6, true),
('Corporate Accounting', 'corporate-accounting', 'Accounting support for companies.', 'accounting', 'contact', 7, true),
('Accounting Software Consultancy', 'accounting-software', 'Help choosing and setting up accounting software.', 'accounting', 'contact', 8, true),
('Payroll and Financial Reporting', 'payroll-reporting', 'Payroll processing support and reporting.', 'accounting', 'contact', 9, true),
('Audit Preparation Assistance', 'audit-preparation', 'Preparing schedules and records for auditors.', 'accounting', 'contact', 10, true),

-- E. INTELLECTUAL PROPERTY RIGHTS
('Trademark Registration Assistance', 'trademark', 'Documentation support for trademark applications.', 'intellectual-property', 'contact', 1, true),
('Copyright Registration Guidance', 'copyright', 'Guidance on copyright registration.', 'intellectual-property', 'contact', 2, true),
('Patent Registration Guidance', 'patent', 'General guidance on the patent process.', 'intellectual-property', 'contact', 3, true),
('Industrial Design Registration', 'industrial-design', 'Documentation support for design registration.', 'intellectual-property', 'contact', 4, true),
('Brand Protection Consultancy', 'brand-protection', 'Advice on protecting your brand.', 'intellectual-property', 'contact', 5, true),
('IP Rights Enforcement Assistance', 'ip-enforcement', 'Documentation support around enforcement matters.', 'intellectual-property', 'contact', 6, true),

-- F. FOREIGN INVESTMENT & BUSINESS SETUP
('Foreign Company Formation', 'foreign-company-formation', 'Assistance forming a company with foreign shareholding.', 'foreign-investment', 'contact', 1, true),
('FDI Consultancy', 'fdi-consultancy', 'Guidance on foreign direct investment requirements.', 'foreign-investment', 'contact', 2, true),
('BIDA Registration and Permission Assistance', 'bida-registration', 'Support with BIDA registrations and permissions.', 'foreign-investment', 'contact', 3, true),
('Foreign Investor Business Setup', 'foreign-investor-setup', 'End-to-end setup guidance for investors.', 'foreign-investment', 'contact', 4, true),
('Work Permit and Visa Assistance', 'work-permit', 'Documentation support for work permits and visas.', 'foreign-investment', 'contact', 5, true),
('Foreign Director-Related Assistance', 'foreign-director', 'Support with foreign director requirements.', 'foreign-investment', 'contact', 6, true),
('Registered Office Address Assistance', 'registered-office', 'Guidance on registered office requirements.', 'foreign-investment', 'contact', 7, true),
('Foreign Equity Reporting Guidance', 'foreign-equity-reporting', 'Guidance on reporting foreign equity inflows.', 'foreign-investment', 'contact', 8, true),
('Company Winding Up Assistance', 'winding-up', 'Support with the closure process for companies.', 'foreign-investment', 'contact', 9, true),

-- G. REGULATORY LICENSES & CORPORATE AFFAIRS
('Factory License Assistance (DIFE)', 'factory-license', 'Support with factory license applications.', 'regulatory-licenses', 'contact', 1, true),
('Fire License Assistance', 'fire-license', 'Assistance with fire safety license applications.', 'regulatory-licenses', 'contact', 2, true),
('Environmental Clearance Assistance', 'environmental-clearance', 'Support with environmental clearance.', 'regulatory-licenses', 'contact', 3, true),
('Customs Bond License', 'customs-bond', 'Assistance with customs bond licensing.', 'regulatory-licenses', 'contact', 4, true),
('BSTI Permission', 'bsti-permission', 'Support with BSTI certification and permission.', 'regulatory-licenses', 'contact', 5, true),
('EPB Registration Assistance', 'epb-registration', 'Assistance with Export Promotion Bureau registration.', 'regulatory-licenses', 'contact', 6, true),
('Travel Agency License Assistance', 'travel-agency-license', 'Support with travel agency licensing.', 'regulatory-licenses', 'contact', 7, true),
('Buying House License Assistance', 'buying-house-license', 'Assistance with buying house licensing.', 'regulatory-licenses', 'contact', 8, true),
('Company Secretarial Services', 'company-secretarial', 'Board minutes, registers and corporate records.', 'regulatory-licenses', 'contact', 9, true),
('Share Transfer', 'share-transfer', 'Documentation and filing support for share transfers.', 'regulatory-licenses', 'contact', 10, true),
('Share Allotment', 'share-allotment', 'Support with allotment of new shares.', 'regulatory-licenses', 'contact', 11, true),
('Share Transmission', 'share-transmission', 'Assistance with transmission of shares.', 'regulatory-licenses', 'contact', 12, true),
('Registered Address Change', 'address-change', 'Support updating the registered office address.', 'regulatory-licenses', 'contact', 13, true),
('RJSC Return Filing', 'rjsc-return', 'Annual return and filing support with RJSC.', 'regulatory-licenses', 'contact', 14, true),
('Corporate Documentation', 'corporate-documentation', 'Preparing and organizing corporate documents.', 'regulatory-licenses', 'contact', 15, true),
('Notary and Translation Assistance', 'notary-translation', 'Coordinating notarization and translations.', 'regulatory-licenses', 'contact', 16, true),

-- H. LEGAL & CORPORATE SUPPORT
('Corporate Legal Consultancy', 'corporate-legal', 'General consultancy on corporate legal matters.', 'legal-support', 'contact', 1, true),
('Company Law Guidance', 'company-law', 'Guidance on company law requirements.', 'legal-support', 'contact', 2, true),
('Civil Litigation Support', 'civil-litigation-support', 'Documentation support for civil matters.', 'legal-support', 'contact', 3, true),
('Criminal Litigation Support', 'criminal-litigation-support', 'Documentation support and coordination.', 'legal-support', 'contact', 4, true),
('Business Contract Documentation', 'contract-documentation', 'Drafting support for business contracts.', 'legal-support', 'contact', 5, true),
('Corporate Dispute Assistance', 'corporate-dispute', 'Documentation and guidance in corporate disputes.', 'legal-support', 'contact', 6, true)

ON CONFLICT (slug) DO NOTHING;

-- ------------------------------------------------------------
-- 6. SERVICES LANDING PAGE SETTINGS
-- One editable row for /services.
-- ------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.services_page_settings (
  id integer PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  eyebrow text NOT NULL DEFAULT 'Our Services',
  title text NOT NULL DEFAULT 'Professional Services for Individuals and Businesses',
  description text NOT NULL DEFAULT 'Explore our tax, VAT, business registration, accounting and corporate support services in Bangladesh.',
  cta_title text NOT NULL DEFAULT 'Need help choosing the right service?',
  cta_text text NOT NULL DEFAULT 'Tell us about your requirements and we will help you understand the next steps.',
  updated_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.services_page_settings (
  id, eyebrow, title, description, cta_title, cta_text
)
VALUES (
  1,
  'Our Services',
  'Professional Services for Individuals and Businesses',
  'Explore our tax, VAT, business registration, accounting and corporate support services in Bangladesh.',
  'Need help choosing the right service?',
  'Tell us about your requirements and we will help you understand the next steps.'
)
ON CONFLICT (id) DO NOTHING;

-- ------------------------------------------------------------
-- 7. INDEXES
-- ------------------------------------------------------------

CREATE INDEX IF NOT EXISTS idx_service_categories_display_order
  ON public.service_categories (display_order);

CREATE INDEX IF NOT EXISTS idx_service_categories_enabled
  ON public.service_categories (enabled);

CREATE INDEX IF NOT EXISTS idx_services_category_slug
  ON public.services (category_slug);

CREATE INDEX IF NOT EXISTS idx_services_display_order
  ON public.services (display_order);

CREATE INDEX IF NOT EXISTS idx_services_enabled
  ON public.services (enabled);

-- ------------------------------------------------------------
-- 8. ENABLE ROW LEVEL SECURITY
-- ------------------------------------------------------------

ALTER TABLE public.service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services_page_settings ENABLE ROW LEVEL SECURITY;

-- ------------------------------------------------------------
-- 9. CATEGORY POLICIES
-- ------------------------------------------------------------

DROP POLICY IF EXISTS "Public can read enabled service categories"
  ON public.service_categories;

CREATE POLICY "Public can read enabled service categories"
ON public.service_categories
FOR SELECT
TO anon, authenticated
USING (enabled = true);

DROP POLICY IF EXISTS "Admins can read all service categories"
  ON public.service_categories;

CREATE POLICY "Admins can read all service categories"
ON public.service_categories
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins can insert service categories"
  ON public.service_categories;

CREATE POLICY "Admins can insert service categories"
ON public.service_categories
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins can update service categories"
  ON public.service_categories;

CREATE POLICY "Admins can update service categories"
ON public.service_categories
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins can delete service categories"
  ON public.service_categories;

CREATE POLICY "Admins can delete service categories"
ON public.service_categories
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- ------------------------------------------------------------
-- 10. SERVICE POLICIES
-- ------------------------------------------------------------

DROP POLICY IF EXISTS "Public can read enabled services"
  ON public.services;

CREATE POLICY "Public can read enabled services"
ON public.services
FOR SELECT
TO anon, authenticated
USING (enabled = true);

DROP POLICY IF EXISTS "Admins can read all services"
  ON public.services;

CREATE POLICY "Admins can read all services"
ON public.services
FOR SELECT
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins can insert services"
  ON public.services;

CREATE POLICY "Admins can insert services"
ON public.services
FOR INSERT
TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins can update services"
  ON public.services;

CREATE POLICY "Admins can update services"
ON public.services
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

DROP POLICY IF EXISTS "Admins can delete services"
  ON public.services;

CREATE POLICY "Admins can delete services"
ON public.services
FOR DELETE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- ------------------------------------------------------------
-- 11. SERVICES PAGE SETTINGS POLICIES
-- ------------------------------------------------------------

DROP POLICY IF EXISTS "Public can read services page settings"
  ON public.services_page_settings;

CREATE POLICY "Public can read services page settings"
ON public.services_page_settings
FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Admins can update services page settings"
  ON public.services_page_settings;

CREATE POLICY "Admins can update services page settings"
ON public.services_page_settings
FOR UPDATE
TO authenticated
USING (public.has_role(auth.uid(), 'admin'))
WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- ------------------------------------------------------------
-- 12. GRANTS
-- ------------------------------------------------------------

GRANT SELECT ON public.service_categories TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.service_categories TO authenticated;

GRANT SELECT ON public.services TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.services TO authenticated;

GRANT SELECT ON public.services_page_settings TO anon, authenticated;
GRANT UPDATE ON public.services_page_settings TO authenticated;

-- ------------------------------------------------------------
-- DONE
-- ------------------------------------------------------------
