import React from 'react';
import { BudgetProvider, useBudget } from './context/BudgetContext';
import { AppRoute } from './types';
import { Welcome, Login, Register, VerifyOTP, ForgotPassword } from './pages/Auth';
import { Onboarding } from './pages/Onboarding';
import { Dashboard } from './pages/Dashboard';
import { Envelopes } from './pages/Envelopes';
import { EnvelopeDetail } from './pages/EnvelopeDetail';
import { Projects } from './pages/Projects';
import { ProjectDetail } from './pages/ProjectDetail';
import { Cards } from './pages/Cards';
import { Settings } from './pages/Settings';
import { MoneyPots } from './pages/MoneyPots';
import { MoneyPotDetail } from './pages/MoneyPotDetail';
import { MoneyPotContribute } from './pages/MoneyPotContribute';

const Router = () => {
  const { currentRoute } = useBudget();

  switch (currentRoute) {
    case AppRoute.WELCOME: return <Welcome />;
    case AppRoute.LOGIN: return <Login />;
    case AppRoute.REGISTER: return <Register />;
    case AppRoute.VERIFY: return <VerifyOTP />;
    case AppRoute.FORGOT_PASSWORD: return <ForgotPassword />;
    case AppRoute.ONBOARDING: return <Onboarding />;
    case AppRoute.DASHBOARD: return <Dashboard />;
    case AppRoute.ENVELOPES: return <Envelopes />;
    case AppRoute.ENVELOPE_DETAIL: return <EnvelopeDetail />;
    case AppRoute.PROJECTS: return <Projects />;
    case AppRoute.PROJECT_DETAIL: return <ProjectDetail />;
    case AppRoute.CARDS: return <Cards />;
    case AppRoute.SETTINGS: return <Settings />;
    case AppRoute.MONEY_POTS: return <MoneyPots />;
    case AppRoute.MONEY_POT_DETAIL: return <MoneyPotDetail />;
    case AppRoute.MONEY_POT_CONTRIBUTE: return <MoneyPotContribute />;
    default: return <Welcome />;
  }
};

const App = () => {
  return (
    <BudgetProvider>
      <Router />
    </BudgetProvider>
  );
};

export default App;