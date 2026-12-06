import React, { useRef, useState } from 'react';
import { Action, Icon, Label, PageIntro, Photo, Strip } from './ui.jsx';
import { cdn, experienceLevels, imdb, money, programs, whatsapp } from './content.js';

const dayNumber = (index) => String(index + 1).padStart(2, '0');

function Hero() {
  return <section className="hero" aria-labelledby="hero-title">
    <Photo className="hero-image" src="/img/hero.jpg" srcSet={`${cdn('/img/hero.jpg', 760)} 760w, ${cdn('/img/hero.jpg', 1376)} 1376w`} sizes="100vw" alt="" width={1376} height={768} eager fetchPriority="high"/>
    <div className="hero-shade"/>
    <div className="hero-frame" aria-hidden="true"><i/><i/><i/><i/></div>
    <div className="shell hero-inner"><div className="hero-copy">
      <Label light>INDIAN FILMMAKING &amp; TRAVELLING WORKSHOP</Label>
      <h1 id="hero-title">THE ART OF<br/><span>FILMMAKING</span></h1>
      <p className="hero-subtitle">Learn. Create. Travel. Tell Stories.</p>
      <p className="hero-description">An immersive practical filmmaking experience designed for aspiring filmmakers, actors, writers, directors and creative minds.</p>
      <div className="actions"><Action href="/workshop">Explore Workshops</Action><Action href="/registration" variant="outline" icon="external">Register Now</Action></div>
    </div></div>
    <div className="frame-caption" aria-hidden="true"><i/> ON LOCATION <span> / </span> INDIA</div>
  </section>;
}

function Itinerary({ workshop, expanded = false }) {
  return <ol className="itinerary">{workshop.itinerary.map((stop, index) => <li key={`${stop.name}-${index}`}>
    <span className="stop-number">{dayNumber(index)}</span><div><span className="stop-date">{stop.dates}</span><h3>{stop.name}{stop.region !== stop.name && <small>, {stop.region}</small>}</h3>{expanded && <p>{stop.focus}</p>}</div>
  </li>)}</ol>;
}

function Featured({ workshop }) {
  return <section className="paper section" id="featured"><div className="shell featured-grid">
    <div><Label>THE FEATURED WORKSHOP</Label><h2>{workshop.title}</h2><p className="section-lede">{workshop.tagline}</p><p className="section-copy">{workshop.overview}</p><Action href="/workshop" variant="dark">Discover the Workshop</Action></div>
    <div className="featured-visual"><Photo src="/img/workshop.jpg" width={900} alt="Illustrative film crew on the ghats in Kashi"/><div className="photo-caption"><span>FIELD NOTES</span><span>01 / INDIA</span></div><Itinerary workshop={workshop}/></div>
  </div></section>;
}

function Opportunity() {
  return <section className="opportunity"><div className="shell opportunity-inner"><div><Label light>THE SHORT FILM COMPETITION</Label><h2>Create your film.<br/><em>Win ₹1,00,000.</em></h2></div><div><p>The best eligible short-film project may receive a ₹1,00,000 prize.</p><p className="subtle">This is a competition opportunity, not a guarantee. Eligibility, deadlines, judging criteria and awards are subject to the published competition terms.</p></div></div></section>;
}

export function Home({ content }) {
  return <><Hero/><Strip workshop={content.workshop}/><Featured workshop={content.workshop}/>
    <section className="section dark gallery-preview"><div className="shell"><div className="section-heading"><div><Label light>BEHIND THE SCENES</Label><h2>Life on set.</h2></div><Action href="/gallery" variant="outline">Explore the Gallery</Action></div><div className="preview-grid">{content.gallery.slice(0, 3).map((image) => <a href="/gallery" key={image.src}><Photo src={image.src} alt={image.alt} width={680}/><span>{image.title}<Icon name="external" size={16}/></span></a>)}</div></div></section><Opportunity/></>;
}

export function About() {
  return <><PageIntro label="01 / ABOUT A3PLAYERS" title="Beyond Learning. Experience Cinema." description="Learn Filmmaking. Travel India. Create Cinema."/>
    <section className="section paper"><div className="shell editorial"><div><Label>THE A3PLAYERS APPROACH</Label><h2>Learn by making.</h2><p>A3PLAYERS is a creative filmmaking learning platform founded by Atul Verma. Our vision is to bring creative people together and help them understand filmmaking through practical education, collaboration, storytelling and real-world experiences.</p><Action href="/workshop" variant="dark">Explore the Workshop</Action></div><Photo src="/img/gallery-3.jpg" alt="Illustrative clapperboard on an outdoor set" width={720}/></div></section>
    <section className="section dark"><div className="shell editorial"><div className="founder-slate" aria-hidden="true"><span>FOUNDER / CREATIVE DIRECTOR</span><b>AV</b><span>A3PLAYERS · INDIA</span></div><div><Label light>FOUNDER &amp; CREATIVE DIRECTOR</Label><h2>Atul Verma</h2><p className="section-lede">Filmmaker | Director | Editor</p><p>Atul Verma founded A3PLAYERS to bring practical filmmaking education, travel and collaboration together. As creative director, he leads the platform’s work at the intersection of storytelling, direction and editing.</p><h3>Previous projects</h3><p>Explore Atul Verma’s published filmography and credits on IMDb.</p><Action href={imdb} variant="outline" icon="external" target="_blank" rel="noreferrer">View IMDb Portfolio</Action></div></div></section></>;
}

export function Workshop({ content: { workshop } }) {
  return <><PageIntro label="02 / THE FEATURED WORKSHOP" title={workshop.title} description={workshop.tagline}/>
    <section className="section paper"><div className="shell editorial"><div><Label>THE EXPERIENCE</Label><h2>From script to screen.</h2><p>{workshop.overview}</p><p>Develop scenes, rehearse and direct performances, operate a camera, record location sound and collaborate on a short-film production.</p><p>By the final screening, you’ll have practised planning a shoot, working across crew roles and shaping a story in the edit.</p><Action href="/curriculum" variant="dark">View the Curriculum</Action></div><div><Photo src="/img/workshop.jpg" width={900} alt="Illustrative outdoor shoot on the ghats in Kashi"/><div className="photo-caption"><span>LOCATION STUDY</span><span>INDIA</span></div></div></div></section>
    <section className="section soft"><div className="shell editorial"><div><Label>THE ITINERARY</Label><h2>Three stops.<br/>One film.</h2><Itinerary workshop={workshop} expanded/></div><aside className="fee-card"><Label light>WORKSHOP FEE</Label><strong>{money(workshop.fee)}</strong><span>{workshop.duration} · {workshop.dates}</span><p>The workshop covers the planned instruction, practical sessions and film showcase. Travel, accommodation, meals and equipment inclusions must be confirmed in the final package terms before you make payment or book travel.</p><Action href="/registration">Register Your Interest</Action><small>Registration is an expression of interest, not a confirmed seat or payment.</small></aside></div></section><Opportunity/></>;
}

export function Curriculum({ content: { curriculum } }) {
  return <><PageIntro label="03 / THE CURRICULUM" title="15 days. From first draft to final cut." description="A day-by-day breakdown of the practical filmmaking journey."/>
    <section className="section paper"><div className="shell curriculum-grid">{[0, 5, 10].map((start, index) => <article className="curriculum-act" key={start}><Label>ACT {dayNumber(index)} / DAYS {dayNumber(start)}–{dayNumber(start + 4)}</Label><h2>{['The Foundations', 'The Production', 'The Film'][index]}</h2><ol>{curriculum.slice(start, start + 5).map(([title, copy], day) => <li key={start + day}><span>DAY {dayNumber(start + day)}</span><div><h3>{title}</h3><p>{copy}</p></div></li>)}</ol></article>)}</div></section></>;
}

export function Gallery({ content: { gallery } }) {
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState(null);
  const dialog = useRef(null);
  const trigger = useRef(null);
  const filters = ['All', ...new Set(gallery.map((image) => image.category))];
  const activeFilter = filters.includes(filter) ? filter : 'All';
  const visible = activeFilter === 'All' ? gallery : gallery.filter((image) => image.category === activeFilter);
  return <><PageIntro label="04 / THE GALLERY" title="Life on set." description="Behind the lens, on location and in the edit suite."/>
    <section className="section paper"><div className="shell"><div className="filters" aria-label="Filter gallery">{filters.map((item) => <button type="button" key={item} aria-pressed={activeFilter === item} onClick={() => setFilter(item)}>{item}</button>)}</div>
    <div className="gallery-grid">{visible.map((image) => <figure key={image.src}><button className="gallery-open" type="button" aria-label={`Enlarge ${image.title}`} onClick={(event) => { trigger.current = event.currentTarget; setSelected(image); dialog.current.showModal(); }}><Photo src={image.src} alt={image.alt} width={960}/><span><Icon name="external"/></span></button><figcaption><strong>{image.title}</strong><small>{image.category}{image.placeholder ? ' · Illustrative' : ''}</small></figcaption></figure>)}</div>{!visible.length && <p>There are no images in the gallery yet.</p>}
    {gallery.some((image) => image.placeholder) && <p className="fine-print">Images marked illustrative are placeholders, not photographs of A3PLAYERS workshops.</p>}
    <dialog className="lightbox" ref={dialog} onClose={() => { setSelected(null); trigger.current?.focus(); }} aria-label="Gallery image"><button type="button" onClick={() => dialog.current.close()} aria-label="Close image"><Icon name="close" size={24}/></button>{selected && <><Photo src={selected.src} alt={selected.alt} width={1200}/><p>{selected.title}</p></>}</dialog></div></section></>;
}

function FormField({ label, name, type = 'text', options, ...props }) {
  return <label className={type === 'textarea' ? 'field wide' : 'field'}><span>{label}</span>{options ? <select name={name} defaultValue="" required {...props}><option value="" disabled>Select an option</option>{options.map((option) => <option key={option}>{option}</option>)}</select> : type === 'textarea' ? <textarea name={name} rows={4} maxLength={2000} required {...props}/> : <input name={name} type={type} maxLength={180} required {...props}/>}</label>;
}

function EnquiryForm({ kind, contact, workshop }) {
  const [state, setState] = useState({ status: 'idle' });
  const registration = kind === 'registration';
  const programOptions = [workshop.title, programs[1]];
  async function submit(event) {
    event.preventDefault();
    if (state.status === 'sending') return;
    const fields = new FormData(event.currentTarget);
    setState({ status: 'sending' });
    try {
      const response = await fetch(`/api/${kind}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.fromEntries(fields)) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Unable to submit right now.');
      setState({ status: 'sent' });
    } catch (error) {
      setState({ status: 'error', message: error instanceof SyntaxError ? 'Unable to submit right now. Please try again or reach us on WhatsApp.' : error.message });
    }
  }
  if (state.status === 'sent') return <div className="form-success" role="status"><Label>MESSAGE RECEIVED</Label><h2>{registration ? 'Registration received.' : 'Enquiry received.'}</h2><p>{registration ? 'We received your registration of interest. This is not a confirmed seat or payment. Contact us on WhatsApp for next steps.' : 'We received your enquiry. You can also reach us on WhatsApp.'}</p><Action href={whatsapp(contact.phone)} variant="dark" icon="external" target="_blank" rel="noreferrer">Continue on WhatsApp</Action></div>;
  return <form className="enquiry-form" onSubmit={submit}>
    <FormField label="Full Name" name="fullName" autoComplete="name" minLength={2}/>
    {registration && <FormField label="Age" name="age" type="number" min={1} max={120} inputMode="numeric"/>}
    {registration && <FormField label="WhatsApp Number" name="phone" type="tel" autoComplete="tel" minLength={8} maxLength={24} pattern={'\\+?[0-9 \\(\\)\\-]{8,24}'}/>}
    <FormField label="Email Address" name="email" type="email" autoComplete="email"/>
    {registration && <><FormField label="City" name="city" autoComplete="address-level2"/><FormField label="Interested Program" name="program" options={programOptions}/><FormField label="Filmmaking Experience" name="experience" options={experienceLevels}/></>}
    <FormField label={registration ? 'Why do you want to join?' : 'Your Message'} name="message" type="textarea" minLength={5}/>
    <div className="honey" aria-hidden="true"><label>Leave this blank<input name="website" tabIndex={-1} autoComplete="off"/></label></div>
    <label className="consent wide"><input name="consent" type="checkbox" required/><span>I agree that A3PLAYERS may store these details and contact me about this {registration ? 'registration' : 'enquiry'}{registration ? ' by email or WhatsApp' : ' by email'}. My submission is not publicly visible.</span></label>
    {state.status === 'error' && <p className="form-error wide" role="alert">{state.message}</p>}
    <div className="wide"><Action type="submit" variant="dark" disabled={state.status === 'sending'}>{state.status === 'sending' ? 'Sending…' : registration ? 'Submit Registration' : 'Send Enquiry'}</Action></div>
  </form>;
}

export function Registration({ content: { workshop, contact } }) {
  return <><PageIntro label="05 / REGISTRATION" title="Join the A3PLAYERS Filmmaking Journey" description="Tell us about yourself and what you want to make."/><section className="section paper"><div className="shell form-layout"><aside><Label>THE 2027 WORKSHOP</Label><h2>Register your interest.</h2><p>{workshop.dates}<br/>{workshop.itinerary.map((stop) => stop.name).join(' / ')}<br/>{money(workshop.fee)} workshop fee</p><p>Submitting this form does not reserve a seat or take a payment.</p><a className="text-link" href={whatsapp(contact.phone)} target="_blank" rel="noreferrer">Enquire on WhatsApp <Icon name="external"/></a></aside><EnquiryForm kind="registration" contact={contact} workshop={workshop}/></div></section></>;
}

export function Contact({ content: { contact, workshop } }) {
  return <><PageIntro label="06 / CONTACT" title="Let’s talk cinema." description="Questions about the workshop, registration or A3PLAYERS? Get in touch."/><section className="section paper"><div className="shell form-layout"><aside><Label>GET IN TOUCH</Label><h2>A3PLAYERS</h2><p>Atul Verma<br/>Founder &amp; Creative Director</p><Action href={whatsapp(contact.phone)} variant="dark" icon="external" target="_blank" rel="noreferrer">WhatsApp {contact.phone}</Action><div className="contact-links"><p>{contact.email ? <a href={`mailto:${contact.email}`}>{contact.email}</a> : 'Email address coming soon. Use the enquiry form to reach us.'}</p><p>{contact.instagram ? <a href={contact.instagram} target="_blank" rel="noreferrer">Instagram ↗</a> : 'Instagram · Coming soon'}</p><p>{contact.youtube ? <a href={contact.youtube} target="_blank" rel="noreferrer">YouTube ↗</a> : 'YouTube · Coming soon'}</p></div></aside><EnquiryForm kind="contact" contact={contact} workshop={workshop}/></div></section></>;
}
