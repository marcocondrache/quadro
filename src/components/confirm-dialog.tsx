import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@ui-sdk/react/alert-dialog";

interface ConfirmDialogProps {
  question: string;
  description: string;
  /** The label of the button that agrees. */
  action: string;
  onConfirm: () => void;
  /** Runs after either answer, once the dialog is gone. */
  onClosed: () => void;
}

/** A question that is open as long as it is mounted. Load it lazily: it weighs 30 kB gzipped. */
export default function ConfirmDialog(props: ConfirmDialogProps) {
  const { question, description, action, onConfirm, onClosed } = props;

  return (
    <AlertDialog
      defaultOpen
      onOpenChange={(open, { returnValue }) => {
        if (!open && returnValue === "confirm") {
          onConfirm();
        }
      }}
      onOpenChangeComplete={(open) => {
        if (!open) {
          onClosed();
        }
      }}
    >
      <AlertDialogBackdrop />
      <AlertDialogContent className="max-w-80 rounded-xl border-0 bg-raised text-center whitespace-normal">
        <AlertDialogTitle className="text-row">{question}</AlertDialogTitle>
        <AlertDialogDescription className="text-detail text-ink/70">
          {description}
        </AlertDialogDescription>
        <div className="mt-2 grid grid-cols-2 gap-3">
          <AlertDialogClose className="h-11 bg-transparent hover:bg-ink/10">
            Annulla
          </AlertDialogClose>
          <AlertDialogClose value="confirm" data-variant="solid" className="h-11">
            {action}
          </AlertDialogClose>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
