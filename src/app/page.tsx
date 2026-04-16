"use client";
import React, { useEffect } from 'react';
import OnboardingFlow from '@/components/onboarding/OnboardingFlow';
import Dashboard from '@/components/dashboard/Dashboard';
import { useAppContext } from '@/context/AppContext';
export default function Home() {
  const { userData, isLoading, setUserData } = useAppContext();

  useEffect(() => {
    if (userData && !userData.sessionStartTime) {
      setTimeout(() => {
        setUserData({ ...userData, sessionStartTime: new Date().toISOString() });
      }, 0);
    }
  }, [userData, setUserData]);

  if (isLoading) return null;
  if (!userData) return <OnboardingFlow />;
  return <Dashboard />;
}
