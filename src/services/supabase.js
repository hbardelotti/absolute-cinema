import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

let supabase = null;

function getClient() {
  if (!supabase && SUPABASE_URL && SUPABASE_ANON_KEY) {
    supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return supabase;
}

export function isSupabaseConfigured() {
  return !!(SUPABASE_URL && SUPABASE_ANON_KEY);
}

// ============ USUÁRIOS ============

export async function supabaseRegisterUser({ name, email, passwordHash, salt }) {
  const client = getClient();
  if (!client) return null;

  const { data, error } = await client
    .from('users')
    .insert([{ email, name, password_hash: passwordHash, salt }])
    .select()
    .single();

  if (error) {
    if (error.code === '23505') throw new Error('Este email já está cadastrado!');
    throw new Error(error.message);
  }
  return data;
}

export async function supabaseLoginUser(email) {
  const client = getClient();
  if (!client) return null;

  const { data, error } = await client
    .from('users')
    .select('*')
    .eq('email', email)
    .single();

  if (error || !data) return null;
  return data;
}

export async function supabaseUpdateUserPassword(email, passwordHash, salt) {
  const client = getClient();
  if (!client) return false;

  const { error } = await client
    .from('users')
    .update({ password_hash: passwordHash, salt })
    .eq('email', email);

  return !error;
}

// ============ BIBLIOTECA ============

export async function supabaseLoadLibrary(userEmail) {
  const client = getClient();
  if (!client) return null;

  const { data, error } = await client
    .from('library_items')
    .select('*')
    .eq('user_email', userEmail);

  if (error) return null;

  return data.map(item => ({
    id: item.movie_id,
    title: item.title,
    poster_path: item.poster_path,
    vote_average: item.vote_average,
    overview: item.overview,
    status: item.status,
    personalRating: item.personal_rating,
    notes: item.notes || ''
  }));
}

export async function supabaseSaveLibrary(userEmail, library) {
  const client = getClient();
  if (!client) return false;

  const rows = library.map(item => ({
    user_email: userEmail,
    movie_id: item.id,
    title: item.title,
    poster_path: item.poster_path,
    vote_average: item.vote_average,
    overview: item.overview,
    status: item.status,
    personal_rating: item.personalRating,
    notes: item.notes || ''
  }));

  // Delete all existing items and re-insert (simple upsert approach)
  const { error: deleteError } = await client
    .from('library_items')
    .delete()
    .eq('user_email', userEmail);

  if (deleteError) return false;

  if (rows.length === 0) return true;

  const { error: insertError } = await client
    .from('library_items')
    .insert(rows);

  return !insertError;
}

export async function supabaseAddLibraryItem(userEmail, item) {
  const client = getClient();
  if (!client) return false;

  const { error } = await client
    .from('library_items')
    .insert([{
      user_email: userEmail,
      movie_id: item.id,
      title: item.title,
      poster_path: item.poster_path,
      vote_average: item.vote_average,
      overview: item.overview,
      status: item.status,
      personal_rating: item.personalRating,
      notes: item.notes || ''
    }]);

  if (error && error.code === '23505') {
    // Already exists, update instead
    return supabaseUpdateLibraryItem(userEmail, item);
  }

  return !error;
}

export async function supabaseUpdateLibraryItem(userEmail, item) {
  const client = getClient();
  if (!client) return false;

  const { error } = await client
    .from('library_items')
    .update({
      status: item.status,
      personal_rating: item.personalRating,
      notes: item.notes || '',
      title: item.title,
      poster_path: item.poster_path,
      vote_average: item.vote_average,
      overview: item.overview
    })
    .eq('user_email', userEmail)
    .eq('movie_id', item.id);

  return !error;
}

export async function supabaseUpdateUserName(email, newName) {
  const client = getClient();
  if (!client) return false;

  const { error } = await client
    .from('users')
    .update({ name: newName })
    .eq('email', email);

  return !error;
}

export async function supabaseDeleteUser(email) {
  const client = getClient();
  if (!client) return false;

  const { error: libError } = await client
    .from('library_items')
    .delete()
    .eq('user_email', email);

  if (libError) return false;

  const { error: userError } = await client
    .from('users')
    .delete()
    .eq('email', email);

  return !userError;
}

export async function supabaseRemoveLibraryItem(userEmail, movieId) {
  const client = getClient();
  if (!client) return false;

  const { error } = await client
    .from('library_items')
    .delete()
    .eq('user_email', userEmail)
    .eq('movie_id', movieId);

  return !error;
}
