import { useEffect, useState } from 'react';
import {
  Lock, LogOut, LayoutDashboard, GraduationCap, Bookmark, HelpCircle,
  CreditCard, User as UserIcon, ListChecks, PlayCircle, ChevronRight, Bell,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabaseClient';
import { courses, getFlatLessons, getCourseBySlug } from '@/data/courses';
import { fetchMyPurchases, fetchCompletedLessonIds, type PurchaseRecord } from '@/lib/learning';

type Tab = 'dashboard' | 'courses' | 'saved' | 'quizzes' | 'billing' | 'profile' | 'help';

export default function PortalPage() {
  const { t, lang } = useLanguage();
  const navigate = useNavigate();
  const { user, profile, loading, signOut, refreshProfile } = useAuth();
  const isLoggedIn = !!user;

  const [tab, setTab] = useState<Tab>('dashboard');
  const [purchases, setPurchases] = useState<PurchaseRecord[]>([]);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [dataLoading, setDataLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn) return;
    (async () => {
      setDataLoading(true);
      const [p, c] = await Promise.all([fetchMyPurchases(), fetchCompletedLessonIds()]);
      setPurchases(p);
      setCompletedIds(c);
      setDataLoading(false);
    })();
  }, [isLoggedIn]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/connection');
  };

  if (loading) {
    return (
      <main>
        <section className="section-light" style={{ paddingTop: 'calc(72px + 6rem)', paddingBottom: '6rem' }}>
          <p className="text-center" style={{ color: '#6B5B4F' }}>...</p>
        </section>
      </main>
    );
  }

  if (!isLoggedIn) {
    return (
      <main>
        <section className="section-dark" style={{ paddingTop: 'calc(72px + 4rem)', paddingBottom: '4rem' }}>
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 text-center">
            <p className="text-xs font-semibold tracking-[0.15em] uppercase mb-4" style={{ color: 'rgba(255,255,255,0.7)' }}>
              {t('nav.portal')}
            </p>
            <h1 className="font-display font-semibold mb-4" style={{ fontSize: 'clamp(1.75rem, 3.5vw, 3rem)', letterSpacing: '-0.01em' }}>
              {t('portal.title')}
            </h1>
          </div>
        </section>
        <section className="section-light" style={{ padding: 'clamp(4rem, 8vw, 8rem) 0' }}>
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="card-light max-w-[500px] mx-auto text-center py-16"
            >
              <Lock size={56} className="mx-auto mb-6" style={{ color: '#2D6A4F' }} />
              <h2 className="font-display font-semibold mb-3" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.5rem)', color: '#1A1A1A' }}>
                {t('portal.login.title')}
              </h2>
              <p className="text-sm mb-8" style={{ color: '#6B5B4F' }}>{t('portal.login.desc')}</p>
              <Link to="/connection" className="btn-primary">{t('portal.login.btn')}</Link>
            </motion.div>
          </div>
        </section>
      </main>
    );
  }

  // Purchased courses, enriched with real per-lesson progress computed
  // from the flattened weekly curriculum + completed lesson ids.
  const myCourses = purchases
    .map((p) => {
      const course = courses.find((c) => c.id === p.course_id) ?? getCourseBySlug(p.course_id);
      if (!course) return null;
      const lessons = getFlatLessons(course, lang).filter((l) => l.type === 'video');
      const done = lessons.filter((l) => completedIds.has(l.id)).length;
      const pct = lessons.length ? Math.round((done / lessons.length) * 100) : 0;
      return { purchase: p, course, done, total: lessons.length, pct };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null);

  const completedCourses = myCourses.filter((c) => c.pct === 100).length;
  const runningCourses = myCourses.filter((c) => c.pct < 100).length;
  const categoryCount = new Set(courses.map((c) => c.level)).size;

  const sidebarItems: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: t('dashboard.sidebar.dashboard'), icon: LayoutDashboard },
    { id: 'courses', label: t('dashboard.sidebar.mycourses'), icon: GraduationCap },
    { id: 'saved', label: t('dashboard.sidebar.saved'), icon: Bookmark },
    { id: 'quizzes', label: t('dashboard.sidebar.quizzes'), icon: ListChecks },
    { id: 'billing', label: t('dashboard.sidebar.billing'), icon: CreditCard },
    { id: 'profile', label: t('dashboard.sidebar.profile'), icon: UserIcon },
    { id: 'help', label: t('dashboard.sidebar.help'), icon: HelpCircle },
  ];

  const displayName = profile?.full_name || user?.email?.split('@')[0] || '';

  return (
    <main>
      <section className="section-dark" style={{ paddingTop: 'calc(72px + 2.5rem)', paddingBottom: '2.5rem' }}>
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          <p className="text-xs font-semibold tracking-[0.15em] uppercase mb-2" style={{ color: 'rgba(255,255,255,0.7)' }}>
            {t('nav.portal')}
          </p>
          <h1 className="font-display font-semibold" style={{ fontSize: 'clamp(1.5rem, 3vw, 2.25rem)', letterSpacing: '-0.01em' }}>
            {t('portal.welcome')} {displayName}
          </h1>
        </div>
      </section>

      <section className="section-light" style={{ padding: 'clamp(2.5rem, 5vw, 4rem) 0 6rem' }}>
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-8 items-start">
          {/* Sidebar */}
          <aside className="card-light !p-4 lg:sticky" style={{ top: '100px' }}>
            <div className="flex items-center gap-3 px-2 py-3 mb-2" style={{ borderBottom: '1px solid rgba(27,67,50,0.1)' }}>
              <div
                className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 font-display font-semibold"
                style={{ backgroundColor: '#1B4332', color: 'white', fontSize: '1.1rem' }}
              >
                {displayName.charAt(0).toUpperCase() || '?'}
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate" style={{ color: '#1A1A1A' }}>{displayName}</p>
                <p className="text-xs truncate" style={{ color: '#6B5B4F' }}>{user?.email}</p>
              </div>
            </div>

            <nav className="flex flex-col gap-1">
              {sidebarItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setTab(item.id)}
                  className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 text-left"
                  style={{
                    backgroundColor: tab === item.id ? 'rgba(27,67,50,0.08)' : 'transparent',
                    color: tab === item.id ? '#1B4332' : '#6B5B4F',
                  }}
                >
                  <item.icon size={17} />
                  {item.label}
                </button>
              ))}
              <button
                onClick={handleSignOut}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-opacity hover:opacity-80 mt-2"
                style={{ color: '#D00000', borderTop: '1px solid rgba(27,67,50,0.1)' }}
              >
                <LogOut size={17} />
                {t('dashboard.sidebar.logout')}
              </button>
            </nav>
          </aside>

          {/* Main content */}
          <div>
            {tab === 'dashboard' && (
              <DashboardTab
                myCourses={myCourses}
                completedCourses={completedCourses}
                runningCourses={runningCourses}
                categoryCount={categoryCount}
                loading={dataLoading}
                lang={lang}
                t={t}
              />
            )}
            {tab === 'courses' && <MyCoursesTab myCourses={myCourses} loading={dataLoading} t={t} />}
            {tab === 'saved' && <EmptyState icon={Bookmark} title={t('dashboard.saved.title')} desc={t('dashboard.saved.empty')} />}
            {tab === 'quizzes' && <QuizzesTab myCourses={myCourses} t={t} />}
            {tab === 'billing' && <BillingTab purchases={purchases} t={t} />}
            {tab === 'profile' && <ProfileTab user={user} profile={profile} refreshProfile={refreshProfile} t={t} />}
            {tab === 'help' && <HelpTab t={t} />}
          </div>
        </div>
      </section>
    </main>
  );
}

// ---------- Dashboard tab ----------
function DashboardTab({ myCourses, completedCourses, runningCourses, categoryCount, loading, lang, t }: any) {
  const stats = [
    { label: t('dashboard.stats.total'), value: myCourses.length },
    { label: t('dashboard.stats.completed'), value: completedCourses },
    { label: t('dashboard.stats.running'), value: runningCourses },
    { label: t('dashboard.stats.categories'), value: categoryCount },
  ];

  return (
    <div className="flex flex-col gap-8">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="card-light !p-5 text-center">
            <p className="font-display font-bold mb-1" style={{ fontSize: '2rem', color: '#D00000' }}>{s.value}</p>
            <p className="text-xs font-medium" style={{ color: '#6B5B4F' }}>{s.label}</p>
          </div>
        ))}
      </div>

      <div>
        <h2 className="font-display font-semibold mb-4" style={{ fontSize: 'clamp(1.25rem, 2.5vw, 1.6rem)', color: '#1A1A1A' }}>
          {t('dashboard.continue.title')}
        </h2>
        {loading ? (
          <p className="text-sm" style={{ color: '#6B5B4F' }}>...</p>
        ) : myCourses.length === 0 ? (
          <EmptyState icon={GraduationCap} title={t('dashboard.continue.title')} desc={t('dashboard.continue.empty')} ctaLabel={t('dashboard.continue.cta')} ctaTo="/courses" />
        ) : (
          <div className="flex flex-col gap-4">
            {myCourses.map(({ course, done, total, pct }: any) => (
              <ContinueCard key={course.id} course={course} done={done} total={total} pct={pct} lang={lang} t={t} />
            ))}
          </div>
        )}
      </div>

      <div>
        <h2 className="font-display font-semibold mb-4 flex items-center gap-2" style={{ fontSize: 'clamp(1.1rem, 2vw, 1.4rem)', color: '#1A1A1A' }}>
          <Bell size={18} />
          {t('dashboard.notifications.title')}
        </h2>
        <div className="card-light text-center py-10">
          <p className="text-sm" style={{ color: '#6B5B4F' }}>{t('dashboard.notifications.empty')}</p>
        </div>
      </div>
    </div>
  );
}

function ContinueCard({ course, done, total, pct, lang, t }: any) {
  const courseName = t(`${course.key}.title`);
  return (
    <Link
      to={`/portal/learn/${course.slug}`}
      className="card-light !p-4 flex flex-col sm:flex-row items-center gap-4 group"
    >
      <img src={course.image} alt={courseName} className="w-full sm:w-32 rounded-xl object-cover flex-shrink-0" style={{ aspectRatio: '16/10' }} />
      <div className="flex-1 w-full">
        <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold mb-1.5" style={{ backgroundColor: 'rgba(208,0,0,0.1)', color: '#D00000' }}>
          {course.level}
        </span>
        <h3 className="text-sm font-bold mb-2" style={{ color: '#1A1A1A' }}>{courseName}</h3>
        <div className="flex items-center gap-3">
          <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(27,67,50,0.1)' }}>
            <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: '#1B4332' }} />
          </div>
          <span className="text-xs font-semibold flex-shrink-0" style={{ color: '#6B5B4F' }}>{pct}%</span>
        </div>
        <p className="text-xs mt-1.5" style={{ color: '#6B5B4F' }}>{done} / {total} {lang === 'bn' ? 'লেসন সম্পন্ন' : 'leçons terminées'}</p>
      </div>
      <span
        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold flex-shrink-0 transition-colors"
        style={{ backgroundColor: '#1B4332', color: 'white' }}
      >
        <PlayCircle size={14} />
        {t('dashboard.continue.resume')}
      </span>
    </Link>
  );
}

// ---------- My Courses tab ----------
function MyCoursesTab({ myCourses, loading, t }: any) {
  if (loading) return <p className="text-sm" style={{ color: '#6B5B4F' }}>...</p>;
  if (myCourses.length === 0) {
    return <EmptyState icon={GraduationCap} title={t('dashboard.sidebar.mycourses')} desc={t('dashboard.continue.empty')} ctaLabel={t('dashboard.continue.cta')} ctaTo="/courses" />;
  }
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
      {myCourses.map(({ course, done, total, pct }: any) => {
        const courseName = t(`${course.key}.title`);
        return (
          <Link key={course.id} to={`/portal/learn/${course.slug}`} className="card-light overflow-hidden group">
            <div className="relative -mx-8 -mt-8 mb-4 overflow-hidden" style={{ aspectRatio: '16/10' }}>
              <img src={course.image} alt={courseName} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold mb-2" style={{ backgroundColor: 'rgba(208,0,0,0.1)', color: '#D00000' }}>
              {course.level}
            </span>
            <h3 className="text-sm font-bold mb-3" style={{ color: '#1A1A1A' }}>{courseName}</h3>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(27,67,50,0.1)' }}>
                <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: '#1B4332' }} />
              </div>
              <span className="text-xs font-semibold" style={{ color: '#6B5B4F' }}>{pct}%</span>
            </div>
            <p className="text-xs mt-1.5" style={{ color: '#6B5B4F' }}>{done} / {total}</p>
          </Link>
        );
      })}
    </div>
  );
}

// ---------- Quizzes tab (weekly assignments from purchased courses) ----------
function QuizzesTab({ myCourses, t }: any) {
  if (myCourses.length === 0) {
    return <EmptyState icon={ListChecks} title={t('dashboard.sidebar.quizzes')} desc={t('dashboard.continue.empty')} ctaLabel={t('dashboard.continue.cta')} ctaTo="/courses" />;
  }
  return (
    <div className="flex flex-col gap-6">
      {myCourses.map(({ course }: any) => {
        const courseName = t(`${course.key}.title`);
        return (
          <div key={course.id}>
            <h3 className="text-sm font-bold mb-3" style={{ color: '#1A1A1A' }}>{courseName}</h3>
            <div className="flex flex-col gap-2">
              {course.weeks.bn.map((w: any) => (
                <Link
                  key={w.week}
                  to={`/portal/learn/${course.slug}?lesson=${course.id}-w${w.week}-assignment`}
                  className="card-light !p-4 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ListChecks size={16} style={{ color: '#2D6A4F', flexShrink: 0 }} />
                    <span className="text-sm font-medium truncate" style={{ color: '#1A1A1A' }}>
                      {t('dashboard.quizzes.week')} {w.week} — {w.title}
                    </span>
                  </div>
                  <ChevronRight size={16} style={{ color: '#6B5B4F', flexShrink: 0 }} />
                </Link>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---------- Billing tab ----------
function BillingTab({ purchases, t }: { purchases: PurchaseRecord[]; t: (k: string) => string }) {
  if (purchases.length === 0) {
    return <EmptyState icon={CreditCard} title={t('dashboard.billing.title')} desc={t('dashboard.billing.empty')} />;
  }
  return (
    <div className="card-light !p-0 overflow-hidden">
      <table className="w-full text-sm">
        <thead>
          <tr style={{ backgroundColor: 'rgba(27,67,50,0.05)' }}>
            <th className="text-left px-5 py-3 font-semibold" style={{ color: '#1A1A1A' }}>{t('dashboard.billing.course')}</th>
            <th className="text-left px-5 py-3 font-semibold" style={{ color: '#1A1A1A' }}>{t('dashboard.billing.date')}</th>
            <th className="text-left px-5 py-3 font-semibold" style={{ color: '#1A1A1A' }}>{t('dashboard.billing.status')}</th>
          </tr>
        </thead>
        <tbody>
          {purchases.map((p) => (
            <tr key={p.id} style={{ borderTop: '1px solid rgba(27,67,50,0.08)' }}>
              <td className="px-5 py-3" style={{ color: '#1A1A1A' }}>{p.course_name}</td>
              <td className="px-5 py-3" style={{ color: '#6B5B4F' }}>{new Date(p.created_at).toLocaleDateString()}</td>
              <td className="px-5 py-3">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold" style={{ backgroundColor: 'rgba(45,106,79,0.12)', color: '#2D6A4F' }}>
                  {p.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---------- Profile tab ----------
function ProfileTab({ user, profile, refreshProfile, t }: any) {
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [whatsapp, setWhatsapp] = useState(profile?.whatsapp || '');
  const [dob, setDob] = useState(profile?.date_of_birth || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    await supabase.from('profiles').upsert({
      user_id: user.id,
      full_name: fullName,
      whatsapp,
      date_of_birth: dob || null,
      email: user.email,
    });
    await refreshProfile();
    setSaving(false);
    setSaved(true);
  };

  return (
    <div className="card-light max-w-[520px]">
      <h2 className="font-display font-semibold mb-6" style={{ fontSize: '1.4rem', color: '#1A1A1A' }}>{t('dashboard.profile.title')}</h2>
      <form onSubmit={handleSave} className="flex flex-col gap-5">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#1A1A1A' }}>{t('dashboard.profile.fullname')}</label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg text-sm border outline-none"
            style={{ borderColor: 'rgba(27,67,50,0.15)', backgroundColor: 'white', color: '#1A1A1A' }}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#1A1A1A' }}>{t('dashboard.profile.email')}</label>
          <input disabled type="email" value={user?.email || ''} className="w-full px-4 py-2.5 rounded-lg text-sm border" style={{ borderColor: 'rgba(27,67,50,0.15)', backgroundColor: '#F0EBE2', color: '#6B5B4F' }} />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#1A1A1A' }}>{t('dashboard.profile.whatsapp')}</label>
          <input
            type="tel"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg text-sm border outline-none"
            style={{ borderColor: 'rgba(27,67,50,0.15)', backgroundColor: 'white', color: '#1A1A1A' }}
          />
        </div>
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: '#1A1A1A' }}>{t('dashboard.profile.dob')}</label>
          <input
            type="date"
            value={dob || ''}
            onChange={(e) => setDob(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg text-sm border outline-none"
            style={{ borderColor: 'rgba(27,67,50,0.15)', backgroundColor: 'white', color: '#1A1A1A' }}
          />
        </div>
        <button type="submit" disabled={saving} className="btn-primary w-full mt-2">
          {saving ? '...' : t('dashboard.profile.save')}
        </button>
        {saved && <p className="text-xs text-center" style={{ color: '#2D6A4F' }}>{t('dashboard.profile.saved')}</p>}
      </form>
    </div>
  );
}

// ---------- Help tab ----------
function HelpTab({ t }: { t: (k: string) => string }) {
  return (
    <div className="card-light max-w-[520px] text-center py-12">
      <HelpCircle size={40} className="mx-auto mb-4" style={{ color: '#2D6A4F' }} />
      <h2 className="font-display font-semibold mb-2" style={{ fontSize: '1.4rem', color: '#1A1A1A' }}>{t('dashboard.help.title')}</h2>
      <p className="text-sm mb-6" style={{ color: '#6B5B4F' }}>{t('dashboard.help.desc')}</p>
      <Link to="/contact" className="btn-primary">{t('dashboard.help.whatsapp')}</Link>
    </div>
  );
}

// ---------- Shared empty state ----------
function EmptyState({ icon: Icon, title, desc, ctaLabel, ctaTo }: { icon: typeof Bookmark; title: string; desc: string; ctaLabel?: string; ctaTo?: string }) {
  return (
    <div className="card-light text-center py-14">
      <Icon size={40} className="mx-auto mb-4" style={{ color: '#2D6A4F' }} />
      <h3 className="font-display font-semibold mb-2" style={{ fontSize: '1.2rem', color: '#1A1A1A' }}>{title}</h3>
      <p className="text-sm mb-6" style={{ color: '#6B5B4F' }}>{desc}</p>
      {ctaLabel && ctaTo && (
        <Link to={ctaTo} className="btn-primary">{ctaLabel}</Link>
      )}
    </div>
  );
}
