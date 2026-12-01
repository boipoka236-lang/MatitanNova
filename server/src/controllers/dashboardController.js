import { Admin } from '../models/Admin.js';
import { AuditLog } from '../models/AuditLog.js';
import { Enquiry } from '../models/Enquiry.js';
import { Project } from '../models/Project.js';
import { Service } from '../models/Service.js';

export async function getDashboardStats(_req, res, next) {
  try {
    const [
      totalProjects,
      publishedProjects,
      totalEnquiries,
      pendingEnquiries,
      activeServices,
      totalAdminUsers,
      enquiryStatusBreakdown,
      projectCategoryBreakdown,
      recentEnquiries,
      recentProjects,
      activityTimeline,
    ] = await Promise.all([
      Project.countDocuments({}),
      Project.countDocuments({ isPublished: true }),
      Enquiry.countDocuments({}),
      Enquiry.countDocuments({ status: { $in: ['New', 'Pending'] } }),
      Service.countDocuments({ isActive: true }),
      Admin.countDocuments({}),
      Enquiry.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Project.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      Enquiry.find({}).sort({ createdAt: -1 }).limit(5).lean(),
      Project.find({}).sort({ createdAt: -1 }).limit(5).lean(),
      AuditLog.find({}).sort({ timestamp: -1 }).limit(10).lean(),
    ]);

    return res.json({
      success: true,
      stats: {
        totalProjects,
        publishedProjects,
        totalEnquiries,
        pendingEnquiries,
        activeServices,
        totalAdminUsers,
      },
      charts: {
        enquiryStatus: enquiryStatusBreakdown.map((d) => ({
          label: d._id || 'Unknown',
          count: d.count,
        })),
        projectCategories: projectCategoryBreakdown.map((d) => ({
          label: d._id || 'Other',
          count: d.count,
        })),
      },
      recentEnquiries,
      recentProjects,
      activityTimeline,
    });
  } catch (err) {
    return next(err);
  }
}
