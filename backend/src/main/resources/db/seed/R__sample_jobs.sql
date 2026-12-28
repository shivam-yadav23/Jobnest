CREATE TEMPORARY TABLE sample_job (
    number INTEGER, slug TEXT, title TEXT, organisation TEXT, sector TEXT, category_code TEXT, state_code TEXT,
    qualifications TEXT, vacancies INTEGER, age_min INTEGER, age_max INTEGER, salary TEXT, application_fee TEXT,
    start_offset INTEGER, last_offset INTEGER, url TEXT, status TEXT
) ON COMMIT DROP;

INSERT INTO sample_job VALUES
    (1, 'junior-associate-clerk-state-bank-of-india', 'Junior Associate (Clerk)', 'State Bank of India', 'GOVT', 'banking', 'all-india', 'graduate', 5180, 20, 28, '₹26,730 per month', '₹750 (SC/ST/PwD: free)', -12, 9, 'https://sbi.co.in', 'LIVE'),
    (2, 'probationary-officer-po-state-bank-of-india', 'Probationary Officer (PO)', 'State Bank of India', 'GOVT', 'banking', 'all-india', 'graduate', 600, 21, 30, '₹48,480 per month', '₹750 (SC/ST/PwD: free)', -5, 21, 'https://sbi.co.in', 'LIVE'),
    (3, 'specialist-officer-it-officer-institute-of-banking-personnel-selection', 'Specialist Officer (IT Officer)', 'Institute of Banking Personnel Selection', 'GOVT', 'banking', 'all-india', 'btech,post-graduate', 170, 20, 30, '₹48,480 per month', '₹850 (SC/ST/PwD: ₹175)', -15, 3, 'https://www.ibps.in', 'LIVE'),
    (4, 'office-assistant-multipurpose-regional-rural-banks', 'Office Assistant (Multipurpose)', 'Regional Rural Banks', 'GOVT', 'banking', 'uttar-pradesh', 'graduate', 820, 18, 28, '₹19,900 per month', '₹850 (SC/ST/PwD: ₹175)', -10, 13, 'https://www.ibps.in', 'LIVE'),
    (5, 'assistant-reserve-bank-of-india', 'Assistant', 'Reserve Bank of India', 'GOVT', 'banking', 'maharashtra', 'graduate', 450, 20, 28, '₹20,700 per month', '₹450 (SC/ST/PwD: ₹50)', -3, 24, 'https://www.rbi.org.in', 'LIVE'),
    (6, 'security-guard-reserve-bank-of-india', 'Security Guard', 'Reserve Bank of India', 'GOVT', 'banking', 'delhi', '10th', 60, 18, 25, '₹10,940 per month', '₹50', -20, 1, 'https://www.rbi.org.in', 'LIVE'),
    (7, 'assistant-loco-pilot-indian-railways', 'Assistant Loco Pilot', 'Indian Railways', 'GOVT', 'railway', 'all-india', 'iti,diploma', 9900, 18, 30, '₹19,900 per month', '₹500 (SC/ST/Women: ₹250)', -8, 18, 'https://indianrailways.gov.in', 'LIVE'),
    (8, 'track-maintainer-group-d-indian-railways', 'Track Maintainer (Group D)', 'Indian Railways', 'GOVT', 'railway', 'all-india', '10th,iti', 32400, 18, 36, '₹18,000 per month', '₹500 (SC/ST/Women: ₹250)', -14, 6, 'https://indianrailways.gov.in', 'LIVE'),
    (9, 'station-master-ntpc-indian-railways', 'Station Master (NTPC)', 'Indian Railways', 'GOVT', 'railway', 'all-india', 'graduate', 990, 18, 33, '₹35,400 per month', '₹500 (SC/ST/Women: ₹250)', -2, 28, 'https://indianrailways.gov.in', 'LIVE'),
    (10, 'ticket-clerk-ntpc-indian-railways', 'Ticket Clerk (NTPC)', 'Indian Railways', 'GOVT', 'railway', 'all-india', '12th', 2020, 18, 30, '₹21,700 per month', '₹500 (SC/ST/Women: ₹250)', -2, 28, 'https://indianrailways.gov.in', 'LIVE'),
    (11, 'apprentice-northern-railway', 'Apprentice', 'Northern Railway', 'GOVT', 'railway', 'punjab', '10th,iti', 4110, 15, 24, 'Stipend as per rules', '₹100', -18, 2, 'https://indianrailways.gov.in', 'LIVE'),
    (12, 'junior-engineer-civil-indian-railways', 'Junior Engineer (Civil)', 'Indian Railways', 'GOVT', 'railway', 'all-india', 'diploma,btech', 2560, 18, 33, '₹35,400 per month', '₹500 (SC/ST/Women: ₹250)', -6, 16, 'https://indianrailways.gov.in', 'LIVE'),
    (13, 'combined-graduate-level-cgl-staff-selection-commission', 'Combined Graduate Level (CGL)', 'Staff Selection Commission', 'GOVT', 'ssc', 'all-india', 'graduate', 14580, 18, 32, '₹25,500 to ₹1,42,400 per month', '₹100 (Women/SC/ST: free)', -9, 14, 'https://ssc.gov.in', 'LIVE'),
    (14, 'combined-higher-secondary-level-chsl-staff-selection-commission', 'Combined Higher Secondary Level (CHSL)', 'Staff Selection Commission', 'GOVT', 'ssc', 'all-india', '12th', 3130, 18, 27, '₹19,900 to ₹81,100 per month', '₹100 (Women/SC/ST: free)', -4, 26, 'https://ssc.gov.in', 'LIVE'),
    (15, 'multi-tasking-staff-mts-staff-selection-commission', 'Multi Tasking Staff (MTS)', 'Staff Selection Commission', 'GOVT', 'ssc', 'all-india', '10th', 8020, 18, 27, '₹18,000 per month', '₹100 (Women/SC/ST: free)', -16, 4, 'https://ssc.gov.in', 'LIVE'),
    (16, 'stenographer-grade-c-and-d-staff-selection-commission', 'Stenographer Grade C and D', 'Staff Selection Commission', 'GOVT', 'ssc', 'all-india', '12th', 260, 18, 30, '₹25,500 per month', '₹100 (Women/SC/ST: free)', -11, 11, 'https://ssc.gov.in', 'LIVE'),
    (17, 'junior-hindi-translator-staff-selection-commission', 'Junior Hindi Translator', 'Staff Selection Commission', 'GOVT', 'ssc', 'delhi', 'post-graduate', 430, 18, 30, '₹35,400 per month', '₹100 (Women/SC/ST: free)', -7, 19, 'https://ssc.gov.in', 'LIVE'),
    (18, 'civil-services-examination-union-public-service-commission', 'Civil Services Examination', 'Union Public Service Commission', 'GOVT', 'upsc', 'all-india', 'graduate', 970, 21, 32, '₹56,100 per month', '₹100 (Women/SC/ST: free)', -6, 15, 'https://upsc.gov.in', 'LIVE'),
    (19, 'engineering-services-examination-union-public-service-commission', 'Engineering Services Examination', 'Union Public Service Commission', 'GOVT', 'upsc', 'all-india', 'btech', 457, 21, 30, '₹56,100 per month', '₹200 (Women/SC/ST: free)', -13, 8, 'https://upsc.gov.in', 'LIVE'),
    (20, 'combined-medical-services-union-public-service-commission', 'Combined Medical Services', 'Union Public Service Commission', 'GOVT', 'upsc', 'all-india', 'post-graduate,graduate', 705, 21, 32, '₹56,100 per month', '₹200 (Women/SC/ST: free)', -1, 30, 'https://upsc.gov.in', 'LIVE'),
    (21, 'assistant-commandant-union-public-service-commission', 'Assistant Commandant', 'Union Public Service Commission', 'GOVT', 'upsc', 'all-india', 'graduate', 357, 20, 25, '₹56,100 per month', '₹200 (Women/SC/ST: free)', -17, 5, 'https://upsc.gov.in', 'LIVE'),
    (22, 'constable-uttar-pradesh-police', 'Constable', 'Uttar Pradesh Police', 'GOVT', 'police', 'uttar-pradesh', '12th', 19220, 18, 25, '₹21,700 per month', '₹400', -10, 12, 'https://example.com', 'LIVE'),
    (23, 'sub-inspector-bihar-police', 'Sub Inspector', 'Bihar Police', 'GOVT', 'police', 'bihar', 'graduate', 1790, 20, 37, '₹35,400 per month', '₹700 (SC/ST/Women: ₹400)', -8, 17, 'https://example.com', 'LIVE'),
    (24, 'head-constable-ministerial-delhi-police', 'Head Constable (Ministerial)', 'Delhi Police', 'GOVT', 'police', 'delhi', '12th', 550, 18, 25, '₹25,500 per month', '₹100 (Women/SC/ST: free)', -19, 0, 'https://example.com', 'LIVE'),
    (25, 'constable-general-duty-haryana-police', 'Constable (General Duty)', 'Haryana Police', 'GOVT', 'police', 'haryana', '12th', 5600, 18, 25, '₹21,700 per month', NULL, -5, 22, 'https://example.com', 'LIVE'),
    (26, 'constable-driver-rajasthan-police', 'Constable Driver', 'Rajasthan Police', 'GOVT', 'police', 'rajasthan', '10th,12th', 1470, 18, 28, '₹21,700 per month', '₹600 (SC/ST: ₹400)', -12, 7, 'https://example.com', 'LIVE'),
    (27, 'agniveer-general-duty-indian-army', 'Agniveer General Duty', 'Indian Army', 'GOVT', 'defence', 'all-india', '10th', 25000, 17, 21, '₹30,000 per month', '₹250', -7, 20, 'https://example.com', 'LIVE'),
    (28, 'agniveer-ssr-indian-navy', 'Agniveer (SSR)', 'Indian Navy', 'GOVT', 'defence', 'all-india', '12th', 2500, 17, 21, '₹30,000 per month', '₹550', -15, 5, 'https://example.com', 'LIVE'),
    (29, 'agniveer-vayu-indian-air-force', 'Agniveer Vayu', 'Indian Air Force', 'GOVT', 'defence', 'all-india', '12th,diploma', 3500, 17, 21, '₹30,000 per month', '₹550', -3, 25, 'https://example.com', 'LIVE'),
    (30, 'navik-general-duty-indian-coast-guard', 'Navik (General Duty)', 'Indian Coast Guard', 'GOVT', 'defence', 'all-india', '12th', 300, 18, 22, '₹21,700 per month', '₹300 (SC/ST: free)', -20, 3, 'https://example.com', 'LIVE'),
    (31, 'constable-tradesman-border-security-force', 'Constable Tradesman', 'Border Security Force', 'GOVT', 'defence', 'all-india', '10th,iti', 3580, 18, 25, '₹21,700 per month', '₹100 (Women/SC/ST: free)', -9, 14, 'https://example.com', 'LIVE'),
    (32, 'primary-teacher-prt-kendriya-vidyalaya-sangathan', 'Primary Teacher (PRT)', 'Kendriya Vidyalaya Sangathan', 'GOVT', 'teaching', 'all-india', 'graduate,12th', 6410, 18, 30, '₹35,400 per month', '₹1,500 (SC/ST/PwD: free)', -4, 23, 'https://example.com', 'LIVE'),
    (33, 'tgt-pgt-teacher-navodaya-vidyalaya-samiti', 'TGT/PGT Teacher', 'Navodaya Vidyalaya Samiti', 'GOVT', 'teaching', 'all-india', 'graduate,post-graduate', 2200, 18, 40, '₹44,900 to ₹47,600 per month', '₹1,500 (SC/ST/PwD: free)', -11, 10, 'https://example.com', 'LIVE'),
    (34, 'assistant-professor-university-of-delhi', 'Assistant Professor', 'University of Delhi', 'GOVT', 'teaching', 'delhi', 'post-graduate', 240, NULL, NULL, '₹57,700 per month', '₹500', -14, 4, 'https://example.com', 'LIVE'),
    (35, 'school-teacher-bihar-public-service-commission', 'School Teacher', 'Bihar Public Service Commission', 'GOVT', 'teaching', 'bihar', 'graduate,post-graduate', 22350, 18, 37, '₹31,000 per month', '₹750 (SC/ST/Women: ₹200)', -2, 27, 'https://example.com', 'LIVE'),
    (36, 'mathematics-teacher-sunrise-public-school', 'Mathematics Teacher', 'Sunrise Public School', 'PRIVATE', 'teaching', 'karnataka', 'graduate,post-graduate', 3, 22, 45, '₹30,000 to ₹45,000 per month', NULL, -6, NULL, 'https://example.com', 'LIVE'),
    (37, 'junior-engineer-electrical-national-thermal-power-corporation', 'Junior Engineer (Electrical)', 'National Thermal Power Corporation', 'GOVT', 'engineering', 'all-india', 'diploma', 280, 18, 27, '₹30,000 to ₹1,20,000 per month', '₹300 (SC/ST/Women: free)', -8, 13, 'https://example.com', 'LIVE'),
    (38, 'graduate-engineer-trainee-bharat-heavy-electricals-limited', 'Graduate Engineer Trainee', 'Bharat Heavy Electricals Limited', 'GOVT', 'engineering', 'all-india', 'btech', 400, 18, 27, '₹60,000 to ₹1,80,000 per month', '₹1,072 (SC/ST/PwD: ₹472)', -13, 6, 'https://example.com', 'LIVE'),
    (39, 'scientist-engineer-indian-space-research-organisation', 'Scientist/Engineer', 'Indian Space Research Organisation', 'GOVT', 'engineering', 'karnataka', 'btech', 320, 18, 28, '₹56,100 per month', '₹250', -10, 16, 'https://example.com', 'LIVE'),
    (40, 'technician-apprentice-indian-oil-corporation', 'Technician Apprentice', 'Indian Oil Corporation', 'GOVT', 'engineering', 'gujarat', 'iti,diploma', 510, 18, 24, 'Stipend as per rules', NULL, -16, 2, 'https://example.com', 'LIVE'),
    (41, 'assistant-engineer-civil-madhya-pradesh-public-works-department', 'Assistant Engineer (Civil)', 'Madhya Pradesh Public Works Department', 'GOVT', 'engineering', 'madhya-pradesh', 'btech', 160, 21, 40, '₹56,100 per month', '₹500', -1, 31, 'https://example.com', 'LIVE'),
    (42, 'site-engineer-meridian-infra-projects', 'Site Engineer', 'Meridian Infra Projects', 'PRIVATE', 'engineering', 'telangana', 'diploma,btech', 12, 21, 35, '₹25,000 to ₹40,000 per month', NULL, -4, NULL, 'https://example.com', 'LIVE'),
    (43, 'nursing-officer-all-india-institute-of-medical-sciences', 'Nursing Officer', 'All India Institute of Medical Sciences', 'GOVT', 'medical', 'delhi', 'graduate,diploma', 3500, 18, 30, '₹44,900 per month', '₹3,000 (SC/ST: ₹2,400)', -9, 11, 'https://example.com', 'LIVE'),
    (44, 'pharmacist-employees-state-insurance-corporation', 'Pharmacist', 'Employees State Insurance Corporation', 'GOVT', 'medical', 'tamil-nadu', 'diploma,graduate', 125, 18, 32, '₹29,200 per month', '₹500', -15, 3, 'https://example.com', 'LIVE'),
    (45, 'lab-technician-rajasthan-health-department', 'Lab Technician', 'Rajasthan Health Department', 'GOVT', 'medical', 'rajasthan', 'diploma,12th', 2190, 18, 40, '₹29,200 per month', '₹450', -6, 18, 'https://example.com', 'LIVE'),
    (46, 'community-health-officer-national-health-mission', 'Community Health Officer', 'National Health Mission', 'GOVT', 'medical', 'madhya-pradesh', 'graduate', 980, 21, 40, '₹25,000 per month', NULL, -12, 8, 'https://example.com', 'LIVE'),
    (47, 'staff-nurse-lotus-care-hospital', 'Staff Nurse', 'Lotus Care Hospital', 'PRIVATE', 'medical', 'kerala', 'diploma,graduate', 25, 21, 40, '₹22,000 to ₹32,000 per month', NULL, -3, 20, 'https://example.com', 'LIVE'),
    (48, 'village-revenue-officer-patwari-rajasthan-staff-selection-board', 'Village Revenue Officer (Patwari)', 'Rajasthan Staff Selection Board', 'GOVT', 'state-govt', 'rajasthan', 'graduate', 3700, 18, 40, '₹20,800 per month', '₹600 (SC/ST: ₹400)', -7, 15, 'https://example.com', 'LIVE'),
    (49, 'gram-panchayat-secretary-west-bengal-panchayat-department', 'Gram Panchayat Secretary', 'West Bengal Panchayat Department', 'GOVT', 'state-govt', 'west-bengal', '12th', 1130, 18, 40, '₹22,700 per month', '₹400', -5, 24, 'https://example.com', 'LIVE'),
    (50, 'clerk-group-c-haryana-staff-selection-commission', 'Clerk (Group C)', 'Haryana Staff Selection Commission', 'GOVT', 'state-govt', 'haryana', '12th,graduate', 7590, 18, 42, '₹25,500 per month', '₹100', -11, 9, 'https://example.com', 'LIVE'),
    (51, 'forest-guard-assam-forest-department', 'Forest Guard', 'Assam Forest Department', 'GOVT', 'state-govt', 'assam', '12th', 1220, 18, 40, '₹14,000 to ₹60,500 per month', NULL, -18, 1, 'https://example.com', 'LIVE'),
    (52, 'junior-assistant-andhra-pradesh-public-service-commission', 'Junior Assistant', 'Andhra Pradesh Public Service Commission', 'GOVT', 'state-govt', 'andhra-pradesh', 'graduate', 670, 18, 42, '₹25,220 per month', '₹330', -2, 29, 'https://example.com', 'LIVE'),
    (53, 'java-backend-developer-bluepeak-technologies', 'Java Backend Developer', 'Bluepeak Technologies', 'PRIVATE', 'private-it', 'haryana', 'btech,graduate', 8, NULL, NULL, '₹6 to ₹10 lakh per year', NULL, -1, NULL, 'https://example.com', 'LIVE'),
    (54, 'frontend-developer-react-kiteframe-labs', 'Frontend Developer (React)', 'Kiteframe Labs', 'PRIVATE', 'private-it', 'karnataka', 'btech,graduate', 5, NULL, NULL, '₹5 to ₹9 lakh per year', NULL, -3, 17, 'https://example.com', 'LIVE'),
    (55, 'customer-support-executive-northwind-services-india', 'Customer Support Executive', 'Northwind Services India', 'PRIVATE', 'private-it', 'uttar-pradesh', '12th,graduate', 120, 18, 35, '₹18,000 to ₹24,000 per month', NULL, -8, 6, 'https://example.com', 'LIVE'),
    (56, 'data-entry-operator-papertrail-solutions', 'Data Entry Operator', 'Papertrail Solutions', 'PRIVATE', 'private-it', 'maharashtra', '12th', 40, 18, 35, '₹15,000 to ₹20,000 per month', NULL, -5, 12, 'https://example.com', 'LIVE'),
    (57, 'software-test-engineer-quanta-grove-systems', 'Software Test Engineer', 'Quanta Grove Systems', 'PRIVATE', 'private-it', 'tamil-nadu', 'btech,diploma', 15, NULL, NULL, '₹4 to ₹7 lakh per year', NULL, -10, 5, 'https://example.com', 'LIVE'),
    (58, 'warehouse-supervisor-swiftlane-logistics', 'Warehouse Supervisor', 'Swiftlane Logistics', 'PRIVATE', 'private-it', 'west-bengal', 'diploma,graduate', 18, 21, 40, '₹22,000 to ₹28,000 per month', NULL, -40, -4, 'https://example.com', 'EXPIRED'),
    (59, 'deputy-manager-bank-of-baroda', 'Deputy Manager', 'Bank of Baroda', 'GOVT', 'banking', 'all-india', 'graduate,post-graduate', 190, 24, 35, '₹64,820 per month', '₹600 (SC/ST/PwD: ₹100)', -45, -8, 'https://example.com', 'EXPIRED'),
    (60, 'junior-clerk-odisha-staff-selection-commission', 'Junior Clerk', 'Odisha Staff Selection Commission', 'GOVT', 'state-govt', 'odisha', '12th', 1060, 18, 38, '₹19,900 per month', NULL, 3, 35, 'https://example.com', 'DRAFT');

INSERT INTO job (slug, title, organisation, sector, category_code, state_code, vacancies, age_min, age_max, salary,
                 application_fee, start_date, last_date, apply_url, official_notification_url, description,
                 how_to_apply, status, external_ref, published_at)
SELECT slug, title, organisation, sector, category_code, state_code, vacancies, age_min, age_max, salary,
       application_fee,
       (now() AT TIME ZONE 'Asia/Kolkata')::date + start_offset,
       (now() AT TIME ZONE 'Asia/Kolkata')::date + last_offset,
       url,
       CASE WHEN sector = 'GOVT' THEN url END,
       'This is a sample listing for testing JobNest. It is not a real vacancy.' || E'\n\n' ||
       organisation || ' is inviting applications for the post of ' || title || '. ' ||
       'Check the age limit, qualification and last date before you apply.',
       E'1. Open the official site using the Apply button.\n' ||
       E'2. Register with your mobile number and email.\n' ||
       E'3. Fill in the form and upload your photo, signature and documents.\n' ||
       '4. ' || CASE WHEN application_fee IS NULL THEN 'Submit the form' ELSE 'Pay the fee, submit the form' END ||
       ' and save a copy.',
       status,
       'sample-' || lpad(number::text, 3, '0'),
       CASE WHEN status <> 'DRAFT' THEN now() + start_offset * INTERVAL '1 day' - number * INTERVAL '7 minutes' END
FROM sample_job
ON CONFLICT DO NOTHING;

INSERT INTO job_qualification (job_id, qualification_code)
SELECT job.id, code
FROM sample_job
JOIN job ON job.external_ref = 'sample-' || lpad(sample_job.number::text, 3, '0')
CROSS JOIN LATERAL unnest(string_to_array(sample_job.qualifications, ',')) AS code
ON CONFLICT DO NOTHING;
