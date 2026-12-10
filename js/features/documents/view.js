export function createDocumentsView({
  documentsGrid,
  documentsEmpty,
  fileSearchInput,
  editorView,
  documentsView,
  settingsView,
  documentsNav,
  settingsNav,
  getDocuments,
  getActiveDocumentId
}) {
  let selectedFolderId = null;

  function selectFolder(folderId) {
    selectedFolderId = folderId;
  }

  function getSelectedFolderId() {
    return selectedFolderId;
  }

  function renderDocuments() {
    const documents = getDocuments();
    const activeDocumentId = getActiveDocumentId();
    documentsGrid.replaceChildren();
    documentsEmpty.hidden = documents.length > 0;
    const query = fileSearchInput ? fileSearchInput.value.trim().toLowerCase() : "";
    const visibleItems = documents.filter((item) => !query || (item.name || item.title || "").toLowerCase().includes(query));
    const children = (parentId) => visibleItems
      .filter((item) => (item.parentId || null) === parentId)
      .sort((left, right) => (left.type === right.type ? (left.name || left.title).localeCompare(right.name || right.title) : left.type === "folder" ? -1 : 1));

    const appendTree = (parentId, depth = 0) => {
      children(parentId).forEach((item) => {
        const row = document.createElement("div");
        row.className = `tree-row tree-${item.type}`;
        row.dataset.documentId = item.id;
        row.style.setProperty("--tree-depth", depth);
        if (item.id === activeDocumentId) row.classList.add("is-active");
        const icon = document.createElement("span");
        icon.className = "tree-icon";
        icon.textContent = item.type === "folder" ? (item.expanded === false ? "▸" : "▾") : "▤";
        const name = document.createElement("span");
        name.className = "tree-name";
        name.textContent = item.name || item.title || "Untitled document";
        const actions = document.createElement("span");
        actions.className = "tree-actions";
        actions.innerHTML = item.type === "folder"
          ? '<button type="button" data-new-file-in aria-label="New file in folder">+</button><button type="button" data-rename-item aria-label="Rename">↗</button><button type="button" data-delete-item aria-label="Delete">×</button>'
          : '<button type="button" data-rename-item aria-label="Rename">↗</button><button type="button" data-delete-item aria-label="Delete">×</button>';
        row.append(icon, name, actions);
        documentsGrid.append(row);
        if (item.type === "folder" && item.expanded !== false) appendTree(item.id, depth + 1);
      });
    };
    appendTree(null);
  }

  function setView(view) {
    editorView.hidden = view !== "editor";
    documentsView.hidden = view !== "documents";
    settingsView.hidden = view !== "settings";
    documentsNav.setAttribute("aria-current", String(view === "documents"));
    settingsNav.setAttribute("aria-current", String(view === "settings"));
    if (view === "documents") {
      renderDocuments();
    }
  }

  return { renderDocuments, setView, selectFolder, getSelectedFolderId };
}
