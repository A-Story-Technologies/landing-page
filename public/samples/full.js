/* The full book: DATA.<id>.standard === "full" (docs/plans/2026-12-30-best-book-design.md).
   Every story fills one page and faces its photograph; every chapter opens on a photograph across both pages.
   Returns what compileBook returns, plus PHONE: the same book as one story at a time.
   Uses the helpers in index.html (tw, attr, qrBtn, grain, endpaper, backCover, COVER_FACES, namesLine, yearSpan). */
function compileFull(D){
  const name = D.name, poss = D.poss, cov = COVER_FACES[D.id];
  const Pb = {id:D.id, name, full:D.full, she:D.pronoun, q:cov.q, cover:cov.cover, family:D.family, line:`Born ${D.born} · ${D.place}`};
  P = Pb;   /* qrCode reads P.q while the pages are built */
  const mem = {}, faces = [], phone = [], toc = [];
  const FOLIO0 = 3;   /* cover, two endpapers: the opening photograph is page 0 and 1 */
  const at = () => faces.length, folioAt = i => i - FOLIO0;
  const push = f => { faces.push(f); };
  const pic = (p, cls='') => `<figure class="fb-photo ${cls}"><img data-src="${attr(p.img)}" alt="${attr(p.caption)}" style="object-position:${p.pos||'50% 50%'}"></figure>`;
  const text = (inner, cls='') => `${grain}<div class="fb ${cls}">${inner}</div>`;
  const num = () => `<span class="fb-n">${folioAt(at())}</span>`;
  /* one spread: a page of words and a photograph, on the sides asked for */
  const spread = (words, photo, wordsLeft, o={}) => {
    const w = () => push({cls:'fbk fb-words', kind:'words', t:o.t, sec:o.sec, mid:o.mid, story:!!o.story, page:folioAt(at()), html:words + num(), note:[o.t, photo ? photo.caption : (o.note||'')]});
    const p = () => push({cls:'fbk', kind:'photo', t:`${o.t} (photograph)`, page:folioAt(at()), html:(photo.set ? grain : '') + pic(photo, photo.set ? 'fb-set' : ''), note:[o.t, photo.caption]});
    if(wordsLeft){ w(); p(); } else { p(); w(); }
  };
  const across = (p, title, o={}) => {
    const n = title ? `<h2 class="fb-name">${tw(title)}</h2>` : '';
    push({cls:'fbk layflat', kind:'photo', t:title||'Opening photograph', sec:o.sec, page:folioAt(at()), html:pic(p,'fb-wide'+(title?' fb-open':'')) + n, note:[title||name, p.caption]});
    push({cls:'fbk layflat', kind:'photo', t:`${title||'Opening photograph'} (right)`, page:folioAt(at()), html:pic(p,'fb-wide'+(title?' fb-open':'')), note:[title||name, p.caption]});
  };
  const ph1 = (html, t, note, i) => phone.push({html, t, note:[t, note||''], at:i});

  const storyOf = m => {
    const p = m.faces.flat(), words = p.join(' ').split(/\s+/).length;
    const sides = (m.sides||[]).map(s => `<div><i>${tw(s.heading)}</i>${tw(s.body)}</div>`).join('');
    const hear = m.voice ? `<div class="fb-foot fb-hear">${qrBtn(m.id)}<span>Scan to hear ${tw(name)} tell this.</span></div>` : '';
    return `<h3>${tw(m.title)}</h3><p class="fb-date">${tw(m.dateline).replace(/ · /, ', ')}</p>
      <p class="fb-lead">${tw(p[0])}</p><div class="fb-cols">${p.slice(1).map(x => `<p>${tw(x)}</p>`).join('')}</div>
      ${sides ? `<div class="fb-foot fb-sides">${sides}</div>` : ''}${hear}`;
  };
  /* the roomiest setting whose last line stays clear of the page number, measured on a hidden page */
  const fitStory = s => ['fb-big', 'fb-mid', '', 'fb-long', 'fb-tight'].find(c => {
    probeHost.innerHTML = `<div class="face r fbk">${text(s, c)}</div>`;
    const face = probeHost.firstChild.getBoundingClientRect(), kids = [...probeHost.querySelector('.fb').children];
    return Math.max(...kids.map(k => k.getBoundingClientRect().bottom)) <= face.top + face.height * .893;
  }) ?? 'fb-tight';

  /* cover and opening */
  const coverHTML = cov.html(D.cover);
  push({cls:'cover nogutter', kind:'cover', t:'Front cover', html:coverHTML, note:['Front cover', `${D.full}’s book.`]});
  push({...endpaper, kind:'cover', note:['','']}); push({...endpaper, kind:'cover', note:['','']});
  ph1(`<div class="cv face cover nogutter">${coverHTML}</div>`, 'Front cover', `${D.full}’s book.`, 0);
  across(D.opening);

  /* counts: every photograph printed inside the covers */
  let nPhotos = 0; (function walk(o){ if(o && typeof o === 'object'){ if(o.img) nPhotos++; Object.values(o).forEach(walk); } })({...D, cover:null});
  const all = D.chapters.flatMap(c => c.memories.map(m => ({...m, ch:c.era})));
  all.forEach(m => { mem[m.id] = m; });
  const col = D.colophon;
  const sample = `A sample book. ${tw(name)} and ${poss} family are fictional, and the photographs were made with AI.`;
  const colLines = [
    `The life of ${tw(D.full)}, in ${poss} own words.`,
    `${all.length} memories, ${nPhotos} photographs.`,
    `Gathered in ${col.conversations} conversations ${tw(col.gathered)}, and kept by ${tw(namesLine(col.keepers))}.`,
    sample, `Shaped and designed by A Story.`, `${tw(col.edition)}.`];
  push({cls:'fbk', kind:'front', t:'Colophon', page:2, html:text(colLines.map(l => `<p>${l}</p>`).join(''), 'fb-col'), note:['Colophon', 'How the book was made.']});
  const titleHTML = `<h2>${tw(D.title)}</h2><p>${tw(D.subtitle)},<br>in ${poss} own words</p>`;
  push({cls:'fbk', kind:'front', t:'Title page', page:3, html:text(titleHTML, 'fb-title'), note:['Title page', `${D.subtitle}, in ${poss} own words.`]});
  const dedHTML = `<p class="q">${tw(D.dedication.text)}</p><div class="script">${tw(D.dedication.sig)}</div>`;
  push({cls:'fbk', kind:'front', t:'Dedication', page:4, html:text(dedHTML, 'fb-ded'), note:['Dedication', `In ${poss} own spoken words.`]});
  const contentsAt = at(); push(null);   /* filled in once every page is known */
  ph1(`${pic(D.opening)}<div class="fb fb-title">${titleHTML}<p class="fine">${sample}</p></div>`, 'Title page', D.opening.caption, 6);
  ph1(`<div class="fb fb-ded">${dedHTML}</div>`, 'Dedication', '', 7);
  const phoneContents = phone.length; ph1('', 'Contents', '', contentsAt);

  /* object pages: the object's words set in type, facing its photograph */
  const OBJECT = {
    recipe: r => `<h3>${tw(r.title)}</h3><p class="fb-date">${tw(r.sub)}</p><div class="fb-rec"><div>${r.ingredients.map(x => `<p>${tw(x)}</p>`).join('')}</div><p class="how">${tw(r.method)}</p></div>`,
    ledger: r => `<h3>${tw(r.heading)}</h3><p class="fb-date">${tw(r.sub)}</p><table class="fb-led"><tbody>${r.rows.map(x => `<tr>${x.map(c => `<td>${tw(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`
  };

  /* chapters */
  let turn = 0;
  D.chapters.forEach(c => {
    toc.push({name:c.era, years:yearSpan(c.memories.map(m => m.dateline)), page:folioAt(at()), phone:phone.length});
    ph1(`<div class="fb-photo fb-tall fb-open"><img data-src="${attr(c.photo.img)}" alt="${attr(c.photo.caption)}" style="object-position:${c.photo.phonePos||'50% 50%'}"><h2 class="fb-name">${tw(c.era)}</h2></div>`, c.era, c.photo.caption, at());
    across(c.photo, c.era, {sec:c.era});
    c.memories.forEach(m => {
      const photo = m.photos[0], s = storyOf(m);
      ph1(`${pic(photo)}<div class="fb">${s}</div>`, m.title, photo.caption, at());
      spread(text(s, fitStory(s)), photo, turn++ % 2 === 0, {t:m.title, mid:m.id, story:true});
      if(m.plate && OBJECT[m.plate.kind]){
        const r = m.plate, objName = r.title || r.heading, h = OBJECT[r.kind](r);
        ph1(`${pic(r.photo)}<div class="fb">${h}</div>`, objName, r.photo.caption, at());
        spread(text(h), r.photo, turn++ % 2 === 0, {t:objName});
      }
    });
  });

  /* closing pages */
  const closing = (title, inner, photo, cls='', o={}) => {
    toc.push({name:title, years:'', page:folioAt(at() + (o.right ? 1 : 0)), phone:phone.length});
    ph1(`${photo ? pic(photo) : ''}<div class="fb ${cls}">${inner}</div>`, title, photo ? photo.caption : '', at());
    if(photo) spread(text(inner, cls), photo, !o.right, {t:title, sec:title});
    else push({cls:'fbk fb-words', kind:'words', t:title, sec:title, page:folioAt(at()), html:text(inner, cls) + num(), note:[title, '']});
  };
  closing('Little questions', `<h3>Little questions</h3><div class="fb-qa">${D.little.map(l => `<div><i>${tw(l.q)}</i>${tw(l.a)}</div>`).join('')}</div>`, D.photos.little, '', {right:true});
  D.family_chapter.forEach((f,i) => { mem[`fam${i+1}`] = {id:`fam${i+1}`, title:f.title, dateline:f.dateline, faces:f.faces, ch:'From the family', by:f.who}; });
  /* a family section with its own photograph gets its own page, facing it; the rest share the first page */
  const famOf = fs => `<div class="fb-fam">${fs.map(f => `<section><h4>${tw(f.title)} <i>${tw(f.who)}, ${tw(f.relation)}</i></h4>${f.faces.flat().map(p => `<p>${tw(p)}</p>`).join('')}</section>`).join('')}</div>`;
  closing('From the family', `<h3>From the family</h3>${famOf(D.family_chapter.filter(f => !f.photo))}`, D.photos.family, '');
  D.family_chapter.filter(f => f.photo).forEach(f => {
    ph1(`${pic(f.photo)}<div class="fb fb-solo">${famOf([f])}</div>`, f.title, f.photo.caption, at());
    spread(text(famOf([f]), 'fb-solo'), f.photo, false, {t:f.title});
  });
  closing('A letter', `<p class="to">${tw(D.letter.to)}</p><div class="txt">${D.letter.faces.flat().map(p => `<p>${tw(p)}</p>`).join('')}</div><div class="script">${tw(D.letter.sig)}</div>`, D.photos.letter, 'fb-letter', {right:true});
  closing('The people in this book', `<h3>The people in this book</h3><div class="fb-qa">${D.people.map(p => `<div>${tw(p.name)}, <i style="display:inline">${tw(p.relation)}</i><br>${tw(p.line)}</div>`).join('')}</div>`, null);
  const endHTML = `${qrBtn('ask')}<h3>Ask A Story about ${tw(name)}</h3><p>Scan to read about ${tw(P.she === 'he' ? 'him' : 'her')}, ask a question, or add a memory.</p>`;
  push({cls:'fbk', kind:'end', t:'Final page', page:folioAt(at()), html:text(endHTML, 'fb-end'), note:['Ask A Story', `About ${name}, and a way to ask, talk or add a memory.`]});
  ph1(`<div class="fb fb-end">${endHTML}</div>`, 'Ask A Story', '', at()-1);

  /* contents, with the way to ask at its foot */
  const askLine = `<div class="fb-foot fb-hear">${qrBtn('ask')}<span>Ask A Story about ${tw(name)}</span></div>`;
  const li = r => `${tw(r.name)}${r.years ? ` <i>${r.years}</i>` : ''}`;
  faces[contentsAt] = {cls:'fbk', kind:'front', t:'Contents', page:folioAt(contentsAt), html:text(`<h3>Contents</h3><ol class="fb-toc">${toc.map(r => `<li><span class="t">${li(r)}</span><span class="p">${r.page}</span></li>`).join('')}</ol>${askLine}`, 'fb-contents'), note:['Contents', 'Each chapter, its years, and its page.']};
  phone[phoneContents].html = `<div class="fb"><h3>Contents</h3><ol class="fb-toc">${toc.map(r => `<li><button data-goto="${r.phone}"><span>${tw(r.name)}</span>${r.years ? `<i>${r.years}</i>` : ''}</button></li>`).join('')}</ol>${askLine}</div>`;

  push({...endpaper, kind:'cover', note:['','']}); push({...endpaper, kind:'cover', note:['','']});
  const back = backCover(D.back.dedicatedTo, D.back.quote);
  push({...back, kind:'cover', note:['Back cover', `Dedicated to ${D.back.dedicatedTo}.`]});
  ph1(`<div class="cv face cover nogutter">${back.html}</div>`, 'Back cover', `Dedicated to ${D.back.dedicatedTo}.`, at()-1);

  const N = faces.length/2, notes = [];
  for(let s=0;s<=N;s++){ const r = faces[2*s], l = faces[2*s-1], w = [r,l].find(f => f && f.kind === 'words') || r || l; notes.push(w.note || ['','']); }
  const archive = D.chapters.map(c => [c.era, c.memories.map(m => m.id)]);
  archive.push(['From the family', D.family_chapter.map((f,i) => `fam${i+1}`)]);
  return {P:Pb, MEM:mem, ARCHIVE:archive, FACES:faces, NOTES:notes, PHONE:phone, counts:{memories:all.length, photographs:nPhotos}, toc};
}
/* Photographs load a few pages ahead, never all forty at once. */
function hydrate(root){ root.querySelectorAll('img[data-src]').forEach(i => { i.src = i.dataset.src; i.removeAttribute('data-src'); }); }
