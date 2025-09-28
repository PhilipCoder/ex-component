/**
 * Observe attributes starting with "ex-" across a DOM subtree.
 *
 * @param {Element|Document} root     Where to observe (default document).
 * @param {(el: Element, name: string, value: string, oldValue?: string|null) => void} onSet
 *        Called when an "ex-" attribute is present/added/changed (and on initial scan).
 * @param {(el: Element, name: string, oldValue?: string|null) => void} onRemove
 *        Called when an "ex-" attribute is removed, or when an element with such attributes leaves the DOM.
 * @returns {() => void} Call to stop observing.
 */
export default function observeExAttributes(root = document, onSet, onRemove) {
  if (typeof onSet !== "function" || typeof onRemove !== "function") {
    throw new TypeError("onSet and onRemove must be functions");
  }

  const isElement = n => n && n.nodeType === Node.ELEMENT_NODE;

  const forEachExAttr = (el, fn) => {
    for (const attr of el.attributes) {
      if (attr.name.startsWith("ex-")) fn(el, attr.name, attr.value);
    }
  };

  const walk = (node, fn) => {
    if (!isElement(node)) return;
    fn(node);
    for (const child of node.querySelectorAll("*")) fn(child);
  };

  // Fire onSet for all existing attributes within the subtree.
  walk(root instanceof Document ? root.documentElement : root, el => {
    forEachExAttr(el, (e, name, value) => onSet(e, name, value, null));
  });

  const observer = new MutationObserver(mutations => {
    for (const m of mutations) {
      // Attribute changes (add/change/remove)
      if (m.type === "attributes") {
        const name = m.attributeName;
        if (!name || !name.startsWith("ex-") || !isElement(m.target)) continue;

        const el = /** @type {Element} */ (m.target);
        const newVal = el.getAttribute(name);
        const oldVal = m.oldValue ?? null;

        if (newVal === null) {
          // Attribute removed
          onRemove(el, name, oldVal);
        } else {
          // Attribute added or changed
          onSet(el, name, newVal, oldVal);
        }
      }

      // Node additions: fire onSet for any "ex-" attrs on new elements & descendants
      if (m.type === "childList") {
        for (const added of m.addedNodes) {
          walk(added, el => {
            forEachExAttr(el, (e, name, value) => onSet(e, name, value, null));
          });
        }
        // Node removals: fire onRemove for any "ex-" attrs on removed elements & descendants
        for (const removed of m.removedNodes) {
          walk(removed, el => {
            // Even when detached, attributes are still readable
            forEachExAttr(el, (e, name) => {
              const oldVal = e.getAttribute(name);
              onRemove(e, name, oldVal);
            });
          });
        }
      }
    }
  });

  observer.observe(root, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeOldValue: true,
    // attributeFilter is omitted so we also detect removal/rename across all attrs
  });

  return () => observer.disconnect();
}

// --- Example usage ---
/*
const stop = observeExAttributes(
  document,
  (el, name, value, oldValue) => {
    console.log("[SET]", el, name, value, { oldValue });
    // your handler here...
  },
  (el, name, oldValue) => {
    console.log("[REMOVE]", el, name, { oldValue });
    // your cleanup here...
  }
);

// Later: stop();
*/
