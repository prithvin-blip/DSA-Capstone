import { useState } from 'react';
import { Code2 } from 'lucide-react';
import { BankApplicationView } from './components/BankApplicationView';
import { CodePreviewModal } from './components/CodePreviewModal';
import { StudyReportView } from './components/StudyReportView';
import { MAIN_C_SOURCE } from './data/cSourceCode';
import {
  BankSessionState,
  createInitialSession,
  executeGenerateToken,
  executePeekCustomer,
  executeServeCustomer,
} from './engine/circularQueueEngine';

type ActiveTab = 'application' | 'report';

const NAV_TABS: Array<{ id: ActiveTab; label: string }> = [
  { id: 'application', label: 'Application' },
  { id: 'report', label: 'Study Report' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('application');
  const [session, setSession] = useState<BankSessionState>(() => createInitialSession());
  const [codeModalOpen, setCodeModalOpen] = useState(false);

  function handleDownloadC() {
    const blob = new Blob([MAIN_C_SOURCE], { type: 'text/x-csrc;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'main.c';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
      {/* Compact 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#E2E8F0]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-12 flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('application')}
            className="font-display text-sm sm:text-base font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Bank Token Desk
          </button>

          {/* Zone 2: Clean Top-Level Navigation Tabs */}
          <nav className="flex items-center gap-5 h-full" aria-label="Primary navigation">
            {NAV_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`h-full inline-flex items-center px-1 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                    isActive
                      ? 'text-[#047857] border-[#059669] font-semibold'
                      : 'text-[#475569] border-transparent hover:text-[#0F172A]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Preview / Download main.c Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setCodeModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-[#059669] hover:bg-[#047857] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Code2 className="w-3.5 h-3.5" />
              main.c Code
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1280px] w-full mx-auto px-4 sm:px-6 py-4 sm:py-5">
        {activeTab === 'application' && (
          <BankApplicationView
            session={session}
            onGenerateToken={(name) =>
              setSession((prev) => executeGenerateToken(prev, name))
            }
            onServeCustomer={() =>
              setSession((prev) => executeServeCustomer(prev))
            }
            onPeekCustomer={() =>
              setSession((prev) => executePeekCustomer(prev))
            }
            onResetQueue={() => setSession(createInitialSession())}
          />
        )}

        {activeTab === 'report' && <StudyReportView />}
      </main>

      {/* Quiet Compact Footer */}
      <footer className="no-print border-t border-[#E2E8F0] bg-white mt-4">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#64748B]">
          <span>1BAI303 – Data Structures and Applications · Bank Token Management System</span>
          <span>Circular Queue · Fixed Capacity 5 · Standard C11</span>
        </div>
      </footer>

      {/* C11 Source Preview & Download Modal */}
      <CodePreviewModal
        open={codeModalOpen}
        onClose={() => setCodeModalOpen(false)}
        onDownloadC={handleDownloadC}
      />
    </div>
  );
}
