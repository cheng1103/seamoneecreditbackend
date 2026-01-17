import express from 'express';
import ExcelJS from 'exceljs';
import { protect, authorize } from '../../middleware/auth.js';
import Application from '../../models/Application.js';
import Contact from '../../models/Contact.js';

const maskIc = (ic = '') => {
  if (!ic) return '';
  const clean = ic.replace(/-/g, '');
  if (clean.length < 4) return '***';
  return `${clean.substring(0, 4)}****${clean.substring(clean.length - 2)}`;
};

const formatAddress = (address = {}) => {
  if (!address) return '';
  const { line1, line2, city, state, postcode } = address;
  return [line1, line2, city, state, postcode].filter(Boolean).join(', ');
};

const formatInterestRate = (interestRate) => {
  if (!interestRate) return '';
  const { min, max, type } = interestRate;
  if (min && max && min !== max) {
    return `${min}% - ${max}% (${type || 'flat'})`;
  }
  if (min) {
    return `${min}% (${type || 'flat'})`;
  }
  return '';
};

const router = express.Router();

/**
 * @route   GET /api/admin/export/applications
 * @desc    Export applications to Excel
 * @access  Private/Admin
 */
router.get('/applications', protect, authorize('admin'), async (req, res) => {
  try {
    const { status, startDate, endDate, loanType } = req.query;

    // Build query
    const query = {};
    if (status) query.status = status;
    if (loanType) query.loanType = loanType;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const applications = await Application.find(query)
      .sort({ createdAt: -1 });

    // Create workbook and worksheet
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'SeaMoneeCredit Admin';
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet('Loan Applications', {
      views: [{ state: 'frozen', ySplit: 1 }],
    });

    // Define columns
    worksheet.columns = [
      { header: 'Application ID', key: 'applicationId', width: 15 },
      { header: 'Status', key: 'status', width: 12 },
      { header: 'Full Name', key: 'fullName', width: 25 },
      { header: 'IC Number', key: 'icNumber', width: 18 },
      { header: 'Phone', key: 'phone', width: 15 },
      { header: 'Email', key: 'email', width: 25 },
      { header: 'Loan Type', key: 'loanType', width: 15 },
      { header: 'Loan Amount (RM)', key: 'loanAmount', width: 18 },
      { header: 'Loan Range', key: 'loanAmountRange', width: 15 },
      { header: 'Tenure (months)', key: 'tenure', width: 15 },
      { header: 'Interest Rate', key: 'interestRate', width: 18 },
      { header: 'Monthly Income (RM)', key: 'monthlyIncome', width: 18 },
      { header: 'Employment Status', key: 'employmentStatus', width: 18 },
      { header: 'Employer', key: 'employer', width: 20 },
      { header: 'Address', key: 'address', width: 35 },
      { header: 'Application Date', key: 'createdAt', width: 20 },
      { header: 'Last Updated', key: 'updatedAt', width: 20 },
      { header: 'CTOS Consent', key: 'ctosConsent', width: 15 },
    ];

    // Style header row
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4F46E5' },
    };
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

    // Add data rows
    applications.forEach((app) => {
      const maskedIC = app.getMaskedIC ? app.getMaskedIC() : maskIc(app.icNumber);
      const address = app.address ? formatAddress(app.address) : '';
      const interest = formatInterestRate(app.interestRate);
      const employmentLabel = app.employmentStatus || (app.companyName ? 'employed' : '');

      const row = worksheet.addRow({
        applicationId: app.applicationId,
        status: app.status.charAt(0).toUpperCase() + app.status.slice(1),
        fullName: app.fullName,
        icNumber: maskedIC,
        phone: app.phone,
        email: app.email,
        loanType: app.loanType,
        loanAmount: app.loanAmount,
        loanAmountRange: app.loanAmountRange || '',
        tenure: app.tenure,
        interestRate: interest,
        monthlyIncome: app.monthlyIncome,
        employmentStatus: employmentLabel,
        employer: app.companyName || app.employer || '',
        address,
        createdAt: app.createdAt ? new Date(app.createdAt).toLocaleString('en-MY') : '',
        updatedAt: app.updatedAt ? new Date(app.updatedAt).toLocaleString('en-MY') : '',
        ctosConsent: app.ctosConsent ? 'Yes' : 'No',
      });

      // Color code status
      const statusCell = row.getCell('status');
      switch (app.status) {
        case 'pending':
          statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEF3C7' } };
          break;
        case 'reviewing':
          statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDBEAFE' } };
          break;
        case 'approved':
          statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD1FAE5' } };
          break;
        case 'rejected':
          statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFEE2E2' } };
          break;
        case 'disbursed':
          statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0E7FF' } };
          break;
      }
    });

    // Format currency columns
    worksheet.getColumn('loanAmount').numFmt = '#,##0.00';
    worksheet.getColumn('monthlyIncome').numFmt = '#,##0.00';

    // Add border to all cells
    worksheet.eachRow((row) => {
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' },
        };
      });
    });

    // Set response headers
    const filename = `applications_${new Date().toISOString().split('T')[0]}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    // Write to response
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Export applications error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to export applications',
    });
  }
});

/**
 * @route   GET /api/admin/export/contacts
 * @desc    Export contact submissions to Excel
 * @access  Private/Admin
 */
router.get('/contacts', protect, authorize('admin'), async (req, res) => {
  try {
    const { status, startDate, endDate } = req.query;

    // Build query
    const query = {};
    if (status) query.status = status;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const contacts = await Contact.find(query)
      .sort({ createdAt: -1 })
      .lean({ virtuals: true });

    // Create workbook and worksheet
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'SeaMoneeCredit Admin';
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet('Contact Submissions', {
      views: [{ state: 'frozen', ySplit: 1 }],
    });

    // Define columns
    worksheet.columns = [
      { header: 'ID', key: 'id', width: 10 },
      { header: 'Name', key: 'name', width: 25 },
      { header: 'Email', key: 'email', width: 25 },
      { header: 'Phone', key: 'phone', width: 15 },
      { header: 'Subject', key: 'subject', width: 20 },
      { header: 'Message', key: 'message', width: 50 },
      { header: 'Status', key: 'status', width: 12 },
      { header: 'Submitted Date', key: 'createdAt', width: 20 },
    ];

    // Style header row
    worksheet.getRow(1).font = { bold: true };
    worksheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4F46E5' },
    };
    worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };

    // Add data rows
    contacts.forEach((contact, index) => {
      worksheet.addRow({
        id: index + 1,
        name: contact.name,
        email: contact.email,
        phone: contact.phone,
        subject: contact.subject,
        message: contact.message,
        status: contact.status || 'new',
        createdAt: contact.createdAt ? new Date(contact.createdAt).toLocaleString('en-MY') : '',
      });
    });

    // Add border to all cells
    worksheet.eachRow((row) => {
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' },
        };
        // Wrap text for message column
        if (cell.col === 6) {
          cell.alignment = { wrapText: true, vertical: 'top' };
        }
      });
    });

    // Set response headers
    const filename = `contacts_${new Date().toISOString().split('T')[0]}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    // Write to response
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Export contacts error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to export contacts',
    });
  }
});

/**
 * @route   GET /api/admin/export/analytics
 * @desc    Export analytics report to Excel
 * @access  Private/Admin
 */
router.get('/analytics', protect, authorize('admin'), async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Build date query
    const dateQuery = {};
    if (startDate || endDate) {
      dateQuery.createdAt = {};
      if (startDate) dateQuery.createdAt.$gte = new Date(startDate);
      if (endDate) dateQuery.createdAt.$lte = new Date(endDate);
    }

    // Get aggregated data
    const statusCounts = await Application.aggregate([
      { $match: dateQuery },
      { $group: { _id: '$status', count: { $sum: 1 }, totalAmount: { $sum: '$loanAmount' } } },
    ]);

    const loanTypeCounts = await Application.aggregate([
      { $match: dateQuery },
      { $group: { _id: '$loanType', count: { $sum: 1 }, totalAmount: { $sum: '$loanAmount' } } },
    ]);

    const monthlyData = await Application.aggregate([
      { $match: dateQuery },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          count: { $sum: 1 },
          totalAmount: { $sum: '$loanAmount' },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Create workbook
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'SeaMoneeCredit Admin';
    workbook.created = new Date();

    // Status Summary Sheet
    const statusSheet = workbook.addWorksheet('Status Summary');
    statusSheet.columns = [
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Count', key: 'count', width: 12 },
      { header: 'Total Amount (RM)', key: 'totalAmount', width: 20 },
    ];
    statusSheet.getRow(1).font = { bold: true };
    statusCounts.forEach((item) => {
      statusSheet.addRow({
        status: item._id?.charAt(0).toUpperCase() + item._id?.slice(1),
        count: item.count,
        totalAmount: item.totalAmount,
      });
    });

    // Loan Type Summary Sheet
    const typeSheet = workbook.addWorksheet('Loan Type Summary');
    typeSheet.columns = [
      { header: 'Loan Type', key: 'loanType', width: 20 },
      { header: 'Count', key: 'count', width: 12 },
      { header: 'Total Amount (RM)', key: 'totalAmount', width: 20 },
    ];
    typeSheet.getRow(1).font = { bold: true };
    loanTypeCounts.forEach((item) => {
      typeSheet.addRow({
        loanType: item._id,
        count: item.count,
        totalAmount: item.totalAmount,
      });
    });

    // Monthly Trend Sheet
    const monthlySheet = workbook.addWorksheet('Monthly Trend');
    monthlySheet.columns = [
      { header: 'Month', key: 'month', width: 15 },
      { header: 'Applications', key: 'count', width: 15 },
      { header: 'Total Amount (RM)', key: 'totalAmount', width: 20 },
    ];
    monthlySheet.getRow(1).font = { bold: true };
    monthlyData.forEach((item) => {
      monthlySheet.addRow({
        month: item._id,
        count: item.count,
        totalAmount: item.totalAmount,
      });
    });

    // Set response headers
    const filename = `analytics_report_${new Date().toISOString().split('T')[0]}.xlsx`;
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    // Write to response
    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Export analytics error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to export analytics',
    });
  }
});

export default router;
