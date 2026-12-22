// the Honeysuckle Isle's own stop in the journey: in, her four notes, her seat, the bloom, back out; with the witches on the pictures
export default async ({ M, G, p, r, out, which, n, sleep }) => {
  const I = r.isle = { before: G.has(), pics: [] }, pic = k => { M.S.noDraw = false; M.frame(1 / 60); M.frame(1 / 60); return shot(k); }, shot = k => I.pics.push(p.shot(`${out}/${which}-${n}-isle-${k}.jpg`));
  const run = async (secs, draw) => { const t = performance.now(); while (performance.now() - t < secs * 1000) { M.S.noDraw = !draw; M.frame(1 / 30); await sleep(15); } M.S.noDraw = false; };
  const settle = async () => { await run(0.4); M.frame(1 / 60); M.frame(1 / 60); };
  await G.goIn(); await settle(); pic('floor1');
  for (const q of M.marks.notes || []) { G.putOn(q.floor); G.openNote(q); await sleep(300); G.closeNote(); await sleep(400); }
  G.putOn(8); await settle(); pic('floor8'); M.frame(1 / 60); I.near = G.label(G.nearest());
  let done = false; const seat = G.atHerSeat().then(() => { done = true; }); await run(5.2); pic('roof'); await run(5); 
  const t0 = performance.now(); let k = 0; while (!done && performance.now() - t0 < 90000) { await run(3); if (!done && ++k === 3) pic('bloom'); } await seat; await settle(); pic('after');
  I.after = G.has(); I.notes = G.read.size; I.saved = !!(JSON.parse(localStorage.getItem('altars-of-thariea.honeysuckle.1') || '{}').rules || null);
  I.savedGift = /honeysuckle/.test(JSON.stringify(JSON.parse(localStorage.getItem('altars-of-thariea.honeysuckle.1')).rules.gifts || JSON.parse(localStorage.getItem('altars-of-thariea.honeysuckle.1')).rules));
};
