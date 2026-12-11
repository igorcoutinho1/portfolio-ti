import { inject } from '@vercel/analytics';

// Initialize Vercel Web Analytics
inject({
    beforeSend: (event) => {
        // Only track pageviews, not other events
        if (event.type !== 'pageview') return null;
        
        // Strip query parameters and hash from URLs for privacy
        const url = new URL(event.url);
        return { ...event, url: url.origin + url.pathname };
    }
});
