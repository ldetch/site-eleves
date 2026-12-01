// <stdin>
var kMarker = "data-quarto-scrollable";
var kCandidateSelector = "div.sourceCode, pre, .cell-output-display:not(.no-overflow-x)";
var kFocusableSelector = 'a[href]:not([tabindex="-1"]), button:not([tabindex="-1"]):not(:disabled), input:not([tabindex="-1"]):not(:disabled), select:not([tabindex="-1"]):not(:disabled), textarea:not([tabindex="-1"]):not(:disabled), [tabindex]:not([tabindex="-1"]):not(:disabled)';
var kLineNumberAnchorSelector = "code > span > a:first-child";
function hasFocusableContent(el) {
  for (const candidate of el.querySelectorAll(kFocusableSelector)) {
    if (!candidate.matches(kLineNumberAnchorSelector)) {
      return true;
    }
  }
  return false;
}
var kDefaultLabels = {
  code: "Scrollable code",
  output: "Scrollable output"
};
function resolveLabels(labels) {
  const resolved = { ...kDefaultLabels };
  for (const key of Object.keys(kDefaultLabels)) {
    if (labels && typeof labels[key] === "string" && labels[key] !== "") {
      resolved[key] = labels[key];
    }
  }
  return resolved;
}
function isScrollable(el, style) {
  const scrollsX = style.overflowX === "auto" || style.overflowX === "scroll";
  const scrollsY = style.overflowY === "auto" || style.overflowY === "scroll";
  return scrollsX && el.scrollWidth - el.clientWidth > 1 || scrollsY && el.scrollHeight - el.clientHeight > 1;
}
function hasUsableSize(el) {
  return el.clientWidth > 1 && el.clientHeight > 1;
}
var kPendingFocusOut = /* @__PURE__ */ new WeakSet();
function resyncWhenFocusLeaves(el, labels) {
  if (kPendingFocusOut.has(el)) {
    return;
  }
  kPendingFocusOut.add(el);
  el.addEventListener(
    "focusout",
    () => {
      kPendingFocusOut.delete(el);
      syncScrollableRegions(labels);
    },
    { once: true }
  );
}
function labelFor(el, labels) {
  if (el.matches(".cell-output-display") || el.closest(".cell-output")) {
    return labels.output;
  }
  return labels.code;
}
function syncScrollableRegions(labels) {
  labels = resolveLabels(labels || window.quartoScrollableRegionsLabels);
  for (const el of document.querySelectorAll(kCandidateSelector)) {
    if (!hasUsableSize(el)) {
      continue;
    }
    if (!el.hasAttribute(kMarker)) {
      if (el.hasAttribute("tabindex") || el.hasAttribute("role") || el.hasAttribute("aria-label") || hasFocusableContent(el)) {
        continue;
      }
      if (isScrollable(el, getComputedStyle(el))) {
        el.setAttribute("tabindex", "0");
        el.setAttribute("role", "group");
        el.setAttribute("aria-label", labelFor(el, labels));
        el.setAttribute(kMarker, "");
      }
    } else if (!isScrollable(el, getComputedStyle(el))) {
      if (el === document.activeElement) {
        resyncWhenFocusLeaves(el, labels);
        continue;
      }
      el.removeAttribute("tabindex");
      el.removeAttribute("role");
      el.removeAttribute("aria-label");
      el.removeAttribute(kMarker);
    }
  }
}
export {
  hasFocusableContent,
  hasUsableSize,
  isScrollable,
  resolveLabels,
  syncScrollableRegions
};
