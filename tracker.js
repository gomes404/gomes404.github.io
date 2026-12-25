'use strict';
const el = id => document.getElementById(id);
const currency = new Intl.NumberFormat('en-GB', {style: 'currency', currency: 'GBP'});
const money = pence => currency.format(pence / 100);
const cents = id => Math.round(Number(el(id).value) * 100);
const date = (daysAgo = 0) => {
    const now = new Date();
    now.setDate(now.getDate() - daysAgo);
    return new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
let invoices, sequence, entries;

function trackDemo(action) {
    window.trackPortfolio?.('tax_demo_use');
    window.trackPortfolio?.(action);
}

// 2026/27, England, Wales and Northern Ireland. Inputs and outputs in pence.
function estimateWeek(gross, expenses) {
    const profit = gross - expenses;
    const annual = Math.max(0, profit) * 52 / 100;
    const allowance = Math.max(0, 12570 - Math.max(0, annual - 100000) / 2);
    const taxable = Math.max(0, annual - allowance);
    const tax = Math.min(taxable, 37700) * .20
        + Math.max(0, Math.min(taxable, 125140) - 37700) * .40
        + Math.max(0, taxable - 125140) * .45;
    const ni = Math.max(0, Math.min(annual, 50270) - 12570) * .06
        + Math.max(0, annual - 50270) * .02;
    return {profit, tax:Math.round(tax * 100 / 52), ni:Math.round(ni * 100 / 52)};
}

function preview() {
    const valid = el('income').matches(':valid');
    const gross = valid ? cents('gross') : 0;
    const cost = valid ? cents('cost') : 0;
    const {profit, tax, ni} = estimateWeek(gross, cost);
    const amount = value => valid ? money(value) : '—';
    const percent = value => (100 * value / gross).toFixed(1) + '%';
    el('m-gross').textContent = amount(gross);
    el('m-exp').textContent = amount(-cost || 0);
    el('m-profit').textContent = amount(Math.max(0, profit));
    el('m-aside').textContent = amount(tax + ni);
    el('m-keep').textContent = amount(profit - tax - ni);
    for (const [key, value] of [['tax', tax], ['ni', ni]]) {
        el('v-' + key).textContent = amount(value);
        el('p-' + key).textContent = valid ? percent(value) : '—';
        el('b-' + key).style.width = valid ? percent(value) : '0%';
    }
    el('aside-note').textContent = valid
        ? 'Set aside: ' + money(tax + ni) + ' · ' + percent(tax + ni) + ' of gross income'
        : 'Enter a positive income and valid expenses to see the estimate.';
}

function clearInvoice() {
    el('invoice').reset();
    el('inv-date').value = date();
    el('inv-num').value = 'INV-' + String(sequence).padStart(3, '0');
    el('inv-vat').setCustomValidity('');
}

function reset() {
    entries = [];
    el('income').reset();
    invoices = [
        {name:'INV-003', client:'Oak Studio', amount:80000, date:date(1)},
        {name:'INV-002', client:'Willow Works', amount:60000, date:date(9), paid:date(7)},
        {name:'INV-001', client:'Oak Studio', amount:40000, date:date(16), paid:date(14)}
    ];
    sequence = 4;
    clearInvoice();
    render();
}

function add(parent, tag, className, text = '') {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    parent.append(node);
    return node;
}

function row(parent, title, note, amount) {
    const line = add(el(parent), 'div', 'rcpt-row');
    const info = add(line, 'div', 'rcpt-row-info');
    add(info, 'div', 'rcpt-row-desc', title);
    add(info, 'div', 'rcpt-row-meta', note);
    add(line, 'strong', 'gross', money(amount));
    return add(line, 'div', 'actions');
}

function message(text) {
    el('message').className = text ? 'ok' : '';
    el('message').textContent = text;
}

function render() {
    preview();
    for (const id of ['invoices-list','history-list']) el(id).replaceChildren();
    const paid = [...entries, ...invoices.filter(i => i.paid)].sort((a,b) =>
        b.paid.localeCompare(a.paid) || (b.logged || 0) - (a.logged || 0));
    const sum = list => list.reduce((total, i) => total + i.amount, 0);
    el('outstanding').textContent = 'Outstanding invoices · ' + money(sum(invoices.filter(i => !i.paid)));
    for (const i of invoices) {
        const title = [i.name, i.client].filter(Boolean).join(' · ');
        const note = [i.date, i.vat && 'VAT ' + money(i.vat), i.notes].filter(Boolean).join(' · ');
        const actions = row('invoices-list', title, note, i.amount);
        add(actions, 'span', 'badge ' + (i.paid ? 'bg-green' : 'bg-amber'), i.paid ? 'Paid ' + i.paid : 'Outstanding');
        if (!i.paid) add(actions, 'button', 'btn btn-sm btn-g', 'Mark paid').onclick = () => {
            i.paid = date();
            trackDemo('tax_invoice_paid');
            i.logged = Date.now();
            render();
            message(money(i.amount) + ' logged in Income History.');
        };
        add(actions, 'button', 'btn btn-sm btn-d', 'Delete').onclick = () => {
            invoices = invoices.filter(item => item !== i);
            render();
            message('Invoice removed.');
        };
    }
    el('total').textContent = 'Total received · ' + money(sum(paid));
    for (const i of paid) {
        const note = i.reserve === undefined ? 'Paid ' + i.paid :
            i.paid + ' · Expenses ' + money(i.cost) + ' · Tax + NI ' + money(i.reserve);
        const actions = row('history-list', i.name, note, i.amount);
        if (entries.includes(i)) add(actions, 'button', 'btn btn-sm btn-d', 'Delete').onclick = () => {
            entries = entries.filter(entry => entry !== i);
            render();
            message('Weekly entry removed.');
        };
    }
    if (!paid.length) add(el('history-list'), 'p', 'empty', 'No payments yet.');

}

el('income').oninput = preview;
el('income').onsubmit = event => {
    event.preventDefault();
    const amount = cents('gross'), cost = cents('cost');
    const {tax,ni} = estimateWeek(amount, cost);
    entries.unshift({amount, cost, reserve:tax + ni, paid:date(), logged:Date.now(),
        name:el('notes').value.trim() || 'Weekly income'});
    trackDemo('tax_income_logged');
    el('gross').value = '';
    el('notes').value = '';
    el('cost').value = '';
    render();
    message(money(amount) + ' logged. Estimated tax and NI: ' + money(tax + ni) + '.');
};
el('invoice').oninput = () => el('inv-vat').setCustomValidity('');
el('invoice').onsubmit = event => {
    event.preventDefault();
    const amount = cents('inv-amount');
    const vat = cents('inv-vat');
    if (vat > amount) {
        el('inv-vat').setCustomValidity('VAT cannot exceed the invoice total.');
        el('inv-vat').reportValidity();
        return;
    }
    invoices.unshift({name:el('inv-num').value.trim() || 'Invoice ' + sequence,
        client:el('inv-client').value.trim(), notes:el('inv-notes').value.trim(),
        date:el('inv-date').value, amount, vat});
    sequence++;
    trackDemo('tax_invoice_created');
    clearInvoice();
    render();
    message('Invoice created. Mark it paid to record the income.');
};
function navigate() {
    const page = el('pane-' + location.hash.slice(1)) || el('pane-log');
    document.querySelectorAll('.pane').forEach(p => p.classList.toggle('active', p === page));
    document.querySelectorAll('a.nav-item').forEach(a => {
        const active = page.id === 'pane-' + a.hash.slice(1);
        a.classList.toggle('active', active);
        if (active) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
    });
    message('');
    window.scrollTo(0, 0);
}
el('reset').onclick = () => { reset(); message('Sample data restored.'); };
window.addEventListener('hashchange', navigate);
reset();
navigate();

const descriptions = {
    expenses: 'Group expenses by category and attach receipt photos. Details still need to be entered manually while automatic extraction is in development.',
    depreciation: 'Explore how vehicle type and business use affect the estimated allowance, then carry the result into expenses.',
    vat: 'Compare VAT on sales and purchases and review the figures for a return period.',
    bills: 'Track recurring costs and include a weekly share in the amount to set aside when logging income.',
    payments: 'Compare estimated upcoming payments with the amount already saved.',
    cashflow: 'See how income, bills and upcoming payments could affect the balance over the next 12 weeks.',
    sa103: 'Review self-employment figures grouped by SA103 category before sharing records with an accountant.',
    summary: 'Choose a tax year to review income, expenses, estimated tax and take-home pay together.',
    settings: 'Adjust tax bands, National Insurance, student loan and pension settings for the desktop calculations.'
};
const dialog = el('preview');
for (const button of document.querySelectorAll('[data-preview]')) {
    const key = button.dataset.preview;
    const title = button.textContent.trim();
    button.setAttribute('aria-label', title + ' — desktop preview');
    button.onclick = () => {
        el('preview-title').textContent = title;
        el('preview-description').textContent = descriptions[key];
        el('preview-image').alt = title + ' in the desktop app with fictional data';
        el('full-image').href = el('preview-image').src = 'Images/tracker/' + key + '.png';
        dialog.showModal();
        trackDemo('tax_feature_preview');
        dialog.scrollTop = 0;
    };
}
dialog.onclick = event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
};
const toggle = el('toggle');
toggle.onclick = () => {
    toggle.setAttribute('aria-expanded', String(el('tools').classList.toggle('expanded')));
};
