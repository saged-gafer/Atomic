"use client";
import React, { useEffect, useState, useRef } from 'react';
import { useAppContext } from '@/context/AppContext';
import { getTodayName, getTodaySubjects } from '@/lib/schedule';
import SubjectCard from './SubjectCard';
import { motion, AnimatePresence } from 'framer-motion';
import AnalyticsDashboard from '@/components/analytics/AnalyticsDashboard';
import SettingsPanel from '@/components/settings/SettingsPanel';
import StudyAssistant from '@/components/studyassistant/StudyAssistant';
import Sidebar from '@/components/sidebar/Sidebar';
import { checkAndMigrate } from '@/services/aiMigrator';
import { translations } from '@/lib/i18n';
import WelcomeModal from './WelcomeModal';
import TrackingView from '@/components/analytics/TrackingView';
import ScheduleEditor from './ScheduleEditor';
import { Sparkles, Calendar } from 'lucide-react';

export default function Dashboard() {
  const { userData, setUserData } = useAppContext();
  const [showWelcome, setShowWelcome] = useState(false);
  const initialized = useRef(false);

  useEffect(() => {
    if (!initialized.current && typeof window !== 'undefined' && userData) {
      const hasSeenWelcome = sessionStorage.getItem('has_seen_welcome');
      if (!hasSeenWelcome) {
        setTimeout(() => setShowWelcome(true), 0);
        sessionStorage.setItem('has_seen_welcome', 'true');
      }
      initialized.current = true;
    }
  }, [userData]);
  
  useEffect(() => {
    if (userData) {
      checkAndMigrate(userData, setUserData);
    }
  }, [userData, setUserData]);

  if (!userData) return null;

  const t = translations[userData.language || 'en'];
  const isRTL = userData.language === 'ar';
  const todaySubjects = getTodaySubjects(userData);
  const todayName = getTodayName();

  return (
    <div className="min-h-screen relative flex flex-col lg:flex-row" dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Spacing for fixed sidebar on desktop - Place before sidebar to push content */}
      <div className="hidden lg:block lg:w-[280px] shrink-0 pointer-events-none order-first" />

      <Sidebar />
      
      <main
        id="main-content"
        className="flex-1 p-6 md:p-10 pt-24 lg:pt-10 transition-all duration-500 w-full"
        role="main"
        aria-label="Student Dashboard"
      >
        <div className="max-w-7xl mx-auto space-y-12">
          {/* Header Section */}
          <header className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2.5 rounded-2xl bg-primary/20 text-primary shadow-[0_0_15px_rgba(99,102,241,0.2)]">
                  <Sparkles size={20} />
                </div>
                <h1 className="text-sm font-black tracking-[0.3em] uppercase text-primary/60">
                  {t.welcome_title} Dashboard
                </h1>
              </div>
              <h2 className="text-4xl md:text-6xl font-black text-white tracking-tight leading-tight">
                {t.welcome}, <span className="bg-gradient-to-r from-primary via-secondary to-accent bg-clip-text text-transparent">{userData.name}</span>
              </h2>
              <div className="flex flex-wrap items-center gap-4 mt-6 text-slate-400 font-medium">
                <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.03] border border-white/5 backdrop-blur-md">
                  <Calendar size={14} className="text-secondary" />
                  <span className="text-xs font-bold tracking-wide">{todayName}</span>
                </div>
                <p className="text-sm font-semibold">{t.subjects_to_study}: <span className="text-white font-black">{todaySubjects.length}</span></p>
              </div>
            </motion.div>

            <div className="flex items-center gap-3">
              <ScheduleEditor />
              <SettingsPanel />
            </div>
          </header>

          {/* Subjects Grid */}
          <section className="space-y-8">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-white flex items-center gap-3">
                <span className="opacity-40">01</span> Today&apos;s Learning Path
                <div className="h-px w-24 md:w-48 bg-gradient-to-r from-white/20 to-transparent" />
              </h3>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              <AnimatePresence mode="popLayout">
                {todaySubjects.map((subject, index) => (
                  <SubjectCard
                    key={subject.id}
                    subject={subject}
                    index={index}
                    language={userData.language}
                  />
                ))}
              </AnimatePresence>

              {todaySubjects.length === 0 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="col-span-full py-24 glass-panel rounded-[2.5rem] border-dashed border-white/10 flex flex-col items-center justify-center text-center space-y-6"
                >
                  <div className="p-6 rounded-full bg-white/[0.03] text-slate-500 border border-white/5">
                    <Calendar size={56} />
                  </div>
                  <div className="space-y-2">
                    <p className="text-2xl font-black text-white">{t.no_subjects}</p>
                    <p className="text-slate-500 font-medium">Enjoy your time off or add more subjects to your schedule.</p>
                  </div>
                </motion.div>
              )}
            </div>
          </section>

          {/* Integrated Services */}
          <div className="grid grid-cols-1 2xl:grid-cols-3 gap-10">
            <div className="2xl:col-span-2 space-y-10">
              <StudyAssistant />
              <AnalyticsDashboard />
            </div>
            <div className="space-y-10">
              <TrackingView />
            </div>
          </div>
        </div>

        <WelcomeModal
          isOpen={showWelcome}
          onClose={() => setShowWelcome(false)}
          userData={userData}
        />
      </main>
    </div>
  );
}
