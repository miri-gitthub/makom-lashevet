# builds nisayon.html: the page as it is, but on made-up sample data kept in the browser's memory, so a design can be tried without touching the real site
import re, sys
s = open('index.html', encoding='utf-8').read()
demo = r"""<meta name="robots" content="noindex">
<style>#nis{position:sticky;top:0;z-index:99;padding:7px 12px;background:#2a2140;color:#fff;font:600 13.5px/1.3 system-ui;text-align:center}</style>
<script>
// sample people and talks; nothing is sent anywhere and nothing is kept after the page closes
(() => { const R = {}, at = m => new Date(Date.now() - m * 6e4), room = d => R[d] || (R[d] = {members:{}, nicks:{}, pms:[], pw:[], iw:[], wa:{}, w:[], wr:[],
  ins:[{g:'g0', uid:'a', nick:'יעל'}, {g:'g0', uid:'b', nick:'דוד'}, {g:'g0', uid:'c', nick:'רונית'}, {g:'g1', uid:'d', nick:'מיכל'}, {g:'g1', uid:'c', nick:'רונית'}],
  msgs:[{id:'b0', uid:'a', nick:'יעל לוי', kind:'bd', parent:'', text:'בית שקט עם חצר', reports:[], at:at(70), bd:{area:'מרכז', prefs:'', group:'מעורב · מסורתי · 30 עד 40 · גרוש/ה', want:'לארח', kids:'בלי ילדים', gender:'אישה'}}, {id:'b1', uid:'d', nick:'מיכל כהן', kind:'bd', parent:'', text:'', reports:[], at:at(70), bd:{area:'ירושלים', prefs:'', group:'מעורב · דתי לאומי · 40 עד 50 · אלמן/ה · 2 ילדים', want:'להתארח', kids:'עם ילדים', gender:'אישה'}}, {id:'b2', uid:'a2', nick:'שרה ברגר', kind:'bd', parent:'', text:'שולחן שבת גדול, יש מקום', reports:[], at:at(70), bd:{area:'ירושלים', prefs:'', group:'נשים · חרדי · 20 עד 30 · רווק/ה', want:'לארח', kids:'בלי ילדים', gender:'אישה'}}, {id:'b3', uid:'d2', nick:'חני וייס', kind:'bd', parent:'', text:'מחפשת סעודת ליל שבת', reports:[], at:at(70), bd:{area:'צפון', prefs:'', group:'נשים · חרדי · 20 עד 30 · רווק/ה', want:'להתארח', kids:'בלי ילדים', gender:'אישה'}}, {id:'g0', uid:'a', nick:'יעל', bio:'גרושה · מרכז', kind:'card', parent:'', text:'סעודת ליל שבת במרכז', reports:[], at:at(90)}, {id:'g1', uid:'d', nick:'מיכל', bio:'אלמנה · ירושלים', kind:'card', parent:'', text:'שבת משפחות בירושלים', reports:[], at:at(80)},
    {id:'m1', uid:'a', nick:'יעל', bio:'גרושה · מרכז', kind:'chat', parent:'g0', text:'מי בעניין של סעודת שישי משותפת?', reports:[], at:at(60)}, {id:'m2', uid:'b', nick:'דוד', bio:'רווק · מרכז', kind:'chat', parent:'g0', text:'בשמחה! אני יכול להביא אוכל.', reports:[], at:at(50)},
    {id:'m3', uid:'c', nick:'רונית', bio:'גרושה עם ילדים · מרכז', kind:'chat', parent:'g0', text:'גם אני אשמח להצטרף', reports:[], at:at(40)}, {id:'m4', uid:'d', nick:'מיכל', bio:'אלמנה · ירושלים', kind:'chat', parent:'', text:'שבת שלום לכולם, מישהי מירושלים?', reports:[], at:at(30)},
    {id:'m5', uid:'c', nick:'רונית', bio:'גרושה עם ילדים · מרכז', kind:'chat', parent:'', text:'אני מהמרכז, אבל אשמח להכיר', reports:[], at:at(20)}]});
  const fire = d => { const r = room(d); r.wr.forEach(f => f({members: Object.keys(r.members).length + 4, msgs: r.msgs.length})); r.w.forEach(f => f(r.msgs.map(m => ({...m})))); r.pw.forEach(f => f(r.pms.map(m => ({...m})))); r.iw.forEach(f => f(r.ins.map(m => ({...m})))); };
  const on = k => (d, cb) => { room(d)[k].push(cb); setTimeout(() => fire(d)); return () => { room(d)[k] = room(d)[k].filter(f => f !== cb); }; };
  const back = (d, to, nick, text, wa) => setTimeout(() => { room(d).pms.push({id:'p' + Math.random(), from: to, to:'me', fromNick: nick, toNick:'', text, wa, at: new Date()}); fire(d); }, 2500); // the other side answers by itself, to show the whole flow
  let n = 0; window.SP_LAYER = {uid:'me', watchRoom: on('wr'), watchMsgs: on('w'), watchPm: on('pw'), watchIn: on('iw'), me: async d => room(d).members.me || null, sweep: async () => {},
    join: async (d, m) => { room(d).members.me = m; fire(d); }, post: async (d, m) => { const id = 'x' + ++n; room(d).msgs.push({...m, id, uid:'me', reports:[], at: new Date()}); fire(d); return id; },
    del: async (d, id) => { const r = room(d); r.msgs = r.msgs.filter(m => m.id !== id); fire(d); }, report: async (d, id) => { room(d).msgs.find(m => m.id === id).reports.push('me'); fire(d); },
    pm: async (d, m) => { const r = room(d); r.pms.push({...m, id:'p' + Math.random(), from:'me', at: new Date()}); fire(d); if (m.wa === 'ask') { r.wa[m.to + '_me'] = '050-0000002'; back(d, m.to, m.toNick, 'כן, עוברים לוואטסאפ', 'yes'); } else if (!m.wa) back(d, m.to, m.toNick, 'היי, שמחה שכתבת'); },
    joinG: async (d, g, nick) => { room(d).ins.push({g, uid:'me', nick}); fire(d); }, leaveG: async (d, g) => { const r = room(d); r.ins = r.ins.filter(x => !(x.g === g && x.uid === 'me')); fire(d); },
    waSet: async (d, to, ph) => { room(d).wa['me_' + to] = ph; }, waGet: async (d, from) => { const a = room(d).wa; return a['me_' + from] && a[from + '_me'] || ''; }, form: async (d, g) => { room(d).msgs.find(m => m.id === g).formed = true; fire(d); }};
  const f = window.fetch; window.fetch = (u, o) => o && o.method === 'POST' ? Promise.resolve(new Response('{"ok":true}')) : f(u, o); // nothing is saved from the trial page
})();
</script>"""
assert s.count('</head>') == 1 and s.count('<body') == 1
s = s.replace('</head>', demo + '\n</head>')
s = re.sub(r'(<body[^>]*>)', r'\1<div id="nis">אתר ניסיון לעיצוב · האנשים וההודעות כאן מומצאים, ושום דבר לא נשמר</div>', s, count=1)
open(sys.argv[1] if len(sys.argv) > 1 else 'nisayon.html', 'w', encoding='utf-8').write(s)
