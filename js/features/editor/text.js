export function getEditorText(editor) {
  const text = editor.innerText.replace(/\r\n?/g, "\n");
  if ((!editor.textContent && !text.trim()) || editor.innerHTML === "\n") {
    return "";
  }
  return text;
}
