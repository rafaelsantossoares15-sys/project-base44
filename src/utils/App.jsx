import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';

import AppLayout from './components/layout/AppLayout';
import Dashboard from './pages/Dashboard';
import FinancialAnalysis from './pages/FinancialAnalysis';
import AddTransaction from './pages/AddTransaction';
import HousePage from './pages/HousePage';
import Profile from './pages/Profile';
import BanksManage from './pages/BanksManage';
import CardsManage from './pages/CardsManage';
import CategoriesManage from './pages/CategoriesManage';
import JointAccount from './pages/JointAccount';
import AIAssistant from './pages/AIAssistant';
import TermsPage from './pages/TermsPage';
import PremiumPage from './pages/PremiumPage';
import NotificationsPage from './pages/NotificationsPage';
import PrivacyPage from './pages/PrivacyPage';
import AllBillsPage from './pages/AllBillsPage';
import StatementPage from './pages/StatementPage';
import InvestmentsPage from './pages/InvestmentsPage';
import GoalsPage from './pages/GoalsPage';
import TermsGate from './components/TermsGate';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto"></div>
          <p className="text-sm text-muted-foreground mt-3">Easy Finance</p>
        </div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') return <UserNotRegisteredError />;
    else if (authError.type === 'auth_required') { navigateToLogin(); return null; }
  }

  return (
    <TermsGate>
      <Routes>
        <Route element={<AppLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/analysis" element={<FinancialAnalysis />} />
          <Route path="/add" element={<AddTransaction />} />
          <Route path="/house" element={<HousePage />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/profile/banks" element={<BanksManage />} />
          <Route path="/profile/cards" element={<CardsManage />} />
          <Route path="/profile/categories" element={<CategoriesManage />} />
          <Route path="/profile/joint" element={<JointAccount />} />
          <Route path="/profile/terms" element={<TermsPage />} />
          <Route path="/profile/notifications" element={<NotificationsPage />} />
          <Route path="/profile/privacy" element={<PrivacyPage />} />
          <Route path="/profile/premium" element={<PremiumPage />} />
          <Route path="/ai" element={<AIAssistant />} />
          <Route path="/notifications" element={<NotificationsPage />} />
          <Route path="/all-bills" element={<AllBillsPage />} />
          <Route path="/statement" element={<StatementPage />} />
          <Route path="/investments" element={<InvestmentsPage />} />
          <Route path="/goals" element={<GoalsPage />} />
        </Route>
        <Route path="*" element={<PageNotFound />} />
      </Routes>
    </TermsGate>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <Router>
          <AuthenticatedApp />
        </Router>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App