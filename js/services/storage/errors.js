import { setStatus } from "../../ui/status.js";

export function reportStorageError(action, error, statusElements, alreadyLogged) {
  setStatus(statusElements, "Local save unavailable");
  if (!alreadyLogged) {
    console.error(`ClearKey could not ${action} the document in local storage.`, error);
  }
  return true;
}
