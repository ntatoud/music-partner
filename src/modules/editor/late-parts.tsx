import { Result } from "better-result";
import { lazy } from "react";
import type { ComponentType, FunctionComponent } from "react";

const Missing = () => (
  <p className="text-destructive col-span-2" role="alert">
    Cette partie n’est pas arrivée. Vérifie ta connexion, puis recharge la page.
  </p>
);

const Nothing = () => null;

const late = <Props extends object>(
  load: () => Promise<ComponentType<Props>>,
  missing: FunctionComponent = Missing
) =>
  lazy<ComponentType<Props>>(async () => {
    const loaded = await Result.tryPromise(load);

    return { default: loaded.isOk() ? loaded.value : missing };
  });

const loadDeletedToast = async () => {
  const { DeletedToast } = await import("#/modules/editor/deleted-toast.tsx");

  return DeletedToast;
};

const loadDeleteSongButton = async () => {
  const { DeleteSongButton } =
    await import("#/modules/editor/delete-song-button.tsx");

  return DeleteSongButton;
};

const loadFileImport = async () => {
  const { FileImport } = await import("#/modules/editor/file-import.tsx");

  return FileImport;
};

/** Rarely needed at once, and as heavy as the rest of the editor. */
export const DeletedToast = late(loadDeletedToast, Nothing);
export const DeleteSongButton = late(loadDeleteSongButton);
export const FileImport = late(loadFileImport);

/** Fetches them all, so that they are there when a finger asks for one. */
export const loadLateParts = async () => {
  await Promise.allSettled([
    loadDeletedToast(),
    loadDeleteSongButton(),
    loadFileImport(),
  ]);
};
