import { useState } from 'react';
import { Eye, EyeOff, X } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabaseClient';
import GoogleIcon from '@/components/GoogleIcon';

const inputStyle = {
  border: '1px solid rgba(27,67,50,0.15)',
  backgroundColor: 'white',
  color: '#1A1A1A',
};

function focusRing(e: React.FocusEvent<HTMLInputElement>) {
  e.target.style.borderColor = '#2D6A4F';
  e.target.style.boxShadow = '0 0 0 3px rgba(45,106,79,0.1)';
}
function blurRing(e: React.FocusEvent<HTMLInputElement>) {
  e.target.style.borderColor = 'rgba(27,67,50,0.15)';
  e.target.style.boxShadow = 'none';
}

// One combined screen: create an account (or continue with Google) and go
// straight to payment for the course, with no separate signup step in
// between. Only shown to logged-out visitors -- an already logged-in
// student's "Enroll now" click skips this and goes directly to checkout.
export default function EnrollModal({
  open,
  onClose,
  courseId,
  courseName,
  priceEur,
  onCheckoutUnavailable,
}: {
  open: boolean;
  onClose: () => void;
  courseId: string;
  courseName: string;
  priceEur: number;
  onCheckoutUnavailable: () => void;
}) {
  const { t } = useLanguage();
  const { signInWithGoogle } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [dob, setDob] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const goToCheckout = async (userId: string, userEmail: string) => {
    try {
      const { data, error: checkoutError } = await supabase.functions.invoke('create-checkout-session', {
        body: { courseId, courseName, priceEur, email: userEmail, userId },
      });
      if (checkoutError || !data?.url) throw new Error('checkout unavailable');
      window.location.href = data.url;
    } catch {
      onCheckoutUnavailable();
    }
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    // Remembered so that once the student is back from Google, we go
    // straight to Stripe checkout for this exact course instead of just
    // landing on a generic page. See AuthContext's pending-checkout handling.
    sessionStorage.setItem('fn_pending_checkout', JSON.stringify({ courseId, courseName, priceEur }));
    await signInWithGoogle('/portal');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName, whatsapp, date_of_birth: dob } },
    });

    if (signUpError) {
      setLoading(false);
      setError(
        signUpError.message.includes('already registered') || signUpError.message.includes('User already')
          ? t('signup.error.exists')
          : t('signup.error.generic')
      );
      return;
    }

    const userId = data.user?.id;
    if (userId) {
      await supabase.from('profiles').upsert({
        user_id: userId,
        full_name: fullName,
        whatsapp,
        date_of_birth: dob || null,
        email,
      });
    }

    if (!data.session || !userId) {
      // Only reachable if email confirmation is still required on the
      // Supabase project -- with it disabled (the intended setup) a
      // session comes back immediately and we go straight to checkout.
      setLoading(false);
      alert(t('signup.checkEmail'));
      onClose();
      return;
    }

    await goToCheckout(userId, email);
    setLoading(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(15,30,23,0.6)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-[460px] max-h-[90vh] overflow-y-auto rounded-2xl relative"
        style={{ backgroundColor: '#FDFBF7', padding: '2rem' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1 rounded-full transition-colors"
          style={{ color: '#6B5B4F' }}
        >
          <X size={20} />
        </button>

        <div className="text-center mb-6">
          <h2 className="font-display font-semibold" style={{ fontSize: 'clamp(1.2rem, 2.5vw, 1.5rem)', color: '#1A1A1A' }}>
            {t('enroll.title')}
          </h2>
          <p className="text-sm mt-1" style={{ color: '#6B5B4F' }}>{courseName} — €{priceEur}</p>
        </div>

        {error && (
          <div className="text-center text-sm rounded-xl px-4 py-3 mb-5 font-semibold" style={{ backgroundColor: 'rgba(208,0,0,0.08)', color: '#D00000' }}>
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogle}
          disabled={googleLoading}
          className="w-full inline-flex items-center justify-center gap-3 px-5 py-3 rounded-lg text-sm font-semibold transition-all duration-300 mb-5"
          style={{ border: '1px solid rgba(27,67,50,0.2)', backgroundColor: 'white', color: '#1A1A1A' }}
        >
          <GoogleIcon size={18} />
          {googleLoading ? '...' : t('enroll.googleAndPay')}
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="flex-1 h-px" style={{ backgroundColor: 'rgba(27,67,50,0.15)' }} />
          <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#6B5B4F' }}>{t('connection.or')}</span>
          <div className="flex-1 h-px" style={{ backgroundColor: 'rgba(27,67,50,0.15)' }} />
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-semibold tracking-[0.1em] uppercase mb-1.5" style={{ color: '#1A1A1A' }}>
              {t('signup.fullname')}
            </label>
            <input
              required
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-lg text-sm transition-all duration-300 focus:outline-none"
              style={inputStyle}
              onFocus={focusRing}
              onBlur={blurRing}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-[0.1em] uppercase mb-1.5" style={{ color: '#1A1A1A' }}>
              {t('connection.email')}
            </label>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@example.com"
              className="w-full px-4 py-2.5 rounded-lg text-sm transition-all duration-300 focus:outline-none"
              style={inputStyle}
              onFocus={focusRing}
              onBlur={blurRing}
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold tracking-[0.1em] uppercase mb-1.5" style={{ color: '#1A1A1A' }}>
                {t('signup.whatsapp')}
              </label>
              <input
                required
                type="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="+33 6 12 34 56 78"
                className="w-full px-4 py-2.5 rounded-lg text-sm transition-all duration-300 focus:outline-none"
                style={inputStyle}
                onFocus={focusRing}
                onBlur={blurRing}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold tracking-[0.1em] uppercase mb-1.5" style={{ color: '#1A1A1A' }}>
                {t('signup.dob')}
              </label>
              <input
                required
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full px-4 py-2.5 rounded-lg text-sm transition-all duration-300 focus:outline-none"
                style={inputStyle}
                onFocus={focusRing}
                onBlur={blurRing}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold tracking-[0.1em] uppercase mb-1.5" style={{ color: '#1A1A1A' }}>
              {t('connection.password')}
            </label>
            <div className="relative">
              <input
                required
                minLength={6}
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 pr-12 rounded-lg text-sm transition-all duration-300 focus:outline-none"
                style={inputStyle}
                onFocus={focusRing}
                onBlur={blurRing}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 transition-colors"
                style={{ color: '#6B5B4F' }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full mt-2">
            {loading ? '...' : `${t('enroll.submit')} — €${priceEur}`}
          </button>
        </form>
      </div>
    </div>
  );
}
