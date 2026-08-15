import React, { useState } from 'react';
import { BookOpen, CheckCircle, Film, Sparkles, FolderHeart, LogOut } from 'lucide-react';
import { hashPassword, generateSalt, sanitizeInput, loginUser, registerUser, checkEmailExists, loadLibraryAsync } from '../utils/auth';

export default function Auth({ onLogin, loggedOutName }) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loadingAuth, setLoadingAuth] = useState(false);
  const [registeredName, setRegisteredName] = useState('');
  const [showLogoutScreen, setShowLogoutScreen] = useState(!!loggedOutName);

  const switchTab = (toLogin) => {
    if (isLogin === toLogin) return;
    setError('');
    setIsLogin(toLogin);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoadingAuth(true);

    if (isLogin) {
      try {
        const user = await loginUser(email, password);
        const userLibrary = await loadLibraryAsync(user.email);
        onLogin(user, userLibrary);
      } catch (err) {
        setError(err.message || 'Credenciais inválidas!');
      }
    } else {
      if (!email.includes('@') || !email.includes('.')) {
        setError('Digite um email válido!');
        setLoadingAuth(false);
        return;
      }
      if (password !== confirmPassword) {
        setError('Senhas não coincidem!');
        setLoadingAuth(false);
        return;
      }
      if (password.length < 6) {
        setError('Senha deve ter pelo menos 6 caracteres!');
        setLoadingAuth(false);
        return;
      }
      if (name.trim().length < 2) {
        setError('Digite seu nome completo!');
        setLoadingAuth(false);
        return;
      }

      try {
        const emailExists = await checkEmailExists(email);
        if (emailExists) {
          setError('Este email já está cadastrado!');
          setLoadingAuth(false);
          return;
        }

        const salt = generateSalt();
        const passwordHash = await hashPassword(password, salt);
        await registerUser({ name, email, passwordHash, salt });
        setRegisteredName(name);
        setLoadingAuth(false);
      } catch (err) {
        setError(err.message || 'Erro ao cadastrar!');
      }
    }

    setLoadingAuth(false);
  };

  const handleSuccessContinue = async () => {
    try {
      const user = await loginUser(email, password);
      onLogin(user, []);
    } catch {
      setIsLogin(true);
    }
  };

  const renderSuccessScreen = (icon, iconColor, iconBg, ringColor, title, subtitle, message, buttonText, onContinue) => (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md text-center animate-fade-in-up">
        <div className={`mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full ${iconBg} ring-2 ${ringColor} animate-success-pop`}>
          {icon}
        </div>
        <h2 className="text-3xl font-black text-white mb-2">{title}</h2>
        {subtitle && (
          <p className="text-slate-400 text-lg mb-2">
            {subtitle}
          </p>
        )}
        <p className="text-slate-500 text-sm mb-8">{message}</p>
        <button
          onClick={onContinue}
          className="w-full bg-rose-600 hover:bg-rose-700 text-white font-semibold py-4 rounded-3xl transition-all hover:shadow-lg hover:shadow-rose-500/25 active:scale-[0.98]"
        >
          {buttonText}
        </button>
      </div>
    </div>
  );

  if (showLogoutScreen) {
    return renderSuccessScreen(
      <LogOut size={48} className="text-slate-300" aria-hidden="true" />,
      'text-slate-300',
      'bg-slate-500/15',
      'ring-slate-500/30',
      'Até logo!',
      loggedOutName ? <>Volte sempre, <span className="text-rose-400 font-bold">{loggedOutName}</span>!</> : null,
      'Você saiu da sua conta com sucesso. Até a próxima sessão!',
      'Entrar novamente',
      () => setShowLogoutScreen(false)
    );
  }

  if (registeredName) {
    return renderSuccessScreen(
      <CheckCircle size={48} className="text-emerald-400" aria-hidden="true" />,
      'text-emerald-400',
      'bg-emerald-500/15',
      'ring-emerald-500/30',
      'Cadastro realizado!',
      <>Bem-vindo(a), <span className="text-rose-400 font-bold">{registeredName}</span>!</>,
      'Sua conta foi criada com sucesso. Agora você pode começar a montar sua biblioteca cinematográfica.',
      'Começar agora',
      handleSuccessContinue
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-10 xl:grid-cols-[1.05fr_0.95fr] items-center">
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900/90 p-10 shadow-2xl shadow-slate-950/30 animate-slide-in-left">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(244,114,182,0.16),transparent_25%),radial-gradient(circle_at_bottom_right,rgba(59,130,246,0.14),transparent_28%)] pointer-events-none"></div>

            <div className="absolute -top-20 -right-20 w-60 h-60 bg-rose-500/5 rounded-full blur-3xl pointer-events-none animate-pulse-soft"></div>
            <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-blue-500/5 rounded-full blur-3xl pointer-events-none animate-pulse-soft" style={{ animationDelay: '1s' }}></div>

            <div className="relative space-y-8">
              <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.35em] text-rose-200 shadow-sm animate-float">
                <BookOpen size={18} aria-hidden="true" /> Absolute Cinema
              </div>
              <div>
                <h1 className="text-4xl sm:text-5xl font-black tracking-tight text-white">
                  Seu cinema, <br />
                  <span className="bg-gradient-to-r from-rose-400 to-pink-300 bg-clip-text text-transparent">suas regras.</span>
                </h1>
                <p className="mt-4 max-w-2xl text-slate-300 leading-8">Organize os filmes que você já viu e os que quer assistir. Avalie, anote e tenha sua biblioteca cinematográfica sempre à mão.</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="group rounded-3xl border border-white/10 bg-slate-950/80 p-6 shadow-lg shadow-slate-950/20 transition-all duration-300 hover:border-rose-500/30 hover:shadow-rose-500/10 card-shimmer">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400 transition-transform duration-300 group-hover:scale-110">
                    <Film size={20} aria-hidden="true" />
                  </div>
                  <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Catálogo</p>
                  <p className="mt-3 text-2xl font-bold text-white">+1.000 Filmes</p>
                </div>
                <div className="group rounded-3xl border border-white/10 bg-slate-950/80 p-6 shadow-lg shadow-slate-950/20 transition-all duration-300 hover:border-amber-500/30 hover:shadow-amber-500/10 card-shimmer">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 transition-transform duration-300 group-hover:scale-110">
                    <Sparkles size={20} aria-hidden="true" />
                  </div>
                  <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Avaliação</p>
                  <p className="mt-3 text-2xl font-bold text-white">Nota Personalizada</p>
                </div>
                <div className="group rounded-3xl border border-white/10 bg-slate-950/80 p-6 shadow-lg shadow-slate-950/20 transition-all duration-300 hover:border-emerald-500/30 hover:shadow-emerald-500/10 card-shimmer sm:col-span-2">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 transition-transform duration-300 group-hover:scale-110">
                    <FolderHeart size={20} aria-hidden="true" />
                  </div>
                  <p className="text-sm uppercase tracking-[0.35em] text-slate-400">Biblioteca</p>
                  <p className="mt-3 text-2xl font-bold text-white">Organize do Seu Jeito</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-white/10 bg-slate-900/95 p-8 shadow-2xl shadow-slate-950/40 animate-slide-in-right">
            <div className="mb-8 text-center">
              <h2 className="text-3xl font-black text-white">
                {isLogin ? 'Bem-vindo de volta' : 'Criar conta'}
              </h2>
              <p className="mt-3 text-slate-400">
                {isLogin ? 'Entre com seu e-mail para acessar sua biblioteca.' : 'Cadastre-se para começar sua biblioteca cinematográfica.'}
              </p>
            </div>

            <div className="flex mb-6 rounded-full bg-slate-950 border border-slate-800 text-sm font-semibold shadow-inner shadow-slate-950/20 relative">
              <div
                className="absolute inset-y-0 w-1/2 bg-rose-600 rounded-full transition-transform duration-300 ease-in-out"
                style={{ transform: isLogin ? 'translateX(0)' : 'translateX(100%)' }}
              />
              <button
                onClick={() => switchTab(true)}
                className={`flex-1 py-3 relative z-10 transition-colors duration-300 ${isLogin ? 'text-white' : 'text-slate-400 hover:text-white'}`}
                aria-selected={isLogin}
                role="tab"
              >
                Entrar
              </button>
              <button
                onClick={() => switchTab(false)}
                className={`flex-1 py-3 relative z-10 transition-colors duration-300 ${!isLogin ? 'text-white' : 'text-slate-400 hover:text-white'}`}
                aria-selected={!isLogin}
                role="tab"
              >
                Cadastrar
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div
                className="grid transition-all duration-300 ease-in-out"
                style={{
                  gridTemplateRows: isLogin ? '0fr' : '1fr',
                  opacity: isLogin ? 0 : 1,
                }}
              >
                <div className="overflow-hidden">
                  <div className="pb-1">
                    <label htmlFor="name-register" className="block text-sm font-medium text-slate-400 mb-2">Nome Completo</label>
                    <input
                      id="name-register"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-3xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-rose-500 transition-all"
                      required={!isLogin}
                      tabIndex={isLogin ? -1 : undefined}
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="email-auth" className="block text-sm font-medium text-slate-400 mb-2">Email</label>
                <input
                  id="email-auth"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-3xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-rose-500 transition-all"
                  required
                />
              </div>

              <div>
                <label htmlFor="password-auth" className="block text-sm font-medium text-slate-400 mb-2">Senha</label>
                <input
                  id="password-auth"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-3xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-rose-500 transition-all"
                  required
                />
              </div>

              <div
                className="grid transition-all duration-300 ease-in-out"
                style={{
                  gridTemplateRows: isLogin ? '0fr' : '1fr',
                  opacity: isLogin ? 0 : 1,
                }}
              >
                <div className="overflow-hidden">
                  <div className="pb-1">
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-slate-400 mb-2">Confirmar Senha</label>
                    <input
                      id="confirmPassword"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-3xl px-5 py-4 text-white focus:outline-none focus:ring-2 focus:ring-rose-500 transition-all"
                      required={!isLogin}
                      tabIndex={isLogin ? -1 : undefined}
                    />
                  </div>
                </div>
              </div>

              {error && (
                <p className="text-rose-500 text-sm mt-2 bg-rose-500/10 p-3 rounded-3xl border border-rose-500/20 animate-fade-in" role="alert">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loadingAuth}
                className="w-full bg-rose-600 hover:bg-rose-700 text-white font-semibold py-4 rounded-3xl transition-all hover:shadow-lg hover:shadow-rose-500/25 active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loadingAuth ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></span>
                    {isLogin ? 'Verificando...' : 'Registrando...'}
                  </span>
                ) : isLogin ? 'Entrar' : 'Cadastrar'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
