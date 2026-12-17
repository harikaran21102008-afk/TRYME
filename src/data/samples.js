export const SAMPLE_REQUESTS = [
  {
    id: 'vague-startup',
    label: 'Vague Startup Website',
    source: 'Email',
    description: 'Mentions a booking form, but relies on vague design and timeline buzzwords.',
    text: `Hey team, we need to build a modern website quickly with a booking form and clean UI for our new wellness studio. Nothing crazy, just a simple site with a few pages like Home, About, and Services so customers can find us and book appointments. We want it to look sleek and professional, similar to top boutique studios. Let's aim to get this live soon—let me know what you think!`,
  },
  {
    id: 'partial-ecommerce',
    label: 'Partial E-Commerce Redesign',
    source: 'Email',
    description: 'Has page count and budget, but misses content ownership, payment gateway, and acceptance criteria.',
    text: `Hi! We are looking for an e-commerce store redesign for our specialty coffee brand. The scope covers 8 pages total: Home, Shop, Product Details, Cart, Checkout, About, Blog, and Contact. Our budget is $6,500 and we'd like to launch by November 15. We need product filtering by roast level and a subscription option for recurring orders. The design should feel fresh and user-friendly on mobile. We haven't decided on the payment gateway yet, and we'll figure out copy and photography later.`,
  },
  {
    id: 'rushed-chat',
    label: 'Rushed Chat Brief',
    source: 'Slack',
    description: 'Ultra-short Slack message packed with buzzwords ("simple", "ASAP", "sleek").',
    text: `hey can u build a simple landing page + dashboard ASAP? needs to be super sleek, responsive, and intuitive. we need user login and analytics, etc. budget is flexible, just need it fast before the investor demo next week.`,
  },
  {
    id: 'complete-brief',
    label: 'Complete Brief (100/100)',
    source: 'Email',
    description: 'All 6 pillars clearly defined with zero vague buzzwords.',
    text: `Hi team, we need to build 5 pages (Home, About, Services, Pricing, Contact) with a booking form and Stripe checkout. Target launch is by November 15. We will provide copy and photos along with our brand guidelines. Approved budget is $8,000 built in React. Acceptance criteria: user acceptance testing sign-off and 2 rounds of revisions.`,
  },
];
