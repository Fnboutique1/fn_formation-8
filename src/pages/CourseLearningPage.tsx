import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams, Link, Navigate } from 'react-router-dom';
import {
  ChevronLeft, ChevronDown, PlayCircle, FileCheck2, CheckCircle2,
  Lock, FileText, MessageSquare, Video,
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { getCourseBySlug, getFlatLessons, type FlatLessonItem } from '@/data/courses';
import {
  fetchMyPurchases, fetchCompletedLessonIds, fetchLessonEmbedUrl,
  markLessonComplete, unmarkLessonComplete,
} from '@/lib/learning';

type MainTab = 'video' | 'material' | 'discussion';

export default function CourseLearningPage() {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams] = useSearchParams();
  const { t, lang } = useLanguage();
  const { user, loading: authLoading } = useAuth();

  const course = slug ? getCourseBySlug(slug) : undefined;
  const lessons = useMemo(() => (course ? getFlatLessons(course, lang) : []), [course, lang]);
  const weeks = useMemo(() => Array.from(new Set(lessons.map((l) => l.week))).sort((a: number, b: number) => a - b), [lessons]);

  const [checking, setChecking] = useState(true);
  const [owns, setOwns] = useState(false);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [openWeek, setOpenWeek] = useState<number | null>(null);
  const [tab, setTab] = useState<MainTab>('video');
  const [embedUrl, setEmbedUrl] = useState<string | null>(null);
  const [videoLoading, setVideoLoading] = useState(false);

  // Verify the student actually purchased this course, and load their
  // real completion state.
  useEffect(() => {
    if (!course || !user) return;
    (async () => {
      setChecking(true);
      const [purchases, done] = await Promise.all([fetchMyPurchases(), fetchCompletedLessonIds()]);
      setOwns(purchases.some((p) => p.course_id === course.id));
      setCompletedIds(done);
      setChecking(false);
    })();
  }, [course, user]);

  // Pick the initial lesson: the one requested in ?lesson=, or the first one.
  useEffect(() => {
    if (lessons.length === 0 || selectedId) return;
    const requested = searchParams.get('lesson');
    const initial = (requested && lessons.find((l) => l.id === requested)) || lessons[0];
    setSelectedId(initial.id);
    setOpenWeek(initial.week);
    setTab(initial.type === 'assignment' ? 'material' : 'video');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lessons]);

  const selected = lessons.find((l) => l.id === selectedId) ?? null;

  // Fetch a short-lived signed video URL whenever the selected video lesson
  // changes (never for assignments, and never without a real videoId).
  useEffect(() => {
    setEmbedUrl(null);
    if (!course || !selected || selected.type !== 'video' || !selected.videoId) return;
    setVideoLoading(true);
    fetchLessonEmbedUrl(course.id, selected.videoId).then((url) => {
      setEmbedUrl(url);
      setVideoLoading(false);
    });
  }, [course, selected]);

  if (authLoading) return null;
  if (!user) return <Navigate to="/connection" replace />;
  if (!course) {
    return (
      <main className="section-light" style={{ paddingTop: 'calc(72px + 6rem)', paddingBottom: '6rem' }}>
        <div className="max-w-[600px] mx-auto text-center px-4">
          <p style={{ color: '#6B5B4F' }}>{t('coursedetail.back')}</p>
          <Link to="/portal" className="btn-primary mt-6 inline-flex">{t('learn.back')}</Link>
        </div>
      </main>
    );
  }

  const courseName = t(`${course.key}.title`);
  const videoLessons = lessons.filter((l) => l.type === 'video');
  const doneCount = videoLessons.filter((l) => completedIds.has(l.id)).length;
  const overallPct = videoLessons.length ? Math.round((doneCount / videoLessons.length) * 100) : 0;

  const toggleComplete = async () => {
    if (!selected || selected.type !== 'video' || !user) return;
    const next = new Set(completedIds);
    if (next.has(selected.id)) {
      next.delete(selected.id);
      setCompletedIds(next);
      await unmarkLessonComplete(user.id, course.id, selected.id);
    } else {
      next.add(selected.id);
      setCompletedIds(next);
      await markLessonComplete(user.id, course.id, selected.id);
    }
  };

  const selectLesson = (item: FlatLessonItem) => {
    setSelectedId(item.id);
    setTab(item.type === 'assignment' ? 'material' : 'video');
  };

  if (checking) {
    return (
      <main className="section-light" style={{ paddingTop: 'calc(72px + 6rem)', paddingBottom: '6rem' }}>
        <p className="text-center" style={{ color: '#6B5B4F' }}>...</p>
      </main>
    );
  }

  if (!owns) {
    return (
      <main className="section-light" style={{ paddingTop: 'calc(72px + 6rem)', paddingBottom: '6rem' }}>
        <div className="max-w-[560px] mx-auto text-center px-4">
          <Lock size={48} className="mx-auto mb-5" style={{ color: '#2D6A4F' }} />
          <h1 className="font-display font-semibold mb-3" style={{ fontSize: '1.75rem', color: '#1A1A1A' }}>{t('learn.notOwned.title')}</h1>
          <p className="text-sm mb-8" style={{ color: '#6B5B4F' }}>{t('learn.notOwned.desc')}</p>
          <Link to={`/courses/${course.slug}`} className="btn-primary">{t('learn.notOwned.cta')}</Link>
        </div>
      </main>
    );
  }

  return (
    <main>
      {/* Top bar */}
      <section className="section-dark" style={{ paddingTop: 'calc(72px + 1.5rem)', paddingBottom: '1.5rem' }}>
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          <Link to="/portal" className="inline-flex items-center gap-1 text-sm mb-3 transition-opacity hover:opacity-80" style={{ color: 'rgba(255,255,255,0.7)' }}>
            <ChevronLeft size={16} />
            {t('learn.back')}
          </Link>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="font-display font-semibold" style={{ fontSize: 'clamp(1.25rem, 2.5vw, 1.75rem)' }}>{courseName}</h1>
            <div className="flex items-center gap-3 min-w-[200px]">
              <div className="flex-1 h-2 rounded-full overflow-hidden" style={{ backgroundColor: 'rgba(255,255,255,0.15)', minWidth: '120px' }}>
                <div className="h-full rounded-full" style={{ width: `${overallPct}%`, backgroundColor: '#D00000' }} />
              </div>
              <span className="text-xs font-semibold" style={{ color: 'rgba(255,255,255,0.85)' }}>{overallPct}%</span>
            </div>
          </div>
        </div>
      </section>

      {/* Body */}
      <section className="section-light" style={{ padding: '2rem 0 5rem' }}>
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6 items-start">
          {/* Main panel */}
          <div className="card-light !p-0 overflow-hidden order-2 lg:order-1">
            {/* Tabs */}
            <div className="flex items-center gap-1 px-4 pt-4" style={{ borderBottom: '1px solid rgba(27,67,50,0.1)' }}>
              {([
                { id: 'video', label: t('learn.tab.video'), icon: Video },
                { id: 'material', label: t('learn.tab.material'), icon: FileText },
                { id: 'discussion', label: t('learn.tab.discussion'), icon: MessageSquare },
              ] as const).map((tb) => (
                <button
                  key={tb.id}
                  onClick={() => setTab(tb.id)}
                  className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold rounded-t-lg transition-colors"
                  style={{
                    color: tab === tb.id ? '#1B4332' : '#6B5B4F',
                    borderBottom: tab === tb.id ? '2px solid #1B4332' : '2px solid transparent',
                  }}
                >
                  <tb.icon size={14} />
                  {tb.label}
                </button>
              ))}
            </div>

            <div className="p-5 sm:p-8">
              {selected && selected.type === 'assignment' ? (
                <AssignmentPanel item={selected} t={t} />
              ) : tab === 'video' ? (
                <VideoPanel item={selected} embedUrl={embedUrl} loading={videoLoading} courseName={courseName} t={t} />
              ) : tab === 'material' ? (
                <p className="text-sm" style={{ color: '#6B5B4F' }}>{t('learn.material.empty')}</p>
              ) : (
                <DiscussionPanel t={t} />
              )}

              {selected && selected.type === 'video' && (
                <button
                  onClick={toggleComplete}
                  className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold tracking-wider uppercase transition-all duration-300"
                  style={{
                    backgroundColor: completedIds.has(selected.id) ? 'rgba(45,106,79,0.12)' : '#1B4332',
                    color: completedIds.has(selected.id) ? '#2D6A4F' : 'white',
                  }}
                >
                  <CheckCircle2 size={15} />
                  {completedIds.has(selected.id) ? t('learn.completed') : t('learn.markComplete')}
                </button>
              )}
            </div>
          </div>

          {/* Curriculum sidebar */}
          <aside className="card-light !p-3 order-1 lg:order-2 lg:sticky" style={{ top: '90px', maxHeight: 'calc(100vh - 120px)', overflowY: 'auto' }}>
            <p className="text-xs font-semibold uppercase tracking-wider px-2 py-2" style={{ color: '#6B5B4F' }}>
              {courseName}
            </p>
            {weeks.map((week) => {
              const weekItems = lessons.filter((l) => l.week === week);
              const isOpen = openWeek === week;
              return (
                <div key={week} className="mb-1">
                  <button
                    onClick={() => setOpenWeek(isOpen ? null : week)}
                    className="w-full flex items-center justify-between gap-2 px-2 py-2.5 rounded-lg text-left transition-colors"
                    style={{ backgroundColor: isOpen ? 'rgba(27,67,50,0.06)' : 'transparent' }}
                  >
                    <span className="text-xs font-bold truncate" style={{ color: '#1A1A1A' }}>
                      {t('learn.week')} {week}: {weekItems[0]?.weekTitle}
                    </span>
                    <ChevronDown size={14} style={{ color: '#6B5B4F', transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s', flexShrink: 0 }} />
                  </button>
                  {isOpen && (
                    <div className="flex flex-col gap-0.5 pl-2 pb-2">
                      {weekItems.map((item) => {
                        const isSelected = item.id === selectedId;
                        const isDone = item.type === 'video' && completedIds.has(item.id);
                        const hasVideo = item.type === 'video' && !!item.videoId;
                        return (
                          <button
                            key={item.id}
                            onClick={() => selectLesson(item)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-left text-xs transition-colors"
                            style={{ backgroundColor: isSelected ? 'rgba(208,0,0,0.08)' : 'transparent' }}
                          >
                            {item.type === 'assignment' ? (
                              <FileCheck2 size={15} style={{ color: '#2D6A4F', flexShrink: 0 }} />
                            ) : isDone ? (
                              <CheckCircle2 size={15} style={{ color: '#2D6A4F', flexShrink: 0 }} />
                            ) : hasVideo ? (
                              <PlayCircle size={15} style={{ color: isSelected ? '#D00000' : '#6B5B4F', flexShrink: 0 }} />
                            ) : (
                              <Lock size={13} style={{ color: '#B5A99A', flexShrink: 0 }} />
                            )}
                            <span
                              className="truncate"
                              style={{ color: isSelected ? '#1A1A1A' : '#6B5B4F', fontWeight: isSelected ? 600 : 400 }}
                            >
                              {item.title}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </aside>
        </div>
      </section>
    </main>
  );
}

function VideoPanel({ item, embedUrl, loading, courseName, t }: {
  item: FlatLessonItem | null; embedUrl: string | null; loading: boolean; courseName: string; t: (k: string) => string;
}) {
  if (!item || item.type !== 'video') return null;
  return (
    <div>
      <h2 className="font-display font-semibold mb-4" style={{ fontSize: 'clamp(1.1rem, 2vw, 1.4rem)', color: '#1A1A1A' }}>{item.title}</h2>
      <div className="w-full rounded-xl overflow-hidden flex items-center justify-center" style={{ aspectRatio: '16/9', backgroundColor: '#0F1E17' }}>
        {loading ? (
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.6)' }}>...</p>
        ) : embedUrl ? (
          <iframe className="w-full h-full" src={embedUrl} title={`${courseName} — ${item.title}`} allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen />
        ) : (
          <div className="text-center px-6">
            <Lock size={32} className="mx-auto mb-3" style={{ color: 'rgba(255,255,255,0.4)' }} />
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.6)' }}>{t('learn.videoSoon')}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function AssignmentPanel({ item, t }: { item: FlatLessonItem; t: (k: string) => string }) {
  if (item.type !== 'assignment') return null;
  return (
    <div>
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold mb-4" style={{ backgroundColor: 'rgba(45,106,79,0.1)', color: '#2D6A4F' }}>
        <FileCheck2 size={13} />
        {t('learn.assignment')}
      </span>
      <h2 className="font-display font-semibold mb-4" style={{ fontSize: 'clamp(1.1rem, 2vw, 1.4rem)', color: '#1A1A1A' }}>{item.weekTitle}</h2>
      <p className="text-sm leading-relaxed" style={{ color: '#3A3A3A' }}>{item.text}</p>
    </div>
  );
}

function DiscussionPanel({ t }: { t: (k: string) => string }) {
  return (
    <div className="text-center py-8">
      <MessageSquare size={32} className="mx-auto mb-3" style={{ color: '#2D6A4F' }} />
      <p className="text-sm mb-6" style={{ color: '#6B5B4F' }}>{t('learn.discussion.empty')}</p>
      <Link to="/contact" className="btn-primary">{t('learn.discussion.cta')}</Link>
    </div>
  );
}
