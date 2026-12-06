import React, { useEffect, useState } from 'react';
import { Action, PageIntro, Photo } from './ui.jsx';

async function api(path, options = {}) {
  const response = await fetch(`/api/admin/${path}`, options);
  const data = await response.json().catch(() => null);
  if (!response.ok) throw Object.assign(new Error(data?.message || 'The dashboard is unavailable right now.'), { status: response.status });
  return data;
}

const jsonRequest = (method, value) => ({ method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(value) });

function Entry({ label, name, value, multiline, optional, type = 'text', ...props }) {
  return <label className={`field${multiline ? ' wide' : ''}`}><span>{label}</span>{multiline ? <textarea name={name} defaultValue={value} rows={3} required={!optional} {...props}/> : <input name={name} defaultValue={value} type={type} required={!optional} {...props}/>}</label>;
}

function EditSection({ section, name, onUpdate, serialize = (form) => Object.fromEntries(form), children }) {
  const [notice, setNotice] = useState('');
  const [saving, setSaving] = useState(false);
  async function save(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setNotice('');
    setSaving(true);
    try {
      const result = await api(`content/${section}`, jsonRequest('PUT', serialize(fields)));
      onUpdate(section, result.value);
      setNotice('Saved. Your changes are visible on the website.');
    } catch (error) { setNotice(error.message); } finally { setSaving(false); }
  }
  return <details><summary>{name}</summary><form className="admin-form" onSubmit={save}>{children}<div className="wide"><Action variant="dark" type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save Changes'}</Action></div>{notice && <p className="wide" role="status">{notice}</p>}</form></details>;
}

function ContentEditor({ content, onUpdate }) {
  const { workshop, curriculum, contact } = content;
  return <>
    <EditSection section="workshop" name="Workshop and itinerary" onUpdate={onUpdate} serialize={(fields) => ({
      ...Object.fromEntries(['title', 'tagline', 'dates', 'duration', 'overview'].map((key) => [key, fields.get(key)])),
      fee: Number(fields.get('fee')), itinerary: workshop.itinerary.map((_, index) => Object.fromEntries(['name', 'region', 'dates', 'focus'].map((key) => [key, fields.get(`${key}-${index}`)]))),
    })}>
      <Entry name="title" label="Workshop title" value={workshop.title} maxLength={180}/><Entry name="tagline" label="Tagline" value={workshop.tagline}/>
      <Entry name="dates" label="Overall dates" value={workshop.dates}/><Entry name="duration" label="Duration" value={workshop.duration}/>
      <Entry name="fee" label="Workshop fee in rupees" value={workshop.fee} type="number" min="0" max="100000000"/><Entry name="overview" label="Overview" value={workshop.overview} multiline maxLength={2500}/>
      {workshop.itinerary.map((stop, index) => <fieldset key={index}><legend>Stop {index + 1}</legend><Entry name={`name-${index}`} label="Location" value={stop.name}/><Entry name={`region-${index}`} label="State or region" value={stop.region}/><Entry name={`dates-${index}`} label="Dates" value={stop.dates}/><Entry name={`focus-${index}`} label="Activities" value={stop.focus} multiline/></fieldset>)}
    </EditSection>
    <EditSection section="curriculum" name="Curriculum" onUpdate={onUpdate} serialize={(fields) => curriculum.map((_, index) => [fields.get(`title-${index}`), fields.get(`description-${index}`)])}>
      {curriculum.map(([title, description], index) => <fieldset key={index}><legend>Day {index + 1}</legend><Entry name={`title-${index}`} label="Day title" value={title} maxLength={110}/><Entry name={`description-${index}`} label="Description" value={description} multiline maxLength={650}/></fieldset>)}
    </EditSection>
    <EditSection section="contact" name="Contact and social details" onUpdate={onUpdate}>
      <Entry name="phone" label="WhatsApp number with country code" value={contact.phone} type="tel"/><Entry name="email" label="Email address" value={contact.email} type="email" optional/>
      <Entry name="instagram" label="Instagram URL" value={contact.instagram} type="url" optional/><Entry name="youtube" label="YouTube URL" value={contact.youtube} type="url" optional/>
    </EditSection>
  </>;
}

function GalleryEditor({ gallery, onUpdate }) {
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  async function change(options, message) {
    setBusy(true);
    setNotice('');
    try {
      const result = await api('gallery', options);
      onUpdate('gallery', result.value);
      setNotice(message);
      return true;
    } catch (error) { setNotice(error.message); return false; } finally { setBusy(false); }
  }
  async function upload(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const file = fields.get('image');
    if (!file?.size || file.size > 5 * 1024 * 1024) { setNotice('Choose an image up to 5 MB.'); return; }
    if (await change({ method: 'POST', body: file, headers: {
      'X-Image-Title': encodeURIComponent(fields.get('title')), 'X-Image-Alt': encodeURIComponent(fields.get('alt')), 'X-Image-Category': encodeURIComponent(fields.get('category')),
    } }, 'Photo published.')) form.reset();
  }
  return <details><summary>Gallery photos</summary><form className="admin-form" onSubmit={upload}>
    <Entry name="title" label="Photo title" maxLength={100}/><Entry name="category" label="Category" maxLength={60}/><Entry name="alt" label="Accessible description of the photo" maxLength={200}/>
    <Entry name="image" label="Photo (JPEG, PNG or WebP, up to 5 MB)" type="file" accept="image/jpeg,image/png,image/webp"/>
    <div className="wide"><Action variant="dark" type="submit" disabled={busy}>{busy ? 'Working…' : 'Upload Photo'}</Action></div>
  </form>{notice && <p role="status">{notice}</p>}<div className="admin-records">{gallery.map((image) => <article className="admin-gallery-item" key={image.src}><Photo src={image.src} alt="" width={200}/><span>{image.title}{image.placeholder ? ' · Placeholder' : ''}</span><button className="minor-button" type="button" disabled={busy} onClick={() => change(jsonRequest('DELETE', { src: image.src }), 'Photo removed.')}>Remove <span className="visually-hidden">{image.title}</span></button></article>)}</div></details>;
}

function Inbox({ rows, next, append, replace }) {
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  async function run(action) {
    setBusy(true);
    setNotice('');
    try { await action(); } catch (error) { setNotice(error.message); } finally { setBusy(false); }
  }
  return <details open><summary>Registrations and enquiries</summary><div className="admin-actions"><p>Submissions are private. Keep exported files secure.</p><a className="text-link" href="/api/admin/export" download>Export CSV</a></div>
    {notice && <p role="status">{notice}</p>}
    {!rows.length && <p>No submissions yet.</p>}
    <div className="admin-records">{rows.map((row) => <article key={row.id}><header><h3>{row.fullName}</h3><label className="field">Status<select className="admin-select" value={row.status} disabled={busy} onChange={(event) => { const status = event.target.value; run(async () => { replace(await api(`submissions/${row.id}`, jsonRequest('PATCH', { status }))); }); }}><option value="new">New</option><option value="reviewed">Reviewed</option><option value="resolved">Resolved</option></select></label></header>
      <p><strong>{row.kind === 'registration' ? 'Registration' : 'Enquiry'}</strong> · {new Date(row.createdAt).toLocaleDateString('en-IN')}</p><p>{row.email}{row.phone && ` · ${row.phone}`}</p>
      {row.kind === 'registration' && <p>Age {row.age} · {row.city}<br/>{row.program} · {row.experience}</p>}<p>{row.message}</p></article>)}</div>
    {next && <button className="minor-button" type="button" disabled={busy} onClick={() => run(async () => append(await api(`submissions?before=${next}`)))}>Load More</button>}</details>;
}

export function Admin({ content, contentStatus, onUpdate, callbackPromise }) {
  const [mode, setMode] = useState('checking');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [inbox, setInbox] = useState({ rows: [], next: null });
  const [invite, setInvite] = useState(null);
  async function check() {
    try { setInbox(await api('submissions')); setMode('owner'); }
    catch (error) {
      setMode(error.status === 403 ? 'forbidden' : 'login');
      if (error.status !== 401) setNotice(error.message);
    }
  }
  useEffect(() => {
    async function init() {
      try {
        const callback = await callbackPromise;
        if (callback?.type === 'invite' && callback.token) { setInvite(callback.token); setMode('invite'); return; }
        if (callback?.type === 'recovery') { setMode('recovery'); return; }
        const identity = await import('@netlify/identity');
        if (await identity.getUser()) await check();
        else setMode('login');
      } catch { setNotice('The account link could not be used. Request a new link or sign in.'); setMode('login'); }
    }
    init();
  }, [callbackPromise]);
  async function authenticate(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setNotice('');
    try {
      const identity = await import('@netlify/identity');
      if (mode === 'invite') { await identity.acceptInvite(invite, fields.get('password')); setInvite(null); }
      else if (mode === 'recovery') await identity.updateUser({ password: fields.get('password') });
      else if (mode === 'reset') { await identity.requestPasswordRecovery(fields.get('email')); setMode('login'); setNotice('If this address has an account, check your email for a password reset link.'); return; }
      else await identity.login(fields.get('email'), fields.get('password'));
      await check();
    } catch { setNotice(mode === 'login' ? 'Sign-in failed. Check your email and password.' : 'Unable to complete this account action. Try again or request a new link.'); }
    finally { setBusy(false); }
  }
  async function signOut() {
    setInbox({ rows: [], next: null });
    setMode('login');
    setNotice('');
    try { const identity = await import('@netlify/identity'); await identity.logout(); }
    catch { setNotice('Sign-out could not be confirmed. Close this browser session if you are on a shared device.'); }
  }
  return <><PageIntro label="PRIVATE / OWNER ACCESS" title="Owner dashboard" description="Manage the workshop, gallery and private submissions."/><section className="section paper"><div className="shell admin-panel">
    {mode === 'checking' ? <p role="status">Checking owner access…</p> : mode === 'owner' ? <>
      <div className="admin-actions"><h2>Manage A3PLAYERS</h2><button className="minor-button" type="button" onClick={signOut}>Sign Out</button></div><Inbox rows={inbox.rows} next={inbox.next} append={(result) => setInbox({ rows: [...inbox.rows, ...result.rows], next: result.next })} replace={(row) => setInbox({ ...inbox, rows: inbox.rows.map((item) => item.id === row.id ? row : item) })}/>
      {contentStatus === 'ready' ? <><ContentEditor content={content} onUpdate={onUpdate}/><GalleryEditor gallery={content.gallery} onUpdate={onUpdate}/></> : <p role="status">{contentStatus === 'loading' ? 'Loading editable site content…' : 'Site content could not be loaded. Refresh before making changes.'}</p>}
    </> : mode === 'forbidden' ? <div><p role="status">{notice}</p><button className="minor-button" type="button" onClick={signOut}>Sign Out</button></div> : <form key={mode} className="admin-form admin-login" onSubmit={authenticate}>
      <h2 className="wide">{mode === 'invite' || mode === 'recovery' ? 'Set your password' : mode === 'reset' ? 'Reset password' : 'Owner sign-in'}</h2>
      {(mode === 'login' || mode === 'reset') && <Entry name="email" label="Email address" type="email" autoComplete="email"/>}
      {mode !== 'reset' && <Entry name="password" label="Password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={mode === 'login' ? undefined : 8}/>}
      {notice && <p className="wide" role="status">{notice}</p>}
      <div className="wide admin-actions"><Action type="submit" variant="dark" disabled={busy}>{busy ? 'Working…' : mode === 'login' ? 'Sign In' : mode === 'reset' ? 'Send Reset Link' : 'Save Password'}</Action>
      {['login', 'reset'].includes(mode) && <button className="minor-button" type="button" onClick={() => { setNotice(''); setMode(mode === 'login' ? 'reset' : 'login'); }}>{mode === 'login' ? 'Forgot password?' : 'Back to sign-in'}</button>}</div>
    </form>}
  </div></section></>;
}
