import { getUser } from '@netlify/identity';
import { getStore } from '@netlify/blobs';
import { drizzle } from 'drizzle-orm/netlify-db';
import { desc, eq, lt } from 'drizzle-orm';
import * as schema from '../../db/schema.ts';
import { defaults, programs, experienceLevels } from '../../src/content.js';

const { contentSections, submissions } = schema;
const db = drizzle({ schema });
const store = () => getStore({ name: 'a3players-gallery', consistency: 'strong' });
const noStore = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const json = (data, status = 200) => Response.json(data, { status, headers: noStore });
const fail = (status, message) => Object.assign(new Error(message), { responseStatus: status });
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const fileId = /^[a-f0-9-]{36}$/;

async function readBytes(request, limit) {
  if (Number(request.headers.get('content-length')) > limit) throw fail(413, 'The submission is too large.');
  if (!request.body) throw fail(400, 'No data was supplied.');
  const reader = request.body.getReader();
  const chunks = [];
  let length = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      length += value.byteLength;
      if (length > limit) {
        await reader.cancel();
        throw fail(413, 'The submission is too large.');
      }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  return Buffer.concat(chunks, length);
}

async function readJSON(request, limit = 16_384) {
  if (request.headers.get('content-type')?.split(';')[0] !== 'application/json') throw fail(415, 'Expected JSON data.');
  const bytes = await readBytes(request, limit);
  try { return JSON.parse(bytes.toString('utf8')); } catch { throw fail(400, 'Invalid submission.'); }
}

function text(value, label, maximum, minimum = 1) {
  if (typeof value !== 'string' || value.trim().length < minimum || value.trim().length > maximum) throw fail(400, `Check ${label} and try again.`);
  return value.trim();
}

function phoneNumber(value) {
  const phone = text(value, 'the WhatsApp number', 24, 8);
  if (!/^\+?[\d ()-]+$/.test(phone) || !/^\d{8,15}$/.test(phone.replace(/\D/g, ''))) throw fail(400, 'Enter a valid WhatsApp number.');
  return phone;
}

function publicLink(value, label) {
  const link = text(value ?? '', label, 250, 0);
  if (!link) return '';
  try {
    const parsed = new URL(link);
    if (parsed.protocol === 'https:' && !parsed.username && !parsed.password) return parsed.href;
  } catch { }
  throw fail(400, `Enter a valid HTTPS link for ${label}.`);
}

async function getSection(key) {
  const [row] = await db.select().from(contentSections).where(eq(contentSections.key, key));
  return row?.value ?? defaults[key];
}

async function saveSection(key, value) {
  await db.insert(contentSections).values({ key, value }).onConflictDoUpdate({ target: contentSections.key, set: { value } });
}

async function submit(request, kind) {
  const body = await readJSON(request);
  if (!body || body.website || body.consent !== 'on') throw fail(400, 'Please review the form and provide consent before submitting.');
  const email = text(body.email, 'your email address', 180);
  if (!emailPattern.test(email)) throw fail(400, 'Enter a valid email address.');
  const values = { kind, fullName: text(body.fullName, 'your full name', 180, 2), email, message: text(body.message, 'your message', 2000, 5), consent: true };
  if (kind === 'registration') {
    const age = Number(body.age);
    const workshop = await getSection('workshop');
    if (!Number.isInteger(age) || age < 1 || age > 120) throw fail(400, 'Enter a valid age.');
    if (![workshop.title, defaults.workshop.title, programs[1]].includes(body.program) || !experienceLevels.includes(body.experience)) throw fail(400, 'Select a program and experience level.');
    Object.assign(values, { age, phone: phoneNumber(body.phone), city: text(body.city, 'your city', 180), program: body.program, experience: body.experience });
  }
  await db.insert(submissions).values(values);
  return json({ received: true }, 201);
}

function cleanSection(key, data) {
  if (!data || typeof data !== 'object') throw fail(400, 'Provide values for this section.');
  if (key === 'workshop') {
    if (!Array.isArray(data.itinerary) || data.itinerary.length !== 3 || !Number.isSafeInteger(data.fee) || data.fee < 0 || data.fee > 100000000) throw fail(400, 'Provide three itinerary stops and a valid workshop fee.');
    return {
      title: text(data.title, 'the workshop title', 180), tagline: text(data.tagline, 'the tagline', 140),
      dates: text(data.dates, 'the dates', 100), duration: text(data.duration, 'the duration', 50), fee: data.fee,
      overview: text(data.overview, 'the overview', 2500), itinerary: data.itinerary.map((stop) => ({
        name: text(stop?.name, 'the stop name', 70), region: text(stop?.region, 'the stop region', 70), dates: text(stop?.dates, 'the stop dates', 100), focus: text(stop?.focus, 'the stop description', 600),
      })),
    };
  }
  if (key === 'curriculum') {
    if (!Array.isArray(data) || data.length !== 15) throw fail(400, 'Provide 15 curriculum entries.');
    return data.map((day) => [text(day?.[0], 'the day title', 110), text(day?.[1], 'the day description', 650)]);
  }
  const email = text(data.email ?? '', 'the email address', 180, 0);
  if (email && !emailPattern.test(email)) throw fail(400, 'Enter a valid email address.');
  const phone = phoneNumber(data.phone);
  if (phone.replace(/\D/g, '').length < 10) throw fail(400, 'Include the country code in the contact number.');
  return { phone, email, instagram: publicLink(data.instagram, 'Instagram'), youtube: publicLink(data.youtube, 'YouTube') };
}

function imageType(bytes) {
  if (bytes.length < 16) return null;
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg';
  if (bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return 'image/png';
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  return null;
}

function csvCell(value) {
  const string = value instanceof Date ? value.toISOString() : String(value ?? '');
  const safe = /^\s*[=+@-]|^[\t\r\n]/.test(string) ? `'${string}` : string;
  return `"${safe.replaceAll('"', '""')}"`;
}

async function ownerUser(request) {
  const signedCookie = request.headers.get('cookie')?.match(/(?:^|;\s*)nf_jwt=([^;]+)/)?.[1];
  if (!signedCookie) return null;
  const user = await getUser().catch(() => null);
  if (user) return user;
  const identityBase = new URL('/.netlify/identity/user', process.env.URL || 'https://a3players-website.netlify.app');
  const response = await fetch(identityBase, { headers: { Authorization: `Bearer ${decodeURIComponent(signedCookie)}` }, redirect: 'error', signal: AbortSignal.timeout(6000) });
  if (!response.ok) return null;
  const account = await response.json();
  return account.id ? { roles: Array.isArray(account.app_metadata?.roles) ? account.app_metadata.roles : [] } : null;
}

async function admin(request, path, url) {
  const user = await ownerUser(request);
  if (!user) return json({ message: 'Sign in to access the owner dashboard.' }, 401);
  if (!user.roles?.includes('admin')) return json({ message: 'This account does not have the owner role.' }, 403);
  if (request.method === 'GET' && path === '/api/admin/submissions') {
    const before = Number(url.searchParams.get('before'));
    const rows = await db.select().from(submissions).where(Number.isSafeInteger(before) && before > 0 ? lt(submissions.id, before) : undefined).orderBy(desc(submissions.id)).limit(31);
    const page = rows.slice(0, 30);
    return json({ rows: page, next: rows.length > 30 ? page.at(-1).id : null });
  }
  if (request.method === 'PATCH' && /^\/api\/admin\/submissions\/\d+$/.test(path)) {
    const id = Number(path.split('/').at(-1));
    if (!Number.isSafeInteger(id) || id < 1 || id > 2147483647) throw fail(400, 'Invalid submission.');
    const body = await readJSON(request);
    if (!['new', 'reviewed', 'resolved'].includes(body?.status)) throw fail(400, 'Choose a valid status.');
    const [row] = await db.update(submissions).set({ status: body.status }).where(eq(submissions.id, id)).returning();
    return row ? json(row) : json({ message: 'Submission not found.' }, 404);
  }
  if (request.method === 'GET' && path === '/api/admin/export') {
    const rows = await db.select().from(submissions).orderBy(desc(submissions.id));
    const keys = ['id', 'createdAt', 'kind', 'status', 'fullName', 'email', 'age', 'phone', 'city', 'program', 'experience', 'message', 'consent'];
    const csv = [keys.join(','), ...rows.map((row) => keys.map((key) => csvCell(row[key])).join(','))].join('\r\n');
    return new Response('\uFEFF' + csv, { headers: { ...noStore, 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': 'attachment; filename="a3players-enquiries.csv"' } });
  }
  const section = path.split('/').at(-1);
  if (request.method === 'PUT' && ['workshop', 'curriculum', 'contact'].includes(section) && path === `/api/admin/content/${section}`) {
    const value = cleanSection(section, await readJSON(request, 65_536));
    await saveSection(section, value);
    return json({ section, value });
  }
  if (request.method === 'POST' && path === '/api/admin/gallery') {
    const title = text(decodeURIComponent(request.headers.get('x-image-title') ?? ''), 'the photo title', 100);
    const alt = text(decodeURIComponent(request.headers.get('x-image-alt') ?? ''), 'the photo description', 200);
    const category = text(decodeURIComponent(request.headers.get('x-image-category') ?? ''), 'the photo category', 60);
    const gallery = await getSection('gallery');
    if (gallery.length >= 48) throw fail(400, 'Remove an image before adding another.');
    const bytes = await readBytes(request, 5 * 1024 * 1024);
    const type = imageType(bytes);
    if (!type) throw fail(400, 'Upload a JPEG, PNG or WebP image.');
    const id = crypto.randomUUID();
    await store().set(id, new Blob([bytes], { type }), { metadata: { type } });
    const value = [...gallery, { src: `/api/gallery/${id}`, title, alt, category, placeholder: false }];
    try { await saveSection('gallery', value); } catch (error) { await store().delete(id).catch(() => {}); throw error; }
    return json({ value }, 201);
  }
  if (request.method === 'DELETE' && path === '/api/admin/gallery') {
    const body = await readJSON(request);
    const gallery = await getSection('gallery');
    const image = gallery.find((item) => item.src === body?.src);
    if (!image) throw fail(404, 'Image not found.');
    const id = image.src.startsWith('/api/gallery/') ? image.src.split('/').at(-1) : '';
    const value = gallery.filter((item) => item.src !== image.src);
    await saveSection('gallery', value);
    if (fileId.test(id)) await store().delete(id).catch(() => {});
    return json({ value });
  }
  return json({ message: 'Not found.' }, 404);
}

export default async function handler(request, context) {
  const url = new URL(request.url);
  const path = url.pathname;
  try {
    const origin = request.headers.get('origin');
    if (request.method !== 'GET' && ((origin && origin !== url.origin) || request.headers.get('sec-fetch-site') === 'cross-site')) throw fail(403, 'Request origin not allowed.');
    if (path.startsWith('/api/admin/')) return await admin(request, path, url);
    if (request.method === 'GET' && path === '/api/content') {
      const sections = await db.select().from(contentSections);
      return json({ ...defaults, ...Object.fromEntries(sections.map(({ key, value }) => [key, value])) });
    }
    if (request.method === 'GET' && path.startsWith('/api/gallery/')) {
      const id = path.split('/').at(-1);
      const image = fileId.test(id) ? await store().getWithMetadata(id, { type: 'stream' }) : null;
      if (!image) return json({ message: 'Image not found.' }, 404);
      return new Response(image.data, { headers: { 'Content-Type': image.metadata.type, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'public, max-age=600' } });
    }
    if (request.method === 'POST' && ['/api/registration', '/api/contact'].includes(path)) return await submit(request, path.split('/').at(-1));
    return json({ message: 'Not found.' }, 404);
  } catch (error) {
    if (error.responseStatus >= 400 && error.responseStatus < 500) return json({ message: error.message }, error.responseStatus);
    console.error('A3PLAYERS request failed', path, context?.requestId);
    return json({ message: 'Unable to complete this request right now. Please try again.' }, 503);
  }
}
