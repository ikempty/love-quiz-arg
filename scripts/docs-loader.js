(function () {
  async function loadDocs() {
    try {
      const response = await fetch("data/docs.json", { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`docs load failed: ${response.status}`);
      }
      const json = await response.json();
      if (Array.isArray(json)) {
        return json;
      }
      if (Array.isArray(json.docs)) {
        return json.docs;
      }
      throw new Error("docs payload invalid");
    } catch (_error) {
      if (Array.isArray(window.DOCS_FALLBACK)) {
        return window.DOCS_FALLBACK;
      }
      return [];
    }
  }

  window.ArgDocs = {
    loadDocs
  };
})();
