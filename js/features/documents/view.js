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

  function bindTreeEvents({
    onCreateFileInFolder,
    onDeleteItem,
    onRenameItem,
    onOpenFile,
    onToggleFolder
  }) {
    documentsGrid.addEventListener("click", (event) => {
      const target = event.target instanceof Element ? event.target : null;
      const row = target && target.closest("[data-document-id]");
      const newFileButton = target && target.closest("[data-new-file-in]");
      if (newFileButton && row) {
        event.stopPropagation();
        selectFolder(row.dataset.documentId);
        onCreateFileInFolder(row.dataset.documentId);
        return;
      }

      const deleteButton = target && target.closest("[data-delete-item]");
      if (deleteButton && row) {
        event.stopPropagation();
        const record = getDocuments().find((item) => item.id === row.dataset.documentId);
        if (!record || !window.confirm(`Delete "${record.title || "Untitled document"}"? This cannot be undone.`)) {
          return;
        }
        onDeleteItem(record.id);
        return;
      }

      const renameButton = target && target.closest("[data-rename-item]");
      if (renameButton && row) {
        event.stopPropagation();
        const record = getDocuments().find((item) => item.id === row.dataset.documentId);
        if (!record) {
          return;
        }
        const nextName = window.prompt("Rename", record.name || record.title);
        if (!nextName || !nextName.trim()) {
          return;
        }
        onRenameItem(record.id, nextName.trim());
        return;
      }

      if (!row) {
        return;
      }

      const record = getDocuments().find((item) => item.id === row.dataset.documentId);
      if (record && record.type === "file") {
        onOpenFile(record.id);
      } else if (record && record.type === "folder") {
        selectFolder(record.id);
        onToggleFolder(record.id);
        renderDocuments();
      }
    });

    documentsGrid.addEventListener("keydown", (event) => {
      if (event.key !== "Enter" && event.key !== " ") {
        return;
      }
      const target = event.target instanceof Element ? event.target : null;
      const card = target && target.closest("[data-document-id]");
      if (card && target === card) {
        event.preventDefault();
        onOpenFile(card.dataset.documentId);
      }
    });
  }

  function bindNavigation() {
    documentsNav.addEventListener("click", () => setView("documents"));
    settingsNav.addEventListener("click", () => setView("settings"));
  }

  function bindSidebarCollapse(button, onToggle) {
    button.addEventListener("click", onToggle);
  }

  function bindSidebarBackdrop(backdrop, onCollapse) {
    if (!backdrop) {
      return;
    }
    backdrop.addEventListener("click", onCollapse);
  }

  function bindSidebarTransitionEnd(sidebar, onTransitionEnd) {
    sidebar.addEventListener("transitionend", onTransitionEnd);
  }

  function mountSettingsForm(container, form) {
    container.append(form);
  }

  function bindSidebarTabs({
    documentsTab,
    settingsTab,
    sidebarDocuments,
    sidebarSettings
  }) {
    const setSidebarTab = (tab) => {
      const settingsActive = tab === "settings";
      document.querySelector(".sidebar-tabs").dataset.active = tab;
      documentsTab.classList.toggle("is-active", !settingsActive);
      settingsTab.classList.toggle("is-active", settingsActive);
      documentsTab.setAttribute("aria-selected", String(!settingsActive));
      settingsTab.setAttribute("aria-selected", String(settingsActive));
      sidebarDocuments.hidden = settingsActive;
      sidebarSettings.hidden = !settingsActive;
    };

    documentsTab.addEventListener("click", () => setSidebarTab("documents"));
    settingsTab.addEventListener("click", () => setSidebarTab("settings"));
  }

  function bindSearch() {
    if (!fileSearchInput) {
      return;
    }
    fileSearchInput.addEventListener("input", renderDocuments);
  }

  function bindNewFileCreation(button, onCreateFile) {
    button.addEventListener("click", onCreateFile);
  }

  function bindNewDocumentCreation(button, onCreateDocument) {
    button.addEventListener("click", onCreateDocument);
  }

  function bindDocumentTitleInput(input, onInput) {
    input.addEventListener("input", onInput);
  }

  function bindFolderCreation(button, onCreateFolder) {
    button.addEventListener("click", () => {
      const name = window.prompt("Folder name", "New folder");
      if (!name || !name.trim()) {
        return;
      }
      onCreateFolder(name.trim(), getSelectedFolderId());
    });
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

  return { renderDocuments, setView, selectFolder, getSelectedFolderId, bindTreeEvents, bindFolderCreation, bindSearch, bindNavigation, bindSidebarTabs, bindNewFileCreation, mountSettingsForm, bindSidebarCollapse, bindSidebarBackdrop, bindSidebarTransitionEnd, bindNewDocumentCreation, bindDocumentTitleInput };
}
