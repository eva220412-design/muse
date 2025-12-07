import React, { useState } from 'react';
import NewsSection from './components/NewsSection';
import EntertainmentSection from './components/EntertainmentSection';
import InspirationSection from './components/InspirationSection';
import { ViewState } from './types';
import { Layout, Zap, MonitorPlay } from 'lucide-react';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewState>('news');

  const renderView = () => {
    switch (currentView) {
      case 'news':
        return <NewsSection />;
      case 'entertainment':
        return <EntertainmentSection />;
      case 'inspiration':
        return <InspirationSection />;
      default:
        return <NewsSection />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row font-sans">
      {/* Sidebar Navigation (Desktop) / Topbar (Mobile) */}
      <nav className="md:w-64 bg-white border-r border-gray-200 flex-shrink-0 flex md:flex-col fixed md:sticky top-0 z-50 w-full md:h-screen shadow-sm md:shadow-none">
        <div className="p-6 md:p-8 flex items-center justify-between md:block">
          <h1 className="text-2xl font-serif font-bold tracking-tight text-primary">
            Muse<span className="text-accent">&</span>Metrics
          </h1>
          <div className="md:hidden">
             {/* Mobile Menu Toggle could go here, but simple tabs are enough for now */}
          </div>
        </div>

        <div className="flex md:flex-col space-x-2 md:space-x-0 md:space-y-2 p-2 md:p-4 w-full overflow-x-auto md:overflow-visible">
          <NavButton 
            active={currentView === 'news'} 
            onClick={() => setCurrentView('news')}
            icon={<Layout size={20} />}
            label="Briefing"
          />
          <NavButton 
            active={currentView === 'entertainment'} 
            onClick={() => setCurrentView('entertainment')}
            icon={<MonitorPlay size={20} />}
            label="Entertainment"
          />
          <NavButton 
            active={currentView === 'inspiration'} 
            onClick={() => setCurrentView('inspiration')}
            icon={<Zap size={20} />}
            label="Inspiration"
          />
        </div>

        <div className="hidden md:block mt-auto p-6 text-xs text-gray-400">
          <p>&copy; 2024 Muse & Metrics</p>
          <p className="mt-1">Designed with AI</p>
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-10 mt-16 md:mt-0 max-w-7xl mx-auto w-full">
        {renderView()}
      </main>
    </div>
  );
};

const NavButton: React.FC<{ active: boolean; onClick: () => void; icon: React.ReactNode; label: string }> = ({ active, onClick, icon, label }) => (
  <button
    onClick={onClick}
    className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 whitespace-nowrap md:w-full
      ${active 
        ? 'bg-black text-white shadow-md' 
        : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900'
      }`}
  >
    <span className={`${active ? 'text-white' : 'text-gray-400 group-hover:text-gray-600'}`}>
      {icon}
    </span>
    <span className="font-medium">{label}</span>
  </button>
);

export default App;
