import pg from 'pg';
import { config } from './config.js';

export const pool = new pg.Pool({ connectionString: config.databaseUrl });

// Sin este listener, una conexión inactiva que se corta botaría el proceso.
pool.on('error', (error) => console.error('Error en conexión inactiva:', error.message));
