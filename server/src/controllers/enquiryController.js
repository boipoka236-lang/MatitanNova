import crypto from 'node:crypto';
import { Enquiry } from '../models/Enquiry.js';
import { SiteSettings } from '../models/SiteSettings.js';
import { enquiryCreateSchema, enquiryUpdateSchema } from '../validators/schemas.js';
import { sendEnquiryNotifications } from '../config/email.js';
import { sanitizeString } from '../utils/sanitize.js';
import { getClientIpHash } from '../utils/security.js';
import { recordAudit } from '../utils/audit.js';

export async function submitEnquiry(req, res, next) {
  try {
    const parsed = enquiryCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Please correct the highlighted fields before submitting.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }

    const payload = parsed.data;
    const referenceId = `MN-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const enquiry = await Enquiry.create({
      referenceId,
      name: sanitizeString(payload.fullName),
      email: sanitizeString(payload.email).toLowerCase(),
      phone: sanitizeString(payload.phone),
      company: sanitizeString(payload.companyName || ''),
      service: sanitizeString(payload.service),
      budget: sanitizeString(payload.budget),
      timeline: sanitizeString(payload.timeline),
      description: sanitizeString(payload.description),
      status: 'New',
      source: payload.source,
      clientIpHash: getClientIpHash(req),
    });

    const settings = await SiteSettings.findOne({ key: 'primary' }).lean();
    const emailResult = await sendEnquiryNotifications(enquiry, settings?.companyEmail);

    enquiry.emailNotificationSent = emailResult.companyEmailSent;
    enquiry.clientAckSent = emailResult.clientAckSent;
    await enquiry.save();

    let message = `Thank you! Your enquiry (${referenceId}) has been saved in our system.`;
    if (emailResult.companyEmailSent && emailResult.clientAckSent) {
      message = `Thank you! Your enquiry (${referenceId}) was received and an acknowledgement email was sent to ${enquiry.email}.`;
    } else if (!emailResult.smtpConfigured) {
      message = `Your enquiry (${referenceId}) has been saved to MongoDB. Note: SMTP email notifications are not configured on this server yet.`;
    }

    return res.status(201).json({
      success: true,
      referenceId,
      emailNotificationSent: emailResult.companyEmailSent,
      clientAckSent: emailResult.clientAckSent,
      message,
    });
  } catch (err) {
    return next(err);
  }
}

export async function listEnquiries(req, res, next) {
  try {
    const filter = {};
    if (req.query.status && req.query.status !== 'All') {
      filter.status = String(req.query.status);
    }
    if (req.query.service && req.query.service !== 'All') {
      filter.service = String(req.query.service);
    }
    if (req.query.q) {
      const q = String(req.query.q).trim();
      filter.$or = [
        { name: { $regex: q, $options: 'i' } },
        { email: { $regex: q, $options: 'i' } },
        { company: { $regex: q, $options: 'i' } },
        { referenceId: { $regex: q, $options: 'i' } },
      ];
    }

    const enquiries = await Enquiry.find(filter).sort({ createdAt: -1 }).lean();
    return res.json({ success: true, enquiries });
  } catch (err) {
    return next(err);
  }
}

export async function getEnquiryById(req, res, next) {
  try {
    const enquiry = await Enquiry.findById(req.params.id).lean();
    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }
    return res.json({ success: true, enquiry });
  } catch (err) {
    return next(err);
  }
}

export async function updateEnquiry(req, res, next) {
  try {
    const parsed = enquiryUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid enquiry update payload.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }

    const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, parsed.data, {
      new: true,
      runValidators: true,
    });

    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }

    await recordAudit({
      adminId: req.admin.id,
      adminEmail: req.admin.email,
      action: 'ENQUIRY_UPDATE',
      resource: 'Enquiry',
      resourceId: enquiry._id.toString(),
      metadata: { referenceId: enquiry.referenceId, status: enquiry.status },
      req,
    });

    return res.json({ success: true, enquiry });
  } catch (err) {
    return next(err);
  }
}

export async function deleteEnquiry(req, res, next) {
  try {
    const deleted = await Enquiry.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' });
    }

    await recordAudit({
      adminId: req.admin.id,
      adminEmail: req.admin.email,
      action: 'ENQUIRY_DELETE',
      resource: 'Enquiry',
      resourceId: req.params.id,
      metadata: { referenceId: deleted.referenceId },
      req,
    });

    return res.json({ success: true, message: 'Enquiry deleted.' });
  } catch (err) {
    return next(err);
  }
}
