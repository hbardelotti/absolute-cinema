import React from 'react';
import { BookOpen, Home as HomeIcon } from 'lucide-react';
import ProfileMenu from './ProfileMenu';

export default function Navbar({ user, setUser, onLogout, onDeleteAccount, activeTab, setActiveTab }) {
  return (
    <nav className="bg-slate-950/95 border-b border-white/10 sticky top-0 z-50 shadow-[0_15px_60px_rgba(0,0,0,0.35)] backdrop-blur-xl">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 shrink-0 animate-slide-in-left">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-300 shadow-lg shadow-rose-500/10 transition-transform duration-300 hover:scale-110">
            <BookOpen size={18} aria-hidden="true" />
          </div>
          <div className="hidden sm:block">
            <div className="text-xs uppercase tracking-[0.3em] text-slate-400">Absolute</div>
            <div className="text-lg font-black text-white tracking-tight leading-none">Cinema</div>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-slate-900/95 p-1 rounded-2xl shadow-inner shadow-slate-950/20 animate-slide-up" role="tablist">
          <button
            onClick={() => setActiveTab('home')}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-2xl text-sm font-semibold transition-all duration-300 ${activeTab === 'home' ? 'bg-rose-600 text-white shadow-lg shadow-rose-500/25' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
            aria-selected={activeTab === 'home'}
            role="tab"
            aria-controls="home-panel"
            title="Ir para a página inicial"
          >
            <HomeIcon size={16} aria-hidden="true" /> <span className="hidden sm:inline">Início</span>
          </button>
          <button
            onClick={() => setActiveTab('library')}
            className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-2xl text-sm font-semibold transition-all duration-300 ${activeTab === 'library' ? 'bg-rose-600 text-white shadow-lg shadow-rose-500/25' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`}
            aria-selected={activeTab === 'library'}
            role="tab"
            aria-controls="library-panel"
            title="Ir para a biblioteca pessoal"
          >
            <BookOpen size={16} aria-hidden="true" /> <span className="hidden sm:inline">Biblioteca</span>
          </button>
        </div>

        <div className="flex items-center gap-3 shrink-0 animate-slide-in-right">
          <span className="text-slate-400 text-sm hidden sm:inline truncate max-w-[160px]">Olá, <strong className="text-white">{user.name}</strong></span>
          <ProfileMenu user={user} setUser={setUser} onLogout={onLogout} onDeleteAccount={onDeleteAccount} />
        </div>
      </div>
    </nav>
  );
}
