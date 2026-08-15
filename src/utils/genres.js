import {
  Sword, Skull, Laugh, Heart, Eye, Sparkles, Globe, Rocket,
  Drama, Music, Users, MapPin, Flag, Search, Swords,
  Clock, History
} from 'lucide-react';

export const GENRE_LIST = [
  { id: 28, name: 'Ação', icon: Sword },
  { id: 12, name: 'Aventura', icon: MapPin },
  { id: 16, name: 'Animação', icon: Sparkles },
  { id: 35, name: 'Comédia', icon: Laugh },
  { id: 80, name: 'Crime', icon: Search },
  { id: 99, name: 'Documentário', icon: Globe },
  { id: 18, name: 'Drama', icon: Drama },
  { id: 10751, name: 'Família', icon: Users },
  { id: 14, name: 'Fantasia', icon: Sparkles },
  { id: 36, name: 'História', icon: History },
  { id: 27, name: 'Terror', icon: Skull },
  { id: 10402, name: 'Música', icon: Music },
  { id: 9648, name: 'Mistério', icon: Eye },
  { id: 10749, name: 'Romance', icon: Heart },
  { id: 878, name: 'Ficção Científica', icon: Rocket },
  { id: 10770, name: 'Cinema TV', icon: Clock },
  { id: 53, name: 'Thriller', icon: Flag },
  { id: 10752, name: 'Guerra', icon: Swords },
  { id: 37, name: 'Faroeste', icon: Swords },
];

export const GENRE_MAP = Object.fromEntries(GENRE_LIST.map(g => [g.id, g]));

export function getGenreIcon(genreId) {
  return GENRE_MAP[genreId]?.icon || null;
}

export function getGenreName(genreId) {
  return GENRE_MAP[genreId]?.name || null;
}
