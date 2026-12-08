// Place any global data in this file.
// You can import this data from anywhere in your site by using the `import` keyword.

export const SITE_TITLE = 'slav.academy';
export const SITE_TAGLINE = 'Slavic Culture for a Modern World';
export const SITE_DESCRIPTION = 'Dive into the rich heritage, languages and traditions of the Slavic peoples: history, folk art, languages and the people who shaped them.';
export const SITE_KEYWORDS = 'Slavic culture, Slavic history, Slavic languages, Slavic traditions, folk art, embroidery, Slavic peoples, Eastern Europe, heritage';

export const CONTACT_EMAIL = 'vladimir@lukyanov.net';

// Main menu: categories with a dropdown (their latest articles), then plain links.
// `category` is an id from src/content/categories.
export const NAV: ({ category: string } | { title: string, url: string })[] = [
    {category: 'culture'},
    {category: 'history'},
    {category: 'languages'},
    {category: 'people'},
    {title: 'About', url: '/about/'},
];

// Footer icons. An entry without a url is not shown: fill in the profiles when they exist.
export const SOCIAL_LINKS: { title: string, icon: 'youtube' | 'x' | 'rss', url: string }[] = [
    {title: 'YouTube', icon: 'youtube', url: ''},
    {title: 'X', icon: 'x', url: ''},
    {title: 'RSS', icon: 'rss', url: '/rss.xml'},
];
