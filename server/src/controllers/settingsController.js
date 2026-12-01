import { SiteSettings } from '../models/SiteSettings.js';
import { settingsUpdateSchema } from '../validators/schemas.js';
import { recordAudit } from '../utils/audit.js';

async function getOrCreateSettings() {
  let settings = await SiteSettings.findOne({ key: 'primary' });
  if (!settings) {
    settings = await SiteSettings.create({ key: 'primary' });
  }
  return settings;
}

export async function getPublicSettings(_req, res, next) {
  try {
    const settings = await getOrCreateSettings();
    const obj = settings.toObject();
    if (obj.homepageContent) {
      delete obj.homepageContent.draft;
    }
    return res.json({ success: true, settings: obj });
  } catch (err) {
    return next(err);
  }
}

export async function getAdminSettings(_req, res, next) {
  try {
    const settings = await getOrCreateSettings();
    return res.json({ success: true, settings });
  } catch (err) {
    return next(err);
  }
}

export async function updateSettings(req, res, next) {
  try {
    const parsed = settingsUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Settings validation failed.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }

    const data = parsed.data;
    const role = req.admin.role;

    const touchesCompanySettings = Boolean(
      data.companyName !== undefined ||
        data.officialDomain !== undefined ||
        data.companyEmail !== undefined ||
        data.companyDescription !== undefined ||
        data.wordmarkSettings !== undefined ||
        data.contactDetails !== undefined ||
        data.socialLinks !== undefined,
    );

    if (touchesCompanySettings && role !== 'SUPER_ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Only SUPER_ADMIN may modify core company settings.',
      });
    }

    if (data.seoSettings && !['SUPER_ADMIN', 'ADMIN'].includes(role)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions to modify SEO defaults.',
      });
    }

    const existing = await getOrCreateSettings();

    if (data.wordmarkSettings) {
      existing.wordmarkSettings = {
        ...existing.wordmarkSettings.toObject(),
        ...data.wordmarkSettings,
      };
      delete data.wordmarkSettings;
    }
    if (data.contactDetails) {
      existing.contactDetails = {
        ...existing.contactDetails.toObject(),
        ...data.contactDetails,
      };
      delete data.contactDetails;
    }
    if (data.socialLinks) {
      existing.socialLinks = {
        ...existing.socialLinks.toObject(),
        ...data.socialLinks,
      };
      delete data.socialLinks;
    }
    if (data.founderProfile) {
      existing.founderProfile = {
        ...existing.founderProfile.toObject(),
        ...data.founderProfile,
      };
      delete data.founderProfile;
    }
    if (data.homepageContent) {
      existing.homepageContent = {
        ...existing.homepageContent.toObject(),
        ...data.homepageContent,
      };
      delete data.homepageContent;
    }
    if (data.seoSettings) {
      existing.seoSettings = {
        ...existing.seoSettings.toObject(),
        ...data.seoSettings,
      };
      delete data.seoSettings;
    }

    Object.assign(existing, data);
    await existing.save();

    await recordAudit({
      adminId: req.admin.id,
      adminEmail: req.admin.email,
      action: 'SETTINGS_UPDATE',
      resource: 'SiteSettings',
      resourceId: existing._id.toString(),
      req,
    });

    return res.json({ success: true, settings: existing });
  } catch (err) {
    return next(err);
  }
}
