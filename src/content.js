export const siteName = 'A3PLAYERS | The Art of Filmmaking';
export const seoTitle = 'A3PLAYERS – Professional Filmmaking Workshop in India';
export const siteDescription = 'Learn filmmaking, acting, direction, cinematography, editing and production through practical workshops and creative travelling experiences with A3PLAYERS.';
export const imdb = 'https://www.imdb.com/name/nm11082964/';

export const routes = {
  '/': 'Home', '/about': 'About', '/workshop': 'Workshop', '/curriculum': 'Curriculum',
  '/gallery': 'Gallery', '/registration': 'Registration', '/contact': 'Contact', '/admin': 'Owner dashboard',
};

export const programs = ['All India Filmmaking & Travelling Workshop 2027', 'Future A3PLAYERS programs'];
export const experienceLevels = ['No prior experience', 'Beginner', 'Intermediate', 'Professional'];

export const defaults = {
  workshop: {
    title: '15 Days All India Filmmaking & Travelling Workshop 2027',
    tagline: 'One Journey. Multiple Locations. One Film.',
    dates: '06–20 January 2027', duration: '15 Days', fee: 60000,
    overview: 'An intensive, practical workshop for aspiring filmmakers, actors, writers, directors and creative minds. Travel through three locations, work as a crew and take a story from its first draft to a final screening.',
    itinerary: [
      { name: 'Pune', region: 'Maharashtra', dates: '6–10 January 2027', focus: 'Build the foundations: develop a screenplay, plan a shoot and direct performances.' },
      { name: 'Goa', region: 'Goa', dates: '11–15 January 2027', focus: 'Work with cameras, lenses and location sound. Explore production design and make your first cuts.' },
      { name: 'Kashi', region: 'Uttar Pradesh', dates: '16–20 January 2027', focus: 'Shoot, finish and screen a short film with your crew. Get feedback on the finished work.' },
    ],
  },
  curriculum: [
    ['Understanding Cinema', 'Introduction to filmmaking, film history, genres and storytelling.'],
    ['Screenwriting', 'Story development, screenplay structure and dialogue writing.'],
    ['Pre-Production', 'Budgeting, scheduling, casting and planning.'],
    ['Direction', 'Directing actors, visual storytelling and shot division.'],
    ['Acting', 'Performance, expressions, camera confidence and character development.'],
    ['Cinematography', 'Camera operation, framing, lenses, lighting and composition.'],
    ['Production', 'Film crew, production management and shooting workflow.'],
    ['Sound Design', 'Location sound, recording and audio techniques.'],
    ['Art Direction', 'Production design, costumes, props and set design.'],
    ['Editing', 'Editing workflow, continuity and storytelling through cuts.'],
    ['Colour Grading', 'Visual aesthetics and colour correction.'],
    ['Practical Shooting', 'Students collaborate on film scenes.'],
    ['Short Film Production', 'Students develop and shoot their own short-film projects.'],
    ['Post-Production', 'Editing, sound mixing and final presentation.'],
    ['Film Showcase', 'Screening, feedback, evaluation and certificate presentation.'],
  ],
  gallery: [
    { src: '/img/gallery-0.jpg', title: 'Behind the Lens', alt: 'Professional cinema camera rig on set', category: 'Camera setups', placeholder: true },
    { src: '/img/gallery-1.jpg', title: 'On Location', alt: 'Film crew on a rocky outdoor location', category: 'Outdoor shoots', placeholder: true },
    { src: '/img/gallery-2.jpg', title: 'In Character', alt: 'Two actors rehearsing in a studio', category: 'Acting practice', placeholder: true },
    { src: '/img/gallery-3.jpg', title: 'Between Takes', alt: 'Clapperboard held on an outdoor set', category: 'Behind the scenes', placeholder: true },
    { src: '/img/gallery-4.jpg', title: 'The Edit Suite', alt: 'Film editor working at multiple monitors', category: 'Post-production', placeholder: true },
    { src: '/img/gallery-5.jpg', title: 'Story in the Making', alt: 'A creative crew working around a storyboard table', category: 'Workshop experience', placeholder: true },
  ],
  contact: { phone: '+91 9179270045', email: '', instagram: '', youtube: '' },
};

export const money = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;
export const whatsapp = (phone) => `https://wa.me/${phone.replace(/\D/g, '')}`;
export const cdn = (src, width) => src.startsWith('/img/') ? `/.netlify/images?url=${encodeURIComponent(src)}&w=${width}&fm=webp` : src;
