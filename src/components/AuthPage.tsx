import React, { useState } from 'react';
import { Building2, Check, Lock, MailCheck, User } from 'lucide-react';
import { sendEmailVerification } from 'firebase/auth';
import { useAuth } from '../context/AuthContext';
import { auth } from '../lib/firebase';
import { AccountType, AppRoute } from '../types/domain';

interface AuthPageProps {
  mode: 'login' | 'register';
  onNavigate: (route: AppRoute) => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ mode, onNavigate }) => {
  const {
    user,
    registry,
    signInWithGoogle,
    signInWithEmail,
    signUpWithEmail,
    lockAccountTrack,
    refreshAccountData,
    logout,
  } = useAuth();

  const [accountTrack, setAccountTrack] = useState<AccountType>('individual');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const formatAuthError = (err: unknown): string => {
    const raw = err instanceof Error ? err.message : String(err);
    if (raw.includes('auth/operation-not-allowed')) {
      return 'Email/Password sign-in is not enabled in Firebase Console yet. Please use "Continue with Google" below (or enable Email/Password under Firebase Console → Authentication → Sign-in method).';
    }
    if (raw.includes('auth/unauthorized-domain')) {
      const host = typeof window !== 'undefined' ? window.location.hostname : 'your domain';
      return `The domain "${host}" is not authorized in Firebase Console yet. Add "${host}" under Firebase Console → Authentication → Settings → Authorized domains.`;
    }
    if (raw.includes('auth/popup-closed-by-user')) {
      return 'Sign-in popup was closed before completing.';
    }
    if (raw.includes('auth/invalid-credential') || raw.includes('auth/wrong-password')) {
      return 'Invalid email or password.';
    }
    if (raw.includes('auth/email-already-in-use')) {
      return 'An account already exists with this email. Switch to Login.';
    }
    if (raw.includes('auth/weak-password')) {
      return 'Password must be at least 6 characters.';
    }
    return raw;
  };

  const handleGoogleAuth = async () => {
    setErrorMessage('');
    setStatusMessage('');
    setBusy(true);
    try {
      await signInWithGoogle(mode === 'register' ? accountTrack : undefined);
      onNavigate('dashboard');
    } catch (err) {
      setErrorMessage(formatAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setStatusMessage('');

    if (!email.trim() || !email.includes('@')) {
      setErrorMessage('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    setBusy(true);
    try {
      if (mode === 'login') {
        await signInWithEmail(email, password);
        onNavigate('dashboard');
      } else {
        await signUpWithEmail(email, password, accountTrack);
        setStatusMessage(
          'Account created. Check your inbox for the verification link, then click "I Verified My Email".'
        );
      }
    } catch (err) {
      setErrorMessage(formatAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  // Step B: User is signed in via Email/Password but email is not verified yet
  if (user && !user.emailVerified) {
    return (
      <div className="min-h-screen bg-[#F1E9D8] text-[#101010] pt-28 pb-20 px-5">
        <div className="max-w-lg mx-auto bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-8">
          <MailCheck className="w-8 h-8 text-[#BC382A] mb-3" />
          <h1 className="font-display text-3xl uppercase mb-2">VERIFY YOUR EMAIL ADDRESS</h1>
          <p className="text-sm text-[#252525] mb-6 leading-relaxed">
            For platform security, verified email status is required before writing profiles,
            applying to roles, or publishing events. We sent a verification link to{' '}
            <strong>{user.email}</strong>.
          </p>
          {statusMessage && (
            <p className="text-xs font-medium text-[#291713] bg-[#F1E9D8] p-3 rounded-xl mb-4">
              {statusMessage}
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setErrorMessage('');
                try {
                  await refreshAccountData();
                  if (auth.currentUser?.emailVerified) {
                    onNavigate('dashboard');
                  } else {
                    setStatusMessage(
                      'Email is not verified yet. Please click the verification link in your inbox, then click "I Verified My Email" again.'
                    );
                  }
                } catch (err) {
                  setErrorMessage(formatAuthError(err));
                } finally {
                  setBusy(false);
                }
              }}
              className="px-5 py-2.5 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A]"
            >
              I Verified My Email
            </button>
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                await sendEmailVerification(user);
                setStatusMessage('Verification email re-sent.');
              }}
              className="px-5 py-2.5 border border-[#101010] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#F1E9D8]"
            >
              Resend Link
            </button>
            <button
              type="button"
              onClick={logout}
              className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#BC382A]"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Step C: Signed in & verified, but hasn't chosen immutable account track yet
  if (user && !registry) {
    return (
      <div className="min-h-screen bg-[#F1E9D8] text-[#101010] pt-28 pb-20 px-5">
        <div className="max-w-2xl mx-auto bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-8">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#BC382A] mb-2">
            Final Step · Account Track Selection
          </p>
          <h1 className="font-display text-3xl sm:text-4xl uppercase mb-3">
            SELECT YOUR ACCOUNT TYPE
          </h1>
          <p className="text-sm text-[#252525] mb-6 leading-relaxed">
            Signed in as <strong>{user.email}</strong>. Choose how you will use EVENTBRIDGE.
            Account tracks are permanently bound for security so permissions remain isolated.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <button
              type="button"
              onClick={() => setAccountTrack('individual')}
              className={`p-5 rounded-xl border-2 text-left transition-colors ${
                accountTrack === 'individual'
                  ? 'border-[#101010] bg-[#F5A623]/20'
                  : 'border-[#291713]/15 hover:border-[#101010]/50'
              }`}
            >
              <User className="w-5 h-5 text-[#BC382A] mb-2" />
              <h2 className="font-display text-2xl uppercase">INDIVIDUAL</h2>
              <p className="text-xs text-[#252525] mt-1 leading-relaxed">
                Discover events, register as an attendee, build your talent profile, and apply for
                crew or speaker roles.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setAccountTrack('organization')}
              className={`p-5 rounded-xl border-2 text-left transition-colors ${
                accountTrack === 'organization'
                  ? 'border-[#101010] bg-[#F5A623]/20'
                  : 'border-[#291713]/15 hover:border-[#101010]/50'
              }`}
            >
              <Building2 className="w-5 h-5 text-[#BC382A] mb-2" />
              <h2 className="font-display text-2xl uppercase">ORGANIZATION</h2>
              <p className="text-xs text-[#252525] mt-1 leading-relaxed">
                Publish events, define custom roles, review applications, invite talent, and manage
                event teams.
              </p>
            </button>
          </div>

          {errorMessage && (
            <p className="text-xs font-semibold text-[#BC382A] mb-4">{errorMessage}</p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={busy}
              onClick={async () => {
                setBusy(true);
                setErrorMessage('');
                try {
                  await lockAccountTrack(accountTrack);
                  onNavigate('dashboard');
                } catch (err) {
                  setErrorMessage(formatAuthError(err));
                } finally {
                  setBusy(false);
                }
              }}
              className="px-7 py-3 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A] transition-colors"
            >
              {busy
                ? 'Setting Up Account...'
                : `Continue as ${accountTrack === 'individual' ? 'Individual' : 'Organization'}`}
            </button>
            <button
              type="button"
              onClick={logout}
              className="text-xs font-bold uppercase tracking-wider text-[#252525]/75 hover:text-[#BC382A]"
            >
              Switch Google Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Already signed in and tracked -> quick jump to dashboard
  if (user && registry) {
    return (
      <div className="min-h-screen bg-[#F1E9D8] text-[#101010] pt-28 pb-20 px-5">
        <div className="max-w-lg mx-auto bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-8 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-[#BC382A] mb-2">
            Signed In · {registry.accountType}
          </p>
          <h1 className="font-display text-3xl uppercase mb-3">{user.email}</h1>
          <div className="flex justify-center gap-3 mt-6">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="px-6 py-3 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A]"
            >
              Open Dashboard
            </button>
            <button
              type="button"
              onClick={logout}
              className="px-5 py-3 border border-[#101010] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#F1E9D8]"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F1E9D8] text-[#101010] pt-28 pb-20 px-5 sm:px-8">
      <div className="max-w-[980px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Track Overview Column */}
        <div className="lg:col-span-5 bg-[#101010] text-[#F1E9D8] rounded-2xl p-7 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#F5A623] mb-3">
              {mode === 'login' ? 'Welcome Back' : 'Get Started'}
            </p>
            <h1 className="font-display text-4xl uppercase text-[#FFFFFF] leading-tight mb-4">
              {mode === 'login' ? 'SIGN IN TO EVENTBRIDGE' : 'CHOOSE YOUR ACCOUNT TRACK'}
            </h1>
            <p className="text-sm text-[#F1E9D8]/80 leading-relaxed mb-6">
              Individual and Organization permissions are strictly isolated in Firestore security
              rules.
            </p>

            <div className="space-y-3 border-t border-[#F1E9D8]/12 pt-5">
              {accountTrack === 'individual' ? (
                <>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FFB52E]">
                    Individual Account Capabilities
                  </p>
                  {[
                    'Register for events as an attendee',
                    'Apply for event crew, speaker, or mentor roles',
                    'Showcase skills, college, portfolio, and GitHub',
                    'Control public visibility and receive invitations',
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-2.5 text-xs text-[#F1E9D8]/85">
                      <Check className="w-4 h-4 text-[#FFB52E] shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </>
              ) : (
                <>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#FFB52E]">
                    Organization Account Capabilities
                  </p>
                  {[
                    'Publish events with custom team roles & screening questions',
                    'Manage attendee registrations and role applications',
                    'Search public talent profiles and send direct invitations',
                    'Coordinate accepted members in event teams',
                  ].map((item) => (
                    <div key={item} className="flex items-start gap-2.5 text-xs text-[#F1E9D8]/85">
                      <Check className="w-4 h-4 text-[#FFB52E] shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </>
              )}
            </div>
          </div>

          <div className="pt-6 mt-6 border-t border-[#F1E9D8]/12 flex items-center gap-2 text-xs text-[#F1E9D8]/65">
            <Lock className="w-4 h-4 text-[#F5A623] shrink-0" />
            <span>Protected by Firebase Authentication & Security Rules</span>
          </div>
        </div>

        {/* Auth Form Column */}
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#291713]/20 rounded-2xl p-7 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="inline-flex p-1 bg-[#F1E9D8] rounded-xl">
              <button
                type="button"
                onClick={() => setAccountTrack('individual')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
                  accountTrack === 'individual'
                    ? 'bg-[#101010] text-[#FFB52E]'
                    : 'text-[#101010] hover:bg-[#FFFFFF]/60'
                }`}
              >
                <User className="w-3.5 h-3.5" />
                <span>Individual</span>
              </button>
              <button
                type="button"
                onClick={() => setAccountTrack('organization')}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors ${
                  accountTrack === 'organization'
                    ? 'bg-[#101010] text-[#FFB52E]'
                    : 'text-[#101010] hover:bg-[#FFFFFF]/60'
                }`}
              >
                <Building2 className="w-3.5 h-3.5" />
                <span>Organization</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => onNavigate(mode === 'login' ? 'register' : 'login')}
              className="text-xs font-bold uppercase tracking-wider text-[#BC382A] hover:underline"
            >
              {mode === 'login' ? 'Need an account?' : 'Already registered?'}
            </button>
          </div>

          {/* Primary Google Sign-In */}
          <button
            type="button"
            disabled={busy}
            onClick={handleGoogleAuth}
            className="w-full py-3.5 px-5 bg-[#F5A623] text-[#101010] border-2 border-[#101010] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#FFB52E] transition-colors mb-5"
          >
            {busy
              ? 'Connecting to Google...'
              : `Continue with Google (${accountTrack === 'individual' ? 'Individual' : 'Organization'})`}
          </button>

          <div className="flex items-center gap-3 my-4 text-xs text-[#252525]/60 uppercase tracking-wider">
            <div className="flex-1 h-px bg-[#291713]/15" />
            <span>Or with Email</span>
            <div className="flex-1 h-px bg-[#291713]/15" />
          </div>

          <form onSubmit={handleEmailSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-bold uppercase tracking-wider text-[#101010] mb-1.5"
              >
                Email Address
              </label>
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={
                  accountTrack === 'organization'
                    ? 'events@your-organization.org'
                    : 'you@example.com'
                }
                className="w-full px-4 py-3 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl focus:outline-none focus:border-[#101010]"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-bold uppercase tracking-wider text-[#101010] mb-1.5"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full px-4 py-3 text-sm bg-[#F1E9D8]/40 border border-[#291713]/20 rounded-xl focus:outline-none focus:border-[#101010]"
              />
            </div>

            {errorMessage && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-[#BC382A]/10 border border-[#BC382A]/40 text-xs font-medium text-[#BC382A]"
              >
                {errorMessage}
              </div>
            )}

            {statusMessage && (
              <div
                role="status"
                className="p-3.5 rounded-xl bg-[#F1E9D8] border border-[#291713]/30 text-xs font-medium text-[#291713]"
              >
                {statusMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="w-full py-3.5 bg-[#101010] text-[#F1E9D8] text-xs font-bold uppercase tracking-wider rounded-full hover:bg-[#BC382A] transition-colors"
            >
              {mode === 'login'
                ? `Sign In with Email`
                : `Create ${accountTrack === 'individual' ? 'Individual' : 'Organization'} Account`}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
