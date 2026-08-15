import React, { useState, useMemo } from 'react';
import { Search, BookOpen, Filter } from 'lucide-react';
import { GENRE_LIST } from '../utils/genres';
import LibraryMovieCard from './LibraryMovieCard';
import MovieModal from './MovieModal';

export default function LibraryView({ library = [], setLibrary }) {
  const [filter, setFilter] = useState('all');
  const [genreFilter, setGenreFilter] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedMovie, setSelectedMovie] = useState(null);

  const filteredLibrary = useMemo(() => {
    return (library || []).filter(item => {
      const matchesFilter = filter === 'all' || item.status === filter;
      const matchesSearch = item.title.toLowerCase().includes(search.toLowerCase());
      const matchesGenre = !genreFilter || (item.genre_ids && item.genre_ids.includes(genreFilter));
      return matchesFilter && matchesSearch && matchesGenre;
    });
  }, [library, filter, search, genreFilter]);

  const availableGenres = useMemo(() => {
    if (!library || library.length === 0) return [];
    const genreIds = new Set();
    library.forEach(item => {
      if (item.genre_ids) {
        item.genre_ids.forEach(id => genreIds.add(id));
      }
    });
    return GENRE_LIST.filter(g => genreIds.has(g.id));
  }, [library]);

  return (
    <div className="animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 animate-slide-up">
        <h2 className="text-3xl font-bold text-white border-l-4 border-rose-500 pl-3">Minha Biblioteca</h2>

        <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
          <div className="relative w-full sm:w-64 group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 group-focus-within:text-rose-400 transition-colors" size={18} aria-hidden="true" />
            <input
              type="text"
              placeholder="Buscar na biblioteca..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 rounded-lg py-2 pl-10 pr-4 text-sm text-white focus:outline-none focus:border-rose-500 transition-all duration-300"
              aria-label="Buscar filmes na biblioteca"
            />
          </div>
        </div>
      </div>

      <div className="mb-6 space-y-3 animate-slide-up">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-500 uppercase font-bold tracking-widest shrink-0">
            <Filter size={14} aria-hidden="true" />
            Status
          </div>
          <div className="flex flex-wrap gap-2">
            {[
              { value: 'all', label: 'Todos' },
              { value: 'watched', label: 'Assistidos' },
              { value: 'plan_to_watch', label: 'Quero Assistir' },
            ].map(opt => (
              <button
                key={opt.value}
                onClick={() => setFilter(opt.value)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all duration-200 border ${
                  filter === opt.value
                    ? 'bg-rose-600 border-rose-500 text-white shadow-lg shadow-rose-500/25'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-white'
                }`}
                aria-pressed={filter === opt.value}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {availableGenres.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-2 text-xs text-slate-500 uppercase font-bold tracking-widest shrink-0">
              <Filter size={14} aria-hidden="true" />
              Gênero
            </div>
            {availableGenres.map(({ id, name, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setGenreFilter(prev => prev === id ? null : id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 border ${
                  genreFilter === id
                    ? 'bg-rose-600 border-rose-500 text-white shadow-lg shadow-rose-500/25'
                    : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-white'
                }`}
                aria-pressed={genreFilter === id}
              >
                <Icon size={12} aria-hidden="true" />
                {name}
              </button>
            ))}
          </div>
        )}
      </div>

      {filteredLibrary.length === 0 ? (
        <div className="text-center bg-slate-900 border border-slate-800 rounded-2xl p-12 animate-slide-up">
          <BookOpen size={48} className="mx-auto text-slate-600 mb-4" />
          <p className="text-slate-400">
            {library.length === 0
              ? 'Nenhum filme na sua biblioteca ainda.'
              : 'Nenhum filme encontrado com os filtros aplicados.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6 stagger-grid">
          {filteredLibrary.map(movie => (
            <LibraryMovieCard
              key={movie.id}
              movie={movie}
              onClick={() => setSelectedMovie(movie)}
            />
          ))}
        </div>
      )}

      {selectedMovie && (
        <MovieModal
          movie={selectedMovie}
          onClose={() => setSelectedMovie(null)}
          library={library}
          setLibrary={setLibrary}
        />
      )}
    </div>
  );
}
