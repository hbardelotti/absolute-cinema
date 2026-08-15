import {
  isSupabaseConfigured,
  supabaseRegisterUser,
  supabaseLoginUser,
  supabaseUpdateUserPassword,
  supabaseUpdateUserName,
  supabaseDeleteUser,
  supabaseLoadLibrary,
  supabaseSaveLibrary
} from '../services/supabase';

export function generateSalt(length = 16) {
  const array = new Uint8Array(length);
  crypto.getRandomValues(array);
  return Array.from(array).map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function hashPassword(password, salt = '') {
  if (!window.crypto?.subtle) {
    return password;
  }
  const saltedInput = salt + password;
  const data = new TextEncoder().encode(saltedInput);
  const hashBuffer = await window.crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
}

export function sanitizeInput(input) {
  if (typeof input !== 'string') return input;
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
    .trim();
}

export const getLibraryKey = (email) => `library_${email.toLowerCase().trim()}`;

// ============ LOCAL STORAGE HELPERS (CACHE) ============

const lsLoadLibrary = (email) => {
  const storedLibrary = localStorage.getItem(getLibraryKey(email));
  return storedLibrary ? JSON.parse(storedLibrary) : [];
};

const lsSaveLibrary = (email, library) => {
  localStorage.setItem(getLibraryKey(email), JSON.stringify(library));
};

const lsGetUsers = () => JSON.parse(localStorage.getItem('users') || '[]');
const lsSaveUsers = (users) => localStorage.setItem('users', JSON.stringify(users));

// ============ AUTH COM SUPABASE + LOCALSTORAGE FALLBACK ============

export async function registerUser({ name, email, passwordHash, salt }) {
  const sanitizedName = sanitizeInput(name);

  if (isSupabaseConfigured()) {
    try {
      await supabaseRegisterUser({ name: sanitizedName, email, passwordHash, salt });
      // Sincroniza cache local
      const users = lsGetUsers();
      if (!users.find(u => u.email === email)) {
        users.push({ name: sanitizedName, email, passwordHash, salt });
        lsSaveUsers(users);
      }
      return { name: sanitizedName, email };
    } catch (err) {
      throw err;
    }
  }

  // Fallback localStorage
  const users = lsGetUsers();
  users.push({ name: sanitizedName, email, passwordHash, salt });
  lsSaveUsers(users);
  return { name: sanitizedName, email };
}

export async function loginUser(email, password) {
  if (isSupabaseConfigured()) {
    try {
      const dbUser = await supabaseLoginUser(email);
      if (dbUser) {
        const salt = dbUser.salt || '';
        const passwordHash = await hashPassword(password, salt);
        if (dbUser.password_hash === passwordHash) {
          // Sincroniza cache local
          const users = lsGetUsers();
          const localUser = users.find(u => u.email === email);
          if (!localUser) {
            users.push({ name: dbUser.name, email: dbUser.email, passwordHash: dbUser.password_hash, salt: dbUser.salt });
            lsSaveUsers(users);
          } else if (!localUser.salt && dbUser.salt) {
            const updated = users.map(u =>
              u.email === email ? { ...u, passwordHash: dbUser.password_hash, salt: dbUser.salt } : u
            );
            lsSaveUsers(updated);
          }
          return { name: sanitizeInput(dbUser.name), email: dbUser.email };
        }
        throw new Error('Credenciais inválidas!');
      }
      throw new Error('Credenciais inválidas!');
    } catch (err) {
      if (err.message === 'Credenciais inválidas!') throw err;
      // Se Supabase falhar, tenta localStorage
    }
  }

  // Fallback localStorage
  const users = lsGetUsers();
  const userRecord = users.find(u => u.email === email);
  if (userRecord) {
    const salt = userRecord.salt || '';
    const passwordHash = await hashPassword(password, salt);
    if (userRecord.passwordHash === passwordHash) {
      // Migração silenciosa para salt
      if (!userRecord.salt) {
        const newSalt = generateSalt();
        const newHash = await hashPassword(password, newSalt);
        const updatedUsers = users.map(u =>
          u.email === userRecord.email ? { ...u, passwordHash: newHash, salt: newSalt } : u
        );
        lsSaveUsers(updatedUsers);

        if (isSupabaseConfigured()) {
          supabaseUpdateUserPassword(email, newHash, newSalt);
        }
      }
      return { name: sanitizeInput(userRecord.name), email: userRecord.email };
    }
  }
  throw new Error('Credenciais inválidas!');
}

export async function migrateUserPassword(email, password) {
  const newSalt = generateSalt();
  const newHash = await hashPassword(password, newSalt);

  if (isSupabaseConfigured()) {
    await supabaseUpdateUserPassword(email, newHash, newSalt);
  }

  const users = lsGetUsers();
  const updatedUsers = users.map(u =>
    u.email === email ? { ...u, passwordHash: newHash, salt: newSalt } : u
  );
  lsSaveUsers(updatedUsers);
}

// ============ BIBLIOTECA COM SUPABASE + LOCALSTORAGE CACHE ============

export async function loadLibraryAsync(email) {
  if (isSupabaseConfigured()) {
    try {
      const dbLibrary = await supabaseLoadLibrary(email);
      if (dbLibrary !== null) {
        lsSaveLibrary(email, dbLibrary);
        return dbLibrary;
      }
    } catch {
      // Fallback para localStorage
    }
  }
  return lsLoadLibrary(email);
}

export function loadLibrary(email) {
  return lsLoadLibrary(email);
}

export async function saveLibraryAsync(email, library) {
  lsSaveLibrary(email, library);

  if (isSupabaseConfigured()) {
    try {
      await supabaseSaveLibrary(email, library);
    } catch {
      // já salvou no localStorage, Supabase atualiza na próxima sincronização
    }
  }
}

export function saveLibrary(email, library) {
  lsSaveLibrary(email, library);

  if (isSupabaseConfigured()) {
    supabaseSaveLibrary(email, library).catch(() => {});
  }
}

// ============ GERENCIAMENTO DE PERFIL ============

export async function updateUserName(email, newName) {
  const sanitizedName = sanitizeInput(newName);

  if (isSupabaseConfigured()) {
    const result = await supabaseUpdateUserName(email, sanitizedName);
    if (!result) throw new Error('Erro ao atualizar nome no banco de dados.');
  }

  const users = lsGetUsers();
  const updatedUsers = users.map(u =>
    u.email === email ? { ...u, name: sanitizedName } : u
  );
  lsSaveUsers(updatedUsers);

  return { name: sanitizedName, email };
}

export async function changePassword(email, currentPassword, newPassword) {
  if (newPassword.length < 6) {
    throw new Error('A nova senha deve ter pelo menos 6 caracteres!');
  }

  if (!currentPassword) {
    throw new Error('Digite sua senha atual!');
  }

  // Validação da senha atual SOMENTE no banco de dados
  if (isSupabaseConfigured()) {
    const dbUser = await supabaseLoginUser(email);
    if (!dbUser) throw new Error('Usuário não encontrado!');
    const salt = dbUser.salt || '';
    const hash = await hashPassword(currentPassword, salt);
    if (dbUser.password_hash !== hash) {
      throw new Error('Senha atual incorreta!');
    }
  } else {
    // Sem Supabase — verifica no localStorage (única fonte disponível)
    const users = lsGetUsers();
    const userRecord = users.find(u => u.email === email);
    if (!userRecord) throw new Error('Usuário não encontrado!');
    const salt = userRecord.salt || '';
    const hash = await hashPassword(currentPassword, salt);
    if (userRecord.passwordHash !== hash) {
      throw new Error('Senha atual incorreta!');
    }
  }

  const newSalt = generateSalt();
  const newHash = await hashPassword(newPassword, newSalt);

  // Atualiza no banco de dados
  if (isSupabaseConfigured()) {
    const result = await supabaseUpdateUserPassword(email, newHash, newSalt);
    if (!result) throw new Error('Erro ao atualizar senha no banco de dados.');
  }

  // Atualiza no localStorage
  const users = lsGetUsers();
  const updatedUsers = users.map(u =>
    u.email === email ? { ...u, passwordHash: newHash, salt: newSalt } : u
  );
  lsSaveUsers(updatedUsers);

  return true;
}

export async function deleteUserAccount(email) {
  // Deleta no banco de dados
  if (isSupabaseConfigured()) {
    const result = await supabaseDeleteUser(email);
    if (!result) throw new Error('Erro ao deletar conta no banco de dados.');
  }

  // Deleta no localStorage
  const users = lsGetUsers();
  const updatedUsers = users.filter(u => u.email !== email);
  lsSaveUsers(updatedUsers);

  localStorage.removeItem(getLibraryKey(email));
  return true;
}

// Verifica email duplicado
export async function checkEmailExists(email) {
  if (isSupabaseConfigured()) {
    try {
      const dbUser = await supabaseLoginUser(email);
      return !!dbUser;
    } catch {
      // Fallback
    }
  }
  const users = lsGetUsers();
  return users.some(u => u.email === email);
}
