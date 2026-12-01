import { Service } from '../models/Service.js';
import { serviceCreateSchema, serviceUpdateSchema } from '../validators/schemas.js';
import { toSlug } from '../utils/sanitize.js';
import { recordAudit } from '../utils/audit.js';

export async function listPublicServices(_req, res, next) {
  try {
    const services = await Service.find({ isActive: true }).sort({ order: 1 }).lean();
    return res.json({ success: true, services });
  } catch (err) {
    return next(err);
  }
}

export async function getServiceBySlug(req, res, next) {
  try {
    const service = await Service.findOne({
      slug: String(req.params.slug).toLowerCase(),
      isActive: true,
    }).lean();

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }
    return res.json({ success: true, service });
  } catch (err) {
    return next(err);
  }
}

export async function listAdminServices(_req, res, next) {
  try {
    const services = await Service.find({}).sort({ order: 1, createdAt: 1 }).lean();
    return res.json({ success: true, services });
  } catch (err) {
    return next(err);
  }
}

export async function createService(req, res, next) {
  try {
    const parsed = serviceCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Service validation failed.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }

    const data = parsed.data;
    const baseSlug = toSlug(data.slug || data.name) || `service-${Date.now()}`;
    const existing = await Service.findOne({ slug: baseSlug });
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const service = await Service.create({ ...data, slug });

    await recordAudit({
      adminId: req.admin.id,
      adminEmail: req.admin.email,
      action: 'SERVICE_CREATE',
      resource: 'Service',
      resourceId: service._id.toString(),
      metadata: { name: service.name },
      req,
    });

    return res.status(201).json({ success: true, service });
  } catch (err) {
    return next(err);
  }
}

export async function updateService(req, res, next) {
  try {
    const parsed = serviceUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Service validation failed.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }

    const updates = { ...parsed.data };
    if (updates.slug) updates.slug = toSlug(updates.slug);

    const service = await Service.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    await recordAudit({
      adminId: req.admin.id,
      adminEmail: req.admin.email,
      action: 'SERVICE_UPDATE',
      resource: 'Service',
      resourceId: service._id.toString(),
      metadata: { name: service.name, isActive: service.isActive },
      req,
    });

    return res.json({ success: true, service });
  } catch (err) {
    return next(err);
  }
}

export async function deleteService(req, res, next) {
  try {
    const deleted = await Service.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Service not found.' });
    }

    await recordAudit({
      adminId: req.admin.id,
      adminEmail: req.admin.email,
      action: 'SERVICE_DELETE',
      resource: 'Service',
      resourceId: req.params.id,
      metadata: { name: deleted.name },
      req,
    });

    return res.json({ success: true, message: 'Service deleted.' });
  } catch (err) {
    return next(err);
  }
}
