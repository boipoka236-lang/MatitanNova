import { Admin } from '../models/Admin.js';
import { Invitation } from '../models/Invitation.js';
import { teamMemberUpdateSchema } from '../validators/schemas.js';
import { recordAudit } from '../utils/audit.js';
import { createInvitation } from './authController.js';

export async function listTeamAndInvitations(_req, res, next) {
  try {
    const [members, invitations] = await Promise.all([
      Admin.find({})
        .select('name email role isVerified isActive mfaEnabled failedLoginAttempts lastLogin createdAt')
        .sort({ createdAt: 1 })
        .lean(),
      Invitation.find({})
        .populate('invitedBy', 'name email')
        .sort({ createdAt: -1 })
        .lean(),
    ]);

    return res.json({
      success: true,
      members,
      invitations,
    });
  } catch (err) {
    return next(err);
  }
}

export const inviteTeamMember = createInvitation;

export async function updateTeamMember(req, res, next) {
  try {
    const parsed = teamMemberUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid team update payload.',
        fieldErrors: parsed.error.flatten().fieldErrors,
      });
    }

    const targetId = req.params.id;
    const target = await Admin.findById(targetId).select('+refreshTokens');
    if (!target) {
      return res.status(404).json({ success: false, message: 'Administrator not found.' });
    }

    // Prevent self-promotion, self-role change, or self-suspension
    if (targetId === req.admin.id) {
      if (parsed.data.role && parsed.data.role !== target.role) {
        return res.status(403).json({
          success: false,
          message: 'Administrators cannot change their own role or promote themselves to Super Admin.',
        });
      }
      if (parsed.data.isActive === false) {
        return res.status(403).json({
          success: false,
          message: 'You cannot suspend your own active account.',
        });
      }
    }

    // Prevent non-SuperAdmin escalation (defense-in-depth beyond route middleware)
    if (parsed.data.role === 'SUPER_ADMIN' && req.admin.role !== 'SUPER_ADMIN') {
      return res.status(403).json({
        success: false,
        message: 'Only SUPER_ADMIN can assign SUPER_ADMIN privileges.',
      });
    }

    if (parsed.data.role) target.role = parsed.data.role;
    if (typeof parsed.data.isActive === 'boolean') {
      target.isActive = parsed.data.isActive;
      if (!parsed.data.isActive) {
        target.refreshTokens = [];
      }
    }

    await target.save();

    await recordAudit({
      adminId: req.admin.id,
      adminEmail: req.admin.email,
      action: 'TEAM_MEMBER_UPDATE',
      resource: 'Admin',
      resourceId: target._id.toString(),
      metadata: { role: target.role, isActive: target.isActive },
      req,
    });

    return res.json({
      success: true,
      member: {
        _id: target._id,
        name: target.name,
        email: target.email,
        role: target.role,
        isVerified: target.isVerified,
        isActive: target.isActive,
        mfaEnabled: target.mfaEnabled,
        lastLogin: target.lastLogin,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteTeamMember(req, res, next) {
  try {
    if (req.params.id === req.admin.id) {
      return res.status(403).json({
        success: false,
        message: 'You cannot delete your own administrator account.',
      });
    }

    const deleted = await Admin.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Administrator not found.' });
    }

    await recordAudit({
      adminId: req.admin.id,
      adminEmail: req.admin.email,
      action: 'TEAM_MEMBER_DELETE',
      resource: 'Admin',
      resourceId: req.params.id,
      metadata: { deletedEmail: deleted.email },
      req,
    });

    return res.json({ success: true, message: 'Administrator account deleted.' });
  } catch (err) {
    return next(err);
  }
}

export async function revokeInvitation(req, res, next) {
  try {
    const invitation = await Invitation.findById(req.params.id);
    if (!invitation) {
      return res.status(404).json({ success: false, message: 'Invitation not found.' });
    }
    if (invitation.usedAt) {
      return res.status(400).json({ success: false, message: 'Invitation has already been used.' });
    }

    invitation.revokedAt = new Date();
    await invitation.save();

    await recordAudit({
      adminId: req.admin.id,
      adminEmail: req.admin.email,
      action: 'INVITATION_REVOKE',
      resource: 'Invitation',
      resourceId: invitation._id.toString(),
      metadata: { email: invitation.email },
      req,
    });

    return res.json({ success: true, message: 'Invitation revoked.' });
  } catch (err) {
    return next(err);
  }
}
