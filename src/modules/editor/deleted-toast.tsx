import { useEffect } from "react";

import {
  createToaster,
  Toast,
  ToastAction,
  ToastRegion,
  ToastTitle,
} from "#/components/ui/toast.tsx";

const toaster = createToaster();

export interface Deleted {
  readonly text: string;
}

interface DeletedToastProps {
  /** Undefined once something else changed: `onUndo` would undo that instead. */
  readonly deleted: Deleted | undefined;
  readonly onUndo: (() => void) | undefined;
}

/** Offers the deleted note back for a while. */
export const DeletedToast = ({ deleted, onUndo }: DeletedToastProps) => {
  useEffect(() => {
    if (deleted !== undefined) {
      toaster(deleted.text);
    }

    return () => {
      toaster.dismiss();
    };
  }, [deleted]);

  return (
    <ToastRegion toaster={toaster}>
      {() => (
        <Toast>
          <ToastTitle />
          <ToastAction onAction={onUndo}>Annuler</ToastAction>
        </Toast>
      )}
    </ToastRegion>
  );
};
