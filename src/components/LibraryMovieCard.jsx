import React from 'react';
import { Star } from 'lucide-react';

export default function LibraryMovieCard({ movie, onClick }) {
  const isWatched = movie.status === 'watched';
  const posterUrl = movie.poster_path || "https://via.placeholder.com/500x750?text=Sem+Poster";

  return (
    <div
      onClick={onClick}
      className="group relative rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-rose-500/10 bg-slate-900 border border-slate-800 hover:border-slate-600 flex flex-col h-full shadow-lg card-shimmer animate-fade-in-up"
      role="button"
      tabIndex={0}
      aria-label={`Ver detalhes de ${movie.title} na biblioteca`}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } }}
    >
      <div className="aspect-[2/3] w-full relative overflow-hidden">
        <img src={posterUrl} alt={movie.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" loading="lazy" />
        <div className={`absolute top-0 left-0 w-full py-1 text-[10px] text-center font-bold uppercase tracking-wider transition-all duration-300 ${isWatched ? 'bg-emerald-600/90' : 'bg-blue-600/90'} text-white`}>
          {isWatched ? 'Assistido' : 'Quero assistir'}
        </div>
      </div>
      <div className="p-3 flex-grow">
        <h3 className="font-semibold text-white line-clamp-2 text-sm mb-1 group-hover:text-rose-300 transition-colors duration-300">{movie.title}</h3>
        {isWatched && movie.personalRating > 0 && (
          <div className="flex text-amber-400">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={10} fill={i < movie.personalRating ? "currentColor" : "transparent"} stroke="currentColor" aria-hidden="true" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
