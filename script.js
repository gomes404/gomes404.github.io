document.querySelector('#request-cv').addEventListener('click', () => {
    const form = document.querySelector('#contact form');
    const message = form.elements.namedItem('message');
    if (!message.value.trim()) message.value = 'Hi Ricardo, could you send me your full CV? Thanks!';
    form.elements.namedItem('name').focus({ preventScroll: true });
});

// Draw cross sections of a trefoil tube, nearest rings last.
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const tau = Math.PI * 2;

function point(t) {
    const r = 250 + 92 * Math.cos(3 * t);
    return [r * Math.cos(2 * t), r * Math.sin(2 * t), 140 * Math.sin(3 * t)];
}

ctx.translate(480, 480);
ctx.rotate(-0.38);
const rings = Array.from({ length: 240 }, (_, i) => {
    const t = tau * i / 240;
    const [x, y, z] = point(t);
    const [u, v, w] = point(t + 0.001);
    const slope = (w - z) / Math.hypot(u - x, v - y, w - z);
    return { x, y, z, slope, angle: Math.atan2(v - y, u - x) };
});

ctx.lineWidth = 2;
for (const { x, y, z, slope, angle } of rings.sort((a, b) => a.z - b.z)) {
    const depth = (z + 140) / 280;
    ctx.beginPath();
    ctx.ellipse(x, y, 94 * Math.abs(slope), 94, angle, 0, tau);
    ctx.fillStyle = 'rgba(8, 21, 32, .18)';
    ctx.fill();
    ctx.strokeStyle = `hsl(${204 - depth * 42}, 88%, ${36 + depth * 36}%)`;
    ctx.stroke();
}
