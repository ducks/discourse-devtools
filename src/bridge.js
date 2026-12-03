export function evaluate(expression, scope = globalThis) {
  // Edge defines `browser` too, but its eval does not resolve to Firefox's
  // [value, error] tuple, so prefer the callback API wherever it exists.
  if (!scope.chrome?.devtools?.inspectedWindow?.eval && scope.browser) {
    return scope.browser.devtools.inspectedWindow.eval(expression).then(([value, error]) => {
      if (error?.isException || error?.isError) throw new Error(error.description || error.value || "Page inspection failed");
      return value;
    });
  }
  return new Promise((resolve, reject) => {
    scope.chrome.devtools.inspectedWindow.eval(expression, (value, error) => {
      const runtimeError = scope.chrome.runtime.lastError;
      if (runtimeError || error?.isException || error?.isError) {
        reject(new Error(runtimeError?.message || error?.description || error?.value || "Page inspection failed"));
      } else resolve(value);
    });
  });
}
