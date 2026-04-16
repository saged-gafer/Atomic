"use client";
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Clock, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { translations } from '@/lib/i18n';
import { UserData } from '@/context/AppContext';

interface WelcomeModalProps {
  isOpen: boolean;
  onClose: () => void;
  userData: UserData;
}

const ARABIC_ADHKAR = [
  { text: "اللهم إني أسألك علماً نافعاً، ورزقاً طيباً، وعملاً متقبلاً", title: "دعاء طلب العلم" },
  { text: "اللهم لا سهل إلا ما جعلته سهلاً، وأنت تجعل الحزن إذا شئت سهلاً", title: "دعاء التيسير" },
  { text: "رب زدني علماً", title: "آية كريمة" }
];

export default function WelcomeModal({ isOpen, onClose, userData }: WelcomeModalProps) {
  const language = userData.language || 'en';
  const t = translations[language];
  const isRTL = language === 'ar';

  const reminders = [
    t.reminder_1,
    t.reminder_2,
    t.reminder_3,
  ];

  const prayerTimes = userData.prayerTimes;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="bg-card w-full max-w-md rounded-[2.5rem] shadow-2xl border border-muted overflow-hidden"
            dir={isRTL ? 'rtl' : 'ltr'}
          >
            <div className="relative p-6">
              <button
                onClick={onClose}
                className="absolute top-4 right-4 p-2 hover:bg-muted rounded-full transition-colors"
              >
                <X size={18} className="text-muted-foreground" />
              </button>

              <div className="flex justify-center mb-4">
                <div className="p-3 rounded-2xl bg-primary/10 text-primary">
                  <Heart size={32} fill="currentColor" className="animate-pulse" />
                </div>
              </div>

              <h2 className="text-xl font-black text-center mb-1 bg-gradient-to-r from-primary to-amber-500 bg-clip-text text-transparent">
                {t.reminders_title}
              </h2>

              <div className="space-y-3 my-4">
                {/* Arabic Azkar Section */}
                <div className="space-y-2">
                  {ARABIC_ADHKAR.map((dhikr, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ x: isRTL ? 20 : -20, opacity: 0 }}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ delay: 0.1 * idx }}
                      className="p-3 bg-primary/5 rounded-2xl border border-primary/10 text-right"
                      dir="rtl"
                    >
                      <h3 className="text-[9px] font-black text-primary mb-0.5 uppercase tracking-widest opacity-60">
                        {dhikr.title}
                      </h3>
                      <p className="text-base font-bold text-card-foreground leading-relaxed">
                        {dhikr.text}
                      </p>
                    </motion.div>
                  ))}
                </div>

                <div className="grid gap-2">
                  {reminders.map((reminder, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.4 + i * 0.1 }}
                      className="flex items-start gap-2.5 p-2.5 bg-muted/30 rounded-xl border border-muted/50"
                    >
                      <Sparkles size={14} className="text-amber-500 mt-0.5 shrink-0" />
                      <p className="text-xs text-muted-foreground">{reminder}</p>
                    </motion.div>
                  ))}
                </div>

                {prayerTimes && (
                  <motion.div
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.7 }}
                    className="mt-4 p-3 bg-emerald-500/5 rounded-2xl border border-emerald-500/20"
                  >
                    <h3 className="text-xs font-bold text-emerald-500 mb-3 uppercase tracking-wider flex items-center gap-2">
                      <Clock size={14} />
                      {t.prayer_times} ({userData.city})
                    </h3>
                    <div className="grid grid-cols-5 gap-2 text-center" dir="ltr">
                      {Object.entries(prayerTimes).map(([name, time]) => (
                        <div key={name}>
                          <p className="text-[10px] text-muted-foreground">{name}</p>
                          <p className="text-xs font-bold text-card-foreground">{time}</p>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                )}
              </div>

              <div className="flex justify-center mt-6">
                <Button onClick={onClose} className="px-8 h-10 rounded-full font-black bg-gradient-to-r from-primary to-emerald-500 hover:opacity-90 transition-all shadow-lg shadow-primary/20 text-sm">
                  {t.close}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
