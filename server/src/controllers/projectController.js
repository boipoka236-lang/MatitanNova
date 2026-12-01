import { Project } from '../models/Project.js';
import { projectCreateSchema, projectUpdateSchema } from '../validators/schemas.js';
import { toSlug } from '../utils/sanitize.js';
import { recordAudit } from '../utils/audit.js';

export async function listPublicProjects(req, res, next) {
  try {
    const filter = { isPublished: true };
    if (req.query.category && req.query.category !== 'All') {
      filter.category = String(req.query.category);
    }
    if (req.query.featured === 'true') {
      filter.isFeatured = true;
    }
    const projects = await Project.find(filter).sort({ isFeatured: -1, createdAt: -1 }).lean();
    return res.json({ success: true, projects });
  } catch (err) {
    return next(err);
  }
}

export async function getProjectBySlug(req, res, next) {
  try {
    const project = await Project.findOne({
      slug: String(req.params.slug).toLowerCase(),
      isPublished: true,
    }).lean();

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }
    return res.json({ success: true, project });
  } catch (err) {
    return next(err);
  }
}

export async function listAdminProjects(req, res, next) {
  try {
    const filter = {};
    if (req.query.category && req.query.category !== 'All') {
      filter.category = String(req.query.category);
    }
    if (req.query.q) {
      const q = String(req.query.q).trim();
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { category: { $regex: q, $options: 'i' } },
      ];
    }
    const projects = await Project.find(filter).sort({ createdAt: -1 }).lean();
    return res.json({ success: true, projects });
  } catch (err) {
    return next(err);
  }
}

export async function createProject(req, res, next) {
  try {
    const parsed = projectCreateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Project validation failed.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }

    const data = parsed.data;
    const baseSlug = toSlug(data.slug || data.title) || `project-${Date.now()}`;
    const existing = await Project.findOne({ slug: baseSlug });
    const slug = existing ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const thumbnails =
      data.thumbnails && data.thumbnails.length > 0
        ? data.thumbnails
        : data.thumbnail
          ? [data.thumbnail]
          : [];

    const project = await Project.create({
      ...data,
      slug,
      thumbnails,
      thumbnail: thumbnails[0] || data.thumbnail || '',
      shortDescription: data.shortDescription || data.description.slice(0, 180),
    });

    await recordAudit({
      adminId: req.admin.id,
      adminEmail: req.admin.email,
      action: 'PROJECT_CREATE',
      resource: 'Project',
      resourceId: project._id.toString(),
      metadata: { title: project.title, slug: project.slug },
      req,
    });

    return res.status(201).json({ success: true, project });
  } catch (err) {
    return next(err);
  }
}

export async function updateProject(req, res, next) {
  try {
    const parsed = projectUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Project update validation failed.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }

    const updates = { ...parsed.data };
    if (updates.slug) updates.slug = toSlug(updates.slug);
    if (updates.thumbnails) {
      updates.thumbnail = updates.thumbnails[0] || updates.thumbnail || '';
    } else if (updates.thumbnail) {
      updates.thumbnails = [updates.thumbnail];
    }

    const project = await Project.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!project) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    await recordAudit({
      adminId: req.admin.id,
      adminEmail: req.admin.email,
      action: 'PROJECT_UPDATE',
      resource: 'Project',
      resourceId: project._id.toString(),
      metadata: { title: project.title, isPublished: project.isPublished },
      req,
    });

    return res.json({ success: true, project });
  } catch (err) {
    return next(err);
  }
}

export async function deleteProject(req, res, next) {
  try {
    const deleted = await Project.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Project not found.' });
    }

    await recordAudit({
      adminId: req.admin.id,
      adminEmail: req.admin.email,
      action: 'PROJECT_DELETE',
      resource: 'Project',
      resourceId: req.params.id,
      metadata: { title: deleted.title },
      req,
    });

    return res.json({ success: true, message: 'Project deleted.' });
  } catch (err) {
    return next(err);
  }
}

export function uploadAsset(req, res) {
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'Please attach a valid PNG, JPG, JPEG, or WEBP image file (max 2MB).',
    });
  }
  return res.status(201).json({
    success: true,
    url: `/uploads/${req.file.filename}`,
  });
}

export function uploadMultipleAssets(req, res) {
  const files = req.files || [];
  if (files.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Please attach at least one valid PNG, JPG, JPEG, or WEBP image (max 2MB each).',
    });
  }
  return res.status(201).json({
    success: true,
    urls: files.map((file) => `/uploads/${file.filename}`),
  });
}
