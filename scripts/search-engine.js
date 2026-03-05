(function () {
  function escapeHtml(text) {
    return String(text || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/\"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function escapeRegExp(text) {
    return String(text || "").replace(/[.*+?^${}()|[\\]\\]/g, "\\$&");
  }

  function tokenize(query) {
    return String(query || "")
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
  }

  function normalize(text) {
    return String(text || "").toLowerCase();
  }

  function isUnlocked(doc, viewedDocs) {
    if (!doc || !doc.lockedUntil) {
      return true;
    }

    const viewedSet = new Set(viewedDocs || []);
    const raw = String(doc.lockedUntil);

    if (!raw.startsWith("viewed:")) {
      return true;
    }

    const required = raw
      .replace("viewed:", "")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);

    return required.every((id) => viewedSet.has(id));
  }

  function scoreDocument(doc, terms) {
    const title = normalize(doc.title);
    const body = normalize(doc.body);
    const tags = (doc.tags || []).map((tag) => normalize(tag));
    let score = 0;

    if (terms.length === 0) {
      return 1;
    }

    terms.forEach((term) => {
      if (tags.some((tag) => tag.includes(term))) {
        score += 30;
      }
      if (body.includes(term)) {
        score += 20;
      }
      if (title.includes(term)) {
        score += 10;
      }
    });

    return score;
  }

  function createSnippet(body, terms) {
    const source = String(body || "");
    if (!source) {
      return "";
    }

    const lower = source.toLowerCase();
    let firstIndex = -1;

    terms.forEach((term) => {
      const idx = lower.indexOf(term);
      if (idx !== -1 && (firstIndex === -1 || idx < firstIndex)) {
        firstIndex = idx;
      }
    });

    if (firstIndex === -1) {
      return source.slice(0, 120);
    }

    const start = Math.max(0, firstIndex - 45);
    const end = Math.min(source.length, firstIndex + 75);
    const prefix = start > 0 ? "..." : "";
    const suffix = end < source.length ? "..." : "";
    return `${prefix}${source.slice(start, end)}${suffix}`;
  }

  function highlight(text, terms) {
    let html = escapeHtml(text);
    terms.forEach((term) => {
      if (!term) {
        return;
      }
      const pattern = new RegExp(`(${escapeRegExp(escapeHtml(term))})`, "gi");
      html = html.replace(pattern, "<mark>$1</mark>");
    });
    return html;
  }

  function searchDocuments(options) {
    const {
      docs,
      query,
      missionFilter = "all",
      typeFilter = "all",
      viewedDocs = []
    } = options;

    const terms = tokenize(query);

    return (docs || [])
      .filter((doc) => isUnlocked(doc, viewedDocs))
      .filter((doc) => {
        if (missionFilter === "all") {
          return true;
        }
        return normalize(doc.missionId) === normalize(missionFilter);
      })
      .filter((doc) => {
        if (typeFilter === "all") {
          return true;
        }
        return normalize(doc.type) === normalize(typeFilter);
      })
      .map((doc) => {
        const score = scoreDocument(doc, terms);
        return {
          doc,
          score,
          snippet: createSnippet(doc.body, terms),
          terms
        };
      })
      .filter((result) => {
        if (terms.length === 0) {
          return true;
        }
        return result.score > 0;
      })
      .sort((a, b) => {
        if (b.score !== a.score) {
          return b.score - a.score;
        }
        return String(a.doc.id).localeCompare(String(b.doc.id));
      });
  }

  window.ArgSearch = {
    tokenize,
    isUnlocked,
    searchDocuments,
    highlight,
    escapeHtml
  };
})();
