// Initialize Vercel Web Analytics
// This sets up the queue for the analytics script
window.va = window.va || function () {
    (window.vaq = window.vaq || []).push(arguments);
};

// Configure beforeSend to filter and sanitize events
window.va('beforeSend', (event) => {
    // Only track pageviews, strip query parameters for privacy
    if (event.type !== 'pageview') return null;

    const url = new URL(event.url);
    return { ...event, url: url.origin + url.pathname };
});

// Inject Vercel Web Analytics script
// This loads the analytics tracking script from Vercel's CDN
const script = document.createElement('script');
script.src = '/_vercel/insights/script.js';
script.defer = true;
document.head.append(script);
