import express from 'express';
import Application from '../../models/Application.js';
import Product from '../../models/Product.js';
import { formLimiter } from '../../middleware/rateLimit.js';
import { applicationValidation, handleValidationErrors } from '../../middleware/validate.js';
import { trackApplicationSubmission } from '../../services/analytics.js';
import { LOAN_AMOUNT_RANGES } from '../../constants/applications.js';
import { enqueueNotification } from '../../services/notificationQueue.js';
import { getClientIp } from '../../utils/request.js';

const router = express.Router();

const inferLoanAmountRange = (amount) => {
  const numericAmount = Number.isFinite(amount) ? amount : 0;
  const match = LOAN_AMOUNT_RANGES.find((range) => numericAmount >= range.min && numericAmount <= range.max);
  return match ? match.value : LOAN_AMOUNT_RANGES[0].value;
};

const normalizeAddress = (address) => {
  if (!address || typeof address !== 'object') return undefined;
  const { line1, line2, city, state, postcode } = address;
  return {
    line1,
    line2,
    city,
    state,
    postcode,
  };
};

const DEFAULT_INTEREST_RATE = 8.5; // percent per annum

const calculateMonthlyPayment = ({ amount, term, annualRate, interestType }) => {
  const principal = Number(amount) || 0;
  const months = Math.max(1, Number(term) || 0);
  const annual = Number(annualRate) || 0;

  if (!principal || !months) {
    return undefined;
  }

  if (interestType === 'flat') {
    const totalInterest = principal * (annual / 100) * (months / 12);
    return Math.round((principal + totalInterest) / months);
  }

  const monthlyRate = annual > 0 ? annual / 100 / 12 : 0;
  if (monthlyRate === 0) {
    return Math.round(principal / months);
  }

  const factor = Math.pow(1 + monthlyRate, months);
  return Math.round((principal * monthlyRate * factor) / (factor - 1));
};

const toNumber = (value) => {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  const numeric = Number(value);
  return Number.isNaN(numeric) ? undefined : numeric;
};

// @route   POST /api/applications
// @desc    Submit loan application (simplified)
// @access  Public
router.post(
  '/',
  formLimiter,
  applicationValidation,
  handleValidationErrors,
  async (req, res) => {
    try {
      const {
        fullName,
        phone,
        email,
        loanType,
        loanAmountRange,
        icNumber,
        address,
        employmentStatus,
        companyName,
        position,
        monthlyIncome,
        loanAmount,
        loanTerm,
        loanPurpose,
        dateOfBirth,
        gender,
        maritalStatus,
        nationality,
        yearsEmployed,
        employerPhone,
        termsAccepted,
        privacyAccepted,
        marketingConsent,
        ctosConsent,
      } = req.body;
      const loanAmountValue = toNumber(loanAmount);
      const loanTermValue = toNumber(loanTerm);
      const monthlyIncomeValue = toNumber(monthlyIncome);
      const yearsEmployedValue = toNumber(yearsEmployed);
      const normalizedRange = loanAmountRange && LOAN_AMOUNT_RANGES.some((range) => range.value === loanAmountRange)
        ? loanAmountRange
        : inferLoanAmountRange(loanAmountValue);

      let productInterest;
      try {
        const product = await Product.findOne({ slug: loanType, isActive: true }).lean();
        if (product?.interestRate) {
          productInterest = product.interestRate;
        }
      } catch (error) {
        console.warn('Loan product lookup failed:', error?.message || error);
      }

      const monthlyPayment = loanAmountValue && loanTermValue
        ? calculateMonthlyPayment({
            amount: loanAmountValue,
            term: loanTermValue,
            annualRate: productInterest?.min ?? DEFAULT_INTEREST_RATE,
            interestType: productInterest?.type ?? 'reducing',
          })
        : undefined;

      const application = await Application.create({
        fullName,
        phone,
        email,
        icNumber,
        dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : undefined,
        gender,
        maritalStatus,
        nationality,
        address: normalizeAddress(address),
        loanType,
        loanAmountRange: normalizedRange,
        loanAmount: loanAmountValue,
        loanTerm: loanTermValue,
        loanPurpose,
        monthlyPayment,
        employmentStatus,
        companyName,
        position,
        monthlyIncome: monthlyIncomeValue,
        yearsEmployed: yearsEmployedValue,
        employerPhone,
        termsAccepted,
        privacyAccepted,
        marketingConsent,
        ctosConsent,
        // Tracking
        ipAddress: getClientIp(req),
        userAgent: req.get('user-agent'),
        source: 'website',
      });

      await trackApplicationSubmission();
      try {
        await enqueueNotification('application.submitted', {
          application: application.toObject({ virtuals: true }),
        });
      } catch (queueError) {
        console.error('Queue enqueue (application.submitted) failed:', queueError);
      }

      res.status(201).json({
        success: true,
        message: 'Application submitted successfully',
        data: {
          applicationId: application.applicationId,
          status: application.status,
        },
      });
    } catch (error) {
      console.error('Application submission error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to submit application. Please try again.',
      });
    }
  }
);

// @route   GET /api/applications/check/:applicationId
// @desc    Check application status (limited info)
// @access  Public
router.get('/check/:applicationId', async (req, res) => {
  try {
    const application = await Application.findOne({
      applicationId: req.params.applicationId,
    }).select('applicationId status createdAt');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    res.json({
      success: true,
      data: {
        applicationId: application.applicationId,
        status: application.status,
        submittedAt: application.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
});

export default router;
