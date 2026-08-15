import React, { useState, useRef, useEffect } from 'react';
import { User, Lock, Trash2, LogOut, ChevronDown, X, Check } from 'lucide-react';
import ConfirmDialog from './ConfirmDialog';
import Toast from './Toast';
import { updateUserName, changePassword, deleteUserAccount } from '../utils/auth';

export default function ProfileMenu({ user, setUser, onLogout, onDeleteAccount }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  const [view, setView] = useState('menu');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const [newName, setNewName] = useState(user.name);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [logoutToast, setLogoutToast] = useState(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  useEffect(() => {
    if (!open) {
      setTimeout(() => {
        setView('menu');
        setMessage(null);
        setLoading(false);
        setNewName(user.name);
        setCurrentPassword('');
        setNewPassword('');
        setConfirmNewPassword('');
        setConfirmDelete(false);
      }, 200);
    }
  }, [open, user.name]);

  const handleMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 4000);
  };

  const handleNameSave = async () => {
    if (newName.trim().length < 2) {
      handleMessage('O nome deve ter pelo menos 2 caracteres.', 'error');
      return;
    }
    setLoading(true);
    try {
      const updated = await updateUserName(user.email, newName.trim());
      setUser({ ...user, name: updated.name });
      handleMessage('Nome alterado com sucesso!', 'success');
    } catch (err) {
      handleMessage(err.message || 'Erro ao alterar nome.', 'error');
    }
    setLoading(false);
  };

  const handlePasswordSave = async () => {
    if (!currentPassword) {
      handleMessage('Digite sua senha atual.', 'error');
      return;
    }
    if (newPassword.length < 6) {
      handleMessage('A nova senha deve ter pelo menos 6 caracteres.', 'error');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      handleMessage('As senhas não coincidem.', 'error');
      return;
    }
    setLoading(true);
    try {
      await changePassword(user.email, currentPassword, newPassword);
      handleMessage('Senha alterada com sucesso!', 'success');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      handleMessage(err.message || 'Erro ao alterar senha.', 'error');
    }
    setLoading(false);
  };

  const handleDeleteConfirm = async () => {
    setLoading(true);
    try {
      await deleteUserAccount(user.email);
      onDeleteAccount();
    } catch (err) {
      handleMessage(err.message || 'Erro ao deletar conta.', 'error');
    }
    setLoading(false);
  };

  const handleLogoutConfirm = () => {
    setConfirmLogout(false);
    setLogoutToast({ message: 'Você saiu da sua conta.', type: 'info' });
    setTimeout(() => onLogout(), 500);
  };

  const renderMenu = () => (
    <div className="py-2">
      <button
        onClick={() => setView('name')}
        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-300 hover:bg-slate-800 transition-colors"
      >
        <User size={16} className="text-slate-500" />
        Alterar nome de usuário
      </button>
      <button
        onClick={() => setView('password')}
        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-300 hover:bg-slate-800 transition-colors"
      >
        <Lock size={16} className="text-slate-500" />
        Alterar senha
      </button>
      <div className="my-1 border-t border-slate-800" />
      <button
        onClick={() => setView('delete')}
        className="w-full flex items-center gap-3 px-4 py-3 text-sm text-rose-400 hover:bg-rose-500/10 transition-colors"
      >
        <Trash2 size={16} />
        Deletar conta
      </button>
    </div>
  );

  const renderNameForm = () => (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-bold text-white">Alterar Nome</h4>
        <button onClick={() => setView('menu')} className="text-slate-500 hover:text-white transition-colors" aria-label="Voltar">
          <X size={16} />
        </button>
      </div>
      <div>
        <label className="block text-xs text-slate-400 mb-1.5">Novo nome</label>
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500 transition-colors"
          placeholder="Seu novo nome"
        />
      </div>
      <button
        onClick={handleNameSave}
        disabled={loading}
        className="w-full bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-all disabled:opacity-60"
      >
        {loading ? 'Salvando...' : 'Salvar'}
      </button>
    </div>
  );

  const renderPasswordForm = () => (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-bold text-white">Alterar Senha</h4>
        <button onClick={() => setView('menu')} className="text-slate-500 hover:text-white transition-colors" aria-label="Voltar">
          <X size={16} />
        </button>
      </div>
      <div>
        <label className="block text-xs text-slate-400 mb-1.5">Senha atual</label>
        <input
          type="password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500 transition-colors"
          placeholder="Digite sua senha atual"
        />
      </div>
      <div>
        <label className="block text-xs text-slate-400 mb-1.5">Nova senha</label>
        <input
          type="password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500 transition-colors"
          placeholder="Mínimo 6 caracteres"
        />
      </div>
      <div>
        <label className="block text-xs text-slate-400 mb-1.5">Confirmar nova senha</label>
        <input
          type="password"
          value={confirmNewPassword}
          onChange={(e) => setConfirmNewPassword(e.target.value)}
          className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-rose-500 transition-colors"
          placeholder="Repita a nova senha"
        />
      </div>
      <button
        onClick={handlePasswordSave}
        disabled={loading}
        className="w-full bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-all disabled:opacity-60"
      >
        {loading ? 'Salvando...' : 'Salvar'}
      </button>
    </div>
  );

  const renderDeleteView = () => (
    <div className="p-4 space-y-4 animate-fade-in">
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-bold text-rose-400">Deletar Conta</h4>
        <button onClick={() => setView('menu')} className="text-slate-500 hover:text-white transition-colors" aria-label="Voltar">
          <X size={16} />
        </button>
      </div>
      <p className="text-xs text-slate-400 leading-relaxed">
        Esta ação é permanente e não pode ser desfeita. Sua conta e toda a sua biblioteca serão removidas.
      </p>
      <button
        onClick={() => setConfirmDelete(true)}
        className="w-full bg-rose-600 hover:bg-rose-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-all"
      >
        <Trash2 size={14} className="inline -mt-0.5 mr-1" />
        Deletar minha conta
      </button>
    </div>
  );

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-full border border-white/10 bg-slate-900/80 px-3 py-2 text-slate-300 hover:border-rose-500 hover:text-rose-400 transition-all duration-300 hover:shadow-lg hover:shadow-rose-500/10"
        aria-expanded={open}
        aria-haspopup="true"
        aria-label="Menu do perfil"
      >
        <User size={16} aria-hidden="true" />
        <ChevronDown size={14} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>

      {open && (
        <div className="absolute right-0 sm:right-0 top-full mt-2 w-[calc(100vw-2rem)] sm:w-72 max-w-[18rem] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl shadow-black/50 z-[100] overflow-hidden animate-scale-in">
          {message && (
            <div className={`mx-4 mt-4 px-3 py-2 rounded-xl text-xs font-medium flex items-center gap-2 animate-fade-in ${
              message.type === 'success'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                : 'bg-rose-500/15 text-rose-400 border border-rose-500/20'
            }`}>
              {message.type === 'success' ? <Check size={14} /> : <X size={14} />}
              {message.text}
            </div>
          )}

          {view === 'menu' && renderMenu()}
          {view === 'name' && renderNameForm()}
          {view === 'password' && renderPasswordForm()}
          {view === 'delete' && renderDeleteView()}

          {view === 'menu' && (
            <div className="border-t border-slate-800">
              <button
                onClick={() => { setOpen(false); setConfirmLogout(true); }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-400 hover:bg-slate-800 hover:text-rose-400 transition-colors"
              >
                <LogOut size={16} />
                Sair
              </button>
            </div>
          )}
        </div>
      )}

      <ConfirmDialog
        open={confirmDelete}
        title="Deletar conta permanentemente?"
        message="Sua conta e toda a sua biblioteca serão removidas para sempre. Esta ação não pode ser desfeita."
        confirmLabel="Deletar conta"
        cancelLabel="Cancelar"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setConfirmDelete(false)}
        variant="remove"
      />

      <ConfirmDialog
        open={confirmLogout}
        title="Sair da conta?"
        message="Deseja realmente sair da sua conta? Você precisará fazer login novamente para acessar sua biblioteca."
        confirmLabel="Sair"
        cancelLabel="Cancelar"
        onConfirm={handleLogoutConfirm}
        onCancel={() => setConfirmLogout(false)}
        variant="logout"
      />

      {logoutToast && <Toast message={logoutToast.message} type={logoutToast.type} onClose={() => setLogoutToast(null)} />}
    </div>
  );
}
