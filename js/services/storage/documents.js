export function createDocumentsIndexStorage({
  documentsStorageKey,
  activeDocumentStorageKey,
  getDocuments,
  setDocuments,
  getActiveDocumentId,
  setActiveDocumentId,
  getWordTotal,
  showToast
}) {
  function getDocumentRecord(documentId) {
    return getDocuments().find((item) => item.id === documentId) || null;
  }

  function createActiveDocumentId() {
    const activeDocumentId = `doc-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setActiveDocumentId(activeDocumentId);
    return activeDocumentId;
  }

  function activateDocument(documentId) {
    const record = getDocumentRecord(documentId);
    if (!record || record.type !== "file") {
      return null;
    }
    setActiveDocumentId(record.id);
    return record;
  }

  function clearInvalidActiveDocumentId() {
    const activeDocumentId = getActiveDocumentId();
    const activeRecord = activeDocumentId ? getDocumentRecord(activeDocumentId) : null;
    if (activeDocumentId && (!activeRecord || activeRecord.type !== "file")) {
      setActiveDocumentId(null);
      return true;
    }
    return false;
  }

  function saveDocumentIndex() {
    try {
      const documents = getDocuments();
      const activeDocumentId = getActiveDocumentId();
      localStorage.setItem(documentsStorageKey, JSON.stringify(documents));
      if (activeDocumentId) {
        localStorage.setItem(activeDocumentStorageKey, activeDocumentId);
      } else {
        localStorage.removeItem(activeDocumentStorageKey);
      }
      return true;
    } catch (error) {
      console.error("ClearKey could not save the documents list.", error);
      showToast("Documents could not be saved in this browser.", "error");
      return false;
    }
  }

  function loadDocuments() {
    try {
      const savedDocuments = localStorage.getItem(documentsStorageKey);
      if (savedDocuments !== null) {
        const parsedDocuments = JSON.parse(savedDocuments);
        if (!Array.isArray(parsedDocuments)) {
          throw new Error("Saved documents have an invalid format.");
        }
        setDocuments(parsedDocuments.filter((item) => (
          item
          && typeof item.id === "string"
          && typeof item.updatedAt === "string"
          && (typeof item.name === "string" || typeof item.title === "string")
        )).map((item) => ({
          id: item.id,
          type: item.type === "folder" ? "folder" : "file",
          name: item.name || item.title || "Untitled document",
          parentId: typeof item.parentId === "string" ? item.parentId : null,
          content: typeof item.content === "string" ? item.content : "",
          updatedAt: item.updatedAt,
          wordCount: Number.isFinite(item.wordCount) ? item.wordCount : getWordTotal(item.content || "")
        })));
      }
      setActiveDocumentId(localStorage.getItem(activeDocumentStorageKey));
    } catch (error) {
      console.error("ClearKey could not load documents from local storage.", error);
      showToast("Saved documents could not be loaded from this browser.", "error");
      setDocuments([]);
      setActiveDocumentId(null);
    }
  }

  function updateActiveDocumentRecord(text, title, selectedFolderId) {
    let activeDocumentId = getActiveDocumentId();
    if (!activeDocumentId) {
      if (!text.trim()) {
        return;
      }
      activeDocumentId = createActiveDocumentId();
    }

    const now = new Date().toISOString();
    const documents = getDocuments();
    const existing = getDocumentRecord(activeDocumentId);
    if (existing) {
      const changed = existing.name !== title || existing.content !== text;
      existing.type = "file";
      existing.name = title;
      existing.title = title;
      existing.content = text;
      if (changed) {
        existing.updatedAt = now;
      }
      existing.wordCount = getWordTotal(text);
    } else {
      documents.unshift({
        id: activeDocumentId,
        type: "file",
        name: title,
        parentId: selectedFolderId,
        title,
        content: text,
        updatedAt: now,
        wordCount: getWordTotal(text)
      });
    }
    saveDocumentIndex();
  }

  function createFolderRecord(name, parentId) {
    getDocuments().unshift({
      id: `folder-${Date.now()}`,
      type: "folder",
      name,
      parentId,
      updatedAt: new Date().toISOString(),
      expanded: true
    });
    saveDocumentIndex();
  }

  function renameDocumentRecord(documentId, name) {
    const record = getDocumentRecord(documentId);
    if (!record) {
      return false;
    }
    record.name = name;
    record.title = record.type === "file" ? name : record.title;
    saveDocumentIndex();
    return true;
  }

  function deleteDocumentRecord(documentId) {
    const documents = getDocuments();
    if (!getDocumentRecord(documentId)) {
      return false;
    }
    setDocuments(documents.filter((item) => item.id !== documentId));
    if (getActiveDocumentId() === documentId) {
      setActiveDocumentId(null);
    }
    saveDocumentIndex();
    return true;
  }

  function toggleFolderExpanded(folderId) {
    const record = getDocumentRecord(folderId);
    if (!record || record.type !== "folder") {
      return false;
    }
    record.expanded = record.expanded === false;
    saveDocumentIndex();
    return true;
  }

  return {
    getDocumentRecord,
    activateDocument,
    createActiveDocumentId,
    clearInvalidActiveDocumentId,
    saveDocumentIndex,
    loadDocuments,
    updateActiveDocumentRecord,
    createFolderRecord,
    renameDocumentRecord,
    deleteDocumentRecord,
    toggleFolderExpanded
  };
}
