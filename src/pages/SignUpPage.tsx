import { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { motion } from 'framer-motion';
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

export default function SignUpPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const { signInWithGoogle } = useAuth();
  const [searchParams] = useSearchParams();
  // Where to send the student once their account exists -- e.g. straight
  // back to the course they were about to buy, or the dashboard by default.
  const next = searchParams.get('next') || '/portal';

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [dob, setDob] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [googleLoading, setGoogleLoading] = useState(false);

  const handleGoogle = async () => {
    setGoogleLoading(true);
    await signInWithGoogle(next);
    // Browser redirects away to Google -- nothing more to do here.
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, whatsapp, date_of_birth: dob },
      },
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

    setLoading(false);

    // If email confirmations are enabled on the Supabase project, there
    // won't be a session yet -- ask the student to check their inbox
    // instead of redirecting into a page that needs a session.
    if (!data.session) {
      setError('');
      alert(t('signup.checkEmail'));
      navigate('/connection');
      return;
    }

    navigate(next);
  };

  return (
    <main>
      <section className="section-dark" style={{ paddingTop: 'calc(72px + 4rem)', paddingBottom: '4rem' }}>
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 text-center">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <p className="text-xs font-semibold tracking-[0.15em] uppercase mb-4" style={{ color: 'rgba(255,255,255,0.7)' }}>
              {t('nav.connection')}
            </p>
            <h1 className="font-display font-semibold" style={{ fontSize: 'clamp(1.75rem, 3.5vw, 3rem)', letterSpacing: '-0.01em' }}>
              {t('signup.title')}
            </h1>
          </motion.div>
        </div>
      </section>

      <section className="section-light" style={{ padding: 'clamp(4rem, 8vw, 8rem) 0' }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-[480px] mx-auto px-4 sm:px-6"
        >
          <div className="card-light">
            <div className="text-center mb-6">
              <img src="logo.jpg" alt="FN Formation" className="h-16 w-auto rounded-md mx-auto mb-4" />
              <h2 className="font-display font-semibold" style={{ fontSize: 'clamp(1.25rem, 2.5vw, 1.75rem)', color: '#1A1A1A' }}>
                {t('signup.welcome')}
              </h2>
              <p className="text-sm mt-1" style={{ color: '#6B5B4F' }}>{t('signup.subtitle')}</p>
            </div>

            {error && (
              <div className="text-center text-sm rounded-xl px-4 py-3 mb-6 font-semibold" style={{ backgroundColor: 'rgba(208,0,0,0.08)', color: '#D00000' }}>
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
              {googleLoading ? '...' : t('signup.google')}
            </button>

            <div className="flex items-center gap-3 mb-5">
              <div className="flex-1 h-px" style={{ backgroundColor: 'rgba(27,67,50,0.15)' }} />
              <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: '#6B5B4F' }}>{t('connection.or')}</span>
              <div className="flex-1 h-px" style={{ backgroundColor: 'rgba(27,67,50,0.15)' }} />
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-5">
              <div>
                <label className="block text-xs font-semibold tracking-[0.15em] uppercase mb-2" style={{ color: '#1A1A1A' }}>
                  {t('signup.fullname')}
                </label>
                <input
                  required
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg text-sm transition-all duration-300 focus:outline-none"
                  style={inputStyle}
                  onFocus={focusRing}
                  onBlur={blurRing}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold tracking-[0.15em] uppercase mb-2" style={{ color: '#1A1A1A' }}>
                  {t('connection.email')}
                </label>
                <input
                  required
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="email@example.com"
                  className="w-full px-4 py-3 rounded-lg text-sm transition-all duration-300 focus:outline-none"
                  style={inputStyle}
                  onFocus={focusRing}
                  onBlur={blurRing}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold tracking-[0.15em] uppercase mb-2" style={{ color: '#1A1A1A' }}>
                  {t('signup.whatsapp')}
                </label>
                <input
                  required
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="+33 6 12 34 56 78"
                  className="w-full px-4 py-3 rounded-lg text-sm transition-all duration-300 focus:outline-none"
                  style={inputStyle}
                  onFocus={focusRing}
                  onBlur={blurRing}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold tracking-[0.15em] uppercase mb-2" style={{ color: '#1A1A1A' }}>
                  {t('signup.dob')}
                </label>
                <input
                  required
                  type="date"
                  value={dob}
                  onChange={(e) => setDob(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg text-sm transition-all duration-300 focus:outline-none"
                  style={inputStyle}
                  onFocus={focusRing}
                  onBlur={blurRing}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold tracking-[0.15em] uppercase mb-2" style={{ color: '#1A1A1A' }}>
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
                    className="w-full px-4 py-3 pr-12 rounded-lg text-sm transition-all duration-300 focus:outline-none"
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
                {loading ? '...' : t('signup.submit')}
              </button>
            </form>

            <div className="text-center text-sm mt-6">
              <span style={{ color: '#6B5B4F' }}>{t('signup.haveAccount')} </span>
              <Link to="/connection" className="font-semibold transition-colors hover:opacity-80" style={{ color: '#2D6A4F' }}>
                {t('connection.login')}
              </Link>
            </div>
          </div>
        </motion.div>
      </section>
    </main>
  );
}
