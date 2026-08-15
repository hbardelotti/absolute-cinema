import React from 'react';
import { Star, CheckCircle, Clock } from 'lucide-react';

export default function MovieCard({ movie, onClick, inLibrary }) {
  const posterUrl = movie.poster_path || "https://via.placeholder.com/500x750?text=Sem+Poster";

  return (
    <div
      onClick={onClick}
      className="group relative rounded-xl overflow-hidden cursor-pointer transition-all duration-300 hover:scale-105 hover:shadow-xl hover:shadow-rose-500/10 bg-slate-900 border border-slate-800 hover:border-slate-600 card-shimmer animate-fade-in-up"
      role="button"
      tabIndex={0}
      aria-label={`Ver detalhes de ${movie.title}`}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } }}
    >
      <div className="aspect-[2/3] w-full relative overflow-hidden">
        <img src={posterUrl} alt={movie.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        {inLibrary && (
          <div className={`absolute top-2 right-2 p-1.5 rounded-full shadow-md transition-transform duration-300 group-hover:scale-110 ${
            inLibrary.status === 'watched'
              ? 'bg-emerald-500/90 text-white'
              : 'bg-blue-500/90 text-white'
          }`}>
            {inLibrary.status === 'watched' ? <CheckCircle size={16} aria-hidden="true" /> : <Clock size={16} aria-hidden="true" />}
          </div>
        )}
      </div>
      <div className="p-3">
        <h3 className="font-semibold text-white truncate text-sm group-hover:text-rose-300 transition-colors duration-300">{movie.title}</h3>
        <div className="flex items-center gap-1 mt-1 text-xs text-amber-400">
          <Star size={12} fill="currentColor" aria-hidden="true" />
          <span>{movie.vote_average?.toFixed(1) || 'N/A'}</span>
        </div>
      </div>
    </div>
  );
}
