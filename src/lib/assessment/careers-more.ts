// Fourth tranche: professional, technical, skilled-trade and service careers that
// round out the library (same row format as careers-extra.ts).
// No salaries here on purpose: reference pay lives in career-pay.ts with its source.
// Starting hypotheses, to be refined with real outcomes.

import type { CareerRow } from './careers-extra'

export const MORE_ROWS: CareerRow[] = [
  // Health and science professions
  ['Pharmacist', 'Health and care', '85 40 80 85 55 55', 'help analyse', '0.5 -0.4 -0.1 0.2', [48, 60], 'low', true, 'A pharmacy degree, a pre-registration year and professional registration.'],
  ['Optometrist', 'Health and care', '85 40 80 80 40 55', 'help analyse', '0.3 -0.2 -0.3 0.2', [48, 60], 'low', true, 'An optometry degree, a supervised year and professional registration.'],
  ['Occupational Therapist', 'Health and care', '75 65 90 75 50 70', 'help build analyse', '0.6 0.1 -0.2 0.5', [36, 48], 'low', true, 'An approved occupational therapy degree and registration.'],
  ['Speech and Language Therapist', 'Health and care', '75 60 90 75 50 65', 'help analyse', '0.5 0.1 0.1 0.4', [36, 48], 'low', true, 'An approved degree or postgraduate conversion and registration.'],
  ['Clinical Psychologist', 'Health and care', '90 55 95 75 55 65', 'help analyse', '0.4 0.1 0.6 0.4', [72, 96], 'low', true, 'A psychology degree, clinical doctorate and professional registration.'],
  ['Mental Health Nurse', 'Health and care', '70 45 95 75 55 80', 'help', '0.7 0 -0.4 0.6', [24, 48], 'low', true, 'A mental health nursing degree or apprenticeship and registration.'],
  ['Biomedical Scientist', 'Health and care', '90 45 55 80 35 60', 'analyse build', '0.3 -0.3 0.5 0.3', [36, 48], 'low', true, 'An accredited biomedical science degree and professional registration.'],
  ['Laboratory Technician', 'Science', '80 40 50 85 25 50', 'analyse build', '0.2 -0.5 0.2 0.1', [3, 18], 'low', false, 'A science qualification or apprenticeship plus lab experience.'],
  ['GP', 'Health and care', '90 50 90 85 65 70', 'help analyse', '0.5 0 0.2 0.4', [96, 144], 'low', true, 'A medical degree, foundation training, GP specialty training and registration.', 'Doctor'],
  ['Veterinarian', 'Animals', '90 55 80 85 60 70', 'help analyse', '0.5 0 -0.4 0.6', [60, 72], 'low', true, 'A veterinary degree and professional registration.', 'Vet'],
  ['Pharmacy Assistant', 'Health and care', '45 30 80 75 30 55', 'help organise', '0.5 -0.4 -0.6 0.3', [0, 3], 'low', false, 'Apply to pharmacies; training is given and a short accredited course helps.'],
  ['Chemist', 'Science', '90 55 50 80 35 55', 'analyse build', '0.3 -0.2 0.7 0.3', [36, 60], 'low', false, 'A chemistry degree and laboratory experience.'],

  // Engineering and technical
  ['Civil Engineer', 'Engineering', '90 55 65 80 55 65', 'build analyse', '0.5 -0.1 0.2 0.4', [36, 60], 'low', false, 'An accredited engineering degree or a degree apprenticeship, then professional registration.'],
  ['Electrical Engineer', 'Engineering', '92 55 55 80 45 65', 'build analyse', '0.3 -0.1 0.5 0.4', [36, 60], 'low', false, 'An accredited engineering degree or degree apprenticeship.'],
  ['Electronics Engineer', 'Engineering', '92 60 50 80 40 65', 'build analyse create', '0.3 0 0.6 0.5', [36, 60], 'some', false, 'An electronics degree or apprenticeship and hands-on project work.'],
  ['Aerospace Engineer', 'Engineering', '92 60 55 85 50 65', 'build analyse', '0.5 -0.1 0.5 0.3', [36, 60], 'low', false, 'An aerospace or mechanical engineering degree or degree apprenticeship.'],
  ['Quality Engineer', 'Engineering', '85 45 60 85 45 60', 'analyse build organise', '0.4 -0.4 0.2 0.3', [12, 36], 'low', false, 'A quality technician background plus ISO and Lean or Six Sigma training.'],
  ['Production Engineer', 'Engineering', '85 55 60 85 55 65', 'build analyse organise', '0.5 -0.2 -0.1 0.5', [12, 36], 'low', false, 'An engineering qualification and experience on a production line.'],
  ['Aircraft Maintenance Engineer', 'Engineering', '80 40 50 90 35 65', 'build analyse', '0.4 -0.5 -0.7 0.3', [24, 48], 'low', true, 'An approved aircraft maintenance course and licence examinations.'],
  ['Telecoms Engineer', 'Engineering', '75 40 55 80 30 70', 'build', '0.2 0.1 -0.7 0.5', [6, 18], 'low', false, 'A telecoms or fibre installer course and a driving licence.'],
  ['Security Systems Installer', 'Trades', '65 35 55 80 25 60', 'build help', '0.1 0.2 -0.9 0.4', [3, 12], 'low', false, 'Electrical or alarm installer training with on-the-job learning.'],
  ['Fabricator', 'Trades', '60 45 40 80 25 55', 'build', '-0.2 -0.1 -0.8 0.2', [6, 24], 'low', false, 'A metal fabrication course or apprenticeship and certified welding skills.', 'Sheet Metal Worker'],
  ['Pipe Fitter', 'Trades', '65 35 50 80 30 60', 'build', '0.1 -0.1 -0.9 0.4', [18, 36], 'low', false, 'An apprenticeship or training course with site experience.'],
  ['Bricklayer', 'Trades', '45 40 45 75 25 55', 'build', '0.3 0 -1 0.3', [12, 36], 'low', false, 'A bricklaying apprenticeship or college course and site experience.'],
  ['Roofer', 'Trades', '45 35 45 75 25 60', 'build', '0.3 -0.1 -1 0.4', [6, 24], 'low', false, 'A roofing apprenticeship or training and a head for heights.'],
  ['Plasterer', 'Trades', '40 45 45 75 20 55', 'build', '0.1 0.1 -1 0.3', [12, 30], 'low', false, 'An apprenticeship or college course and site experience.'],
  ['Glazier', 'Trades', '45 40 50 75 25 55', 'build', '0.2 0 -1 0.3', [6, 24], 'low', false, 'A glazing apprenticeship or training with a fitting company.'],
  ['Scaffolder', 'Trades', '40 30 45 75 25 60', 'build', '0.5 -0.1 -1 0.5', [3, 12], 'low', true, 'A scaffolding training scheme and site safety cards.'],
  ['Printer', 'Manufacturing', '50 55 45 80 25 50', 'build create', '0 -0.2 -0.5 0.1', [3, 12], 'low', false, 'A print or graphic production course or on-the-job training.'],
  ['Baker', 'Food', '40 60 55 80 25 50', 'build create', '0.1 0 -0.9 0.1', [3, 12], 'low', false, 'A baking course or apprenticeship in a bakery.'],
  ['Butcher', 'Food', '40 40 60 80 25 50', 'build help', '0.2 -0.2 -0.9 0.1', [6, 24], 'low', false, 'An apprenticeship or work in a butcher’s shop and food hygiene training.'],
  ['Forklift Driver', 'Logistics', '40 25 45 80 20 55', 'build organise', '0.2 -0.4 -1 0.3', [0, 1], 'low', true, 'A forklift operator certificate and warehouse work.'],
  ['Warehouse Operative', 'Logistics', '30 20 50 80 15 55', 'organise build', '0.4 -0.3 -1 0.3', [0, 1], 'low', false, 'Apply directly; training is given.', 'Picker Packer'],
  ['Postal Worker', 'Logistics', '30 25 55 80 15 55', 'organise', '0.1 -0.2 -1 0.2', [0, 1], 'low', false, 'Apply to the postal service or couriers; a driving licence helps.'],
  ['Air Traffic Controller', 'Transport', '90 40 70 90 60 95', 'analyse organise lead', '0.5 -0.7 0.3 0.9', [24, 36], 'low', true, 'Selection and approved training with an air navigation provider.'],
  ['Airline Pilot', 'Transport', '90 40 65 90 70 85', 'build lead', '0.6 -0.6 -0.2 0.6', [24, 48], 'low', true, 'An approved flight training pathway and professional pilot licences.'],

  // Finance, property, business
  ['Chartered Accountant', 'Finance', '90 40 70 85 55 55', 'analyse organise', '0.4 -0.3 0.4 0.3', [36, 60], 'high', true, 'An accountancy training contract and professional qualifications.', 'Accountant'],
  ['Actuary', 'Finance', '98 45 55 80 45 50', 'analyse', '0.1 -0.4 0.9 0.2', [36, 72], 'high', false, 'A maths or related degree and actuarial exams while working.'],
  ['Economist', 'Finance', '92 55 65 75 45 50', 'analyse', '0.2 0 0.9 0.3', [24, 48], 'high', false, 'An economics degree or postgraduate study and data skills.'],
  ['Statistician', 'Science', '95 50 55 80 40 50', 'analyse', '0 -0.1 0.9 0.2', [24, 48], 'high', false, 'A maths or statistics degree and programming skills.'],
  ['Financial Controller', 'Finance', '88 40 70 90 80 65', 'analyse lead organise', '0.6 -0.3 0.3 0.4', [24, 60], 'some', false, 'A professional accounting qualification and management experience.'],
  ['Stockbroker', 'Finance', '85 50 75 70 55 90', 'analyse lead', '0.4 0.1 0.5 0.8', [12, 36], 'some', true, 'A finance degree or relevant exams and firm authorisation.', 'Broker'],
  ['Valuer', 'Property', '80 45 70 80 45 55', 'analyse', '0.2 0 -0.3 0.4', [12, 36], 'low', false, 'Surveying or property experience and professional exams.', 'Estimator'],
  ['Chartered Surveyor', 'Property', '85 50 75 80 55 60', 'analyse build organise', '0.4 0 -0.2 0.4', [36, 60], 'low', false, 'An accredited degree or apprenticeship and professional assessment.'],
  ['Property Manager', 'Property', '60 40 80 85 65 70', 'organise help lead', '0.5 -0.1 -0.4 0.6', [3, 12], 'some', false, 'Property or customer experience and a property management course.', 'Estate Manager'],
  ['Solicitor', 'Legal', '90 55 80 85 60 65', 'analyse help', '0.4 0 0.6 0.4', [48, 84], 'some', true, 'A law degree or conversion, a training period and professional admission.', 'Lawyer'],
  ['HR Manager', 'Human resources', '70 50 90 85 80 70', 'help lead organise', '0.7 -0.1 0.2 0.5', [12, 30], 'some', false, 'HR advisor experience and a professional HR qualification.'],
  ['Finance Manager', 'Finance', '85 40 70 85 75 60', 'analyse lead organise', '0.5 -0.3 0.3 0.4', [12, 36], 'some', false, 'Accounting experience and a professional qualification.'],
  ['Sales Manager', 'Sales', '65 55 85 80 85 85', 'lead help', '0.8 0.3 0 0.8', [6, 24], 'some', false, 'A sales track record and examples of coaching a team.'],
  ['IT Manager', 'Technology', '80 50 80 85 80 70', 'lead organise build', '0.7 0 0.2 0.5', [12, 36], 'some', false, 'Technical experience plus examples of leading teams and budgets.'],
  ['Procurement Manager', 'Business support', '80 45 80 85 80 65', 'lead analyse organise', '0.6 -0.2 0.2 0.4', [12, 30], 'some', false, 'Procurement experience and a professional CIPS qualification.'],
  ['Marketing Director', 'Marketing', '75 80 85 80 90 85', 'lead create', '0.8 0.3 0.4 0.8', [36, 84], 'some', false, 'A career in marketing leadership with proven commercial results.'],
  ['Financial Planner', 'Finance', '80 45 90 75 55 60', 'help analyse', '0.3 0.3 0.4 0.3', [12, 30], 'some', true, 'A recognised financial planning qualification and authorisation.'],

  // Education, community, services
  ['Head Teacher', 'Education', '70 60 90 90 95 80', 'lead help', '0.8 -0.1 0.2 0.6', [96, 180], 'low', true, 'A long career in teaching leadership and a headship qualification.', 'Principal'],
  ['University Lecturer', 'Education', '85 65 85 75 55 55', 'analyse help create', '0.4 0.3 0.8 0.3', [48, 96], 'some', false, 'A postgraduate degree, often a PhD, and teaching experience.'],
  ['Further Education Lecturer', 'Education', '70 60 90 75 55 65', 'help build', '0.7 0.1 0 0.5', [6, 24], 'low', true, 'Industry experience and a teaching qualification.'],
  ['Nanny', 'Education', '35 55 85 70 30 70', 'help', '0 0.3 -0.8 0.5', [0, 6], 'low', false, 'A childcare qualification, references and a background check.'],
  ['Playworker', 'Education', '30 70 85 65 35 70', 'help create', '0.8 0.2 -0.8 0.7', [0, 4], 'low', false, 'Volunteer with children and take a playwork qualification.'],
  ['Childminder', 'Education', '35 55 85 75 40 65', 'help organise', '-0.2 0.4 -0.9 0.5', [3, 9], 'low', true, 'Registration with the childcare regulator and a childcare course.'],
  ['Prison Officer', 'Justice', '55 35 80 75 55 85', 'help lead', '0.6 -0.3 -0.8 0.8', [3, 6], 'low', true, 'Apply through official prison service recruitment and complete training.'],
  ['Pest Control Officer', 'Services', '45 30 65 75 25 55', 'build help', '0 0.1 -1 0.4', [2, 6], 'low', false, 'A pest control certificate and a driving licence.'],
  ['Caretaker', 'Services', '40 30 60 80 30 55', 'build organise', '0.1 -0.1 -1 0.2', [0, 3], 'low', false, 'Maintenance or handyman experience and a driving licence.'],
  ['Cleaner', 'Services', '20 20 45 75 10 40', 'organise', '-0.1 -0.2 -1 0.1', [0, 1], 'low', false, 'Apply directly; no experience needed.'],
  ['Sales Assistant', 'Retail and services', '30 30 75 65 15 60', 'help', '0.5 -0.2 -1 0.5', [0, 1], 'low', false, 'Apply directly; customer service attitude matters most.', 'Retail Assistant'],
  ['Cashier', 'Retail and services', '30 15 65 75 15 50', 'help organise', '0.3 -0.5 -1 0.3', [0, 1], 'low', false, 'Apply directly; accuracy and friendliness matter.'],
  ['Barista', 'Hospitality', '30 55 80 70 15 70', 'help create', '0.5 0 -1 0.7', [0, 1], 'low', false, 'Apply directly; short barista training is often given.'],
  ['Waiter', 'Hospitality', '25 35 80 75 15 75', 'help', '0.7 -0.1 -1 0.8', [0, 1], 'low', false, 'Apply directly; hospitality experience helps.', 'Waitress'],
  ['Bartender', 'Hospitality', '30 55 85 75 20 80', 'help create', '0.7 0.2 -1 0.9', [0, 2], 'low', true, 'Apply directly; a personal licence may be needed for managing.', 'Bar Staff'],
]
