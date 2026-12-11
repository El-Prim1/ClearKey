export function setCaretAtTextOffset(editor, offset) {
  editor.focus();
  const selection = window.getSelection();
  if (!selection) {
    return;
  }

  let consumed = 0;
  let targetNode = null;
  let targetOffset = 0;

  function findPosition(node) {
    if (node.nodeType === Node.TEXT_NODE) {
      const length = node.nodeValue.length;
      if (offset <= consumed + length) {
        targetNode = node;
        targetOffset = Math.max(0, offset - consumed);
        return true;
      }
      consumed += length;
      return false;
    }

    if (node.nodeType === Node.ELEMENT_NODE && node.tagName === "BR") {
      const parent = node.parentNode;
      const index = Array.prototype.indexOf.call(parent.childNodes, node);
      if (offset === consumed) {
        targetNode = parent;
        targetOffset = index;
        return true;
      }
      consumed += 1;
      if (offset === consumed) {
        targetNode = parent;
        targetOffset = index + 1;
        return true;
      }
      return false;
    }

    for (const child of node.childNodes) {
      if (findPosition(child)) {
        return true;
      }
    }
    return false;
  }

  findPosition(editor);
  const range = document.createRange();
  if (targetNode) {
    range.setStart(targetNode, targetOffset);
  } else {
    range.selectNodeContents(editor);
    range.collapse(false);
  }
  range.collapse(true);
  selection.removeAllRanges();
  selection.addRange(range);
}


export function insertPlainTextAtSelection(editor, text) {
  if (!text) {
    return null;
  }

  const selection = window.getSelection();
  const range = document.createRange();

  if (
    selection
    && selection.rangeCount > 0
    && editor.contains(selection.getRangeAt(0).commonAncestorContainer)
  ) {
    range.setStart(selection.getRangeAt(0).startContainer, selection.getRangeAt(0).startOffset);
    range.setEnd(selection.getRangeAt(0).endContainer, selection.getRangeAt(0).endOffset);
  } else {
    range.selectNodeContents(editor);
    range.collapse(false);
  }

  range.deleteContents();

  const fragment = document.createDocumentFragment();
  const lines = text.replace(/\\r\\n?/g, "\\n").split("\\n");
  let lastInsertedNode = null;

  lines.forEach((line, index) => {
    if (index > 0) {
      lastInsertedNode = document.createElement("br");
      fragment.append(lastInsertedNode);
    }
    if (line) {
      lastInsertedNode = document.createTextNode(line);
      fragment.append(lastInsertedNode);
    }
  });

  if (!lastInsertedNode) {
    return false;
  }

  range.insertNode(fragment);
  range.setStartAfter(lastInsertedNode);
  range.collapse(true);
  selection.removeAllRanges();
  selection.addRange(range);
  editor.dispatchEvent(new Event("input", { bubbles: true }));
  return true;
}
