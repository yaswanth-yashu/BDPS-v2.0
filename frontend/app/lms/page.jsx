'use client';

import { useState } from 'react';
import Dashboard from '@/components/Dashboard';

export default function LmsDashboardPage() {
  const [completed, setCompleted] = useState({});
  return <Dashboard completed={completed} />;
}
