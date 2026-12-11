export function reportStorageError(action, error, alreadyLogged, setStatus) {
  setStatus("Local save unavailable");
  if (!alreadyLogged) {
    console.error(`ClearKey could not ${action} the document in local storage.`, error);
  }
  return true;
}
