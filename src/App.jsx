import React, { useState, useEffect } from 'react';
import Auth from './components/Auth';
import Navbar from './components/Navbar';
import HomeView from './components/HomeView';
import LibraryView from './components/LibraryView';
import { loadLibraryAsync, saveLibrary } from './utils/auth';

export default function App() {
  const [user, setUser] = useState(null);
  const [loggedOutName, setLoggedOutName] = useState(null);
  const [activeTab, setActiveTab] = useState('home');
  const [library, setLibrary] = useState([]);

  useEffect(() => {
    if (user) {
      saveLibrary(user.email, library);
    }
  }, [library, user]);

  const handleLogin = async (currentUser, initialLibrary) => {
    setLoggedOutName(null);
    setUser(currentUser);
    setLibrary(initialLibrary);
  };

  if (!user) {
    return <Auth onLogin={handleLogin} loggedOutName={loggedOutName} />;
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-rose-500 selection:text-white">
      <Navbar
        user={user}
        setUser={setUser}
        onLogout={() => { setLoggedOutName(user?.name || null); setUser(null); setLibrary([]); }}
        onDeleteAccount={() => { setLoggedOutName(null); setUser(null); setLibrary([]); }}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      <main className="container mx-auto px-4 py-8">
        <section className="mb-8 overflow-hidden rounded-[2rem] border border-white/10 bg-[radial-gradient(circle_at_top_left,rgba(244,114,182,0.16),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.14),transparent_28%),#020617] shadow-[0_35px_120px_rgba(0,0,0,0.35)] animate-glow">
          <div className="relative px-6 py-10 sm:px-10 sm:py-14">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(255,255,255,0.08),transparent_25%),radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.15),transparent_28%)] pointer-events-none"></div>
            <div className="relative grid gap-8 lg:grid-cols-[1.4fr_0.9fr] items-center">
              <div className="space-y-6 animate-slide-in-left">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.35em] text-rose-200 shadow-sm">Absolute Cinema</span>
                <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white">Sua sala de cinema pessoal, <span className="bg-gradient-to-r from-rose-400 to-pink-300 bg-clip-text text-transparent">em qualquer lugar.</span></h1>
                <p className="max-w-2xl text-slate-300 text-lg leading-8">Descubra, organize e avalie filmes com uma experiência elegante e cinemática. Cada usuário tem sua própria biblioteca individual e visual exclusivo.</p>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-4 text-center shadow-lg shadow-slate-950/20 transition-all duration-300 hover:border-rose-500/30 hover:shadow-rose-500/10 card-shimmer">
                    <p className="text-3xl font-bold text-white">+1.000</p>
                    <p className="text-sm text-slate-400">filmes disponíveis</p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-4 text-center shadow-lg shadow-slate-950/20 transition-all duration-300 hover:border-rose-500/30 hover:shadow-rose-500/10 card-shimmer">
                    <p className="text-3xl font-bold text-white">Acesso</p>
                    <p className="text-sm text-slate-400">Rápido e elegante</p>
                  </div>
                  <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-4 text-center shadow-lg shadow-slate-950/20 transition-all duration-300 hover:border-rose-500/30 hover:shadow-rose-500/10 card-shimmer">
                    <p className="text-3xl font-bold text-white">Personal</p>
                    <p className="text-sm text-slate-400">Biblioteca por usuário</p>
                  </div>
                </div>
              </div>

              <div className="hidden lg:block rounded-[2rem] border border-white/10 bg-slate-900/90 p-6 shadow-2xl animate-slide-in-right">
                <div className="aspect-[4/3] overflow-hidden rounded-[1.75rem] border border-slate-800 bg-black/80 flex items-center justify-center">
                  <img src="/logo.jpeg" alt="Logo Absolute Cinema" className="h-full w-full object-contain transition-transform duration-700 hover:scale-105" />
                </div>
              </div>
            </div>
          </div>
        </section>

        {activeTab === 'home' ? (
          <HomeView library={library} setLibrary={setLibrary} />
        ) : (
          <LibraryView library={library} setLibrary={setLibrary} />
        )}
      </main>
    </div>
  );
}
