import React, { useEffect, useState } from 'react';
import { Admin } from './admin.jsx';
import { defaults } from './content.js';
import { About, Contact, Curriculum, Gallery, Home, Registration, Workshop } from './pages.jsx';
import { Action, Footer, PageIntro, SiteHeader } from './ui.jsx';

const pages = { '/': Home, '/about': About, '/workshop': Workshop, '/curriculum': Curriculum, '/gallery': Gallery, '/registration': Registration, '/contact': Contact, '/admin': Admin };

function NotFound() {
  return <><PageIntro label="404 / OFF SCRIPT" title="Scene not found." description="The page you’re looking for isn’t on this call sheet."/><section className="section paper"><div className="shell"><Action href="/" variant="dark">Return Home</Action></div></section></>;
}

export default function App({ path, callbackPromise }) {
  const [content, setContent] = useState(defaults);
  const [contentStatus, setContentStatus] = useState('loading');
  useEffect(() => {
    if (!Object.hasOwn(pages, path)) return undefined;
    const controller = new AbortController();
    fetch('/api/content', { signal: controller.signal }).then((response) => response.ok ? response.json() : null).then((value) => {
      if (controller.signal.aborted) return;
      if (value?.workshop && value?.contact) { setContent(value); setContentStatus('ready'); }
      else setContentStatus('unavailable');
    }).catch(() => { if (!controller.signal.aborted) setContentStatus('unavailable'); });
    return () => controller.abort();
  }, [path]);
  const Page = Object.hasOwn(pages, path) ? pages[path] : NotFound;
  return <><a className="skip-link" href="#main">Skip to content</a><SiteHeader path={path}/><main id="main"><Page content={content} contentStatus={contentStatus} callbackPromise={callbackPromise} onUpdate={(key, value) => setContent((current) => ({ ...current, [key]: value }))}/></main><Footer contact={content.contact}/></>;
}
