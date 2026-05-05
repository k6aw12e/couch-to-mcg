import { useEffect } from 'react';
import { useAppStore } from './store/appStore';
import Header from './components/Header';
import TodayCard from './components/TodayCard';
import TipCard from './components/TipCard';
import ScheduleView from './components/ScheduleView';
import StatsPanel from './components/StatsPanel';
import ProfileModal from './components/ProfileModal';
import LogModal from './components/LogModal';
import EditPlanModal from './components/EditPlanModal';

export default function App() {
  const { loading, activeTab, setActiveTab, showProfileModal, showLogModal, showEditPlanModal, initialize } =
    useAppStore();

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-10 w-10 border-4 border-emerald-500 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />

      <main className="max-w-4xl mx-auto px-4 pb-24">
        {/* Tab bar */}
        <nav className="flex gap-1 bg-white rounded-2xl shadow-sm p-1 mt-4 mb-6">
          {(['today', 'schedule', 'stats'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 capitalize ${
                activeTab === tab
                  ? 'bg-emerald-500 text-white shadow-sm'
                  : 'text-slate-500 hover:text-slate-700 hover:bg-slate-50'
              }`}
            >
              {tab === 'today' ? '🏠 Today' : tab === 'schedule' ? '📅 Schedule' : '📊 Stats'}
            </button>
          ))}
        </nav>

        {/* Content */}
        {activeTab === 'today' && (
          <div className="space-y-4">
            <TodayCard />
            <TipCard />
          </div>
        )}
        {activeTab === 'schedule' && <ScheduleView />}
        {activeTab === 'stats' && <StatsPanel />}
      </main>

      {/* Modals */}
      {showProfileModal && <ProfileModal />}
      {showLogModal && <LogModal />}
      {showEditPlanModal && <EditPlanModal />}
    </div>
  );
}
