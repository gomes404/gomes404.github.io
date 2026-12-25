(() => {
    const localPreview = location.origin === 'http://127.0.0.1:4173';
    const endpoint = localPreview ? '/chat' : 'https://dex-portfolio.gomes404-github-io.workers.dev/chat';
    const host = document.createElement('div');
    document.body.append(host);
    const root = host.attachShadow({mode:'open'});
    root.innerHTML = `
        <link rel="stylesheet" href="guide.css?v=c194e16698">
        <button class="primary" id="ask-dex" aria-controls="guide" aria-expanded="false">✦ Ask Dex</button>
        <section id="guide" aria-label="Dex portfolio guide" hidden>
            <header><strong>Dex<span>.</span> Portfolio guide</strong>
                <button id="clear">Clear</button>
                <button id="minimise" aria-label="Minimise chat">−</button>
            </header>
            <div id="languages" role="group" aria-label="Chat language / Idioma">
                <button lang="en" data-lang="en">English</button>
                <button lang="pt-PT" data-lang="pt">Português</button>
            </div>
            <p id="notice"></p>
            <div id="answers" role="log" aria-label="Conversation"></div>
            <div id="suggestions"></div>
            <form autocomplete="off">
                <input type="text" aria-label="Question for Dex" maxlength="320" required placeholder="Ask about Ricardo’s work">
                <button class="primary">Send</button>
            </form>
            <footer><a href="dex.html">Dex ↗</a><a href="uk-tax-tracker.html">UK Tax Tracker ↗</a><a href="forever-navigator.html">Forever Navigator ↗</a><a href="index.html#contact">Contact</a></footer>
        </section>`;
    const find = selector => root.querySelector(selector);
    const launch = find('#ask-dex');
    const guide = find('#guide');
    const form = find('form');
    const input = find('input');
    const log = find('#answers');
    const suggestions = find('#suggestions');
    if (location.protocol === 'file:') {
        launch.onclick = () => {
            const file = location.pathname.split('/').pop();
            location.href = 'http://127.0.0.1:4173/' + file + '?chat=open' + location.hash;
        };
        return;
    }
    const facts = {
        'Projects': 'Ricardo is building Dex, an AI companion prototype, UK Tax Tracker for sole traders and Forever Navigator, a Lua quest planner for WoW Forever.',
        'Technologies': 'Dex uses Python, SQLite and local speech tools. UK Tax Tracker uses Electron, Node.js, JavaScript, HTML and CSS.',
        'Background': 'Ricardo leads a DHL ramp team at Bristol Airport. He’s looking for his first junior or trainee role in software development, ideally full-stack. He speaks native Portuguese and fluent English.',
        'How much of Dex did Ricardo build himself?': 'Ricardo set the goals and challenged how Dex should handle conflicting memories. AI tools helped with design, coding, debugging and tests. As for a precise percentage of handwritten code, I haven’t been keeping score.'
    };
    const ptFacts = {
        'Projetos': 'O Ricardo está a desenvolver o Dex, um protótipo de assistente pessoal, o UK Tax Tracker para trabalhadores independentes e o Forever Navigator, um addon em Lua para organizar missões no WoW Forever.',
        'Tecnologias': 'O Dex usa Python, SQLite e ferramentas de voz. O UK Tax Tracker usa Electron, Node.js, JavaScript, HTML e CSS.',
        'Percurso': 'O Ricardo lidera uma equipa de rampa da DHL no aeroporto de Bristol e procura a primeira oportunidade em desenvolvimento de software.',
        'Qual foi o papel do Ricardo no Dex?': 'O Ricardo definiu os objetivos e questionou como tratar memórias contraditórias. Usou IA na conceção, programação, depuração e testes.'
    };
    const languages = find('#languages');
    const key = 'dex-guide-v1';
    const pt = () => state.language === 'pt';
    let active;
    let state;
    function restore() {
        try { state = JSON.parse(sessionStorage.getItem(key)); } catch { state = null; }
        state ??= {messages:[], questions:[], open:false, draft:''};
        input.value = state.draft;
        display(state.open);
    }
    function save() {
        state.draft = input.value;
        try { sessionStorage.setItem(key, JSON.stringify(state)); } catch { /* In-memory only */ }
    }
    function display(open) {
        state.open = open;
        launch.hidden = open;
        guide.hidden = !open;
        launch.setAttribute('aria-expanded', String(open));
        const ready = Boolean(state.language);
        guide.lang = pt() ? 'pt-PT' : 'en';
        guide.setAttribute('aria-label', pt() ? 'Dex, guia do portfólio' : 'Dex portfolio guide');
        launch.textContent = pt() ? '✦ Falar com o Dex' : '✦ Ask Dex';
        find('strong').lastChild.textContent = pt() ? ' Guia do portfólio' : ' Portfolio guide';
        find('#clear').textContent = pt() ? 'Limpar' : 'Clear';
        find('#clear').hidden = !ready;
        find('#minimise').setAttribute('aria-label', pt() ? 'Minimizar conversa' : 'Minimise chat');
        find('footer a:last-child').textContent = pt() ? 'Contacto' : 'Contact';
        for (const button of languages.children) {
            button.setAttribute('aria-pressed', String(button.dataset.lang === state.language));
            button.disabled = Boolean(active);
        }
        find('#notice').textContent = !ready ? 'Choose a language to start · Escolhe o idioma para começar' : pt()
            ? 'A Cloudflare recebe a pergunta atual e até duas anteriores. Evita dados pessoais. A IA pode errar. A conversa fica neste separador até a limpares.'
            : 'Cloudflare AI receives your question and up to two previous questions. Avoid personal details. Answers may be inaccurate. Chat stays in this tab until cleared.';
        form.hidden = !ready;
        input.placeholder = pt() ? 'Pergunta sobre o Ricardo' : 'Ask about Ricardo’s work';
        input.setAttribute('aria-label', input.placeholder);
        form.querySelector('button').textContent = pt() ? 'Enviar' : 'Send';
        log.setAttribute('aria-label', pt() ? 'Conversa' : 'Conversation');
        log.replaceChildren();
        function bubble(text, kind) {
            const p = document.createElement('p');
            p.className = kind;
            p.textContent = text;
            log.append(p);
        }
        if (ready && !state.messages.length) bubble(pt() ? 'Olá, sou o Dex. Queres conhecer os projetos ou o percurso do Ricardo?' : 'Hi, I’m Dex. Ask me about Ricardo’s work, projects or experience.', '');
        for (const [question, answer] of state.messages) {
            bubble(question, 'visitor');
            bubble(answer || (pt() ? 'A pensar…' : 'Thinking…'), '');
        }
        suggestions.hidden = !ready || state.messages.length > 0;
        suggestions.replaceChildren();
        for (const question of Object.keys(pt() ? ptFacts : facts)) {
            const button = document.createElement('button');
            button.textContent = question;
            button.onclick = () => ask(question);
            suggestions.append(button);
        }
        form.querySelector('button').disabled = Boolean(active);
        log.scrollTop = log.scrollHeight;
    }
    async function ask(question) {
        if (!question || active || !state.language) return;
        const controller = new AbortController();
        active = controller;
        window.trackPortfolio?.('dex_question');
        const turn = [question, ''];
        state.messages.push(turn);
        state.messages = state.messages.slice(-20);
        display(true);
        save();
        const timer = setTimeout(() => controller.abort(), 20000);
        try {
            const questions = [...state.questions, question].slice(-3);
            const response = await fetch(endpoint, {
                method:'POST', headers:{'Content-Type':'application/json'},
                body:JSON.stringify({questions, language:state.language}), signal:controller.signal,
                credentials:'omit', referrerPolicy:'no-referrer'
            });
            if (response.status === 429) {
                turn[1] = pt() ? 'Espera um minuto antes de voltares a perguntar.' : 'Please wait a minute before asking again.';
                return;
            }
            if (!response.ok) throw new Error();
            const {answer} = await response.json();
            if (active !== controller) return;
            state.questions = questions;
            turn[1] = answer;
            if (answer) window.trackPortfolio?.('dex_reply');
        } catch {
            const fallback = (pt() ? ptFacts : facts)[question];
            turn[1] = typeof fallback === 'string'
                ? (pt() ? 'IA indisponível. Resposta preparada: ' : 'AI unavailable. Portfolio notes: ') + fallback
                : (pt() ? 'Não foi possível ligar ao Dex. Tenta novamente.' : 'Dex couldn’t connect. Please try again in a moment.');
        } finally {
            clearTimeout(timer);
            if (active === controller) {
                active = null;
                display(state.open);
                save();
            }
        }
    }
    for (const button of languages.children) {
        button.onclick = () => {
            state.language = button.dataset.lang;
            display(true);
            save();
            input.focus();
        };
    }
    launch.onclick = () => { window.trackPortfolio?.('dex_chat_open'); display(true); save(); (state.language ? input : languages.firstElementChild).focus(); };
    find('#minimise').onclick = () => { display(false); save(); launch.focus(); };
    root.addEventListener('keydown', event => {
        if (event.key === 'Escape' && state.open) find('#minimise').click();
    });
    function cancel() {
        active?.abort();
        active = null;
    }
    find('#clear').onclick = () => {
        cancel();
        state.messages = [];
        state.questions = [];
        input.value = '';
        display(true);
        save();
        input.focus();
    };
    form.onsubmit = event => {
        event.preventDefault();
        const question = input.value.trim();
        if (!question || active) return;
        input.value = '';
        ask(question);
    };
    input.oninput = save;
    window.addEventListener('pagehide', () => {
        if (active) {
            state.messages.at(-1)[1] = pt() ? 'Resposta interrompida. Podes reenviar a pergunta.' : 'Reply interrupted by navigation. Your question is ready to resend.';
            input.value ||= state.messages.at(-1)[0];
            cancel();
        }
        save();
    });
    window.addEventListener('pageshow', event => { if (event.persisted) restore(); });
    root.querySelector('link').onload = () => { log.scrollTop = log.scrollHeight; };
    restore();
    if (new URLSearchParams(location.search).get('chat') === 'open') {
        history.replaceState(null, '', location.pathname + location.hash);
        launch.click();
    }
})();
