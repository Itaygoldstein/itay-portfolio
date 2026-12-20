/*
  ITAY GOLDSTEIN — SITE CONTENT
  ─────────────────────────────
  Every word, image and project on the site lives in this one file.
  Edit it in any text editor, save, and reload the page. See README.md for examples.

  Projects
    id        short name used in the address (#come-be-a-part). Letters, numbers, hyphens.
    order     position on the homepage, smallest first.
    visible   false hides the project everywhere (homepage, prev/next) without deleting it.
    color     page background of the project page.  ink: text colour on that page.
    cover     homepage image (shown 16:9, cropped from the centre).
    roles     the filled tags at the top left of the project page.
    meta      small label/value rows under the tags. Leave a value empty ('') to hide the row.
    summary   large intro line.   intro: smaller line under it.
    blocks    the page itself, top to bottom. Block types:

      { type:'media', cols:1|2|3, ratio:'4/5' (optional: crops every item to this ratio),
        items:[ { src:'assets/…', alt:'…' } ] }
          · a video item: { src:'assets/….mp4', poster:'assets/….webp', alt:'…' }
          · a missing image: { missing:'What should go here', ratio:'16/9' }
          · a text page (live text set like a printed page): { page:['Paragraph', '…'], caption:'Small line' }
      { type:'text', label:'Challenge', lead:'Optional big line', body:['Paragraph', '…'], list:['Line', '…'] }
      { type:'stats', label:'…', items:[ ['700,000', 'Immigrants'], … ] }
      { type:'swatches', label:'…', items:['#1F1828', …] }
      { type:'duo', items:[ {heading:'Emotion.', src, alt}, {heading:'Action.', src, alt} ] }   two images with an arrow between
      { type:'flow', label, steps:[{title, shape:'screen'|'form'|'phone'}], notes:[{from:1, to:3, text}] }
      { type:'table', label, head:['…'], rows:[['…','…']] }
      { type:'sequence', caption:'…', items:[…] }
      { type:'timeline', label, span:8, marks:[[1,'Apr'],…], items:[{title, sub, dur, from:0.8, to:4.2}] }   a Gantt bar per phase
      { type:'tree', label, root:'…', branches:[{title, dashed?, children:['…', {title, note?, children:['…']}]}] }
      { type:'flows', label, items:[{title, steps:['…','…']}] }   images stacked with no gap, in order (a long page)
    Duo option: focus:62.8 (where the object's centre sits across the image, in %; centres it on phones).
    Media options: plain:true (no background tint behind transparent PNGs), width:'62%' (narrower, centred).
    Homepage running title: colour is picked from the cover automatically; force it with coverText:'dark' or 'light'.
*/

window.SITE = {
  person: {
    name: 'Itay Goldstein',
    role: 'Multidisciplinary visual communication designer',
    email: 'Itaygoldsteinb@gmail.com',
    links: [
      { label: 'Email', url: 'mailto:Itaygoldsteinb@gmail.com', text: 'Itaygoldsteinb@gmail.com' },
      { label: 'LinkedIn', url: 'https://www.linkedin.com/in/itaygoldstein' },
      { label: 'Instagram', url: 'https://www.instagram.com/etooshh/' }
    ]
  },

  /* The line at the top of the homepage. The link is optional. */
  intro: { text: 'Itay Goldstein — Product designer, studying @', link: { label: 'Shenkar', url: 'https://www.shenkar.ac.il/' } },

  /* Archive page (menu: Archive): posters, experiments, one-off pieces.
     Each item: { title, type, year, src:'assets/extras/….webp', alt }   (visible:false hides one)
     An item without src shows a placeholder box until you add the image. */
  extrasTitle: 'Archive',
  extrasIntro: 'Posters, experiments and smaller pieces, made alongside the main projects.',
  extras: [
    { title: 'Poster title', type: 'Poster', year: '', missing: 'Poster', ratio: '4/5' },
    { title: 'Poster title', type: 'Poster', year: '', missing: 'Poster', ratio: '4/5' },
    { title: 'Work title', type: 'Illustration', year: '', missing: 'Illustration or graphic', ratio: '4/5' },
    { title: 'Work title', type: 'Experiment', year: '', missing: 'Experiment or side project', ratio: '4/5' }
  ],

  about: {
    portrait: 'assets/about/itay.webp',
    portraitAlt: 'Polaroid of Itay Goldstein smiling on a sunny balcony, a yellow building behind him',
    paragraphs: [
      'Hey, I’m Itay!',
      'A designer, curious thinker, and a big fan of making things. I study Visual Communication at Shenkar, exploring the intersection of design, technology, and everyday life. I love good typography, unexpected ideas, and creative experimentation. I design things, question things, occasionally overthink things, and enjoy turning random ideas into something worth sharing.',
      'Let’s make something cool together. Get in touch!'
    ],
    /* Contact rows under the text: [label, shown text, link] */
    contact: [
      ['Email', 'Itaygoldsteinb@gmail.com', 'mailto:Itaygoldsteinb@gmail.com'],
      ['LinkedIn', 'ItayGoldstein', 'https://www.linkedin.com/in/itaygoldstein'],
      ['Instagram', '@etooshh', 'https://www.instagram.com/etooshh/']
    ]
  },

  projects: [
    /* ───────────────────────── 1. COME BE A PART (flagship) ───────────────────────── */
    {
      id: 'come-be-a-part',
      order: 1,
      visible: true,
      title: 'Come Be a Part',
      category: 'UX/UI',
      year: '2025',
      color: '#4DA2FF',
      ink: '#FFFFFF',
      cover: 'assets/come-be-a-part/cover.webp',
      coverAlt: 'The Come Be a Part landing page on a laptop, with the mobile app on a phone beside it',
      roles: ['Concept', 'UX strategy', 'Information architecture', 'Interaction design', 'Visual design', 'Prototyping'],
      meta: [['Year', '2025'], ['Type', 'Landing page + mobile app']],
      summary: 'Immigration to Israel in 1948, reimagined as a digital product: from an emotional invitation to a guided choice of where to live.',
      intro: 'Two connected products. A landing page invites Jews of the diaspora to take part; a mobile interface then helps them choose the region they will settle in.',
      blocks: [
        { type: 'media', cols: 1, items: [{ src: 'assets/come-be-a-part/cover.webp', alt: 'Landing page on a laptop and the app on a phone' }] },

        { type: 'text', label: 'Background',
          body: ['The project is set in 1948, right after the State of Israel was established. It asks what the call to come and build the country would look like if it had been designed as a digital product, and turns a national moment into a personal decision.'] },
        { type: 'stats', label: 'Research', items: [['~700,000', 'Immigrants'], ['70+', 'Countries of origin'], ['18–35', 'Main target group']] },
        { type: 'media', cols: 1, items: [{ src: 'assets/come-be-a-part/declaration.webp', alt: 'Archival photograph of the declaration of the State of Israel, 1948' }] },

        { type: 'text', label: 'Challenge', lead: 'Designing a moment that never had a screen.',
          list: ['How do I turn an ideology into an interactive interface?', 'How do I design a digital product for a pre-digital historical moment?', 'How do I connect a national identity with a personal choice?'] },

        { type: 'text', label: 'Users',
          body: ['Primary users: young Jews around the world. What they need from the experience: belonging, clarity, guidance and an emotional connection.'] },
        { type: 'text', label: 'Assumptions',
          list: ['Users are unfamiliar with the different regions of Israel.', 'They may feel emotionally uncertain during the process.', 'They need simple, guided steps.', 'Emotional connection should come before action.', 'Mobile feels more personal than desktop.'] },
        { type: 'text', label: 'Strategy', lead: 'Emotion first, then action.',
          body: ['The experience is split into two layers. The landing page builds belonging and urgency. The mobile interface turns that motivation into structure and step-by-step decisions.'] },
        { type: 'duo', items: [
          { heading: 'Emotion.', src: 'assets/come-be-a-part/emotion-laptop.webp', alt: 'The landing page on a laptop', focus: 62.8 },
          { heading: 'Action.', src: 'assets/come-be-a-part/action-phones.webp', alt: 'Two app screens: field of work and pace of life' }] },

        { type: 'flow', label: 'User flow',
          steps: [
            { title: 'Landing page', shape: 'screen' },
            { title: 'External form submission', shape: 'form' },
            { title: 'Interface access', shape: 'phone' },
            { title: 'Region selection', shape: 'phone' },
            { title: 'Confirmation', shape: 'phone' }],
          notes: [
            { from: 1, to: 1, text: 'Create an emotional connection before action.' },
            { from: 2, to: 2, text: 'A small moment of commitment before the personal experience.' },
            { from: 3, to: 5, text: 'Turn emotional engagement into a personal decision.' }] },
        { type: 'table', label: 'User journey', head: ['Stage', 'User feeling', 'UX response'],
          rows: [['Landing page', 'Curiosity', 'Emotion and context'], ['Form', 'Hesitation', 'Simple CTA'], ['Mobile flow', 'Need for guidance', 'Step-by-step flow']] },

        { type: 'text', label: 'Visual language',
          body: ['It started with a moodboard of 1940s Israeli print, stamps, posters and photography. From it I built the visual language: a Hebrew display face, NHz Doved, paired with Narkiss Block for the interface and body text, a restrained palette around a single blue, and a set of icons and components.'] },
        { type: 'sub', text: 'Moodboard' },
        { type: 'media', cols: 1, items: [{ src: 'assets/come-be-a-part/moodboard.webp', alt: 'Moodboard of 1940s Israeli print, stamps, posters and photography' }] },
        { type: 'sub', text: 'From the moodboard, the visual language', arrow: true },
        { type: 'media', cols: 1, plain: true, items: [{ src: 'assets/come-be-a-part/type-and-colour-2.webp', alt: 'Hebrew display alphabet in NHz Doved and in Narkiss Block, the palette #4DA2FF, #1F1F1F, #F0F0F0 and #FFFFFF, icons and a blue Next button' }] },
        { type: 'media', cols: 1, plain: true, items: [{ src: 'assets/come-be-a-part/design-system-2.webp', alt: 'Design system sheets: colours with their uses, typography and type scale, button states, progress bars, selection cards and a UI icon set' }] },

        { type: 'text', label: 'Landing page',
          body: ['The emotional entry point. Low-fidelity wireframes set the narrative order (emotion, context, action) before atmosphere, typography and archival imagery carried the story towards a single call to join.'] },
        { type: 'media', cols: 1, plain: true, items: [{ src: 'assets/come-be-a-part/landing-wireframes.webp', alt: 'Landing page wireframes in perspective, in page order' }] },
        { type: 'sub', text: 'Final design' },
        { type: 'sequence', caption: 'The landing page, top to bottom', items: [
          { src: 'assets/come-be-a-part/landing-1.webp', alt: 'Hero: Come be a part, in Hebrew, English and Arabic' },
          { src: 'assets/come-be-a-part/landing-2.webp', alt: 'Section: but why now?' },
          { src: 'assets/come-be-a-part/landing-3.webp', alt: 'Section: the partition plan map' },
          { src: 'assets/come-be-a-part/landing-4.webp', alt: 'Section: organisations active in the country' },
          { src: 'assets/come-be-a-part/landing-5.webp', alt: 'Section: how to join, in four steps' }] },

        { type: 'text', label: 'Mobile app',
          body: ['After the form, users get their own step-by-step interface: language, household size, pace of life and field of work, then a recommended region with an overview, numbers, questions and answers, and first-hand stories from people who live there.'] },
        { type: 'sub', text: 'Wireframe' },
        { type: 'media', cols: 1, plain: true, items: [{ src: 'assets/come-be-a-part/app-wireframes.webp', alt: 'Mobile wireframes, from the welcome screen through the questions' }] },
        { type: 'sub', text: 'Final design' },
        { type: 'media', cols: 1, plain: true, width: '62%', items: [{ src: 'assets/come-be-a-part/app-final-screens.webp', alt: 'Final app screens: welcome, questions, region selection and region page' }] },

        { type: 'text', label: 'Extra screen',
          body: ['I asked AI to audit the onboarding flow for missing steps that could improve trust. One suggestion went into the product: a review screen between the questions and the recommendation, where users check and edit their answers. It was built entirely from existing design-system components.'] },
        { type: 'media', cols: 1, plain: true, width: '72%', items: [{ src: 'assets/come-be-a-part/review-screen.webp', alt: 'Review screen: wireframe, then final design' }] },

        { type: 'text', label: 'Beyond onboarding',
          body: ['The original flow ends with a recommendation, but users still need guidance and visibility. I explored how it could become a long-term journey, with an Aliyah status tracker in the app and on the home screen.'] },
        { type: 'media', cols: 1, plain: true, width: '72%', items: [{ src: 'assets/come-be-a-part/beyond-onboarding.webp', alt: 'Aliyah status tracker in the app and as a home-screen widget' }] },

        { type: 'text', label: 'Learnings',
          list: ['Emotion can drive action.', 'UX is about reducing uncertainty.', 'Design systems create consistency.', 'AI can support the entire design process. It generated possibilities; my role was deciding which were worth building.'] },
        { type: 'text', label: 'Next step',
          body: ['Document the design system and turn it into a Claude skill, so new screens stay consistent with the product’s design language.'] }
      ]
    },

    /* ───────────────────────── 2. HOMIE (replaces MedSchool) ───────────────────────── */
    {
      id: 'homie',
      order: 2,
      visible: true,
      title: 'Homie',
      category: 'UX/UI',
      year: '2026',
      color: '#F05D28',
      ink: '#FFFFFF',
      cover: 'assets/homie/cover-3.webp',
      coverAlt: 'Homie: Feel at home in your new neighbourhood, with app screens on phones',
      roles: ['UX research', 'UX/UI', 'Product design', 'Prototyping'],
      meta: [['Year', '2026'], ['Type', 'Mobile app']],
      summary: 'Feel at home in your new neighbourhood.',
      intro: 'A mobile app for people who have just moved: local cafés and parks, events, groups and tips from neighbours, in one place.',
      blocks: [
        { type: 'media', cols: 1, items: [{ src: 'assets/homie/hero-3d.webp', alt: 'Three Homie screens on floating phones: community, home and an event page' }] },

        { type: 'text', label: 'Problem',
          body: ['After a move, everyday life has to be rebuilt from scratch. Local information is scattered across several apps, online recommendations are hard to trust, and it is hard to see what is happening nearby.'] },

        { type: 'timeline', label: 'Process', span: 8,   /* one unit = two weeks, so each bar is as long as its duration */ marks: [[1, 'Apr'], [3, 'May'], [5, 'Jun'], [7, 'Jul']],
          items: [
            { title: 'Research & Discovery', sub: 'Problem • Users • Market', dur: '5 weeks', from: 0.8, to: 3.3 },
            { title: 'Ideation & Definition', sub: 'Personas • Vision • Features', dur: '2 weeks', from: 1.05, to: 2.05 },
            { title: 'UX Design', sub: 'User flow • Wireframes', dur: '4 weeks', from: 3, to: 5 },
            { title: 'UI Design & Prototype', sub: 'Visual language • Prototype • Final UI', dur: '2 weeks', from: 5.3, to: 6.3 }] },
        { type: 'apps', label: 'Market', lead: 'Four apps. One neighbourhood.',
          body: ['We explored four existing platforms, each addressing a different aspect of local life.'],
          items: [
            { icon: 'assets/homie/app-1.webp', alt: 'App icon: a dark R with a red dot', text: 'Community & connectivity' },
            { icon: 'assets/homie/app-2.webp', alt: 'App icon: a white bird in a blue circle', text: 'Local information & recommendations' },
            { icon: 'assets/homie/app-3.webp', alt: 'App icon: a white m on a pink shape', text: 'Social events & shared interests' },
            { icon: 'assets/homie/app-4.webp', alt: 'App icon: a green map pin over a crowd', text: 'Local discovery' }] },
        { type: 'text', label: 'The opportunity', lead: 'A fragmented experience. One connected solution.',
          body: ['Homie brings these local experiences together in a single neighbourhood platform.'] },

        { type: 'persona', label: 'Persona', photo: 'assets/homie/noa.webp', photoAlt: 'Portrait of Noa, smiling, on a city street',
          name: 'Noa Levi', tags: ['32', 'New to the city', 'Young parent', 'Content editor'],
          goals: ['Discover family-friendly places nearby', 'Stay updated on local events', 'Build a local routine with confidence'],
          pains: ['Information is scattered across multiple apps', 'Difficult to trust online recommendations', 'Hard to discover what’s happening nearby'] },

        { type: 'text', label: 'Structure',
          body: ['Three main areas (Home, Explore/Map and Community) plus Ask Homie, an AI assistant. Three core flows: discovering a place, joining an event and asking the AI.'] },
        { type: 'tree', label: 'Information architecture', root: 'Homie',
          branches: [
            { title: 'Home', children: ['Event detail', { title: 'Profile', children: ['Saved'] }] },
            { title: 'Explore / Map', children: [{ title: 'Place detail', note: 'Also reached from Community' }] },
            { title: 'Community', children: ['Ask / Share / Alert', 'Chat groups'] },
            { title: 'Ask Homie AI', dashed: true }] },
        { type: 'flows', label: 'User flows',
          items: [
            { title: 'Discover', steps: ['Home', 'Explore', 'Select place', 'Place details', 'Save place'] },
            { title: 'Events', steps: ['Home', 'Events', 'Event details', 'Register', 'Confirmation'] },
            { title: 'Ask AI', steps: ['Home', 'AI assistant', 'Ask a question', 'Receive AI answer', 'Use recommendation'] }] },

        { type: 'text', label: 'Wireframes',
          body: ['Wireframes set the hierarchy of each screen. The Community screen went through several iterations before the final layout.'] },
        { type: 'media', cols: 1, plain: true, items: [{ src: 'assets/homie/wireframes-2.webp', alt: 'Wireframes: home, map, place page, community and the Homie discovery guide' }] },
        { type: 'sub', text: 'Iterations' },
        { type: 'steps', items: [
          { src: 'assets/homie/iteration-1.webp', alt: 'Community screen, first iteration: a long feed of posts' },
          { src: 'assets/homie/iteration-2.webp', alt: 'Community screen, second iteration: an ask box, filters and place cards' },
          { src: 'assets/homie/iteration-3.webp', alt: 'Community screen, final iteration: post box, groups and updates' }] },

        { type: 'text', label: 'Visual language',
          body: ['DM Sans, one warm orange, near-black, white and a soft grey, with a custom icon set.'] },
        { type: 'media', cols: 1, items: [{ src: 'assets/homie/visual-language.webp', alt: 'Typography, colours, icons and button' }] },

        { type: 'text', label: 'Final product',
          body: ['A neighbourhood map, place pages with tips from neighbours, a community feed with local updates and alerts, groups, and an AI guide that answers from local recommendations.'] },
        { type: 'media', cols: 1, plain: true, width: '82%', items: [{ src: 'assets/homie/final-screens-2.webp', alt: 'Nine final Homie screens: splash, place page, map route, home, community, event page, map, AI discovery guide and event confirmation' }] },
        { type: 'media', cols: 1, plain: true, width: '36%', mwidth: '62%', ratio: '560/1160', items: [{ src: 'assets/homie/app-demo.mp4', poster: 'assets/homie/app-demo-poster.webp', alt: 'Screen recording of the Homie prototype: the map, places nearby and the home feed' }] },

        { type: 'text', label: 'Learnings',
          list: ['Research should drive design decisions.', 'Good UX is about solving problems.', 'Iteration leads to better solutions.', 'AI can support the entire design process.'] }
      ]
    },

    /* ───────────────────────── 3. EVENT IDENTITY SYSTEM ───────────────────────── */
    {
      id: 'event-identity',
      order: 3,
      visible: true,
      title: 'Exile, Return, and Identity',
      category: 'Visual identity',
      year: '2025',
      color: '#E8352B',
      ink: '#FFFFFF',
      cover: 'assets/event-identity/cover.webp',
      coverAlt: 'The event poster in a street light box, with a cyclist passing',
      roles: ['Visual identity', 'Poster', 'Book design', 'Editorial', 'Image treatment'],
      meta: [['Year', '2025'], ['Event', 'Tel Aviv Cinematheque'], ['Context', 'Visual communication studies']],
      summary: 'An identity for an event on exile, return and identity at the Tel Aviv Cinematheque, read through the reality of Israeli combat soldiers.',
      intro: 'Poster, book cover and event programme. Exile as leaving everyday life for war; return as the difficult way home.',
      blocks: [
        { type: 'media', cols: 1, items: [{ src: 'assets/event-identity/cover.webp', alt: 'Poster in a street light box' }] },
        { type: 'media', cols: 3, ratio: '3/4', items: [
          { src: 'assets/event-identity/programme-in-hand.webp', alt: 'Event programme held against a red wall' },
          { src: 'assets/event-identity/poster-in-hand.webp', alt: 'Poster held in hand' },
          { src: 'assets/event-identity/book-open.webp', alt: 'Programme opened, showing halftone images with red marker lines' }] },
        { type: 'text', label: 'Image treatment',
          body: ['Two-colour halftone gives the photographs a binary, journalistic feel: combat and home, life and death. A red marker traced by hand over the outlines reads as an open wound, and as an attempt to draw boundaries inside chaos.'] },
        { type: 'media', cols: 3, ratio: '9/16', items: [
          { src: 'assets/event-identity/print-detail.webp', alt: 'Close-up of halftone print and red lines' },
          { src: 'assets/event-identity/video-book.mp4', poster: 'assets/event-identity/video-book-poster.webp', alt: 'Video: the printed book' },
          { src: 'assets/event-identity/video-programme.mp4', poster: 'assets/event-identity/video-programme-poster.webp', alt: 'Video: leafing through the programme' }] },
        { type: 'media', cols: 1, items: [{ src: 'assets/event-identity/book-cover.webp', alt: 'Book cover: Exile, Return and Identity' }] },
        { type: 'media', cols: 2, items: [
          { src: 'assets/event-identity/spread-07-08.webp', alt: 'Programme spread, 7 February' },
          { src: 'assets/event-identity/spread-09-10.webp', alt: 'Programme spread, 14 February' }] },
        { type: 'media', cols: 2, items: [
          { src: 'assets/event-identity/spread-11-12.webp', alt: 'Programme spread with a full-bleed image' },
          { src: 'assets/event-identity/spread-13-14.webp', alt: 'Programme spread, Wandering Memories' }] },
        { type: 'media', cols: 2, items: [
          { src: 'assets/event-identity/spread-15-16.webp', alt: 'Programme spread, Home Beyond the Sea' },
          { src: 'assets/event-identity/spread-05-06.webp', alt: 'Programme opening spread' }] }
      ]
    },

    /* ───────────────────────── 4. VINYL RECORD DESIGN ───────────────────────── */
    {
      id: 'vinyl',
      order: 4,
      visible: true,
      title: 'Vinyl Record Design',
      category: 'Branding',
      year: '2025',
      color: '#672C45',
      ink: '#FFFFFF',
      cover: 'assets/vinyl/cover.webp',
      coverAlt: 'Hands flipping through records, the Achshav Torcha sleeve among them',
      roles: ['Typography', 'Hand lettering', 'Packaging', 'Image treatment'],
      meta: [['Year', '2025'], ['Artist', 'Liam Hachmon'], ['Album', 'Achshav Torcha'], ['Context', 'Typography exercise']],
      summary: 'A full vinyl edition for Liam Hachmon’s album, built on the tension between sorrow and joy, hip-hop and poetry.',
      intro: 'Front and back cover, lyrics insert and labels. Hand lettering, printed layers and ink smudges in place of digital precision.',
      blocks: [
        { type: 'media', cols: 1, items: [{ src: 'assets/vinyl/cover.webp', alt: 'Record sleeve in a record shop crate' }] },
        { type: 'text', label: 'Typography',
          body: ['Two contrasting type styles carry the album’s duality. The hand-made, tactile treatment keeps the sleeve personal, as if the record speaks one to one.'] },
        { type: 'text', label: 'Image treatment',
          body: ['The portrait carries longing and anticipation; the treehouse, nostalgia and childhood. Both were halftoned and roughened for a vintage, intimate feel.'] },
        { type: 'media', cols: 2, items: [
          { src: 'assets/vinyl/front.webp', alt: 'Front cover: halftone close-up of the artist’s eye' },
          { src: 'assets/vinyl/back.webp', alt: 'Back cover: treehouse and track list' }] },
        { type: 'media', cols: 2, ratio: '4/5', items: [
          { src: 'assets/vinyl/mockup.webp', alt: 'Sleeves with records' },
          { src: 'assets/vinyl/in-hand.webp', alt: 'Sleeve held in front of a face' }] },
        /* an image and a film side by side, at the same height */
        { type: 'pair', filmFirst: true,
          image: { src: 'assets/vinyl/lettering.webp', alt: 'Hand-lettered album title', ratio: [1, 1] },
          film: { src: 'assets/vinyl/process.mp4', poster: 'assets/vinyl/process-poster.webp', ratio: [9, 16] } }
      ]
    },
    /* ───────────────────────── 5. LEBANON (photo sequence) ───────────────────────── */
    {
      id: 'lebanon',
      order: 6,
      visible: true,
      title: 'Lebanon',
      category: 'Photography',
      year: '2026',
      color: '#121212',
      ink: '#FFFFFF',
      cover: 'assets/lebanon/cover.webp',
      coverAlt: 'Silhouette of a soldier beside an off-road vehicle on a dirt slope, black and white',
      roles: ['Photography', 'Editing', 'Layout', 'Typography'],
      meta: [['Year', '2026'], ['Place', 'Rab Thalathin, Lebanon'], ['Format', '12-page sequence']],
      summary: 'Twenty black-and-white frames from Rab Thalathin, edited into a twelve-page sequence: a contact sheet, a short text and single pages.',
      intro: 'Company L, Battalion 75, 2026. The text page is translated from the Hebrew original.',
      blocks: [
        { type: 'media', cols: 2, ratio: '3/4', items: [
          { src: 'assets/lebanon/slide-01c.webp', alt: 'Contact sheet of twenty numbered black-and-white photographs, headed Company L, Battalion 75, 2026, Rab Thalathin, Lebanon' },
          { src: 'assets/lebanon/slide-02.webp', alt: 'Soldiers in helmets in the back of an open vehicle, one looking at the camera' }] },
        { type: 'media', cols: 2, ratio: '3/4', items: [
          { src: 'assets/lebanon/slide-03.webp', alt: 'Silhouette of a soldier beside an off-road vehicle on a dirt slope' },
          { page: ['There’s something strange about finding yourself in Lebanon, inside a reality that has almost become routine.', 'One moment everything feels surreal, and the next you’re sitting with the guys, laughing about nonsense, almost forgetting where you are.'],
            caption: 'Rab Thalathin, November 2026.' }] },
        { type: 'media', cols: 2, ratio: '3/4', items: [
          { src: 'assets/lebanon/slide-05.webp', alt: 'Self-propelled artillery below a terraced hillside with damaged houses' },
          { src: 'assets/lebanon/slide-06.webp', alt: 'Two photographs: a soldier laughing in an armchair, and a figure resting on a plastic chair by a net' }] },
        { type: 'media', cols: 2, ratio: '3/4', items: [
          { src: 'assets/lebanon/slide-07.webp', alt: 'Armoured vehicles under camouflage nets beside a bullet-marked house' },
          { src: 'assets/lebanon/slide-08.webp', alt: 'A soldier walking through an emptied shop with bare shelves' }] },
        { type: 'media', cols: 2, ratio: '3/4', items: [
          { src: 'assets/lebanon/slide-09.webp', alt: 'Two photographs: a soldier at a machine gun by a window, and a dark room lit by a single flash of light' },
          { src: 'assets/lebanon/slide-10.webp', alt: 'A soldier in a helmet and vest seen from behind, looking over the landscape' }] },
        { type: 'media', cols: 2, ratio: '3/4', items: [
          { src: 'assets/lebanon/slide-11.webp', alt: 'Smoke rising over distant hills, seen from a rooftop' },
          { src: 'assets/lebanon/slide-12.webp', alt: 'Cypress and fir trees framing a snow-capped mountain' }] }
      ]
    },
    {
      id: 'playground',
      title: 'Playground',
      category: 'Creative Experiments',
      year: '',
      order: 7,
      visible: true,
      color: '#E86E42',
      /* optional: a soft moving gradient instead of one colour when the row is hovered */
      gradient: 'linear-gradient(100deg, #4d75bc 0%, #8b86a3 14%, #cb887e 26%, #e86e42 40%, #ee8a4f 55%, #e86e42 70%, #cb887e 82%, #8b86a3 91%, #4d75bc 100%)',
      ink: '#FFFFFF',
      cover: 'assets/posters/water-towers.webp',
      /* optional: on the homepage these swap one after another while the row is hovered */
      previews: ['assets/posters/water-towers-sm.webp', 'assets/posters/jabalia-sm.webp', 'assets/posters/october-700-sm.webp', 'assets/posters/sof-sof-sm.webp', 'assets/posters/screen-prints-sm.webp', 'assets/playground/can-yellow-sm.webp', 'assets/playground/building-sm.webp', 'assets/playground/bauhaus-sm.webp', 'assets/playground/cactus-sm.webp', 'assets/playground/creatures-sm.webp', 'assets/playground/drawing-sm.webp', 'assets/playground/newspaper-2-sm.webp', 'assets/playground/asfur-1-sm.webp', 'assets/playground/bloom-sm.webp'],
      summary: 'Posters, prints and other creative experiments.',
      intro: 'Click a poster to see it larger, with a line about it.',
      roles: ['Poster design', 'Typography'],
      meta: [['Year', '']],
      /* a board you can drag and zoom: x / y place each work, w is its width, r a small tilt in degrees */
      canvas: {
        notes: [{ x: 1580, y: 40, w: 230, r: 3, text: 'Posters, prints and other creative experiments.' }],
        items: [
        { src: 'assets/posters/water-towers.webp', thumb: 'assets/posters/water-towers-sm.webp', title: 'Settlement Towers', alt: 'Sepia photographs of nine water towers, each traced in thick black marker, with handwritten Hebrew place names and arrows around the grid', text: 'A poster showcasing the settlement towers in the moshavim of my regional council, created using a combination of photography, illustration and typography.', x: 0, y: 140, w: 440, r: -2 },
        { src: 'assets/posters/jabalia.webp', thumb: 'assets/posters/jabalia-sm.webp', title: 'The Exit from Jabalia', alt: 'Vertical white Hebrew headline over a blue sky and destroyed buildings, with a short Hebrew text and the date 29.05.2024', text: 'A photograph I took during my second reserve duty, on the way out of Jabalia. The work reflects on the emotional and physical tension of that moment, using typography to echo the silence, exhaustion and fragility embedded in the scene.', x: 560, y: 0, w: 380, r: 1.5 },
        { src: 'assets/posters/october-700.webp', thumb: 'assets/posters/october-700-sm.webp', title: '700 October', alt: 'Black poster with the Hebrew words "700 in October" in the centre, 699 fading above and 701 below', text: 'A poster for the 700th day of the war, as the count of the hostages in Gaza keeps going and does not end.', x: 1060, y: 170, w: 420, r: -1 },
        { src: 'assets/posters/sof-sof.webp', thumb: 'assets/posters/sof-sof-sm.webp', title: 'Finally', alt: 'The Hebrew words "sof sof" (finally) written twice in yellow ribbons on white', text: 'A poster expressing the emotional moment of finally bringing the hostages home, portraying the expression “Finally” in Hebrew.', x: 260, y: 830, w: 400, r: 2 },
        { src: 'assets/posters/screen-prints.webp', thumb: 'assets/posters/screen-prints-sm.webp', video: 'assets/posters/screen-prints.mp4', videoPoster: 'assets/posters/screen-prints-poster.webp', title: 'Screen prints', alt: 'Screen-printed poster of everyday Israeli icons, a chair, cactus, hamsa, falafel and the word chai, in blue on cream paper, on top of a stack of prints', text: 'Posters printed by hand in screen printing.', x: 820, y: 800, w: 440, r: -1.5 },
        { src: 'assets/playground/can-yellow.webp', thumb: 'assets/playground/can-yellow-sm.webp', title: 'Four Emotions', alt: 'A series of four cans and their patterns',
          text: 'I created images for four emotions, joy, anger, sadness and indifference, and applied them to a real product: a series of cans.',
          cols: 4, set: [
            { src: 'assets/playground/can-yellow.webp', thumb: 'assets/playground/can-yellow-sm.webp', alt: 'Yellow can with a white four-petal mark' },
            { src: 'assets/playground/can-red.webp', thumb: 'assets/playground/can-red-sm.webp', alt: 'Red can with a white geometric mark' },
            { src: 'assets/playground/can-blue.webp', thumb: 'assets/playground/can-blue-sm.webp', alt: 'Pale blue can with two stacked half circles' },
            { src: 'assets/playground/can-grey.webp', thumb: 'assets/playground/can-grey-sm.webp', alt: 'Grey can with a white leaf-like mark' },
            { src: 'assets/playground/pattern-yellow.webp', thumb: 'assets/playground/pattern-yellow-sm.webp', alt: 'Yellow and orange geometric pattern' },
            { src: 'assets/playground/pattern-red.webp', thumb: 'assets/playground/pattern-red-sm.webp', alt: 'Red geometric pattern of triangles and arcs' },
            { src: 'assets/playground/pattern-blue.webp', thumb: 'assets/playground/pattern-blue-sm.webp', alt: 'Blue geometric pattern of circles and half circles' },
            { src: 'assets/playground/pattern-grey.webp', thumb: 'assets/playground/pattern-grey-sm.webp', alt: 'Grey geometric pattern of stripes, circles and diamonds' }
          ], x: 1580, y: 430, w: 380, r: 2 },
        { src: 'assets/playground/building.webp', thumb: 'assets/playground/building-sm.webp', title: 'Building Abstraction', alt: 'A tower reduced to flat red, white and black shapes on a red ground', text: 'Reducing a building to its essential shapes.', x: 1360, y: 1010, w: 360, r: -1.5 },
        { src: 'assets/playground/bauhaus.webp', thumb: 'assets/playground/bauhaus-sm.webp', video: 'assets/playground/bauhaus.mp4', videoPoster: 'assets/playground/bauhaus.webp', title: 'Bauhaus Gardening Tools', alt: 'Gardening tools drawn in red, yellow, blue and black geometric shapes under the word Bauhaus', text: 'Gardening tools inspired by the Bauhaus movement.', x: -440, y: 690, w: 300, r: 1.5 },
        { src: 'assets/playground/cactus.webp', thumb: 'assets/playground/cactus-sm.webp', title: 'Cactus', alt: 'Green cactus skin texture with pale yellow spines', text: 'Creating a texture.', x: -420, y: 40, w: 340, r: -2 },
        { src: 'assets/playground/creatures.webp', thumb: 'assets/playground/creatures-sm.webp', title: '40 Creatures', alt: 'A grater abstracted step by step into a grid of black and orange creature-like shapes', text: 'An abstraction process that grows into a family of 40 creatures.', x: 2080, y: 80, w: 380, r: 1.5 },
        { src: 'assets/playground/drawing.webp', thumb: 'assets/playground/drawing-sm.webp', title: 'Drawing', alt: 'Pencil sketch of a seated figure on an easel, with the model in the background', text: 'A drawing study.', x: 1790, y: 1040, w: 340, r: -2 },
        { src: 'assets/playground/newspaper-2.webp', thumb: 'assets/playground/newspaper-2-sm.webp', title: 'Pixelated Newspaper', alt: 'An open newspaper spread printed fully pixelated', text: 'A message exercise: a pixelated newspaper as the image of a cube without sides.', x: 2190, y: 700, w: 380, r: 1 },
        { src: 'assets/playground/asfur-1.webp', thumb: 'assets/playground/asfur-1-sm.webp', title: 'Asfur', alt: 'Three typographic posters for the series Asfur',
          text: 'Typographic posters for the series Asfur.',
          cols: 3, set: [
            { src: 'assets/playground/asfur-1.webp', thumb: 'assets/playground/asfur-1-sm.webp', alt: 'Hebrew letters set in a loose grid on white' },
            { src: 'assets/playground/asfur-2.webp', thumb: 'assets/playground/asfur-2-sm.webp', alt: 'The word Asfur in heavy black type at the foot of a white poster' },
            { src: 'assets/playground/asfur-3.webp', thumb: 'assets/playground/asfur-3-sm.webp', alt: 'The words Es Pur in large brush-like black letters' }
          ], x: -470, y: 1330, w: 340, r: -1.5 },
        { src: 'assets/playground/bloom.webp', thumb: 'assets/playground/bloom-sm.webp', video: 'assets/playground/bloom.mp4', videoPoster: 'assets/playground/bloom.webp', title: 'Geometry in Bloom', alt: 'A flower built from pink and red squares on a mustard ground', text: 'Abstracting a flower, then growing a family of flowers from the same system.', x: 2200, y: 1300, w: 300, r: 1.5 }
        ]
      },
      blocks: []
    },
    {
      id: 'motion',
      title: 'Video & Animation',
      category: 'Motion',
      year: '',
      order: 5,
      visible: true,
      color: '#0EA504',
      ink: '#FFFFFF',
      cover: 'assets/motion/cover.webp',
      preview: 'assets/motion/preview-2.mp4',   /* optional: a short silent clip that plays on hover in the index */
      summary: 'Three short pieces of video and animation.',
      intro: '',
      roles: ['Animation', 'Video'],
      meta: [['Year', ''], ['Pieces', '3 short films']],
      blocks: [
        { type: 'film', src: 'assets/motion/pixelation.mp4', poster: 'assets/motion/pixelation-poster.webp', ratio: '4/3', title: 'Pixelation', text: 'The goal was to create an intro commercial for MTV.' },
        { type: 'film', src: 'assets/motion/match.mp4', poster: 'assets/motion/match-poster.webp', ratio: '16/9', title: 'Match', text: 'Made with inspiration from Sawako Kabuki.' },
        { type: 'film', src: 'assets/motion/final-animation-2.mp4', poster: 'assets/motion/final-animation-2-poster.webp', ratio: '16/9', title: 'Final Animation', text: 'A final animation exercise that tells my own story.' }
      ]
    }
  ]
};
