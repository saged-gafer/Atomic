"use client";
import React, { useState } from 'react';
import { Subject, useAppContext } from '@/context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';
import { Book, Atom, Pi, PenTool, FlaskConical, ExternalLink, Sparkles, X, Plus, Loader2 } from 'lucide-react';
import TaskList from './TaskList';
import Stopwatch from './Stopwatch';
import { translations, Language } from '@/lib/i18n';
import { analyzeVideoLink, VideoAnalysisResult, createTasksFromVideo } from '@/services/aiVideoAnalyzer';
import { Button } from '@/components/ui/button';
import { GlassCard } from '@/components/ui/GlassCard';

const iconMap: Record<string, React.ElementType> = { Book, Atom, Pi, Quill: PenTool, FlaskConical };

export default function SubjectCard({ subject, index, language }: { subject: Subject, index: number, language: Language }) {
  const { setUserData, userData } = useAppContext();
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [analysis, setAnalysis] = useState<VideoAnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const Icon = iconMap[subject.icon] || Book;
  const t = translations[language || 'en'];
  const isRTL = language === 'ar';

  const handleAnalyze = async () => {
    if (!subject.link) return;
    setIsAnalyzing(true);
    const result = await analyzeVideoLink(subject.link, subject.name);
    setAnalysis(result);
    setIsAnalyzing(false);
    setShowAnalysis(true);
  };

  const handleAddTasks = () => {
    if (!analysis || !userData) return;
    const newTasks = createTasksFromVideo(analysis, subject.id);
    const updatedSubjects = userData.subjects.map(s => 
      s.id === subject.id ? { ...s, tasks: [...s.tasks, ...newTasks] } : s
    );
    setUserData({ ...userData, subjects: updatedSubjects });
    setShowAnalysis(false);
  };

  return (
    <GlassCard
      initial={{ y: 30, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -30, opacity: 0 }}
      transition={{ delay: index * 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      className="group hover:scale-[1.02] transition-transform duration-500 shadow-2xl"
      style={{ borderLeft: isRTL ? undefined : `4px solid ${subject.color}`, borderRight: isRTL ? `4px solid ${subject.color}` : undefined }}
    >
      <div className="space-y-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center relative overflow-hidden shrink-0" style={{ backgroundColor: `${subject.color}15` }}>
              <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
              <Icon size={28} style={{ color: subject.color }} />
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-black text-white tracking-tight">{subject.name}</h2>
                  {subject.link && (
                    <div className="flex gap-1">
                      <a href={subject.link} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-lg hover:bg-white/5 transition-colors text-slate-500 hover:text-white" title="Open Resource">
                        <ExternalLink size={14} />
                      </a>
                      <button onClick={handleAnalyze} disabled={isAnalyzing} className="p-1.5 rounded-lg hover:bg-amber-500/10 transition-colors text-amber-500/60 hover:text-amber-500 disabled:opacity-50" title={t.analyze_video}>
                        {isAnalyzing ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                      </button>
                    </div>
                  )}
                </div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 mt-1">Daily Curriculum</p>
              </div>
              <Stopwatch subjectId={subject.id} subjectName={subject.name} subjectColor={subject.color} language={language} />
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-white/5">
          <TaskList subjectId={subject.id} tasks={subject.tasks} language={language} />
        </div>
      </div>

      {/* AI Analysis Modal */}
      <AnimatePresence>
        {showAnalysis && analysis && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100] flex items-center justify-center p-6"
            onClick={() => setShowAnalysis(false)}
          >
            <GlassCard
              initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
              className="max-w-lg w-full p-8 border-white/10"
              dir={isRTL ? 'rtl' : 'ltr'}
              onClick={e => e.stopPropagation()}
              reflection={false}
            >
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-amber-500/20 text-amber-500"><Sparkles size={24} /></div>
                  <h3 className="text-2xl font-black text-white">{t.ai_analysis}</h3>
                </div>
                <button onClick={() => setShowAnalysis(false)} className="p-2 hover:bg-white/5 rounded-xl transition-colors"><X size={20} className="text-slate-500" /></button>
              </div>

              <div className="space-y-6">
                <div className="p-4 rounded-2xl bg-white/5 border border-white/5">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-2">{t.video_title}</p>
                  <p className="font-bold text-white text-lg">{analysis.videoTitle}</p>
                  <div className="flex items-center gap-2 mt-4">
                    <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${analysis.relevanceScore}%` }} className="h-full bg-emerald-500" />
                    </div>
                    <span className="text-xs font-black text-emerald-400">{analysis.relevanceScore}% {t.relevance_score}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">{t.add_extracted_tasks}</p>
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                    {analysis.extractedTasks.map((task, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-white/[0.02] border border-white/5">
                        <span className="text-sm font-medium text-slate-300">{task.title}</span>
                        {task.duration && <span className="text-[10px] font-black text-slate-600 bg-white/5 px-2 py-1 rounded-md">{task.duration}</span>}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-4 pt-4">
                  <Button variant="outline" onClick={() => setShowAnalysis(false)} className="flex-1">{t.back}</Button>
                  <Button onClick={handleAddTasks} className="flex-1 bg-gradient-to-r from-amber-500 to-orange-500">
                    <Plus size={18} className="mr-2" />
                    {t.add_extracted_tasks}
                  </Button>
                </div>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}
