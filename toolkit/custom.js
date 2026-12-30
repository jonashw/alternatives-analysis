// Criteria sets brought in by paste or by link, so anyone can try the hosted page without making a copy.
// A link carries the set after the #, as base64url of the raw-deflated JSON:  requirements.html?from=link#z=q1YqSs...
// The older form, base64url of the JSON itself (#data=eyJ0aXRsZSI6...), is still read. The deflated form is about a third as long.
// The part after # stays in the browser: it is never sent to the server, so it never reaches its logs.
// "?from=link" carries nothing private. It lets the page tell a link whose # part was dropped on the way (some chat apps
// do this) from a plain visit, so it can say so instead of quietly showing the example.
// Pure: no DOM, no storage. The page shows every string from a set as text, never as HTML.
// The format is documented in toolkit/README.md ("Try it with your own criteria") and requirements.schema.json.

export const LIMITS = { criteria: 40, alternatives: 12, parts: 12, mustHaves: 12, text: 300, questions: 6, options: 6, image: 20000, json: 40000, link: 2000 };
const IMAGE = /^(https:\/\/\S+|data:image\/(png|jpeg|gif|webp|svg\+xml);base64,[A-Za-z0-9+\/=]+)$/;
const DRAFT = /^NEW[0-9]{1,3}$/;

// Ids go into answer text such as "COST > EASE", so they hold no spaces, commas, ">" or "=".
// A name that Object already has (constructor, toString) would clash with the page's lookup tables.
const ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,15}$/;
const KEY = /^[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/;
const okId = id => typeof id === 'string' && ID.test(id) && !(id in Object.prototype);

/** UTF-8 text as base64url (no padding), and back. */
export const toBase64url = text => {
  let s = ''; for (const b of new TextEncoder().encode(text)) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
};
export const fromBase64url = code => {
  const s = atob(code.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(s, ch => ch.charCodeAt(0)));
};

// ---- Raw deflate (RFC 1951), read without any library so a link opens at once, before anything else on the page runs ----
const LBASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
const LEXT = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
const DBASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
const DEXT = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
const CL_ORDER = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
const huffman = lengths => {
  const count = new Array(16).fill(0), offs = new Array(16).fill(0), sym = [];
  lengths.forEach(l => { count[l]++; }); count[0] = 0;
  for (let i = 1; i < 16; i++) offs[i] = offs[i - 1] + count[i - 1];
  lengths.forEach((l, s) => { if (l) sym[offs[l]++] = s; });
  return { count, sym };
};
const FIXED_L = huffman(Array.from({ length: 288 }, (_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8));
const FIXED_D = huffman(new Array(30).fill(5));

/** Bytes of raw deflate data, inflated. Throws on data that is cut short, damaged, or would inflate past `max` bytes. */
export const inflateRaw = (src, max = LIMITS.json * 4) => {
  let p = 0, buf = 0, cnt = 0;
  const out = [];
  const bits = n => {
    while (cnt < n) { if (p >= src.length) throw new Error('cut short'); buf |= src[p++] << cnt; cnt += 8; }
    const v = buf & ((1 << n) - 1); buf >>>= n; cnt -= n; return v;
  };
  const decode = h => {
    let code = 0, first = 0, index = 0;
    for (let len = 1; len < 16; len++) {
      code |= bits(1);
      const c = h.count[len];
      if (code - c < first) return h.sym[index + (code - first)];
      index += c; first += c; first <<= 1; code <<= 1;
    }
    throw new Error('bad code');
  };
  const codes = (lt, dt) => {
    for (;;) {
      const s = decode(lt);
      if (s < 256) out.push(s);
      else if (s === 256) return;
      else {
        const i = s - 257; if (i >= 29) throw new Error('bad length');
        const len = LBASE[i] + bits(LEXT[i]);
        const d = decode(dt); if (d >= 30) throw new Error('bad distance');
        const dist = DBASE[d] + bits(DEXT[d]);
        if (dist > out.length) throw new Error('bad distance');
        for (let k = 0; k < len; k++) out.push(out[out.length - dist]);
      }
      if (out.length > max) throw new Error('too long');
    }
  };
  let last;
  do {
    last = bits(1);
    const type = bits(2);
    if (type === 0) {
      buf = 0; cnt = 0;
      if (p + 4 > src.length) throw new Error('cut short');
      const len = src[p] | (src[p + 1] << 8), nlen = src[p + 2] | (src[p + 3] << 8); p += 4;
      if ((len ^ 0xffff) !== nlen || p + len > src.length) throw new Error('bad stored block');
      for (let k = 0; k < len; k++) out.push(src[p++]);
      if (out.length > max) throw new Error('too long');
    } else if (type === 1) codes(FIXED_L, FIXED_D);
    else if (type === 2) {
      const hlit = bits(5) + 257, hdist = bits(5) + 1, hclen = bits(4) + 4;
      const cl = new Array(19).fill(0);
      for (let i = 0; i < hclen; i++) cl[CL_ORDER[i]] = bits(3);
      const clt = huffman(cl), lens = [];
      while (lens.length < hlit + hdist) {
        const s = decode(clt);
        if (s < 16) lens.push(s);
        else if (s === 16) { if (!lens.length) throw new Error('bad repeat'); const prev = lens[lens.length - 1]; for (let r = 3 + bits(2); r--;) lens.push(prev); }
        else if (s === 17) for (let r = 3 + bits(3); r--;) lens.push(0);
        else for (let r = 11 + bits(7); r--;) lens.push(0);
      }
      if (lens.length > hlit + hdist) throw new Error('bad lengths');
      codes(huffman(lens.slice(0, hlit)), huffman(lens.slice(hlit)));
    } else throw new Error('bad block');
  } while (!last);
  return Uint8Array.from(out);
};

const bytesOf = code => Uint8Array.from(atob(code.replace(/-/g, '+').replace(/_/g, '/')), ch => ch.charCodeAt(0));
const base64urlOf = bytes => { let s = ''; for (const b of bytes) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
/** base64url of raw-deflated UTF-8 text (the #z= form), and back. */
export const fromZ = code => new TextDecoder('utf-8', { fatal: true }).decode(inflateRaw(bytesOf(code)));
export const toZ = async text => {
  const stream = new Blob([new TextEncoder().encode(text)]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  return base64urlOf(new Uint8Array(await new Response(stream).arrayBuffer()));
};

/** The marker a share link carries in its query, outside the private # part. */
export const LINK_MARK = 'from=link';
const linkBase = base => { const b = base.split('#')[0].split('?')[0]; return b + '?' + LINK_MARK; };
/** A share link for a checked set in the older, longer #data= form: base is the page address. */
export const toLink = (data, base) => linkBase(base) + '#data=' + toBase64url(JSON.stringify(data));
/** A share link in the short #z= form. Falls back to the #data= form where the browser can't compress. */
export const toShortLink = async (data, base) => {
  if (typeof CompressionStream !== 'function') return toLink(data, base);
  try { return linkBase(base) + '#z=' + await toZ(JSON.stringify(data)); } catch (e) { return toLink(data, base); }
};
/** True when an address's query says it was a share link (so a missing # part means the link lost it on the way). */
export const markedAsLink = search => String(search || '').replace(/^\?/, '').split('&').includes(LINK_MARK);

/** The JSON text in a fragment ("#z=..." or "#data=..."), or null if it has none. Takes deflated base64url, base64url, or JSON written out (percent-encoded or not). */
export const fragmentText = hash => {
  const parts = String(hash || '').replace(/^#/, '').split('&');
  const z = parts.find(x => x.startsWith('z='));
  if (z !== undefined) return fromZ(decodeURIComponent(z.slice(2)).trim());
  const part = parts.find(x => x.startsWith('data='));
  if (part === undefined) return null;
  const v = part.slice(5);
  if (/^(\{|%7B)/i.test(v)) return decodeURIComponent(v);
  return fromBase64url(decodeURIComponent(v).trim());
};

/**
 * Read a criteria set from pasted text: JSON, or a whole share link.
 * Returns { data, errors, warnings }: data is a clean copy holding only the fields the page uses, or null when errors is not empty.
 */
export const read = text => {
  let raw = String(text || '').trim();
  try {
    const at = Math.max(raw.indexOf('#data='), raw.indexOf('#z='));
    if (!raw.startsWith('{') && at >= 0) raw = fragmentText(raw.slice(at));
  } catch (e) { return fail('The link\'s data part could not be decoded. Copy the whole link again.'); }
  if (!raw) return fail('Paste a criteria set as JSON, or a share link.');
  if (raw.length > LIMITS.json) return fail('The set is ' + raw.length + ' characters long; the limit is ' + LIMITS.json + '.');
  let json;
  try { json = JSON.parse(raw); } catch (e) { return fail('This isn\'t valid JSON: ' + e.message); }
  return check(json);
};

/** Read the set in a page's fragment. Returns null when the fragment carries none. */
export const fromFragment = hash => {
  let text;
  try { text = fragmentText(hash); } catch (e) { return fail('The link\'s data part could not be decoded. It may have been cut short.'); }
  return text === null ? null : read(text);
};

/**
 * Field names used before 2026-12-04, when a must-have was called a gate. A set or DATA block written with them is read
 * as if it used today's names: gates -> mustHaves, ownGates -> ownMustHaves, ownGateResults -> ownMustHaveResults.
 * Returns a shallow copy; today's name wins where both are present.
 */
const OLD_NAMES = { gates: 'mustHaves', ownGates: 'ownMustHaves', ownGateResults: 'ownMustHaveResults' };
const renamed = o => { const out = { ...o };
  Object.entries(OLD_NAMES).forEach(([old, now]) => { if (old in out) { if (!(now in out)) out[now] = out[old]; delete out[old]; } });
  return out; };
export const modern = json => {
  if (!json || typeof json !== 'object' || Array.isArray(json)) return json;
  const out = renamed(json);
  if (Array.isArray(out.parts)) out.parts = out.parts.map(p => p && typeof p === 'object' && !Array.isArray(p) ? renamed(p) : p);
  return out;
};

// ---- Other questions: any number of answers, several at once, and two answers that are always there ----
// An answer is saved as text: one option id ("PAGE"), several joined with "+" ("PAGE+PIC", multi only), NONE or COMPLICATED.
// Option ids never hold "~", so the two fixed answers can't clash with one.
export const NONE = '~none';
export const COMPLICATED = '~complicated';

/** A question in today's form. The two-answer form { a, aMeans, b, bMeans } becomes options with ids "a" and "b", so saved answers still fit. */
export const questionOf = q => {
  if (!q || typeof q !== 'object' || Array.isArray(q) || q.options !== undefined) return q;
  const { a, aMeans, b, bMeans, ...rest } = q;
  return { ...rest, options: [{ id: 'a', label: a, means: aMeans }, { id: 'b', label: b, means: bMeans }] };
};

/** The option ids picked in a saved answer, in the question's own order ([] for none of these, it's complicated, or no answer). */
export const pickedIn = (q, value) => {
  if (typeof value !== 'string' || !value || value.startsWith('~')) return [];
  const ids = value.split('+');
  return q.options.filter(o => ids.includes(o.id)).map(o => o.id);
};

/** Switch one option on or off in a multi question's saved answer. Returns the new answer, or null when nothing is picked. */
export const toggled = (q, value, id, on) => {
  const now = pickedIn(q, value).filter(x => x !== id).concat(on ? [id] : []);
  return q.options.filter(o => now.includes(o.id)).map(o => o.id).join('+') || null;
};

/** True while an answer leaves the question open: "It's complicated" waits on a follow-up, as Not sure does on a requirement. */
export const isOpenAnswer = value => value === COMPLICATED;

/**
 * A saved answer as one line of the copied record, saying how it reads:
 *   STOP Yes (the date leaves the decision)
 *   SHOW A page + A picture (I get a link; I see it in the thread). Both apply: check they don't conflict.
 *   SHOW none of: A page, A picture. The offered answers don't fit: ask what would, then send the question again.
 *   SHOW it's complicated: "depends on the day". Still open: follow up in the conversation.
 */
export const questionAnswerText = (q, value, note) => {
  const labels = q.options.map(o => o.label).join(', ');
  if (value === NONE) return q.id + ' none of: ' + labels + ". The offered answers don't fit: ask what would, then send the question again.";
  if (value === COMPLICATED) return q.id + " it's complicated" + (note ? ': \u201c' + note + '\u201d' : ' (no note)') + '. Still open: follow up in the conversation.';
  const got = q.options.filter(o => pickedIn(q, value).includes(o.id));
  if (!got.length) return '';
  return q.id + ' ' + got.map(o => o.label).join(' + ') + ' (' + got.map(o => o.means).join('; ') + ')' + (got.length > 1 ? ". All of these apply: check they don't conflict." : '');
};

const fail = msg => ({ data: null, errors: [msg], warnings: [] });

/** Check a parsed set and copy out what the page uses. */
export const check = json => {
  const errors = [], warnings = [], err = m => errors.push(m);
  if (!json || typeof json !== 'object' || Array.isArray(json)) return fail('The set must be one JSON object, starting with {.');
  json = modern(json);
  const text = (v, where, need) => {
    if (v === undefined || v === null) { if (need) err(where + ' is missing.'); return undefined; }
    if (typeof v !== 'string' || !v.trim()) { err(where + ' must be text.'); return undefined; }
    if (v.length > LIMITS.text) err(where + ' is ' + v.length + ' characters; the limit is ' + LIMITS.text + '.');
    return v.trim();
  };
  const known = ['title', 'key', 'question', 'more', 'noun', 'classify', 'sort', 'questions', 'criteria', 'alternatives', 'draftWeights', 'mustHaves', 'parts', 'tensions'];
  Object.keys(json).filter(k => !known.includes(k)).forEach(k => warnings.push('Left out "' + k + '": the page doesn\'t use it from a pasted set.'));

  const out = {};
  out.title = text(json.title, 'title', true);
  if (json.key !== undefined) { if (typeof json.key === 'string' && KEY.test(json.key)) out.key = json.key; else err('key must be 1 to 40 letters, digits, "-" or "_".'); }
  for (const k of ['question', 'more', 'noun']) { const v = text(json[k], k); if (v !== undefined) out[k] = v; }
  // A list can open with the Classify step (must-have, want, not sure, not needed) before any options exist.
  // "sort" is the flag's older name: still read, and written back as "classify".
  for (const k of ['classify', 'sort']) if (json[k] !== undefined) { if (json[k] === true) out.classify = true; else err(k + ' must be true, or left out.'); }

  const crit = json.criteria;
  if (!Array.isArray(crit) || crit.length < 2) { err('criteria must be a list of at least 2.'); return { data: null, errors, warnings }; }
  if (crit.length > LIMITS.criteria) err('There are ' + crit.length + ' criteria; the limit is ' + LIMITS.criteria + '.');
  const ids = new Set();
  out.criteria = crit.slice(0, LIMITS.criteria).map((c, i) => {
    const where = 'criteria[' + i + ']';
    if (!c || typeof c !== 'object') { err(where + ' must be an object with id and name.'); return {}; }
    if (!okId(c.id)) err(where + '.id must be 1 to 16 letters, digits, "-" or "_", starting with a letter or digit (got ' + JSON.stringify(c.id) + ').');
    else if (ids.has(c.id)) err('The id ' + c.id + ' is used twice.');
    ids.add(c.id);
    const o = { id: c.id, name: text(c.name, where + '.name', true) };
    const note = text(c.note, where + '.note'); if (note !== undefined) o.note = note;
    if (c.director === true) o.director = true;
    // An optional small picture for the requirement's row: an https address or a data:image URI. Shown as an <img>, never as HTML.
    if (c.image !== undefined) {
      if (typeof c.image === 'string' && c.image.length <= LIMITS.image && IMAGE.test(c.image)) o.image = c.image;
      else err(where + '.image must be an https:// address or a data:image/... URI, at most ' + LIMITS.image + ' characters.');
    }
    // A draft the owner added on the page ("NEW1"): naming it here carries the draft's sorting and answers over to this id.
    if (c.fromDraft !== undefined) { if (typeof c.fromDraft === 'string' && DRAFT.test(c.fromDraft)) o.fromDraft = c.fromDraft; else err(where + '.fromDraft must be a draft id such as "NEW1".'); }
    // Classifying helps: what falling short on it means, in plain words; a deadline flag; the pass score as a must-have (default 3).
    const fall = text(c.fall, where + '.fall'); if (fall !== undefined) o.fall = fall;
    // The take-it-away test: one concrete moment where everything else works but this is missing. The row then asks "Would you still go ahead?"
    const without = text(c.without, where + '.without'); if (without !== undefined) o.without = without;
    // Where the requirement stands in the decision record today, when there is one. If the owner classifies it differently,
    // its row asks them to confirm the change, so the agent does not have to ask afterwards.
    if (c.status !== undefined) { if (['mustHave', 'want', 'none'].includes(c.status)) o.status = c.status; else err(where + '.status must be "mustHave", "want" or "none".'); }
    if (c.deadline !== undefined) { if (c.deadline === true) o.deadline = true; else err(where + '.deadline must be true, or left out.'); }
    if (c.floor !== undefined) { if ([1, 2, 3, 4, 5].includes(c.floor)) o.floor = c.floor; else err(where + '.floor must be a whole number from 1 to 5.'); }
    // What each score means for this requirement, in its own words: { "1": "...", "3": "...", "5": "..." }. As a must-have the row then asks
    // "What is the least you would accept?" and shows these words, never the numbers.
    if (c.anchors !== undefined) {
      const a = c.anchors, keys = a && typeof a === 'object' && !Array.isArray(a) ? Object.keys(a) : [];
      if (keys.length < 2 || !keys.every(k => ['1', '2', '3', '4', '5'].includes(k))) err(where + '.anchors must name at least 2 of the scores "1" to "5", each with its meaning in words.');
      else { o.anchors = {}; keys.sort().forEach(k => { o.anchors[k] = text(a[k], where + '.anchors.' + k, true); }); }
    }
    // The requirement states an exact figure. As a must-have the row asks whether the figure is a hard line or a draft to confirm.
    if (c.threshold !== undefined) { if (c.threshold === true) o.threshold = true; else err(where + '.threshold must be true, or left out.'); }
    // The alternatives this requirement removes when it is a must-have. Shown after the result only, for the owner to accept or revise.
    if (c.removes !== undefined) {
      if (!Array.isArray(c.removes) || !c.removes.length || c.removes.length > LIMITS.alternatives) err(where + '.removes must be a list of 1 to ' + LIMITS.alternatives + ' alternative names.');
      else o.removes = c.removes.map((a, j) => text(a, where + '.removes[' + j + ']', true) || '');
    }
    if (c.scores !== undefined) o.scores = c.scores;
    return o;
  });
  // Pairs of requirements that pull against each other: { id, a, b, text, options: [{ id, label, means }] }. Asked only if both become must-haves.
  if (json.tensions !== undefined) {
    if (!Array.isArray(json.tensions) || json.tensions.length > LIMITS.questions) err('tensions must be a list of at most ' + LIMITS.questions + '.');
    else { const seenT = new Set();
      out.tensions = json.tensions.map((t, i) => { const w = 'tensions[' + i + ']';
        if (!t || typeof t !== 'object' || !okId(t.id) || seenT.has(t.id)) err(w + '.id must be a short code, used once.');
        if (t) seenT.add(t.id);
        for (const k of ['a', 'b']) if (!t || !ids.has(t[k])) err(w + '.' + k + ' must be a criterion id.');
        if (t && t.a === t.b) err(w + ' must name two different criteria.');
        const o = { id: t && t.id, a: t && t.a, b: t && t.b, text: text(t && t.text, w + '.text', true) };
        const opts = t && t.options;
        if (!Array.isArray(opts) || opts.length < 2 || opts.length > LIMITS.options) { err(w + '.options must be a list of 2 to ' + LIMITS.options + ' answers, each { id, label, means }.'); o.options = []; }
        else { const seen = new Set();
          o.options = opts.map((p, j) => { const pw = w + '.options[' + j + ']';
            if (!p || !okId(p.id) || seen.has(p.id)) err(pw + '.id must be a short code, used once in the question.');
            if (p) seen.add(p.id);
            return { id: p && p.id, label: text(p && p.label, pw + '.label', true), means: text(p && p.means, pw + '.means', true) }; }); }
        return o; }); }
  }

  const scoreList = (v, n, where) => {
    if (!Array.isArray(v) || v.length !== n || !v.every(x => typeof x === 'number' && x >= 0 && x <= 5)) {
      err(where + ' must be ' + n + ' numbers from 0 to 5, one per option in order.'); return undefined; }
    return v.slice();
  };
  const passList = (v, n, where) => {
    if (!Array.isArray(v) || v.length !== n || !v.every(x => x === 0 || x === 1)) { err(where + ' must be ' + n + ' values, 1 (pass) or 0 (fail), one per option.'); return undefined; }
    return v.slice();
  };
  const optionList = (v, where) => {
    if (!Array.isArray(v) || v.length < 2) { err(where + ' must be a list of at least 2 options.'); return []; }
    if (v.length > LIMITS.alternatives) err(where + ' has ' + v.length + ' options; the limit is ' + LIMITS.alternatives + '.');
    return v.map((a, j) => text(a, where + '[' + j + ']', true) || '');
  };
  const mustHaveList = (v, where) => {
    if (!Array.isArray(v)) { err(where + ' must be a list of { id, name }.'); return []; }
    if (v.length > LIMITS.mustHaves) err(where + ' has ' + v.length + ' must-haves; the limit is ' + LIMITS.mustHaves + '.');
    return v.map((g, i) => { if (!g || !okId(g.id)) err(where + '[' + i + '].id must be a short code like the criteria ids.');
      return { id: g && g.id, name: text(g && g.name, where + '[' + i + '].name', true) }; });
  };

  // Other questions for the Classify step, each answer saying what it does: { id, text, options: [{ id, label, means }], multi }.
  // The older two-answer form { a, aMeans, b, bMeans } is still read (see questionOf).
  if (json.questions !== undefined) {
    if (!Array.isArray(json.questions) || json.questions.length > LIMITS.questions) err('questions must be a list of at most ' + LIMITS.questions + '.');
    else out.questions = json.questions.map((q0, i) => { const w = 'questions[' + i + ']', q = questionOf(q0);
      if (!q || !okId(q.id)) err(w + '.id must be a short code like the criteria ids.');
      const o = { id: q && q.id, text: text(q && q.text, w + '.text', true) };
      const opts = q && q.options;
      if (!Array.isArray(opts) || opts.length < 2 || opts.length > LIMITS.options) { err(w + '.options must be a list of 2 to ' + LIMITS.options + ' answers, each { id, label, means }.'); o.options = []; }
      else { const seen = new Set();
        o.options = opts.map((p, j) => { const pw = w + '.options[' + j + ']';
          if (!p || !okId(p.id) || seen.has(p.id)) err(pw + '.id must be a short code, used once in the question.');
          if (p) seen.add(p.id);
          return { id: p && p.id, label: text(p && p.label, pw + '.label', true), means: text(p && p.means, pw + '.means', true) }; }); }
      for (const k of ['multi', 'noNone', 'noComplicated']) if (q && q[k] !== undefined) { if (q[k] === true) o[k] = true; else err(w + '.' + k + ' must be true, or left out.'); }
      return o; });
  }
  if (json.alternatives !== undefined && json.parts !== undefined) err('Use alternatives (one decision) or parts (a parent with parts), not both.');
  if (json.alternatives !== undefined) {
    out.alternatives = optionList(json.alternatives, 'alternatives');
    out.criteria.forEach((c, i) => {
      if (c.director) { delete c.scores; return; }
      c.scores = scoreList(c.scores, out.alternatives.length, 'criteria[' + i + '].scores (' + c.id + ')');
    });
    // One decision: each must-have carries its own results, one 1 (pass) or 0 (fail) per alternative.
    if (json.mustHaves !== undefined) out.mustHaves = mustHaveList(json.mustHaves, 'mustHaves').map((g, i) =>
      ({ ...g, pass: passList(json.mustHaves[i] && json.mustHaves[i].pass, out.alternatives.length, 'mustHaves[' + i + '].pass (' + g.id + ')') }));
  } else if (json.parts !== undefined) {
    out.criteria.forEach(c => delete c.scores);
    if (json.mustHaves !== undefined) out.mustHaves = mustHaveList(json.mustHaves, 'mustHaves');
    const mustHaveIds = (out.mustHaves || []).map(g => g.id);
    if (!Array.isArray(json.parts) || !json.parts.length) err('parts must be a list of at least 1.');
    else {
      if (json.parts.length > LIMITS.parts) err('There are ' + json.parts.length + ' parts; the limit is ' + LIMITS.parts + '.');
      const partIds = new Set();
      out.parts = json.parts.map((p, i) => {
        const where = 'parts[' + i + ']';
        if (!p || typeof p !== 'object') { err(where + ' must be an object.'); return {}; }
        if (!okId(p.id) || partIds.has(p.id)) err(where + '.id must be a short code, used once.');
        partIds.add(p.id);
        const o = { id: p.id, name: text(p.name, where + '.name', true) };
        const note = text(p.note, where + '.note'); if (note !== undefined) o.note = note;
        if (p.twoWay === true) { o.twoWay = true; return o; }
        o.alternatives = optionList(p.alternatives, where + '.alternatives');
        const n = o.alternatives.length;
        o.scores = {};
        Object.entries(p.scores && typeof p.scores === 'object' ? p.scores : {}).forEach(([id, v]) => {
          if (!ids.has(id)) err(where + '.scores names ' + JSON.stringify(id) + ', which is not a criterion id.');
          else o.scores[id] = scoreList(v, n, where + '.scores.' + id);
        });
        o.mustHaves = {};
        Object.entries(p.mustHaves && typeof p.mustHaves === 'object' ? p.mustHaves : {}).forEach(([id, v]) => {
          if (!mustHaveIds.includes(id)) err(where + '.mustHaves names ' + JSON.stringify(id) + ', which is not a must-have id.');
          else o.mustHaves[id] = passList(v, n, where + '.mustHaves.' + id);
        });
        if (p.ownMustHaves !== undefined) {
          o.ownMustHaves = mustHaveList(p.ownMustHaves, where + '.ownMustHaves'); o.ownMustHaveResults = {};
          o.ownMustHaves.forEach(g => { o.ownMustHaveResults[g.id] = passList((p.ownMustHaveResults || {})[g.id], n, where + '.ownMustHaveResults.' + g.id); });
        }
        return o;
      });
    }
  } else {
    if (out.criteria.some(c => c.scores !== undefined)) warnings.push('Left out the scores: with no alternatives, the page ranks the criteria as a plain list.');
    out.criteria.forEach(c => delete c.scores);
  }
  if (json.mustHaves !== undefined && json.parts === undefined && json.alternatives === undefined) warnings.push('Left out "mustHaves": they only apply when there are options to pass or fail.');

  if (json.draftWeights !== undefined && (out.alternatives || out.parts)) {
    const dw = json.draftWeights;
    if (!dw || typeof dw !== 'object' || Array.isArray(dw)) err('draftWeights must be an object such as {"COST": 30, "EASE": 70}.');
    else { out.draftWeights = {};
      Object.entries(dw).forEach(([id, v]) => { if (!ids.has(id)) err('draftWeights names ' + JSON.stringify(id) + ', which is not a criterion id.');
        else if (typeof v !== 'number' || !(v >= 0)) err('draftWeights.' + id + ' must be a number, 0 or more.'); else out.draftWeights[id] = v; }); }
  }
  return errors.length ? { data: null, errors, warnings } : { data: out, errors, warnings };
};

/**
 * Where a pasted set's answers are saved in the browser.
 * A set with a key saves under that key alone, so the same decision sent again (reworded, with a requirement added,
 * or later with options and scores) keeps the owner's choices and answers, as a copy with the same DATA.key does.
 * The key must belong to one decision only. A set without a key saves under a hash of its ids in order,
 * so a link can never land on another set's answers.
 */
const idHash = data => {
  let h = 0x811c9dc5;
  for (const ch of data.criteria.map(c => c.id).join(',')) { h ^= ch.charCodeAt(0); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, '0');
};
export const storageKey = data => data.key ? 'custom-key-' + data.key : 'custom-' + idHash(data);
/** Where a keyed set was saved before 2026-12-03 (key plus id hash): the page moves answers from there once. */
export const oldStorageKey = data => 'custom-' + (data.key ? data.key + '-' : '') + idHash(data);

/** A small set to start from, for the paste box. */
export const SAMPLE = {
  title: 'What matters for our next team offsite',
  alternatives: ['A City hotel', 'B Cabin in the hills', 'C Our own office'],
  criteria: [
    { id: 'COST', name: 'R1 We stay inside our budget, travel included, so we need no extra sign-off', scores: [2, 3, 5] },
    { id: 'FOCUS', name: 'R2 When we sit down to plan, nothing pulls us away, so we leave with the plan finished', scores: [3, 5, 1] },
    { id: 'TRAVEL', name: 'R3 Each of us can get there in under two hours, so nobody loses a day to travel', scores: [4, 2, 5] },
    { id: 'FUN', name: 'R4 We look forward to going, so everyone turns up', scores: [4, 5, 1] }
  ],
  draftWeights: { COST: 30, FOCUS: 30, TRAVEL: 20, FUN: 20 }
};
