// Tailwind utilities that have no effect, for tools/qa.mjs. A site's own CSS outside @layer (global.css, a design
// system, a component's <style>) beats every layer, whatever its specificity: a utility on an element whose property
// such a rule also sets for that element loses without a sign, or repeats what the rule already does. Either way the
// class says something about the element that is not what makes it look so, and the next change to it does nothing:
// "vx-card gap-0 py-2" keeps the gap and padding of .vx-card. Runs in the page (page.evaluate) at the current width:
// a utility behind a breakpoint, or a rule inside @media, counts only where it applies; a state (:hover, :focus) only
// when the element is in it, so in practice not. Not for !important utilities, which do win, nor custom properties.
// Returns [{ message }]: one per utility and rule, at most `limit`.
export function deadUtilities({ limit = 12 } = {}) {
  // Logical properties as the physical ones they set in a left-to-right, horizontal page, so padding-block-start and
  // padding-top are the same property.
  const side = { 'block-start': 'top', 'block-end': 'bottom', 'inline-start': 'left', 'inline-end': 'right' };
  const physical = (property) =>
    property
      .replace(/^(margin|padding|scroll-margin|scroll-padding)-(block|inline)-(start|end)$/, (_, box, axis, edge) => `${box}-${side[`${axis}-${edge}`]}`)
      .replace(/^inset-(block|inline)-(start|end)$/, (_, axis, edge) => side[`${axis}-${edge}`])
      .replace(/^border-(block|inline)-(start|end)-(width|style|color)$/, (_, axis, edge, part) => `border-${side[`${axis}-${edge}`]}-${part}`)
      .replace(/^(min-|max-)?inline-size$/, (_, limit = '') => `${limit}width`)
      .replace(/^(min-|max-)?block-size$/, (_, limit = '') => `${limit}height`);

  const utilities = new Map(); // ".class" as the CSSOM writes it → [{ rule, media, properties }]
  const own = new Map(); // property → [{ rule, media }] of rules outside every layer
  const walk = (rules, layer, media) => {
    for (const rule of rules) {
      if (rule instanceof CSSLayerBlockRule) walk(rule.cssRules, rule.name, media);
      else if (rule instanceof CSSMediaRule) walk(rule.cssRules, layer, [...media, rule.media.mediaText]);
      else if (rule instanceof CSSSupportsRule) {
        if (CSS.supports(rule.conditionText)) walk(rule.cssRules, layer, media);
      } else if (rule instanceof CSSStyleRule) {
        if (rule.cssRules?.length) walk(rule.cssRules, layer, media);
        const properties = [...rule.style].filter((property) => !property.startsWith('--') && rule.style.getPropertyPriority(property) !== 'important').map(physical);
        if (!properties.length || rule.selectorText.includes('::')) continue;
        if (layer === undefined) {
          for (const property of new Set(properties)) own.set(property, [...(own.get(property) ?? []), { rule, media }]);
        } else if (layer === 'utilities') {
          const key = rule.selectorText.match(/^\.(?:\\.|[^\\\s.:#[\]>+~(),])+/)?.[0];
          if (key) utilities.set(key, [...(utilities.get(key) ?? []), { rule, media, properties: new Set(properties) }]);
        }
      }
    }
  };
  for (const sheet of document.styleSheets) {
    try {
      walk(sheet.cssRules, undefined, []);
    } catch {
      // A stylesheet from another origin: its rules cannot be read.
    }
  }

  const applies = ({ media }) => media.every((query) => matchMedia(query).matches);
  const matches = (element, selector) => {
    try {
      return element.matches(selector);
    } catch {
      return false;
    }
  };
  const describe = (element) => {
    const classes = [...element.classList].slice(0, 4).join(' ');
    return `<${element.localName}${classes ? ` class="${classes}${element.classList.length > 4 ? ' …' : ''}"` : ''}>`;
  };

  const found = new Map();
  for (const element of document.querySelectorAll('[class]')) {
    for (const name of element.classList) {
      for (const utility of utilities.get(`.${CSS.escape(name)}`) ?? []) {
        if (!applies(utility) || !matches(element, utility.rule.selectorText)) continue;
        for (const property of utility.properties) {
          // Of the own rules that set it, the last one in the style sheets (usually also the most specific) is named.
          const winner = (own.get(property) ?? []).findLast((rule) => applies(rule) && matches(element, rule.rule.selectorText));
          if (!winner) continue;
          const key = `${name} ${winner.rule.selectorText}`;
          const entry = found.get(key) ?? { name, selector: winner.rule.selectorText, properties: new Set(), element };
          entry.properties.add(property);
          entry.all = [...utility.properties].every((each) => entry.properties.has(each));
          found.set(key, entry);
        }
      }
    }
  }
  return [...found.values()].slice(0, limit).map(({ name, selector, properties, element, all }) => ({
    message: `utility "${name}" ${all ? 'has no effect' : `loses ${[...properties].join(', ')}`} on ${describe(element)}: "${selector}" sets ${all ? [...properties].join(', ') : 'it'} outside @layer and wins; take the utility out, or change the rule`,
  }));
}
