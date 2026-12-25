'use strict';
// Fictional dialogue only. All state lives in the current page.
const byId = id => document.getElementById(id);
let place;
const locations = {
    'the harbour': 'reflections on the water',
    'the market': 'colours at the fruit stalls'
};

function show(step, title, prompt, reply, memories, note, choices, focus = true) {
    byId('scene').textContent = step;
    byId('title').textContent = title;
    byId('prompt').textContent = prompt;
    byId('prompt').classList.remove('setting');
    byId('reply').textContent = reply;
    document.querySelector('.reply').hidden = !reply;
    byId('memory').replaceChildren();
    for (const [label, value] of memories) {
        const term = document.createElement('dt');
        const detail = document.createElement('dd');
        term.textContent = label;
        detail.textContent = value;
        byId('memory').append(term, detail);
    }
    byId('explanation').textContent = note;
    byId('actions').replaceChildren();
    for (const [index, [label, action]] of choices.entries()) {
        const button = document.createElement('button');
        button.textContent = label;
        if (!index) button.className = 'button';
        button.onclick = action;
        byId('actions').append(button);
    }
    if (focus) byId('title').focus({preventScroll:true});
}

function start(focus = true) {
    place = null;
    show('01 / March · PC', 'A Saturday routine',
        'Our photography club meets at the old station every Saturday at 9. We’re practising long exposures with the passing trains.',
        'Got it. Saturday at nine, outside the old station. How did the train shots turn out?',
        [['Current plan', 'Old station · Saturday, 9 am'], ['Practice', 'Long exposures of passing trains']],
        'A month later, the club moves. Choose the new meeting point to continue on a phone.',
        Object.keys(locations).map(location => ['Move to ' + location, () => change(location)]), focus);
}

function change(location) {
    place = location;
    show('02 / April · Phone', 'A change of plan',
        'We meet at ' + place + ' now. Same day and time.',
        'Saturday at nine at ' + place + ', then. Are you going to photograph the ' + locations[place] + '?',
        [['Current plan', place + ' · Saturday, 9 am'], ['Earlier plan', 'Old station · March']],
        'The device and location changed. The day and time carried over. The old meeting point now appears as a shorter note.',
        [['Ask about this week', () => recall(false)], ['Ask about March', () => recall(true)]]);
}

function recall(past) {
    show('03 / June · Smart glasses', 'Two places, one club',
        past ? 'Where did we meet when we started?' : 'Where are we meeting this Saturday?',
        past ? 'At the old station in March. You moved to ' + place + ' in April.' :
            'At ' + place + ' at 9 am. Want to try a long exposure there?',
        [['Current plan', place + ' · Saturday, 9 am'], ['Earlier plan', 'Old station · March']],
        past ? 'The older location matters again. A short note is enough to answer the question without restoring the entire conversation.' :
            'The latest plan answers this question. Asking about March brings the older location back into focus.',
        [[past ? 'Ask about this week' : 'Ask about March', () => recall(!past)], ['Change the location', () => change(Object.keys(locations).find(key => key !== place))]]);
}

function initiative(focus) {
    show('01 / Friday · 8 pm', 'A break in the clouds',
        'Earlier this week you mentioned wanting to try your new telescope. Tonight, after days of rain, the sky is clearing.',
        'You might get a chance to try that telescope tonight. There’s a gap in the clouds around nine. Want a heads-up when it’s time?',
        [['Remembered interest', 'Try the telescope on a clear night'], ['New information', 'A clear spell from 9 to 10 pm']],
        'Dex starts the conversation because something has changed. You decide whether it should follow up.',
        [['Yes, remind me', () => followUp(true)], ['Not tonight', () => followUp(false)]], focus);
    byId('prompt').classList.add('setting');
}

function followUp(yes) {
    show('02 / Friday · 8 pm', 'Your call',
        yes ? 'Yes, let me know at nine.' : 'Not tonight. I’m having a quiet evening.',
        yes ? 'I’ll give you a nudge at nine.' : 'Of course. Enjoy your evening.',
        [['Tonight', yes ? 'One check-in agreed' : 'No further interruptions']],
        'Skip ahead to see the outcome. This simulation never schedules real notifications.',
        [['Skip to 9 pm →', () => evening(yes)]]);
}

function evening(yes) {
    show('03 / Friday · 9 pm', yes ? 'A timely reminder' : 'A quiet evening',
        'The clouds have cleared. The stars are visible.',
        yes ? 'It’s nine and the sky’s clear. How about giving that telescope a go?' : '',
        [['Outcome', yes ? 'One reminder delivered' : 'No message sent'], ['Interest', 'Stargazing']],
        yes ? 'Dex follows up once, at the agreed time.' : 'Declining tonight’s suggestion doesn’t mean you’ve lost interest in stargazing.',
        [['Try the other choice', () => followUp(!yes)], ['Explore memory →', () => select('memory')]]);
    byId('prompt').classList.add('setting');
}

function uncertainty(focus) {
    show('01 / Saturday · 5 pm', 'Two venues, one gig',
        'Where’s the gig tonight?',
        'Your ticket says Riverside Hall, but the band’s latest post says North Pier. Do you have a venue update from the organiser?',
        [['Original ticket', 'Riverside Hall · 8 pm'], ['Band announcement', 'North Pier · 8 pm']],
        'A newer message could refer to another show. Dex explains the conflict before suggesting a destination.',
        [['Confirm North Pier', () => venue(true)], ['I’m not sure', () => venue(false)]], focus);
}

function venue(confirmed) {
    show('02 / Saturday · 5 pm', confirmed ? 'The move is confirmed' : 'Still an open question',
        confirmed ? 'I found the organiser’s email. Tonight’s show has moved to North Pier.' : 'I haven’t had an email. Which one should I go to?',
        confirmed ? 'North Pier at eight, then. The Riverside Hall address on the ticket is out of date.' :
            'I can’t tell which venue is right yet. I’d check the organiser’s event page before setting off.',
        [['Venue', confirmed ? 'North Pier' : 'Unconfirmed'], ['Time', '8 pm']],
        confirmed ? 'The confirmation resolves the disagreement and explains why the ticket differs.' :
            'Both sources agree on the time. Dex can keep that detail without guessing the venue.',
        [[confirmed ? 'Try without confirmation' : 'Confirm the move', () => venue(!confirmed)], ['Explore initiative →', () => select('initiative')]]);
}

const scenarios = {initiative, memory:start, uncertainty};
let current;
function select(key, focus = true) {
    current = key;
    byId('context').textContent = key === 'memory' ? 'Memory' : 'Context';
    for (const button of byId('scenarios').children) {
        button.setAttribute('aria-pressed', String(button.dataset.scenario === key));
    }
    scenarios[key](focus);
}
for (const button of byId('scenarios').children) {
    button.onclick = () => select(button.dataset.scenario, false);
}
byId('reset').onclick = () => select(current);
select('initiative', false);
for (const id of ['scenarios', 'actions']) {
    byId(id).addEventListener('click', event => {
        if (event.target.closest('button')) window.trackPortfolio?.('dex_demo_use');
    }, true);
}
