const TMDB_API_KEY = import.meta.env.VITE_TMDB_API_KEY || '';
const IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';

const mockMovies = [
  { id: 1, title: "Interestelar", poster_path: "https://image.tmdb.org/t/p/w500/nCbkHcbO2UaP3w0RIfxNExw083g.jpg", vote_average: 8.6, overview: "Uma equipe de exploradores viaja através de um buraco de minhoca no espaço, na tentativa de garantir a sobrevivência da humanidade." },
  { id: 2, title: "A Origem", poster_path: "https://image.tmdb.org/t/p/w500/9e3Dz7aPANvdqwRVgKpFdHWbzel.jpg", vote_average: 8.8, overview: "Um ladrão que rouba segredos corporativos através do uso da tecnologia de compartilhamento de sonhos." },
  { id: 3, title: "Matrix", poster_path: "https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg", vote_average: 8.7, overview: "Um hacker de computador aprende com rebeldes misteriosos sobre a verdadeira natureza de sua realidade." },
  { id: 4, title: "O Senhor dos Anéis", poster_path: "https://image.tmdb.org/t/p/w500/5aGhaI0vXwXgQxKkR40WkH3N6oI.jpg", vote_average: 8.8, overview: "Um manso hobbit do Condado e oito companheiros partem em uma jornada para destruir o Um Anel." },
  { id: 5, title: "O Cavaleiro das Trevas", poster_path: "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg", vote_average: 9.0, overview: "Quando a ameaça conhecida como O Coringa surge de seu passado, causa estragos e caos em Gotham." }
];

export async function fetchMovies(query = '', pageNum = 1) {
  if (!TMDB_API_KEY) {
    let filteredMovies = mockMovies;
    if (query) {
      filteredMovies = mockMovies.filter(m => m.title.toLowerCase().includes(query.toLowerCase()));
    }
    return {
      movies: filteredMovies,
      hasMore: pageNum < 3
    };
  }

  const endpoint = query
    ? `https://api.themoviedb.org/3/search/movie?api_key=${TMDB_API_KEY}&language=pt-BR&query=${encodeURIComponent(query)}&page=${pageNum}`
    : `https://api.themoviedb.org/3/movie/popular?api_key=${TMDB_API_KEY}&language=pt-BR&page=${pageNum}`;

  const response = await fetch(endpoint);
  if (!response.ok) throw new Error(`TMDB API error: ${response.status}`);
  const data = await response.json();

  const movies = (data.results || []).map(m => ({
    id: m.id,
    title: m.title,
    poster_path: m.poster_path ? `${IMAGE_BASE}${m.poster_path}` : null,
    vote_average: m.vote_average,
    overview: m.overview,
    genre_ids: m.genre_ids || []
  })).filter(m => m.poster_path);

  return { movies, hasMore: data.page < data.total_pages };
}

const detailsCache = new Map();

export async function fetchMoviesByGenre(genreId, pageNum = 1) {
  if (!TMDB_API_KEY) {
    return { movies: mockMovies, hasMore: pageNum < 3 };
  }

  const endpoint = `https://api.themoviedb.org/3/discover/movie?api_key=${TMDB_API_KEY}&language=pt-BR&with_genres=${genreId}&sort_by=popularity.desc&page=${pageNum}`;

  const response = await fetch(endpoint);
  if (!response.ok) throw new Error(`TMDB API error: ${response.status}`);
  const data = await response.json();

  const movies = (data.results || []).map(m => ({
    id: m.id,
    title: m.title,
    poster_path: m.poster_path ? `${IMAGE_BASE}${m.poster_path}` : null,
    vote_average: m.vote_average,
    overview: m.overview,
    genre_ids: m.genre_ids || []
  })).filter(m => m.poster_path);

  return { movies, hasMore: data.page < data.total_pages };
}

export async function fetchMovieDetails(movieId) {
  if (detailsCache.has(movieId)) return detailsCache.get(movieId);

  const response = await fetch(
    `https://api.themoviedb.org/3/movie/${movieId}?api_key=${TMDB_API_KEY}&language=pt-BR&append_to_response=watch/providers`
  );
  if (!response.ok) throw new Error(`Failed to fetch movie details: ${response.status}`);
  const data = await response.json();
  detailsCache.set(movieId, data);
  return data;
}

export function extractProviders(providersData) {
  const brProviders = providersData?.results?.BR;
  if (!brProviders) return { link: null, streaming: [], rent: [], buy: [] };

  const mapProviders = (list) => (list || []).map(p => ({
    name: p.provider_name,
    logo: p.logo_path ? `${IMAGE_BASE}${p.logo_path}` : null
  }));

  return {
    link: brProviders.link || null,
    streaming: mapProviders(brProviders.flatrate),
    rent: mapProviders(brProviders.rent),
    buy: mapProviders(brProviders.buy)
  };
}

export { TMDB_API_KEY, IMAGE_BASE, mockMovies };
