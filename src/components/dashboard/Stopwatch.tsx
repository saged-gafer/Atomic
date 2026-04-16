"use client";
import React, { useState, useEffect } from 'react';
import { ExternalLink, Play, Pause, RotateCcw, Save } from 'lucide-react';
import { Language } from '@/lib/i18n';
import { useAppContext } from '@/context/AppContext';
import TimerWidget, { TimerWidgetRef } from './TimerWidget';

export default function Stopwatch({ subjectId, subjectName, subjectColor, language }: { subjectId: string, subjectName: string, subjectColor: string, language: Language }) {
  const { addLog } = useAppContext();
  const [studyTime, setStudyTime] = useState(0);
  const [breakTime, setBreakTime] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [type, setType] = useState<'study' | 'break'>('study');
  const [showWidget, setShowWidget] = useState(false);
  const widgetRef = React.useRef<TimerWidgetRef>(null);

  const toggleType = () => setType(prev => prev === 'study' ? 'break' : 'study');

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | undefined;
    if (isRunning) { interval = setInterval(() => { if (type === 'study') { setStudyTime(prev => prev + 1); } else { setBreakTime(prev => prev + 1); } }, 1000); }
    return () => { if (interval) clearInterval(interval); };
  }, [isRunning, type]);

  const handleSave = () => {
    if (studyTime > 0) addLog({ date: new Date().toISOString(), duration: studyTime, type: 'study', subjectId });
    if (breakTime > 0) addLog({ date: new Date().toISOString(), duration: breakTime, type: 'break', subjectId });
    setStudyTime(0); setBreakTime(0); setIsRunning(false);
  };

  const launchTimer = () => {
    setShowWidget(true);
    // Use a small timeout to ensure the widget is rendered before calling its method
    setTimeout(() => {
      if (widgetRef.current) {
        widgetRef.current.togglePip();
      }
    }, 100);
  };

  return (
    <div className={`flex flex-col ${language === 'ar' ? 'items-end' : 'items-start'} gap-2`}>
      {/* Modern Pill-Shaped Stopwatch Container */}
      <div className="flex items-center bg-white/[0.03] backdrop-blur-md rounded-full border border-white/5 p-1 shadow-lg group/stopwatch hover:bg-white/[0.05] hover:border-white/10 transition-all duration-300">
        {/* Play/Pause Button - Prominent & Circular */}
        <button
          onClick={() => setIsRunning(!isRunning)}
          className={`w-9 h-9 rounded-full flex items-center justify-center transition-all duration-500 ${
            isRunning
              ? 'bg-amber-500 text-white shadow-[0_0_15px_rgba(245,158,11,0.3)]'
              : 'bg-primary text-white shadow-[0_0_15px_rgba(99,102,241,0.3)] hover:scale-105'
          }`}
        >
          {isRunning ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" className="ml-0.5" />}
        </button>

        {/* Timer Display Section */}
        <div
          className="px-4 flex flex-col items-center cursor-pointer select-none min-w-[80px]"
          onClick={toggleType}
          title="Click to swap between Study/Break"
        >
          <span className={`text-[8px] font-black uppercase tracking-[0.2em] transition-colors duration-300 ${
            type === 'study' ? 'text-primary/70' : 'text-amber-500/70'
          }`}>
            {type === 'study' ? 'Study' : 'Break'}
          </span>
          <span className={`font-mono text-base font-black tracking-tighter transition-all duration-300 ${
            isRunning ? 'text-white' : 'text-slate-400'
          }`}>
            {formatTime(type === 'study' ? studyTime : breakTime)}
          </span>
        </div>

        {/* Action Controls - Compact & Elegant */}
        <div className="flex items-center gap-0.5 pr-1.5">
          <div className="h-5 w-px bg-white/5 mx-1" />

          <button
            onClick={handleSave}
            className="p-1.5 hover:bg-emerald-500/10 hover:text-emerald-500 rounded-full text-slate-500 transition-all active:scale-90"
            title="Save Session"
          >
            <Save size={13} />
          </button>

          <button
            onClick={() => { setStudyTime(0); setBreakTime(0); setIsRunning(false); }}
            className="p-1.5 hover:bg-white/5 rounded-full text-slate-500 transition-all active:scale-90"
            title="Reset Timer"
          >
            <RotateCcw size={13} />
          </button>

          <button
            onClick={launchTimer}
            className="p-1.5 hover:bg-blue-500/10 hover:text-blue-400 rounded-full text-slate-500 transition-all active:scale-90"
            title="Launch Pop-out Widget"
          >
            <ExternalLink size={13} />
          </button>
        </div>
      </div>

      <TimerWidget
        ref={widgetRef}
        isOpen={showWidget}
        onClose={() => setShowWidget(false)}
        subjectName={subjectName}
        subjectColor={subjectColor}
        studyTime={studyTime}
        breakTime={breakTime}
        isRunning={isRunning}
        type={type}
        onToggle={() => setIsRunning(!isRunning)}
        onReset={() => { setStudyTime(0); setBreakTime(0); setIsRunning(false); }}
        onSave={handleSave}
        onToggleType={toggleType}
        language={language}
      />
    </div>
  );
}
