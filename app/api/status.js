import { ready } from '../service.js';
export const GET = () => Response.json({ ai: ready }, { headers: { 'Cache-Control': 'no-store' } });
