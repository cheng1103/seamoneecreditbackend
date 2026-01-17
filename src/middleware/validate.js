import { validationResult, body } from 'express-validator';
import {
  EMPLOYMENT_STATUSES,
  GENDERS,
  LOAN_AMOUNT_RANGE_VALUES,
  LOAN_PURPOSES,
  LOAN_TYPES,
  MALAYSIA_STATES,
  MARITAL_STATUSES,
} from '../constants/applications.js';

// Handle validation errors
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

// Malaysian IC number validation (format: YYMMDD-SS-NNNN or YYMMDDSSNNNN)
const isValidIC = (ic) => {
  const cleanIC = ic.replace(/-/g, '');
  if (!/^\d{12}$/.test(cleanIC)) return false;

  // Validate date portion
  const year = parseInt(cleanIC.substring(0, 2));
  const month = parseInt(cleanIC.substring(2, 4));
  const day = parseInt(cleanIC.substring(4, 6));

  if (month < 1 || month > 12) return false;
  if (day < 1 || day > 31) return false;

  return true;
};

// Malaysian phone validation (+60 or 01X)
const isValidMYPhone = (phone) => {
  const cleanPhone = phone.replace(/[\s-]/g, '');
  return /^(\+?60|0)[1-9]\d{7,9}$/.test(cleanPhone);
};

const MIN_APPLICANT_AGE = 18;
const MAX_APPLICANT_AGE = 70;

const parseAge = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return null;
  }
  const diff = Date.now() - date.getTime();
  const ageDate = new Date(diff);
  return Math.abs(ageDate.getUTCFullYear() - 1970);
};

// Application form validation rules
export const applicationValidation = [
  body('loanType')
    .isIn(LOAN_TYPES)
    .withMessage('Invalid loan type'),
  body('fullName')
    .trim()
    .isLength({ min: 3, max: 100 })
    .withMessage('Full name must be between 3 and 100 characters'),
  body('icNumber')
    .custom(isValidIC)
    .withMessage('Invalid IC number format'),
  body('dateOfBirth')
    .isISO8601()
    .withMessage('Invalid date of birth')
    .custom((value) => {
      const age = parseAge(value);
      if (age === null) {
        throw new Error('Invalid date of birth');
      }
      if (age < MIN_APPLICANT_AGE) {
        throw new Error(`Applicant must be at least ${MIN_APPLICANT_AGE} years old`);
      }
      if (age > MAX_APPLICANT_AGE) {
        throw new Error(`Applicant must be younger than ${MAX_APPLICANT_AGE}`);
      }
      return true;
    }),
  body('gender')
    .isIn(GENDERS)
    .withMessage('Invalid gender'),
  body('maritalStatus')
    .isIn(MARITAL_STATUSES)
    .withMessage('Invalid marital status'),
  body('nationality')
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage('Nationality is required'),
  body('phone')
    .custom(isValidMYPhone)
    .withMessage('Invalid Malaysian phone number'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email address'),
  body('address')
    .custom((value) => {
      if (!value || typeof value !== 'object') {
        throw new Error('Address is required');
      }
      return true;
    }),
  body('address.line1')
    .trim()
    .isLength({ min: 3, max: 120 })
    .withMessage('Address line 1 must be between 3 and 120 characters'),
  body('address.line2')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ max: 120 })
    .withMessage('Address line 2 must be 120 characters or fewer'),
  body('address.city')
    .trim()
    .isLength({ min: 2, max: 60 })
    .withMessage('City must be between 2 and 60 characters'),
  body('address.state')
    .isIn(MALAYSIA_STATES)
    .withMessage('Please select a valid state'),
  body('address.postcode')
    .matches(/^\d{4,5}$/)
    .withMessage('Postcode must be 4 or 5 digits'),
  body('monthlyIncome')
    .isFloat({ min: 0 })
    .toFloat()
    .withMessage('Monthly income must be a positive number'),
  body('employmentStatus')
    .isIn(EMPLOYMENT_STATUSES)
    .withMessage('Invalid employment status'),
  body('companyName')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Company name must be between 2 and 120 characters'),
  body('position')
    .optional({ values: 'falsy' })
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Position must be between 2 and 120 characters'),
  body('yearsEmployed')
    .optional()
    .isFloat({ min: 0, max: 60 })
    .toFloat()
    .withMessage('Years employed must be between 0 and 60'),
  body('employerPhone')
    .optional({ values: 'falsy' })
    .custom(isValidMYPhone)
    .withMessage('Invalid employer phone number'),
  body('loanPurpose')
    .isIn(LOAN_PURPOSES)
    .withMessage('Invalid loan purpose'),
  body('loanAmount')
    .isFloat({ min: 1000, max: 500000 })
    .toFloat()
    .withMessage('Loan amount must be between RM 1,000 and RM 500,000'),
  body('loanTerm')
    .isInt({ min: 6, max: 120 })
    .toInt()
    .withMessage('Loan term must be between 6 and 120 months'),
  body('loanAmountRange')
    .optional()
    .isIn(LOAN_AMOUNT_RANGE_VALUES)
    .withMessage('Invalid loan amount range'),
  body('termsAccepted')
    .isBoolean()
    .withMessage('Terms acceptance must be boolean')
    .toBoolean()
    .custom((val) => val === true)
    .withMessage('You must accept the terms and conditions'),
  body('privacyAccepted')
    .isBoolean()
    .withMessage('Privacy acceptance must be boolean')
    .toBoolean()
    .custom((val) => val === true)
    .withMessage('You must accept the privacy policy'),
  body('ctosConsent')
    .optional()
    .isBoolean()
    .withMessage('CTOS consent must be boolean')
    .toBoolean(),
  body('marketingConsent')
    .optional()
    .isBoolean()
    .withMessage('Marketing consent must be boolean')
    .toBoolean(),
];

// Contact form validation rules
export const contactValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  body('phone')
    .custom(isValidMYPhone)
    .withMessage('Invalid Malaysian phone number'),
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email address'),
  body('subject')
    .trim()
    .isLength({ min: 3, max: 200 })
    .withMessage('Subject must be between 3 and 200 characters'),
  body('message')
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage('Message must be between 10 and 2000 characters'),
];

// Admin login validation
export const loginValidation = [
  body('username')
    .trim()
    .notEmpty()
    .withMessage('Username is required'),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
];

export const passwordChangeValidation = [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 8, max: 128 })
    .withMessage('New password must be between 8 and 128 characters'),
];

const BLOG_CATEGORIES = ['tips', 'news', 'guides', 'comparison', 'updates'];
const BLOG_STATUSES = ['draft', 'published', 'archived'];

const toArray = (value) => {
  if (!value) return [];
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }
  return [];
};

const isLocalizedString = (value) =>
  value && typeof value === 'object' && typeof value.en === 'string' && typeof value.ms === 'string';

const localizedFieldValidation = (field, min, max, label) => [
  body(`${field}.en`)
    .isLength({ min, max })
    .withMessage(`${label} (EN) must be between ${min} and ${max} characters`),
  body(`${field}.ms`)
    .isLength({ min, max })
    .withMessage(`${label} (MS) must be between ${min} and ${max} characters`),
];

export const blogValidation = [
  ...localizedFieldValidation('title', 5, 160, 'Title'),
  ...localizedFieldValidation('content', 50, 50000, 'Content'),
  body('excerpt.en')
    .optional({ values: 'falsy' })
    .isLength({ max: 240 })
    .withMessage('Excerpt (EN) should be under 240 characters'),
  body('excerpt.ms')
    .optional({ values: 'falsy' })
    .isLength({ max: 240 })
    .withMessage('Excerpt (MS) should be under 240 characters'),
  body('category')
    .optional({ values: 'falsy' })
    .isIn(BLOG_CATEGORIES)
    .withMessage('Invalid category'),
  body('status')
    .optional()
    .isIn(BLOG_STATUSES)
    .withMessage('Invalid status'),
  body('tags')
    .optional()
    .customSanitizer((value) => toArray(value))
    .isArray({ max: 20 })
    .withMessage('Tags must be an array of strings')
    .custom((value) => value.every((tag) => tag.length <= 30))
    .withMessage('Tags must be under 30 characters'),
  body('seo.title.en')
    .optional({ values: 'falsy' })
    .isLength({ max: 160 })
    .withMessage('SEO title (EN) should be under 160 characters'),
  body('seo.title.ms')
    .optional({ values: 'falsy' })
    .isLength({ max: 160 })
    .withMessage('SEO title (MS) should be under 160 characters'),
  body('seo.description.en')
    .optional({ values: 'falsy' })
    .isLength({ max: 200 })
    .withMessage('SEO description (EN) should be under 200 characters'),
  body('seo.description.ms')
    .optional({ values: 'falsy' })
    .isLength({ max: 200 })
    .withMessage('SEO description (MS) should be under 200 characters'),
  body('seo.keywords')
    .optional()
    .customSanitizer((value) => toArray(value))
    .isArray({ max: 20 })
    .withMessage('Keywords must be an array'),
];

export const faqValidation = [
  ...localizedFieldValidation('question', 5, 200, 'Question'),
  ...localizedFieldValidation('answer', 10, 5000, 'Answer'),
  body('category')
    .optional({ values: 'falsy' })
    .isIn(['general', 'application', 'payment', 'requirements', 'fees'])
    .withMessage('Invalid category'),
  body('order')
    .optional()
    .isInt({ min: 0, max: 500 })
    .toInt()
    .withMessage('Order must be between 0 and 500'),
  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('isActive must be boolean')
    .toBoolean(),
];

export const testimonialValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be between 2 and 100 characters'),
  ...localizedFieldValidation('content', 10, 2000, 'Content'),
  body('rating')
    .optional()
    .isFloat({ min: 1, max: 5 })
    .toFloat()
    .withMessage('Rating must be between 1 and 5'),
  body('loanType')
    .optional({ values: 'falsy' })
    .isLength({ max: 60 })
    .withMessage('Loan type must be under 60 characters'),
  body('occupation')
    .optional({ values: 'falsy' })
    .isLength({ max: 60 })
    .withMessage('Occupation must be under 60 characters'),
  body('order')
    .optional()
    .isInt({ min: 0, max: 500 })
    .toInt()
    .withMessage('Order must be between 0 and 500'),
  body('isActive')
    .optional()
    .isBoolean()
    .toBoolean()
    .withMessage('isActive must be boolean'),
  body('isFeatured')
    .optional()
    .isBoolean()
    .toBoolean()
    .withMessage('isFeatured must be boolean'),
];
