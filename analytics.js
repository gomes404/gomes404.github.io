(() => {
    'use strict';
    if (location.origin !== 'https://gomes404.github.io') return;

    const id = 'G-LVM67YKTQ8';
    // The home page already loads the Google tag alongside Tag Manager.
    if (!window.gtag) {
        window.dataLayer = window.dataLayer || [];
        window.gtag = function () { window.dataLayer.push(arguments); };
        gtag('js', new Date());
        gtag('config', id, {page_location: location.origin + location.pathname});
        const tag = document.createElement('script');
        tag.async = true;
        tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
        document.head.append(tag);
    }

    // Only fixed event names. Never pass form values, chat text or financial data.
    const allowed = new Set([
        'dex_chat_open', 'dex_question', 'dex_reply', 'dex_demo_use',
        'tax_demo_use', 'tax_income_logged', 'tax_invoice_created', 'tax_invoice_paid',
        'tax_feature_preview', 'github_click', 'linkedin_click', 'cv_request_click'
    ]);
    window.trackPortfolio = name => {
        if (allowed.has(name)) gtag('event', name, {send_to: id});
    };

    // Separate event names let the Events report compare unique users directly.
    const projects = new Map([
        ['/dex.html', 'view_dex'],
        ['/uk-tax-tracker.html', 'view_uk_tax_tracker'],
        ['/forever-navigator.html', 'view_forever_navigator']
    ]);
    const project = projects.get(location.pathname);
    if (project) gtag('event', project, {send_to: id});

    const links = new Map([
        ['https://github.com/gomes404', 'github_click'],
        ['https://www.linkedin.com/in/ricardogomes404/', 'linkedin_click']
    ]);
    document.addEventListener('click', event => {
        const link = event.target.closest('a');
        if (!link) return;
        const name = link.id === 'request-cv' ? 'cv_request_click' : links.get(link.href);
        if (name) window.trackPortfolio(name);
    });
})();
