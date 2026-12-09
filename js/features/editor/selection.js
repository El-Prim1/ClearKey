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
