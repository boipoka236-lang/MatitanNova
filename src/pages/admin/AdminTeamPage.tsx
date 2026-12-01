import { useEffect, useState, type FormEvent } from 'react';
import { Copy, Check, MailPlus, Shield, Trash2, UserCheck, UserX } from 'lucide-react';
import {
  deleteTeamMember,
  fetchTeamData,
  inviteTeamMember,
  revokeInvitation,
  updateTeamMember,
  type AdminRole,
  type InvitationRecord,
  type TeamMemberRecord,
} from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export function AdminTeamPage() {
  const { admin: currentAdmin } = useAuth();
  const [members, setMembers] = useState<TeamMemberRecord[]>([]);
  const [invitations, setInvitations] = useState<InvitationRecord[]>([]);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'ADMIN' | 'EDITOR' | 'SUPPORT'>('EDITOR');
  const [inviteResult, setInviteResult] = useState<{ message: string; token?: string } | null>(
    null,
  );
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const load = () => {
    fetchTeamData()
      .then((d) => {
        setMembers(d.members);
        setInvitations(d.invitations);
      })
      .catch((e) => setError(e.message));
  };

  useEffect(load, []);

  const handleInvite = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setInviteResult(null);
    try {
      const res = await inviteTeamMember({ email: inviteEmail, role: inviteRole });
      setInviteResult({ message: res.message, token: res.oneTimeToken });
      setInviteEmail('');
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Invitation failed');
    }
  };

  const handleCopyToken = (tok: string) => {
    navigator.clipboard.writeText(tok);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Team Management</h1>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Super Admin control over administrator invitations, RBAC roles, and account status.
        </p>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* Invite Administrator */}
      <form
        onSubmit={handleInvite}
        className="rounded-3xl border border-white/10 bg-[#17243A] p-6"
      >
        <h2 className="flex items-center gap-2 font-display text-base font-bold text-white">
          <MailPlus className="h-4 w-4 text-[#32D5F5]" />
          Invite New Administrator
        </h2>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="email"
            required
            placeholder="colleague@matitannova.com"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            className="flex-1 rounded-xl border border-white/15 bg-[#080D19] px-4 py-2.5 text-sm text-white"
          />
          <select
            value={inviteRole}
            onChange={(e) => setInviteRole(e.target.value as 'ADMIN' | 'EDITOR' | 'SUPPORT')}
            className="rounded-xl border border-white/15 bg-[#080D19] px-4 py-2.5 text-sm text-white"
          >
            <option value="ADMIN">ADMIN</option>
            <option value="EDITOR">EDITOR</option>
            <option value="SUPPORT">SUPPORT</option>
          </select>
          <button
            type="submit"
            className="rounded-xl bg-gradient-to-r from-[#2677FF] to-[#8257FF] px-5 py-2.5 text-sm font-semibold text-white"
          >
            Send Invitation
          </button>
        </div>

        {inviteResult && (
          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-200">
            <p className="font-semibold">{inviteResult.message}</p>
            {inviteResult.token && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <code className="rounded bg-[#080D19] px-2.5 py-1 font-mono text-[11px] text-[#32D5F5]">
                  {inviteResult.token}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopyToken(inviteResult.token!)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-white"
                >
                  {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copied ? 'Copied' : 'Copy Token'}
                </button>
              </div>
            )}
          </div>
        )}
      </form>

      {/* Team Members Table */}
      <div className="rounded-3xl border border-white/10 bg-[#17243A] p-6">
        <h2 className="font-display text-base font-bold text-white">Team Members</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[#94A3B8]">
                <th className="py-3 pr-4">Administrator</th>
                <th className="py-3 pr-4">Role</th>
                <th className="py-3 pr-4">Status</th>
                <th className="py-3 pr-4">Last Login</th>
                <th className="py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {members.map((m) => {
                const isSelf = m._id === currentAdmin?.id;
                return (
                  <tr key={m._id}>
                    <td className="py-3.5 pr-4">
                      <p className="font-semibold text-white">
                        {m.name} {isSelf && <span className="text-[#32D5F5]">(You)</span>}
                      </p>
                      <p className="text-[#94A3B8]">{m.email}</p>
                    </td>
                    <td className="py-3.5 pr-4">
                      <select
                        disabled={isSelf}
                        value={m.role}
                        onChange={(e) =>
                          updateTeamMember(m._id, { role: e.target.value as AdminRole })
                            .then(load)
                            .catch((err) => setError(err instanceof Error ? err.message : 'Role update failed'))
                        }
                        className="rounded-lg border border-white/15 bg-[#080D19] px-2.5 py-1 text-xs text-white disabled:opacity-50"
                      >
                        <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                        <option value="ADMIN">ADMIN</option>
                        <option value="EDITOR">EDITOR</option>
                        <option value="SUPPORT">SUPPORT</option>
                      </select>
                    </td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase ${
                          m.isActive
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-rose-500/15 text-rose-300'
                        }`}
                      >
                        <Shield className="h-3 w-3" />
                        {m.isActive ? (m.isVerified ? 'Active' : 'Unverified') : 'Suspended'}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 text-[#94A3B8]">
                      {m.lastLogin ? new Date(m.lastLogin).toLocaleString() : 'Never'}
                    </td>
                    <td className="py-3.5 text-right">
                      {!isSelf && (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              updateTeamMember(m._id, { isActive: !m.isActive })
                                .then(load)
                                .catch((err) => setError(err instanceof Error ? err.message : 'Status update failed'))
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-white/15 px-2.5 py-1 text-xs text-white hover:bg-white/5"
                          >
                            {m.isActive ? (
                              <>
                                <UserX className="h-3.5 w-3.5 text-amber-300" />
                                Suspend
                              </>
                            ) : (
                              <>
                                <UserCheck className="h-3.5 w-3.5 text-emerald-300" />
                                Reactivate
                              </>
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              deleteTeamMember(m._id)
                                .then(load)
                                .catch((err) => setError(err instanceof Error ? err.message : 'Delete failed'))
                            }
                            className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-1.5 text-rose-300"
                            aria-label="Delete administrator"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invitations */}
      <div className="rounded-3xl border border-white/10 bg-[#17243A] p-6">
        <h2 className="font-display text-base font-bold text-white">Invitations Log</h2>
        <div className="mt-4 space-y-2.5 text-xs">
          {invitations.length === 0 ? (
            <p className="text-[#94A3B8]">No invitations created yet.</p>
          ) : (
            invitations.map((inv) => {
              const status = inv.usedAt
                ? 'Used'
                : inv.revokedAt
                  ? 'Revoked'
                  : new Date(inv.expiresAt) < new Date()
                    ? 'Expired'
                    : 'Pending';
              return (
                <div
                  key={inv._id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#080D19]/75 px-4 py-3"
                >
                  <div>
                    <span className="font-semibold text-white">{inv.email}</span>{' '}
                    <span className="font-mono text-[#32D5F5]">({inv.role})</span>
                    <p className="text-[11px] text-[#94A3B8]">
                      Expires: {new Date(inv.expiresAt).toLocaleString()} · Status: {status}
                    </p>
                  </div>
                  {status === 'Pending' && (
                    <button
                      type="button"
                      onClick={() =>
                        revokeInvitation(inv._id)
                          .then(load)
                          .catch((err) => setError(err instanceof Error ? err.message : 'Revoke failed'))
                      }
                      className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-300"
                    >
                      Revoke
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
