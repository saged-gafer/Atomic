"use client";
import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppContext, SubjectFile } from '@/context/AppContext';
import { translations } from '@/lib/i18n';
import { 
  Book, Atom, Pi, PenTool, FlaskConical, 
  Upload, FileText,
  Trash2, Sparkles, Loader2, X,
  ListTodo, BarChart2, Plus,
  CheckCircle2, Circle, Heart
} from 'lucide-react';
import { parseFile, generateExam, generateSummary, generateNotes, generateAllContent, generateMindMap } from '@/services/aiFileParser';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

const iconMap: Record<string, React.ElementType> = { Book, Atom, Pi, Quill: PenTool, FlaskConical };

const AZKAR_DATA = [
  {
    category: "Morning & Evening",
    items: [
      { text: "أصبحنا وأصبح الملك لله، والحمد لله، لا إله إلا الله وحده لا شريك له", sub: "اذكار الصباح" },
      { text: "اللهم بك أصبحنا وبك أمسينا وبك نحيا وبك نموت وإليك النشور", sub: "اذكار الصباح" },
      { text: "رضيت بالله رباً وبالإسلام ديناً وبمحمد صلى الله عليه وسلم نبياً", sub: "يقال 3 مرات" }
    ]
  },
  {
    category: "Study & Success",
    items: [
      { text: "اللهم إني أسألك علماً نافعاً، ورزقاً طيباً، وعملاً متقبلاً", sub: "دعاء نافع" },
      { text: "اللهم لا سهل إلا ما جعلته سهلاً، وأنت تجعل الحزن إذا شئت سهلاً", sub: "لتيسير الأمور" },
      { text: "رب اشرح لي صدري ويسر لي أمري واحلل عقدة من لساني يفقهوا قولي", sub: "سورة طه" },
      { text: "اللهم انفعني بما علمتني، وعلمني ما ينفعني، وزدني علماً", sub: "طلب الزيادة" }
    ]
  },
  {
    category: "Forgiveness & Praise",
    items: [
      { text: "أستغفر الله العظيم الذي لا إله إلا هو الحي القيوم وأتوب إليه", sub: "الاستغفار" },
      { text: "سبحان الله وبحمده، عدد خلقه، ورضا نفسه، وزنة عرشه، ومداد كلماته", sub: "التسبيح" },
      { text: "لا حول ولا قوة إلا بالله العلي العظيم", sub: "كنز من كنوز الجنة" }
    ]
  }
];

export default function Sidebar() {
  const {
    userData,
    addFile,
    removeFile,
    addGeneratedContent,
    addSideTask,
    toggleSideTask,
    deleteSideTask,
    togglePrayer
  } = useAppContext();
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'subjects' | 'tasks' | 'azkar' | 'tracking' | 'salat'>('subjects');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatingType, setGeneratingType] = useState<string>('');
  const [newSideTask, setNewSideTask] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!userData) return null;

  const t = translations[userData.language || 'en'];
  const isRTL = userData.language === 'ar';

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, subjectId: string) => {
    const files = e.target.files;
    if (!files) return;

    for (const file of Array.from(files)) {
      const reader = new FileReader();
      reader.onload = async (ev) => {
        const base64 = ev.target?.result as string;
        const subjectFile: SubjectFile = {
          id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
          name: file.name,
          type: file.type || 'unknown',
          size: file.size,
          data: base64,
          uploadedAt: new Date().toISOString(),
        };
        addFile(subjectId, subjectFile);
      };
      reader.readAsDataURL(file);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleGenerate = async (subjectId: string, type: 'exam' | 'summary' | 'notes' | 'mindmap' | 'all') => {
    const subject = userData.subjects.find(s => s.id === subjectId);
    if (!subject) return;

    setIsGenerating(true);
    setGeneratingType(type);

    try {
      const files = subject.files || [];
      let parsedContent;
      
      if (files.length > 0) {
        parsedContent = await parseFile(files[files.length - 1], subject.name);
      } else {
        parsedContent = {
          text: `General content for ${subject.name}`,
          topics: ['Core concepts', 'Key principles', 'Practice problems'],
          difficulty: 'intermediate' as const,
        };
      }

      if (type === 'all') {
        const contents = await generateAllContent(subject.name, parsedContent);
        contents.forEach(c => addGeneratedContent(subjectId, c));
      } else {
        let content;
        if (type === 'exam') content = await generateExam(subject.name, parsedContent);
        else if (type === 'summary') content = await generateSummary(subject.name, parsedContent);
        else if (type === 'notes') content = await generateNotes(subject.name);
        else content = await generateMindMap(subject.name, parsedContent);
        addGeneratedContent(subjectId, content);
      }
    } catch (err) {
      console.error('Generation failed:', err);
    } finally {
      setIsGenerating(false);
      setGeneratingType('');
    }
  };


  const format12h = (time: string) => {
    if (!time) return '';
    const [h, m] = time.split(':');
    let hours = parseInt(h);
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    return `${hours}:${m} ${ampm}`;
  };

  const salatNames = {
    Fajr: 'الفجر',
    Dhuhr: 'الظهر',
    Asr: 'العصر',
    Maghrib: 'المغرب',
    Isha: 'العشاء'
  };

  const selectedSubjectData = userData.subjects.find(s => s.id === selectedSubject);

  return (
    <aside
      className={`fixed top-0 ${isRTL ? 'right-0' : 'left-0'} h-full w-[280px] bg-[#020617]/40 backdrop-blur-2xl border-${isRTL ? 'l' : 'r'} border-white/5 z-40 flex flex-col overflow-hidden shadow-2xl`}
      aria-label="Main Navigation"
    >
      {/* Header */}
      <div className="p-8 border-b border-white/5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.4)]">
            <Atom size={24} className="text-white" />
          </div>
          <h1 className="text-2xl font-black tracking-tighter text-white">
            ATOMIC
          </h1>
        </div>
      </div>

      {/* Navigation Tabs */}
      <nav className="flex border-b border-white/5 bg-white/[0.02]" role="tablist">
        {(['subjects', 'tasks', 'azkar', 'tracking', 'salat'] as const).map((tab) => (
          <button
            key={tab}
            role="tab"
            aria-selected={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 p-4 flex justify-center transition-all relative ${
              activeTab === tab ? 'text-primary' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {tab === 'subjects' && <Book size={20} />}
            {tab === 'tasks' && <ListTodo size={20} />}
            {tab === 'azkar' && <Heart size={20} />}
            {tab === 'tracking' && <BarChart2 size={20} />}
            {tab === 'salat' && <CheckCircle2 size={20} />}

            {activeTab === tab && (
              <motion.div
                layoutId="activeTab"
                className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
              />
            )}
          </button>
        ))}
      </nav>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto py-6 custom-scrollbar px-4">
        {activeTab === 'subjects' && (
          <div className="space-y-2">
            {userData.subjects.map((subject) => {
              const Icon = iconMap[subject.icon] || Book;
              const isSelected = selectedSubject === subject.id;
              const fileCount = (subject.files || []).length;

              return (
                <motion.button
                  key={subject.id}
                  onClick={() => setSelectedSubject(isSelected ? null : subject.id)}
                  className={`w-full flex items-center gap-4 px-4 py-4 rounded-2xl transition-all border ${
                    isSelected ? 'bg-primary/10 text-primary border-primary/20' : 'bg-transparent text-slate-400 border-transparent hover:bg-white/5'
                  }`}
                  whileHover={{ x: isRTL ? -4 : 4 }}
                >
                  <div className="p-2.5 rounded-xl shrink-0" style={{ backgroundColor: isSelected ? 'transparent' : `${subject.color}15` }}>
                    <Icon size={18} style={{ color: isSelected ? 'currentColor' : subject.color }} />
                  </div>
                  <div className="flex-1 text-left min-w-0">
                    <p className="text-sm font-bold truncate">{subject.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      {fileCount > 0 && (
                        <span className="text-[10px] opacity-60 flex items-center gap-1">
                          <FileText size={10} /> {fileCount} Files
                        </span>
                      )}
                      {(subject.generatedContent || []).length > 0 && (
                        <span className="text-[10px] text-amber-500 flex items-center gap-1 font-black uppercase">
                          <Sparkles size={10} /> {(subject.generatedContent || []).length} AI Assets
                        </span>
                      )}
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        )}

        {activeTab === 'tasks' && (
          <div className="space-y-6">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
              {t.side_tasks}
            </h3>
            <div className="flex gap-2">
              <Input
                value={newSideTask}
                onChange={(e) => setNewSideTask(e.target.value)}
                placeholder={t.new_task}
                className="h-10 bg-white/5 border-white/10"
                onKeyDown={(e) => e.key === 'Enter' && (addSideTask(newSideTask), setNewSideTask(''))}
              />
              <Button className="h-10 w-10 p-0" onClick={() => { if (newSideTask) { addSideTask(newSideTask); setNewSideTask(''); } }}>
                <Plus size={20} />
              </Button>
            </div>
            <div className="space-y-3">
              {(userData.sideTasks || []).map(task => (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={task.id}
                  className="flex items-center gap-3 p-4 bg-white/[0.03] border border-white/5 rounded-2xl group hover:border-primary/20 transition-all"
                >
                  <button
                    onClick={() => toggleSideTask(task.id)}
                    className={`shrink-0 w-6 h-6 rounded-lg border flex items-center justify-center transition-all ${
                      task.completed ? 'bg-primary border-primary text-white' : 'border-slate-700 hover:border-primary'
                    }`}
                  >
                    {task.completed && <CheckCircle2 size={14} />}
                  </button>
                  <span className={`text-xs flex-1 font-medium transition-all ${task.completed ? 'line-through text-slate-600' : 'text-slate-300'}`}>{task.title}</span>
                  <button onClick={() => deleteSideTask(task.id)} className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-500/10 rounded-xl transition-all">
                    <Trash2 size={16} className="text-red-400/70" />
                  </button>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'azkar' && (
          <div className="space-y-8">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                Azkar & Supplications
              </h3>
              <Heart size={14} className="text-primary animate-pulse" fill="currentColor" />
            </div>

            <div className="space-y-6">
              {AZKAR_DATA.map((section, idx) => (
                <div key={idx} className="space-y-3">
                  <h4 className="text-[11px] font-black text-primary/60 uppercase tracking-widest px-2">
                    {section.category}
                  </h4>
                  <div className="space-y-2">
                    {section.items.map((item, i) => (
                      <motion.div
                        key={i}
                        whileHover={{ scale: 1.02 }}
                        className="p-4 bg-white/[0.03] border border-white/5 rounded-2xl text-right group hover:bg-white/[0.05] transition-all"
                        dir="rtl"
                      >
                        <p className="text-sm font-bold text-slate-200 leading-relaxed mb-1">
                          {item.text}
                        </p>
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">
                          {item.sub}
                        </span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'salat' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
                {t.prayer_times}
              </h3>
              <div className="px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-[10px] font-bold text-primary uppercase">
                Active
              </div>
            </div>

            <div className="space-y-4">
              {Object.entries(userData.prayerTimes || {}).map(([name, time]) => {
                const arabicName = salatNames[name as keyof typeof salatNames] || name;
                const isCompleted = (userData.prayerLogs?.[new Date().toISOString().split('T')[0]] || []).includes(name);

                return (
                  <motion.div
                    key={name}
                    whileHover={{ scale: 1.02 }}
                    className={`p-5 rounded-3xl border transition-all relative overflow-hidden group ${
                      isCompleted ? 'bg-primary/10 border-primary/30' : 'bg-white/[0.03] border-white/5'
                    }`}
                  >
                    <div className="flex items-center justify-between relative z-10">
                      <div className="flex flex-col">
                        <span className={`text-xl font-black ${isCompleted ? 'text-primary' : 'text-slate-200'}`}>{arabicName}</span>
                        <span className="text-[12px] text-slate-500 font-bold uppercase tracking-widest">{format12h(time)}</span>
                      </div>
                      <button
                        onClick={() => togglePrayer(name)}
                        className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                          isCompleted ? 'bg-primary text-white shadow-lg' : 'bg-white/5 text-slate-600'
                        }`}
                      >
                        {isCompleted ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'tracking' && (
          <div className="space-y-6">
             <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500">
              {t.performance_tracking}
            </h3>
            <div className="glass-panel p-6 rounded-3xl border-white/5 space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-500 flex items-center justify-center">
                <BarChart2 size={24} />
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">Deep insights into your productivity, learning patterns, and consistency.</p>
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700" onClick={() => document.getElementById('tracking-section')?.scrollIntoView({ behavior: 'smooth' })}>
                Open Analytics
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Expanded Subject Panel */}
      <AnimatePresence>
        {selectedSubjectData && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="absolute bottom-0 left-0 right-0 bg-[#0a0f1e] border-t border-white/10 z-50 rounded-t-[2.5rem] shadow-[0_-20px_40px_rgba(0,0,0,0.5)]"
          >
            <div className="p-8 space-y-6 max-h-[70vh] overflow-y-auto custom-scrollbar">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl" style={{ backgroundColor: `${selectedSubjectData.color}20` }}>
                    <Sparkles size={20} style={{ color: selectedSubjectData.color }} />
                  </div>
                  <h3 className="text-xl font-black text-white">{selectedSubjectData.name}</h3>
                </div>
                <button onClick={() => setSelectedSubject(null)} className="p-2 hover:bg-white/5 rounded-xl text-slate-500 transition-colors">
                  <X size={20} />
                </button>
              </div>

              {/* Action Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    onChange={(e) => handleFileUpload(e, selectedSubjectData.id)}
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full py-8 glass-panel rounded-3xl border-dashed hover:border-primary/50 transition-all flex flex-col items-center gap-3"
                  >
                    <Upload size={24} className="text-primary" />
                    <span className="text-xs font-bold text-slate-400">Import Study Materials</span>
                  </button>
                </div>

                {(['exam', 'summary', 'notes', 'mindmap'] as const).map(type => (
                  <button
                    key={type}
                    onClick={() => handleGenerate(selectedSubjectData.id, type)}
                    disabled={isGenerating}
                    className="p-5 rounded-3xl bg-white/5 border border-white/5 hover:border-primary/30 transition-all text-left flex flex-col gap-3 group"
                  >
                    {isGenerating && generatingType === type ? <Loader2 size={18} className="animate-spin text-primary" /> : <Sparkles size={18} className="text-amber-500 group-hover:scale-110 transition-transform" />}
                    <span className="text-[10px] font-black uppercase tracking-widest text-slate-500 group-hover:text-slate-200">{type}</span>
                  </button>
                ))}
              </div>

              {/* Asset List */}
              <div className="space-y-4">
                 {(selectedSubjectData.files || []).length > 0 && (
                   <div className="space-y-2">
                     <p className="text-[10px] font-black uppercase tracking-widest text-slate-600">Materials</p>
                     {(selectedSubjectData.files || []).map(file => (
                       <div key={file.id} className="flex items-center gap-3 p-3 bg-white/5 rounded-2xl border border-white/5 group">
                         <FileText size={16} className="text-primary" />
                         <span className="text-xs font-bold text-slate-200 truncate flex-1">{file.name}</span>
                         <button onClick={() => removeFile(selectedSubjectData.id, file.id)} className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-500/10 rounded-lg"><Trash2 size={14} className="text-red-400" /></button>
                       </div>
                     ))}
                   </div>
                 )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </aside>
  );
}
