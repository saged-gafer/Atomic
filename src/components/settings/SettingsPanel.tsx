"use client";
import React, { useState } from 'react';
import { useAppContext } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { translations } from '@/lib/i18n';
import { Settings, Trash2, LogOut, X, User } from 'lucide-react';

export default function SettingsPanel() {
  const { userData, setUserData, clearData } = useAppContext();
  const [isOpen, setIsOpen] = useState(false);

  if (!userData) return null;

  const t = translations[userData.language || 'en'];
  const isRTL = userData.language === 'ar';

  const handleLogout = () => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { username, password, ...rest } = userData;
    setUserData({ ...rest, username: undefined, password: undefined } as typeof userData);
  };

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="p-2 rounded-lg bg-muted hover:bg-muted/80 transition-colors"
        title={t.settings}
      >
        <Settings size={20} className="text-muted-foreground" />
      </button>

      {isOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-xl shadow-xl border border-muted max-w-md w-full p-6" dir={isRTL ? 'rtl' : 'ltr'}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-card-foreground">{t.settings}</h2>
              <button onClick={() => setIsOpen(false)} className="p-1 hover:bg-muted rounded">
                <X size={20} className="text-muted-foreground" />
              </button>
            </div>

            {/* Account Section */}
            <div className="mb-6 p-4 bg-muted rounded-lg">
              <h3 className="font-semibold mb-3 flex items-center gap-2 text-card-foreground">
                <User size={18} />
                {t.username}
              </h3>
              
              {userData.username ? (
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    {t.logged_in_as}: <span className="text-card-foreground font-medium">@{userData.username}</span>
                  </p>
                  {userData.email && (
                    <p className="text-xs text-muted-foreground">
                      {userData.email}
                    </p>
                  )}
                  <Button
                    variant="outline"
                    onClick={handleLogout}
                    className="w-full flex items-center justify-center gap-2 border-red-500/30 hover:bg-red-500/10 hover:text-red-400"
                  >
                    <LogOut size={16} />
                    {t.logout}
                  </Button>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    {t.please_fill_all}
                  </p>
                </div>
              )}
            </div>

            {/* Danger Zone */}
            <div className="p-4 bg-red-500/10 rounded-lg border border-red-500/20">
              <h3 className="font-semibold mb-3 text-red-400 flex items-center gap-2">
                <Trash2 size={18} />
                {t.clear_data}
              </h3>
              <Button
                variant="outline"
                onClick={() => {
                  if (window.confirm(t.clear_data_confirm)) {
                    clearData();
                    setIsOpen(false);
                  }
                }}
                className="w-full border-red-500/30 hover:bg-red-500/20 hover:text-red-400 text-red-400"
              >
                <Trash2 size={16} className="mr-2" />
                {t.clear_data}
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
