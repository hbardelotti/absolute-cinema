import React, { useState, useEffect } from 'react';
import { Star, BookOpen, X, Trash2, Edit3, ExternalLink } from 'lucide-react';
import { fetchMovieDetails, extractProviders } from '../services/tmdb';
import { sanitizeInput } from '../utils/auth';
import { formatDate } from '../utils/formatDate';
import ConfirmDialog from './ConfirmDialog';
import Toast from './Toast';

export default function MovieModal({ movie, onClose, library = [], setLibrary }) {
  const existingItem = library?.find(item => item.id === movie.id);
  const [status, setStatus] = useState(existingItem?.status || 'plan_to_watch');
  const [personalRating, setPersonalRating] = useState(existingItem?.personalRating || 0);
  const [notes, setNotes] = useState(existingItem?.notes || '');
  const [isEditing, setIsEditing] = useState(!existingItem);

  const [details, setDetails] = useState(null);
  const [providers, setProviders] = useState({ link: null, streaming: [], rent: [], buy: [] });
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [detailsError, setDetailsError] = useState(null);

  const [confirmDialog, setConfirmDialog] = useState({ open: false, type: '' });
  const [toast, setToast] = useState(null);

  useEffect(() => {
    if (!movie?.id) return;
    let cancelled = false;
    setLoadingDetails(true);
    setDetailsError(null);

    fetchMovieDetails(movie.id)
      .then(data => {
        if (cancelled) return;
        setDetails(data);
        setProviders(extractProviders(data['watch/providers']));
        setLoadingDetails(false);
      })
      .catch(() => {
        if (cancelled) return;
        setDetailsError('Não foi possível carregar detalhes adicionais.');
        setLoadingDetails(false);
      });

    return () => { cancelled = true; };
  }, [movie.id]);

  const handleSave = () => {
    if (existingItem) {
      setConfirmDialog({ open: true, type: 'save' });
      return;
    }
    performSave();
  };

  const performSave = () => {
    const newItem = {
      ...movie,
      status,
      personalRating: status === 'watched' ? personalRating : null,
      notes: status === 'watched' ? sanitizeInput(notes) : '',
      genre_ids: details?.genres?.map(g => g.id) || movie.genre_ids || []
    };

    if (existingItem) {
      setLibrary(library.map(item => item.id === movie.id ? newItem : item));
      setToast({ message: `"${movie.title}" atualizado na biblioteca!`, type: 'success' });
    } else {
      setLibrary([...library, newItem]);
      setToast({ message: `"${movie.title}" adicionado à biblioteca!`, type: 'success' });
    }
    setIsEditing(false);
  };

  const confirmSave = () => {
    setConfirmDialog({ open: false, type: '' });
    performSave();
  };

  const handleRemove = () => {
    setConfirmDialog({ open: true, type: 'remove' });
  };

  const confirmRemove = () => {
    setConfirmDialog({ open: false, type: '' });
    setLibrary(library.filter(item => item.id !== movie.id));
    setToast({ message: `"${movie.title}" removido da biblioteca.`, type: 'remove' });
    setTimeout(() => onClose(), 400);
  };

  const handleEditClick = () => {
    setConfirmDialog({ open: true, type: 'edit' });
  };

  const confirmEdit = () => {
    setConfirmDialog({ open: false, type: '' });
    setStatus(existingItem?.status || 'plan_to_watch');
    setPersonalRating(existingItem?.personalRating || 0);
    setNotes(existingItem?.notes || '');
    setIsEditing(true);
    setToast({ message: `Editando "${movie.title}"...`, type: 'info' });
  };

  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const renderProviderLogo = (p, index) => {
    if (!p.logo) return null;
    if (providers.link) {
      return (
        <a key={`${p.name}-${index}`} href={providers.link} target="_blank" rel="noopener noreferrer" title={`Assistir em ${p.name}`}>
          <img src={p.logo} alt={p.name} className="w-8 h-8 rounded-md bg-slate-800 object-contain hover:ring-2 hover:ring-rose-500 transition" loading="lazy" />
        </a>
      );
    }
    return (
      <img key={`${p.name}-${index}`} src={p.logo} alt={p.name} title={p.name} className="w-8 h-8 rounded-md bg-slate-800 object-contain" loading="lazy" />
    );
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in" role="dialog" aria-modal="true" aria-labelledby="movie-title" onClick={handleBackdropClick}>
        <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col md:flex-row animate-scale-in relative">

          <button onClick={onClose} className="absolute top-4 right-4 z-10 bg-slate-800/90 hover:bg-rose-600 text-white p-2 rounded-full transition-all duration-200 hover:rotate-90 hover:scale-110" aria-label="Fechar modal" title="Fechar">
            <X size={18} aria-hidden="true" />
          </button>

          <div className="md:w-1/3 bg-slate-950 hidden md:block">
            <img src={movie.poster_path} alt={movie.title} className="w-full h-full object-cover" />
          </div>

          <div className="w-full md:w-2/3 p-6 md:p-10 overflow-y-auto">
            <h2 id="movie-title" className="text-3xl font-bold text-white mb-4">{movie.title}</h2>

            <div className="flex items-center gap-2 mb-6 text-amber-400 font-bold bg-slate-800 w-fit px-3 py-1 rounded-full text-sm">
              <Star size={16} fill="currentColor" aria-hidden="true" /> {movie.vote_average?.toFixed(1)} <span className="text-slate-500 font-normal ml-1">TMDB</span>
            </div>

            <div className="mb-6">
              <h3 className="text-slate-500 text-xs uppercase font-bold mb-2 tracking-widest">Sinopse</h3>
              <p className="text-slate-300 leading-relaxed italic">{movie.overview || "Sem descrição disponível."}</p>
            </div>

            {loadingDetails && (
              <div className="mb-6 flex items-center gap-2 text-slate-500 text-sm">
                <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-rose-500"></div>
                Carregando detalhes...
              </div>
            )}

            {detailsError && (
              <div className="mb-6 text-amber-400 text-sm bg-amber-500/10 px-3 py-2 rounded-lg border border-amber-500/20 animate-fade-in">
                {detailsError}
              </div>
            )}

            {details?.genres && details.genres.length > 0 && (
              <div className="mb-6">
                <h3 className="text-slate-500 text-xs uppercase font-bold mb-2 tracking-widest">Gêneros</h3>
                <div className="flex flex-wrap gap-2">
                  {details.genres.map(g => (
                    <span key={g.id} className="px-3 py-1 bg-slate-800 text-slate-300 rounded-full text-xs font-semibold border border-slate-700 transition-colors hover:border-rose-500/50 hover:text-white">
                      {g.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {details && (
              <div className="mb-6 grid grid-cols-2 gap-3">
                <div className="bg-slate-800/50 rounded-xl p-3 text-center border border-slate-700 transition-colors hover:border-slate-600">
                  <p className="text-xs text-slate-500 uppercase font-bold mb-1">Duração</p>
                  <p className="text-lg font-bold text-white">{details.runtime ? `${details.runtime} min` : 'N/A'}</p>
                </div>
                <div className="bg-slate-800/50 rounded-xl p-3 text-center border border-slate-700 transition-colors hover:border-slate-600">
                  <p className="text-xs text-slate-500 uppercase font-bold mb-1">Lançamento</p>
                  <p className="text-lg font-bold text-white">{formatDate(details.release_date)}</p>
                </div>
              </div>
            )}

            {(providers.streaming.length > 0 || providers.rent.length > 0 || providers.buy.length > 0) && (
              <div className="mb-6">
                <h3 className="text-slate-500 text-xs uppercase font-bold mb-2 tracking-widest">
                  Onde Assistir (Brasil)
                  {providers.link && (
                    <a href={providers.link} target="_blank" rel="noopener noreferrer" className="ml-2 text-rose-400 hover:text-rose-300 font-semibold normal-case tracking-normal text-xs">
                      <ExternalLink size={12} className="inline -mt-0.5" /> Ver no JustWatch
                    </a>
                  )}
                </h3>
                {providers.streaming.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs text-slate-400 mb-1">Streaming</p>
                    <div className="flex flex-wrap gap-2">
                      {providers.streaming.map((p, i) => renderProviderLogo(p, i))}
                    </div>
                  </div>
                )}
                {providers.rent.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs text-slate-400 mb-1">Alugar</p>
                    <div className="flex flex-wrap gap-2">
                      {providers.rent.map((p, i) => renderProviderLogo(p, i))}
                    </div>
                  </div>
                )}
                {providers.buy.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs text-slate-400 mb-1">Comprar</p>
                    <div className="flex flex-wrap gap-2">
                      {providers.buy.map((p, i) => renderProviderLogo(p, i))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {details && providers.streaming.length === 0 && providers.rent.length === 0 && providers.buy.length === 0 && (
              <div className="mb-6">
                <h3 className="text-slate-500 text-xs uppercase font-bold mb-2 tracking-widest">Onde Assistir</h3>
                <p className="text-slate-500 text-sm">Sem informação de disponibilidade no Brasil.</p>
              </div>
            )}

            <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700 transition-colors">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <BookOpen size={20} className="text-rose-500" aria-hidden="true" /> Biblioteca
                </h3>
                {existingItem && !isEditing && (
                  <div className="flex gap-2">
                    <button onClick={handleEditClick} className="text-slate-400 hover:text-amber-400 transition-colors duration-200 hover:scale-110" aria-label="Editar filme na biblioteca" title="Editar">
                      <Edit3 size={18} aria-hidden="true" />
                    </button>
                    <button onClick={handleRemove} className="text-slate-400 hover:text-rose-500 transition-colors duration-200 hover:scale-110" aria-label="Remover filme da biblioteca" title="Remover">
                      <Trash2 size={18} aria-hidden="true" />
                    </button>
                  </div>
                )}
              </div>

              {isEditing ? (
                <div className="space-y-5 animate-fade-in">
                  <div className="flex gap-3">
                    <button onClick={() => setStatus('plan_to_watch')} className={`flex-1 py-2 rounded-lg text-sm font-bold border transition-all duration-200 ${status === 'plan_to_watch' ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-500/25' : 'border-slate-700 text-slate-400 hover:border-slate-500'}`}>QUERO ASSISTIR</button>
                    <button onClick={() => setStatus('watched')} className={`flex-1 py-2 rounded-lg text-sm font-bold border transition-all duration-200 ${status === 'watched' ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-500/25' : 'border-slate-700 text-slate-400 hover:border-slate-500'}`}>ASSISTIDO</button>
                  </div>

                  {status === 'watched' && (
                    <div className="space-y-4 animate-fade-in">
                      <div>
                        <p className="text-xs text-slate-500 mb-2 uppercase font-bold">Sua Nota</p>
                        <div className="flex gap-1">
                          {[1, 2, 3, 4, 5].map(s => (
                            <button key={s} onClick={() => setPersonalRating(s)} aria-label={`Avaliar com ${s} estrela${s > 1 ? 's' : ''}`} className="transition-transform duration-150 hover:scale-125 active:scale-90">
                              <Star size={24} fill={s <= personalRating ? "#fbbf24" : "transparent"} stroke={s <= personalRating ? "#fbbf24" : "#475569"} aria-hidden="true" />
                            </button>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-2 uppercase font-bold">Anotações</p>
                        <textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-white focus:outline-none focus:border-rose-500 h-20 resize-none transition-colors" placeholder="O que achou deste filme?" aria-label="Anotações pessoais sobre o filme" />
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button onClick={handleSave} className="flex-1 bg-rose-600 hover:bg-rose-700 text-white py-2 rounded-lg font-bold transition-all duration-200 hover:shadow-lg hover:shadow-rose-500/25 active:scale-[0.97]">
                      SALVAR
                    </button>
                    <button onClick={() => existingItem ? setIsEditing(false) : onClose()} className="flex-1 bg-slate-700 text-white py-2 rounded-lg font-bold transition-all duration-200 hover:bg-slate-600 active:scale-[0.97]">
                      CANCELAR
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 animate-fade-in">
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${existingItem?.status === 'watched' ? 'bg-emerald-600/20 text-emerald-400' : 'bg-blue-600/20 text-blue-400'}`}>
                      {existingItem?.status === 'watched' ? 'Assistido' : 'Quero Assistir'}
                    </span>
                    {existingItem?.personalRating > 0 && <span className="text-amber-400 font-bold ml-2">Nota: {existingItem?.personalRating}/5</span>}
                  </div>
                  {existingItem?.notes && <p className="text-slate-400 text-sm italic border-l-2 border-rose-500 pl-3">"{sanitizeInput(existingItem?.notes)}"</p>}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmDialog.open && confirmDialog.type === 'remove'}
        title="Remover filme?"
        message={`"${movie.title}" será removido da sua biblioteca. Esta ação não pode ser desfeita.`}
        confirmLabel="Remover"
        cancelLabel="Cancelar"
        onConfirm={confirmRemove}
        onCancel={() => setConfirmDialog({ open: false, type: '' })}
        variant="remove"
      />

      <ConfirmDialog
        open={confirmDialog.open && confirmDialog.type === 'edit'}
        title="Editar filme?"
        message={`Deseja editar as informações de "${movie.title}" na sua biblioteca?`}
        confirmLabel="Editar"
        cancelLabel="Cancelar"
        onConfirm={confirmEdit}
        onCancel={() => setConfirmDialog({ open: false, type: '' })}
        variant="edit"
      />

<ConfirmDialog
  open={confirmDialog.open && confirmDialog.type === 'save'}
  title="Salvar alterações?"
  message={`Deseja salvar as alterações de "${movie.title}" na sua biblioteca?`}
  confirmLabel="Salvar"
  cancelLabel="Cancelar"
  onConfirm={confirmSave}
  onCancel={() => setConfirmDialog({ open: false, type: ''  })}
  variant="save"
/>

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </>
  );
}
