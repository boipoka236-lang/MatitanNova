import { useEffect, useState, type FormEvent } from 'react';
import { KeyRound, LogOut, ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  changeAdminPassword,
  disableAdminMfa,
  fetchSecurityOverview,
  logoutAllAdminSessions,
  setupAdminMfa,
  updateTeamMember,
  verifyAdminMfa,
  type SecurityOverviewResponse,
} from '../../lib/api';
import { useAuth } from '../../context/AuthContext';

export function AdminSecurityPage() {
  const { refreshSession } = useAuth();
  const [data, setData] = useState<SecurityOverviewResponse | null>(null);
  const [pwForm, setPwForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [mfaSetup, setMfaSetup] = useState<{ secret: string; otpauthUri: string } | null>(null);
  const [mfaCode, setMfaCode] = useState('');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const load = () => {
    fetchSecurityOverview()
      .then(setData)
      .catch((e) => setError(e.message));
  };

  useEffect(load, []);

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      const res = await changeAdminPassword(pwForm);
      setNotice(res.message);
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Password change failed.');
    }
  };

  const handleSetupMfa = async () => {
    setError('');
    try {
      const res = await setupAdminMfa();
      setMfaSetup({ secret: res.secret, otpauthUri: res.otpauthUri });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'MFA setup failed.');
    }
  };

  const handleVerifyMfa = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const res = await verifyAdminMfa(mfaCode);
      setNotice(res.message);
      setMfaSetup(null);
      setMfaCode('');
      await refreshSession();
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'MFA verification failed.');
    }
  };

  const handleDisableMfa = async () => {
    setError('');
    try {
      const res = await disableAdminMfa();
      setNotice(res.message);
      await refreshSession();
      load();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to disable MFA.');
    }
  };

  const handleLogoutAll = async () => {
    await logoutAllAdminSessions();
    window.location.href = '/admin/login';
  };

  if (!data) return <p className="text-sm text-[#94A3B8]">Loading Security Center...</p>;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">Security Center</h1>
          <p className="mt-1 text-sm text-[#94A3B8]">
            Monitor active sessions, login history, failed attempts, MFA, and immutable audit logs.
          </p>
        </div>
        <button
          type="button"
          onClick={handleLogoutAll}
          className="inline-flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-2.5 text-xs font-semibold text-rose-300"
        >
          <LogOut className="h-4 w-4" />
          Logout From All Sessions
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs text-rose-200">
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-200">
          {notice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Password Change */}
        <form
          onSubmit={handlePasswordChange}
          className="space-y-3.5 rounded-3xl border border-white/10 bg-[#17243A] p-6 text-sm"
        >
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-white">
            <KeyRound className="h-4 w-4 text-[#32D5F5]" />
            Change Password
          </h2>
          <input
            type="password"
            required
            placeholder="Current Password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#080D19] px-3.5 py-2.5 text-white"
          />
          <input
            type="password"
            required
            placeholder="New Password (10+ chars)"
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#080D19] px-3.5 py-2.5 text-white"
          />
          <input
            type="password"
            required
            placeholder="Confirm New Password"
            value={pwForm.confirmPassword}
            onChange={(e) => setPwForm({ ...pwForm, confirmPassword: e.target.value })}
            className="w-full rounded-xl border border-white/15 bg-[#080D19] px-3.5 py-2.5 text-white"
          />
          <button
            type="submit"
            className="rounded-xl bg-[#2677FF] px-5 py-2.5 text-xs font-semibold text-white"
          >
            Update Password
          </button>
        </form>

        {/* MFA Settings */}
        <div className="rounded-3xl border border-white/10 bg-[#17243A] p-6">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-white">
            <ShieldCheck className="h-4 w-4 text-[#32D5F5]" />
            Two-Factor Authentication (TOTP MFA)
          </h2>
          <p className="mt-2 text-xs text-[#94A3B8]">
            Status:{' '}
            <strong className={data.mfaEnabled ? 'text-emerald-300' : 'text-amber-300'}>
              {data.mfaEnabled ? 'Enabled' : 'Disabled'}
            </strong>
          </p>

          {!data.mfaEnabled && !mfaSetup && (
            <button
              type="button"
              onClick={handleSetupMfa}
              className="mt-4 rounded-xl bg-gradient-to-r from-[#2677FF] to-[#8257FF] px-4 py-2.5 text-xs font-semibold text-white"
            >
              Setup Authenticator App
            </button>
          )}

          {mfaSetup && (
            <form onSubmit={handleVerifyMfa} className="mt-4 space-y-3 text-xs">
              <div className="rounded-xl border border-white/10 bg-[#080D19] p-3">
                <p className="text-[#94A3B8]">Manual Secret Key (Google Authenticator / Authy):</p>
                <code className="mt-1 block break-all font-mono text-[#32D5F5]">
                  {mfaSetup.secret}
                </code>
              </div>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                placeholder="Enter 6-digit verification code"
                value={mfaCode}
                onChange={(e) => setMfaCode(e.target.value)}
                className="w-full rounded-xl border border-white/15 bg-[#080D19] px-3.5 py-2.5 font-mono text-white"
              />
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-4 py-2 font-semibold text-white"
              >
                Verify &amp; Enable MFA
              </button>
            </form>
          )}

          {data.mfaEnabled && (
            <button
              type="button"
              onClick={handleDisableMfa}
              className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-300"
            >
              Disable MFA
            </button>
          )}
        </div>
      </div>

      {/* Active Sessions & Failed Logins */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-white/10 bg-[#17243A] p-6">
          <h2 className="font-display text-base font-bold text-white">
            Active Sessions ({data.activeSessions.length})
          </h2>
          <div className="mt-4 space-y-2.5 text-xs">
            {data.activeSessions.map((s) => (
              <div
                key={s.id}
                className="rounded-xl border border-white/10 bg-[#080D19] p-3 text-[#94A3B8]"
              >
                <p className="truncate font-medium text-white">{s.userAgent}</p>
                <p>
                  IP Hash: <span className="font-mono">{s.ipHash}</span> · Expires:{' '}
                  {new Date(s.expiresAt).toLocaleDateString()}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#17243A] p-6">
          <h2 className="flex items-center gap-2 font-display text-base font-bold text-white">
            <ShieldAlert className="h-4 w-4 text-amber-300" />
            Failed Login Monitor
          </h2>
          <div className="mt-4 space-y-2.5 text-xs">
            {data.failedLoginEvents.length === 0 ? (
              <p className="text-[#94A3B8]">No failed login events recorded.</p>
            ) : (
              data.failedLoginEvents.slice(0, 8).map((ev, i) => (
                <div
                  key={`${ev.timestamp}-${i}`}
                  className="rounded-xl border border-rose-500/20 bg-[#080D19] p-3"
                >
                  <p className="font-semibold text-rose-300">
                    {ev.adminEmail} — {ev.reason}
                  </p>
                  <p className="text-[11px] text-[#94A3B8]">
                    {new Date(ev.timestamp).toLocaleString()} · IP Hash: {ev.ipHash}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Admin Accounts Suspension Quick View */}
      <div className="rounded-3xl border border-white/10 bg-[#17243A] p-6">
        <h2 className="font-display text-base font-bold text-white">
          Administrator Account Security Status
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[#94A3B8]">
                <th className="py-2 pr-4">Account</th>
                <th className="py-2 pr-4">Role</th>
                <th className="py-2 pr-4">MFA</th>
                <th className="py-2 pr-4">Sessions</th>
                <th className="py-2 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {data.adminAccounts.map((acc) => (
                <tr key={acc.id}>
                  <td className="py-3 pr-4">
                    <span className="font-semibold text-white">{acc.name}</span>
                    <span className="block text-[#94A3B8]">{acc.email}</span>
                  </td>
                  <td className="py-3 pr-4 font-mono text-[#32D5F5]">{acc.role}</td>
                  <td className="py-3 pr-4">{acc.mfaEnabled ? 'On' : 'Off'}</td>
                  <td className="py-3 pr-4">{acc.activeSessionCount}</td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        updateTeamMember(acc.id, { isActive: !acc.isActive })
                          .then(load)
                          .catch((err) => setError(err instanceof Error ? err.message : 'Update failed.'))
                      }
                      className={`rounded-lg px-3 py-1 text-[11px] font-semibold ${
                        acc.isActive
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-rose-500/15 text-rose-300'
                      }`}
                    >
                      {acc.isActive ? 'Active' : 'Suspended'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Logs */}
      <div className="rounded-3xl border border-white/10 bg-[#17243A] p-6">
        <h2 className="font-display text-base font-bold text-white">Audit Logs</h2>
        <div className="mt-4 max-h-96 overflow-y-auto space-y-2 text-xs">
          {data.auditLogs.map((log) => (
            <div
              key={log._id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#080D19] px-4 py-2.5"
            >
              <div>
                <span className="font-mono font-semibold text-[#32D5F5]">{log.action}</span>{' '}
                <span className="text-white">({log.resource})</span> ·{' '}
                <span className="text-[#94A3B8]">{log.adminEmail}</span>
              </div>
              <span className="text-[11px] text-slate-500">
                {new Date(log.timestamp).toLocaleString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
