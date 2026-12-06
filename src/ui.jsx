import React, { useState } from 'react';
import { routes, whatsapp, cdn } from './content.js';

export function Icon({ name = 'arrow', size = 18 }) {
  const paths = {
    arrow: 'M4 12h15m-6-6 6 6-6 6', external: 'M6 18 18 6M8 6h10v10', down: 'M12 4v15m-6-6 6 6 6-6',
    menu: 'M4 8h16M4 16h16', close: 'm6 6 12 12M18 6 6 18', calendar: 'M7 3v4m10-4v4M4 10h16M5 5h14a1 1 0 0 1 1 1v14H4V6a1 1 0 0 1 1-1Z',
    pin: 'M20 10c0 5-8 11-8 11s-8-6-8-11a8 8 0 1 1 16 0ZM12 7a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z',
    film: 'M3 4h18v16H3V4Zm4 0v16m10-16v16M3 9h4m-4 6h4m10-6h4m-4 6h4',
    chat: 'M20 11.5A8 8 0 0 1 8 18.5L4 20l1.2-4A8 8 0 1 1 20 11.5ZM8 10h8m-8 4h5',
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;
}

export function Brand() {
  return <a className="brand" href="/" aria-label="A3PLAYERS home"><span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 38 38" fill="none"><path d="M2 12V2h10m14 0h10v10m0 14v10H26m-14 0H2V26" stroke="currentColor" strokeWidth="1.4"/><path d="m7 25 5-13h3l5 13M9 21h9m4-8c4-3 9-1 9 2 0 2-2 3-4 3 3 0 5 2 4 4-1 4-6 4-9 2" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round"/></svg></span><span>A3<span className="brand-tail">PLAYERS</span></span></a>;
}

export function Action({ href, children, variant = 'gold', icon = 'arrow', ...props }) {
  const className = `button button-${variant}`;
  const contents = <>{children}<Icon name={icon}/></>;
  return href ? <a className={className} href={href} {...props}>{contents}</a> : <button className={className} {...props}>{contents}</button>;
}

export function Label({ children, light = false }) {
  return <p className={`label${light ? ' label-light' : ''}`}><span aria-hidden="true"/>{children}</p>;
}

export function SiteHeader({ path }) {
  const [open, setOpen] = useState(false);
  const links = ['/', '/about', '/workshop', '/curriculum', '/gallery', '/contact'];
  return <header className="header"><div className="shell header-inner">
    <Brand/>
    <button className="menu-toggle" type="button" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}><Icon name={open ? 'close' : 'menu'} size={26}/></button>
    <nav id="site-nav" className={open ? 'site-nav open' : 'site-nav'} aria-label="Main navigation">
      {links.map((link) => <a key={link} href={link} aria-current={path === link ? 'page' : undefined}>{routes[link]}</a>)}
      <span className="mobile-register"><Action href="/registration" icon="external" variant="outline">Register Now</Action></span>
    </nav>
    <div className="header-register"><Action href="/registration" icon="external" variant="outline">Register Now</Action></div>
  </div></header>;
}

export function Strip({ workshop }) {
  return <div className="info-strip"><div className="shell strip-inner">
    <div><Icon name="calendar" size={23}/><span><small>WORKSHOP DATES</small><strong>{workshop.dates}</strong></span></div>
    <div><Icon name="pin" size={23}/><span><small>THE ROUTE</small><strong>{workshop.itinerary.map((stop) => stop.name).join(' / ')}</strong></span></div>
    <div><Icon name="film" size={23}/><span><small>THE EXPERIENCE</small><strong>{workshop.duration} of Practical Filmmaking</strong></span></div>
    <a href="#featured" className="strip-jump" aria-label="Scroll to featured workshop"><Icon name="down"/></a>
  </div></div>;
}

export function PageIntro({ label, title, description }) {
  return <section className="page-intro"><div className="shell"><Label light>{label}</Label><h1>{title}</h1>{description && <p className="intro-copy">{description}</p>}</div></section>;
}

export function Photo({ src, alt, width = 900, eager = false, ...props }) {
  return <img src={cdn(src, width)} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding={eager ? 'auto' : 'async'} onError={(event) => { if (src.startsWith('/img/') && event.currentTarget.getAttribute('src') !== src) { event.currentTarget.removeAttribute('srcset'); event.currentTarget.src = src; } }} {...props}/>;
}

export function Footer({ contact }) {
  return <footer className="footer"><div className="shell">
    <div className="footer-grid"><div><Brand/><p>Learn Filmmaking. Travel India. Create Cinema.</p></div>
    <div><h2>Explore</h2><a href="/workshop">The Workshop</a><a href="/curriculum">Curriculum</a><a href="/gallery">Gallery</a></div>
    <div><h2>Connect</h2><a href="/contact">Contact</a><a href={whatsapp(contact.phone)} target="_blank" rel="noreferrer">WhatsApp <Icon name="external" size={13}/></a><a href="/registration">Registration</a></div></div>
    <div className="footer-bottom"><span>© A3PLAYERS · Founded by Atul Verma</span><a href="/admin">Owner access</a></div>
  </div></footer>;
}
