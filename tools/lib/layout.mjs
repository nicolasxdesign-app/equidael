// Text that collides with its own layout, for tools/qa.mjs: what axe, the scroll check and a quick look at the
// screenshots all miss. Runs in the page (page.evaluate) on a page loaded with prefers-reduced-motion: reduce, so every
// entrance is at its end state, and looks at visible text only: not in aria-hidden, inert or hidden parts, not hidden
// for everyone but screen readers (sr-only), not at opacity 0 or visibility hidden. Three checks:
// - overlap: the text of a grid or flex item runs over the text of an item beside it, such as a long word in a
//   five-column timeline that runs into the next column. Items are side by side when their boxes share at least half
//   the height of the smaller one. Not in the site's nav and header, not for absolutely positioned items;
// - overflow: the letters of a line run more than 3 px past the nearest box that is not inline, such as a label wider
//   than its button. Not inside a horizontal scroller, where running on is the point;
// - clipped: text cut off by a box with overflow hidden or clip: its letters cut by more than 2 px sideways, of a line
//   that is still partly in view, or by more than 1 px downwards or upwards, also a line out of view entirely (the
//   last line of a card that is too short). Also a button, link or field with a box of its own (a background or a
//   border) cut by more than 2 px: its label may fit while the edge of the button is gone. Not cut on purpose: an
//   ellipsis, a line clamp, and a box whose text spans at least twice its size (a marquee or slider sideways, a
//   closed panel downwards).
// The letters come from the font (canvas measureText), not from the line box: that is taller than its letters,
// though the tail of a g can reach its bottom (what a line mask cuts first), and it runs on to the advance of the
// last letter. Text that is cut off or overlaps is not reported again for running out of its box. Rotated or skewed
// text is left out wherever its box is not turned with it: its bounding boxes are larger than its letters.
// Returns [{ message, amount }]: at most `limit` per check, the largest amounts (px) first.
export async function textCollisions({ limit = 8 } = {}) {
  await document.fonts.ready;

  const styles = new Map();
  const css = (element) => {
    if (!styles.has(element)) styles.set(element, getComputedStyle(element));
    return styles.get(element);
  };
  const rects = new Map();
  const rectOf = (element) => {
    if (!rects.has(element)) rects.set(element, element.getBoundingClientRect());
    return rects.get(element);
  };
  const describe = (element) =>
    `${element.tagName.toLowerCase()}${element.id ? `#${element.id}` : ''}${[...element.classList].slice(0, 2).map((name) => `.${name}`).join('')}`;
  const quote = (text) => {
    const flat = text.replace(/\s+/g, ' ').trim();
    return `“${flat.length > 40 ? `${flat.slice(0, 39)}…` : flat}”`;
  };
  const turned = (style) => {
    if (style.rotate !== 'none') return true;
    const matrix = style.transform.match(/^matrix(3d)?\((.*)\)$/);
    if (!matrix) return false;
    const values = matrix[2].split(',').map(Number);
    return (matrix[1] ? [1, 2, 4, 6, 8, 9] : [1, 2]).some((index) => Math.abs(values[index]) > 1e-3);
  };
  const moves = (style) =>
    /absolute|fixed/.test(style.position) || [style.transform, style.translate, style.scale, style.rotate].some((value) => value !== 'none');

  // One walk up from `start`: the nearest box that is not inline, the boxes that clip (innermost first), the grid and
  // flex items on the way, whether a horizontal scroller holds it, and whether it is hidden for everyone but screen
  // readers (sr-only under another name, such as max-sm:sr-only, or a version of its own). `self` is a control whose
  // own position and transform count for everything above it; text has none of its own.
  const climb = (start, self = null) => {
    const own = self && css(self);
    const path = { box: null, clips: [], cells: [], scroller: false, turned: false, hidden: false };
    let escape = own?.position === 'absolute' ? self.offsetParent : null; // what lies between does not clip
    let fixed = own?.position === 'fixed';
    let moved = Boolean(own && moves(own)); // positioned or transformed below the ancestor at hand
    let twisted = Boolean(own && turned(own)); // rotated or skewed below the ancestor at hand
    let scrollX = false;
    let scrollY = false;
    for (let ancestor = start, child = self; ancestor && ancestor !== document.body; child = ancestor, ancestor = ancestor.parentElement) {
      const style = css(ancestor);
      if ((style.overflowX !== 'visible' || style.clipPath !== 'none') && rectOf(ancestor).width <= 1 && rectOf(ancestor).height <= 1) {
        path.hidden = true;
        break;
      }
      if (!path.box && style.display !== 'inline' && style.display !== 'contents') path.box = { element: ancestor, twisted };
      if (child && /flex|grid/.test(style.display) && !/absolute|fixed/.test(css(child).position)) path.cells.push({ container: ancestor, child });
      if (!fixed && (!escape || ancestor === escape)) {
        escape = null;
        const x = !scrollX && /hidden|clip/.test(style.overflowX);
        const y = !scrollY && /hidden|clip/.test(style.overflowY);
        // An ellipsis or a line clamp cuts on purpose: it limits what is visible, but is no cut to report.
        const truncates = style.textOverflow === 'ellipsis' || (style.webkitLineClamp && style.webkitLineClamp !== 'none');
        if (x || y) path.clips.push({ element: ancestor, x, y, moved, twisted, truncates });
        // Past a scroller, what is out of view is scrolled away, not cut off.
        if (/auto|scroll/.test(style.overflowX)) scrollX = true;
        if (/auto|scroll/.test(style.overflowY)) scrollY = true;
      }
      if (/auto|scroll/.test(style.overflowX)) path.scroller = true;
      if (style.position === 'fixed') fixed = true;
      if (style.position === 'absolute') escape = ancestor.offsetParent;
      if (moves(style)) moved = true;
      if (turned(style)) twisted = true;
    }
    path.turned = twisted;
    return path;
  };
  const visible = (element) => element.checkVisibility({ opacityProperty: true, visibilityProperty: true, checkOpacity: true, checkVisibilityCSS: true });

  // Every visible text node with its lines and the path above it.
  const hiddenParts = '[aria-hidden="true"], [inert], [hidden], .sr-only';
  const skip = `script, style, noscript, template, svg, math, select, textarea, ${hiddenParts}`;
  const chrome = 'nav, header:not(main header, article header, aside header, section header)';
  const items = [];
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const element = node.parentElement;
    const start = node.data.search(/\S/);
    if (start < 0 || !element || element.closest(skip) || !visible(element)) continue;
    const range = document.createRange();
    range.setStart(node, start);
    range.setEnd(node, node.data.trimEnd().length);
    const lines = [...range.getClientRects()].filter((line) => line.width >= 1 && line.height >= 1);
    if (!lines.length) continue;
    const path = climb(element);
    if (!path.hidden) items.push({ node, start, element, lines, chrome: Boolean(element.closest(chrome)), ...path });
  }

  // The inside of a clipping box (its padding box), and whether the text in it spans at least twice its size: a
  // marquee or slider sideways, a closed panel or a ticker downwards, whose text runs past the edges on purpose.
  const edges = new Map();
  const edgesOf = (element) => {
    if (!edges.has(element)) {
      const rect = rectOf(element);
      const style = css(element);
      const margin = /clip/.test(style.overflowX + style.overflowY) ? parseFloat(style.overflowClipMargin) || 0 : 0;
      edges.set(element, {
        left: rect.left + parseFloat(style.borderLeftWidth) - margin,
        right: rect.right - parseFloat(style.borderRightWidth) + margin,
        top: rect.top + parseFloat(style.borderTopWidth) - margin,
        bottom: rect.bottom - parseFloat(style.borderBottomWidth) + margin,
      });
    }
    return edges.get(element);
  };
  const tracks = new Map();
  const trackOf = (element) => {
    if (!tracks.has(element)) {
      const rect = rectOf(element);
      let [left, right, top, bottom] = [rect.left, rect.right, rect.top, rect.bottom];
      const inside = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let node = inside.nextNode(); node; node = inside.nextNode()) {
        if (!node.data.trim()) continue;
        range.selectNodeContents(node);
        for (const line of range.getClientRects()) {
          if (!line.width) continue;
          [left, right, top, bottom] = [Math.min(left, line.left), Math.max(right, line.right), Math.min(top, line.top), Math.max(bottom, line.bottom)];
        }
      }
      tracks.set(element, { x: right - left >= 2 * rect.width, y: bottom - top >= 2 * rect.height });
    }
    return tracks.get(element);
  };
  // Whether another text node in a clipping box, in view, has the same text: a copy out of view is hidden on purpose
  // (the second label of a rolling button, the second round of a ticker).
  const shown = new Map();
  const copyInView = (element, node) => {
    if (!shown.has(element)) {
      const edge = edgesOf(element);
      const nodes = [];
      const inside = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      const range = document.createRange();
      for (let other = inside.nextNode(); other; other = inside.nextNode()) {
        if (!other.data.trim()) continue;
        range.selectNodeContents(other);
        const rect = range.getBoundingClientRect();
        const middle = (rect.top + rect.bottom) / 2;
        if (rect.width && middle > edge.top && middle < edge.bottom && rect.right > edge.left && rect.left < edge.right) nodes.push(other);
      }
      shown.set(element, nodes);
    }
    return shown.get(element).some((other) => other !== node && other.data.trim() === node.data.trim());
  };
  const visiblePart = (line, clips) => {
    let { left, right, top, bottom } = line;
    for (const clip of clips) {
      const edge = edgesOf(clip.element);
      if (clip.x) [left, right] = [Math.max(left, edge.left), Math.min(right, edge.right)];
      if (clip.y) [top, bottom] = [Math.max(top, edge.top), Math.min(bottom, edge.bottom)];
    }
    return right - left >= 1 && bottom - top >= 1 ? { left, right, top, bottom } : null;
  };

  // Where the letters of one line are, from the font. Upwards and downwards the line box runs from the font's ascent
  // to its descent, the letters may stay well inside it, and the tail of a g can reach its bottom. Sideways the box
  // ends at the advance of the last letter, the letter itself may stop short of it (and start after the box).
  // Without usable metrics: the line box sideways, its middle half upwards and downwards.
  const context = document.createElement('canvas').getContext('2d');
  const lineTexts = new Map();
  const textOn = (item, line) => {
    if (!lineTexts.has(item)) {
      const range = document.createRange();
      const perLine = item.lines.map(() => '');
      for (let index = item.start; index < item.node.data.length; index++) {
        range.setStart(item.node, index);
        range.setEnd(item.node, index + 1);
        const rect = range.getBoundingClientRect();
        const at = item.lines.findIndex((other) => Math.abs(rect.top - other.top) < 1 && rect.left >= other.left - 1 && rect.right <= other.right + 1);
        if (at >= 0) perLine[at] += item.node.data[index];
      }
      lineTexts.set(item, perLine);
    }
    return lineTexts.get(item)[item.lines.indexOf(line)].trim();
  };
  const inks = new Map();
  const inkOf = (item, line) => {
    if (inks.has(line)) return inks.get(line);
    const style = css(item.element);
    const raw = textOn(item, line);
    // A soft hyphen at the end of a line is drawn as a hyphen.
    const text = (style.textTransform === 'uppercase' ? raw.toUpperCase() : style.textTransform === 'lowercase' ? raw.toLowerCase() : raw).replace(/\u00AD$/, '-');
    const size = parseFloat(style.fontSize);
    context.font = `${style.fontStyle} ${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    context.letterSpacing = style.letterSpacing === 'normal' ? '0px' : style.letterSpacing;
    const metrics = context.measureText(text);
    const height = metrics.fontBoundingBoxAscent + metrics.fontBoundingBoxDescent;
    // A font the canvas could not take keeps the previous one: its metrics do not fit this font size.
    let ink = { left: line.left, right: line.right, top: line.top + line.height / 4, bottom: line.bottom - line.height / 4 };
    if (text && height / size > 0.8 && height / size < 2 && metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent > 0) {
      // A transform may scale the line; the metrics are at the font's own size.
      const scale = line.height / height;
      const baseline = line.top + metrics.fontBoundingBoxAscent * scale;
      const letters = [...text];
      const first = context.measureText(letters[0]);
      const last = context.measureText(letters.at(-1));
      // Only ever inside the line box, so a measure that is off falls back on the line box.
      const inset = (value) => Math.min(Math.max(0, value), 0.2 * size) * scale;
      ink = {
        left: line.left + inset(-first.actualBoundingBoxLeft),
        right: line.right - inset(last.width - last.actualBoundingBoxRight),
        top: baseline - metrics.actualBoundingBoxAscent * scale,
        bottom: baseline + metrics.actualBoundingBoxDescent * scale,
      };
    }
    inks.set(line, ink);
    return ink;
  };

  const found = { clipped: [], overlap: [], overflow: [] };
  const reported = new Set();

  // Clipped controls: a button, link or field with a box of its own (a background or a border) that a clipping box
  // cuts while part of it is still in view. Its label may fit while the edge of the button is gone.
  const opaque = (color) => color !== 'transparent' && !/[,/]\s*0(\.0+)?\)$/.test(color);
  const boxed = (style) =>
    style.backgroundImage !== 'none' ||
    opaque(style.backgroundColor) ||
    ['Top', 'Right', 'Bottom', 'Left'].some(
      (side) => parseFloat(style[`border${side}Width`]) > 0 && style[`border${side}Style`] !== 'none' && opaque(style[`border${side}Color`]),
    );
  const cutControls = [];
  for (const control of document.body.querySelectorAll('a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="tab"]')) {
    const style = css(control);
    const rect = rectOf(control);
    if (control.closest(`svg, ${hiddenParts}`) || /^(inline|contents)$/.test(style.display) || rect.width <= 1 || rect.height <= 1) continue;
    if (!visible(control) || !boxed(style)) continue;
    const path = climb(control.parentElement, control);
    if (path.hidden) continue;
    for (const clip of path.clips) {
      const edge = edgesOf(clip.element);
      if (clip.twisted || clip.truncates || rect.right <= edge.left || rect.left >= edge.right || rect.bottom <= edge.top || rect.top >= edge.bottom) continue;
      let worst = 0;
      let side = '';
      for (const [cut, at, axis] of [
        [rect.right - edge.right, 'right', 'x'],
        [edge.left - rect.left, 'left', 'x'],
        [rect.bottom - edge.bottom, 'bottom', 'y'],
        [edge.top - rect.top, 'top', 'y'],
      ]) {
        if (cut > 2 && cut > worst && clip[axis] && !trackOf(clip.element)[axis]) [worst, side] = [cut, at];
      }
      if (!worst) continue;
      const label = control.textContent.trim() || control.getAttribute('aria-label') || control.value || control.tagName.toLowerCase();
      const overflow = /left|right/.test(side) ? css(clip.element).overflowX : css(clip.element).overflowY;
      found.clipped.push({
        message: `${/^(INPUT|SELECT|TEXTAREA)$/.test(control.tagName) ? 'field' : 'button'} cut off: ${quote(label)} at the ${side} of ${describe(clip.element)} (overflow ${overflow})`,
        amount: worst,
      });
      cutControls.push(control);
      break;
    }
  }
  for (const item of items) if (cutControls.some((control) => control.contains(item.node))) reported.add(item);

  // Clipped text: the innermost box that cuts its letters, sideways by more than 2 px and only a line that is still
  // partly in view (past the edge of a marquee or slider is out of view on purpose), downwards or upwards by more than
  // 1 px, also a line out of view entirely unless something moved it there (a slide, a caption that rises on hover) or
  // its text is in view in the same box. In a box whose text spans twice its height (a closed panel, a ticker, the
  // label and its copy of a rolling button) only when the same text is partly in view, such as a label that wrapped
  // onto a second line.
  for (const item of items) {
    if (reported.has(item)) continue;
    for (const [index, clip] of item.clips.entries()) {
      if (clip.twisted || clip.truncates) continue;
      const edge = edgesOf(clip.element);
      let worst = 0;
      let side = '';
      let inView = false;
      const downwards = [];
      for (const line of item.lines) {
        // What the boxes inside this one leave of the line: they may hide it on purpose.
        const part = visiblePart(line, item.clips.slice(0, index));
        if (!part || part.right <= edge.left || part.left >= edge.right) continue;
        const across = clip.x && (!clip.y || (part.bottom > edge.top && part.top < edge.bottom)) && (part.right > edge.right + 1 || part.left < edge.left - 1);
        const down = clip.y && (part.bottom > edge.bottom + 1 || part.top < edge.top - 1);
        if (!across && !down) {
          inView = true;
          continue;
        }
        const letters = inkOf(item, line);
        const ink = {
          left: Math.max(letters.left, part.left),
          right: Math.min(letters.right, part.right),
          top: Math.max(letters.top, part.top),
          bottom: Math.min(letters.bottom, part.bottom),
        };
        if (across && !trackOf(clip.element).x) {
          for (const [cut, at] of [
            [ink.right - edge.right, 'right'],
            [edge.left - ink.left, 'left'],
          ]) {
            if (cut > 2 && cut > worst) [worst, side] = [cut, at];
          }
        }
        if (down) {
          const height = ink.bottom - ink.top;
          const below = Math.min(height, ink.bottom - edge.bottom);
          const above = Math.min(height, edge.top - ink.top);
          const out = ink.bottom <= edge.top || ink.top >= edge.bottom;
          if (below <= 1 && above <= 1) inView = true;
          else if (!out || !(clip.moved || copyInView(clip.element, item.node))) downwards.push(below > above ? [below, 'bottom'] : [above, 'top']);
        }
      }
      if (downwards.length && (inView || !trackOf(clip.element).y)) {
        for (const [cut, at] of downwards) if (cut > worst) [worst, side] = [cut, at];
      }
      if (!worst) continue;
      const overflow = /left|right/.test(side) ? css(clip.element).overflowX : css(clip.element).overflowY;
      found.clipped.push({ message: `text cut off: ${quote(item.node.data)} at the ${side} of ${describe(clip.element)} (overflow ${overflow})`, amount: worst });
      reported.add(item);
      break;
    }
  }

  // Overlap: the visible parts of the lines of items side by side.
  const groups = new Map();
  for (const item of items) {
    if (item.chrome || item.turned) continue;
    const parts = item.lines.map((line) => visiblePart(line, item.clips)).filter(Boolean);
    if (!parts.length) continue;
    for (const { container, child } of item.cells) {
      if (!groups.has(container)) groups.set(container, new Map());
      const byChild = groups.get(container);
      if (!byChild.has(child)) byChild.set(child, []);
      byChild.get(child).push(...parts.map((part) => ({ ...part, item })));
    }
  }
  const pairs = new Map();
  for (const [container, byChild] of groups) {
    const children = [...byChild];
    for (let i = 0; i < children.length; i++) {
      const a = rectOf(children[i][0]);
      for (let j = i + 1; j < children.length; j++) {
        const b = rectOf(children[j][0]);
        if (Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) < 0.5 * Math.min(a.height, b.height)) continue;
        for (const p of children[i][1]) {
          for (const q of children[j][1]) {
            const x = Math.min(p.right, q.right) - Math.max(p.left, q.left);
            const y = Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top);
            if (x <= 2 || y <= 4 || pairs.get(p.item)?.get(q.item)?.amount >= x) continue;
            if (!pairs.has(p.item)) pairs.set(p.item, new Map());
            pairs.get(p.item).set(q.item, { message: `overlapping text: ${quote(p.item.node.data)} and ${quote(q.item.node.data)} in ${describe(container)}`, amount: x });
          }
        }
      }
    }
  }
  for (const [a, byOther] of pairs) {
    for (const [b, pair] of byOther) {
      found.overlap.push(pair);
      reported.add(a).add(b);
    }
  }

  // Overflow: the letters of the visible part of a line past its own box. A negative text-indent hangs the first line
  // on purpose (an opening quote mark).
  for (const item of items) {
    if (reported.has(item) || item.scroller || !item.box || item.box.twisted) continue;
    const box = rectOf(item.box.element);
    const hang = Math.max(0, -parseFloat(css(item.box.element).textIndent) || 0);
    let worst = 0;
    let side = '';
    for (const line of item.lines) {
      const part = visiblePart(line, item.clips);
      if (!part || (part.right - box.right <= 3 && box.left - hang - part.left <= 3)) continue;
      const ink = inkOf(item, line);
      const right = Math.min(part.right, ink.right) - box.right;
      const left = box.left - hang - Math.max(part.left, ink.left);
      if (right > worst) [worst, side] = [right, 'right'];
      if (left > worst) [worst, side] = [left, 'left'];
    }
    if (worst > 3) found.overflow.push({ message: `text runs out of its box: ${quote(item.node.data)} past the ${side} of ${describe(item.box.element)}`, amount: worst });
  }

  return Object.values(found).flatMap((list) => {
    const unique = new Map();
    for (const finding of list.sort((a, b) => b.amount - a.amount)) if (!unique.has(finding.message)) unique.set(finding.message, finding);
    return [...unique.values()].slice(0, limit).map(({ message, amount }) => ({ message, amount: Math.round(amount) }));
  });
}
