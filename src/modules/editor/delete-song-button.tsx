import { Trash2Icon } from "lucide-react";

import {
  AlertDialog,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "#/components/ui/alert-dialog.tsx";
import { Button } from "#/components/ui/button.tsx";

interface DeleteSongButtonProps {
  readonly onDelete: () => void;
  readonly title: string;
}

export const DeleteSongButton = ({
  onDelete,
  title,
}: DeleteSongButtonProps) => (
  <AlertDialog
    onOpenChange={(open, { returnValue }) => {
      if (!open && returnValue === "confirm") {
        onDelete();
      }
    }}
  >
    <AlertDialogTrigger
      render={
        <Button
          aria-label="Supprimer le morceau"
          size="touch-icon"
          variant="destructive"
        />
      }
    >
      <Trash2Icon />
    </AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogTitle>Supprimer « {title} » ?</AlertDialogTitle>
      <AlertDialogDescription>
        Le morceau disparaît de cet appareil, sans retour possible.
      </AlertDialogDescription>
      <AlertDialogFooter>
        <AlertDialogClose size="touch" variant="outline">
          Annuler
        </AlertDialogClose>
        <AlertDialogClose
          data-agent-confirm={`Supprime définitivement le morceau « ${title} »`}
          size="touch"
          value="confirm"
          variant="destructive"
        >
          Supprimer
        </AlertDialogClose>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
);
