import React, { useState, useEffect } from 'react';
import { Search, Star, X, Sparkles } from 'lucide-react';
import { fetchMovies, fetchMoviesByGenre, mockMovies } from '../services/tmdb';
import { GENRE_LIST } from '../utils/genres';
import MovieCard from './MovieCard';
import MovieModal from './MovieModal';

export default function HomeView({ library = [], setLibrary }) {
  const [movies, setMovies] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isSearching, setIsSearching] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [selectedGenre, setSelectedGenre] = useState(null);

  useEffect(() => {
    loadMovies('', null, 1, false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim()) {
        setIsSearching(true);
        setSelectedGenre(null);
        loadMovies(searchQuery, null, 1, false);
      } else {
        setIsSearching(false);
        loadMovies('', selectedGenre, 1, false);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setPage(1);
      loadMovies('', selectedGenre, 1, false);
    }
  }, [selectedGenre]);

  const loadMovies = async (query = '', genreId = null, pageNum = 1, append = false) => {
    if (!append) {
      setLoading(true);
      setApiError(null);
    }

    try {
      let result;
      if (genreId && !query) {
        result = await fetchMoviesByGenre(genreId, pageNum);
      } else {
        result = await fetchMovies(query, pageNum);
      }

      const { movies: fetchedMovies, hasMore: moreAvailable } = result;

      if (append) {
        setMovies(prev => [...prev, ...fetchedMovies]);
      } else {
        setMovies(fetchedMovies);
      }
      setHasMore(moreAvailable);
    } catch (error) {
      if (!append) {
        setMovies(mockMovies);
        setApiError('Não foi possível carregar filmes da API. Mostrando dados de demonstração.');
      }
    } finally {
      setLoading(false);
    }
  };

  const loadMoreMovies = () => {
    if (!loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      loadMovies(searchQuery, selectedGenre, nextPage, true);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      if (window.innerHeight + document.documentElement.scrollTop >= document.documentElement.offsetHeight - 100) {
        loadMoreMovies();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [loading, hasMore, page, searchQuery, selectedGenre]);

  const handleGenreClick = (genreId) => {
    setSelectedGenre(prev => prev === genreId ? null : genreId);
  };

  const getHeading = () => {
    if (searchQuery) return `Resultados para "${searchQuery}"`;
    if (selectedGenre) {
      const genre = GENRE_LIST.find(g => g.id === selectedGenre);
      return genre ? genre.name : 'Filmes Populares';
    }
    return 'Filmes Populares';
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6 max-w-2xl mx-auto animate-slide-up">
        <div className="relative group">
          <input
            type="text"
            placeholder="Buscar filmes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-900 border border-slate-800 rounded-full py-4 pl-12 pr-4 text-white focus:outline-none focus:border-rose-500 shadow-lg transition-all duration-300 focus:shadow-rose-500/20 focus:shadow-xl"
            aria-label="Buscar filmes por título"
          />
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-rose-400 transition-colors duration-300">
            <Search size={20} aria-hidden="true" />
          </div>
          {isSearching && (
            <div className="absolute right-4 top-1/2 -translate-y-1/2">
              <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-rose-500"></div>
            </div>
          )}
        </div>
      </div>

      <div className="mb-6 flex flex-wrap justify-center gap-2 animate-slide-up" role="group" aria-label="Filtrar por gênero">
        {GENRE_LIST.map(({ id, name, icon: Icon }) => (
          <button
            key={id}
            onClick={() => handleGenreClick(id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-200 border ${
              selectedGenre === id
                ? 'bg-rose-600 border-rose-500 text-white shadow-lg shadow-rose-500/25'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-600 hover:text-white'
            }`}
            aria-pressed={selectedGenre === id}
          >
            <Icon size={14} aria-hidden="true" />
            {name}
          </button>
        ))}
      </div>

      {apiError && (
        <div className="mb-6 bg-amber-500/10 border border-amber-500/30 text-amber-300 px-4 py-3 rounded-2xl text-sm flex justify-between items-center animate-slide-up">
          <span>{apiError}</span>
          <button onClick={() => setApiError(null)} className="ml-4 hover:text-white transition-colors" aria-label="Fechar aviso">
            <X size={16} />
          </button>
        </div>
      )}

      {loading && movies.length === 0 ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-rose-500"></div>
        </div>
      ) : (
        <>
          <h2 className="text-2xl font-bold mb-6 text-white border-l-4 border-rose-500 pl-3 animate-slide-up">
            {getHeading()}
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6 stagger-grid">
            {movies.map(movie => (
              <MovieCard
                key={movie.id}
                movie={movie}
                onClick={() => setSelectedMovie(movie)}
                inLibrary={library?.find(item => item.id === movie.id)}
              />
            ))}
          </div>

          {loading && movies.length > 0 && (
            <div className="flex justify-center items-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-rose-500"></div>
            </div>
          )}

          {!hasMore && movies.length > 0 && (
            <div className="text-center py-8 text-slate-400">
              Não há mais filmes para carregar
            </div>
          )}
        </>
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
