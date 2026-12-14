import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogClose,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@ui-sdk/react/alert-dialog";
import { t } from "@/lib/i18n";

interface ConfirmDialogProps {
  question: string;
  description: string;
  /** The label of the button that agrees. */
  action: string;
  onConfirm: () => void;
  /** Runs after either answer, once the dialog is gone. */
  onClosed: () => void;
}

const actionClass =
  "h-14 rounded-none border-0 bg-transparent text-detail -outline-offset-2 transition-[background-color] duration-150 hover:bg-ink/5 active:scale-none active:bg-ink/10 active:duration-0";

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
      <AlertDialogContent className="max-w-75 gap-0 rounded-md border-0 bg-elevated p-0 text-center whitespace-normal">
        <div className="flex flex-col gap-2 px-6 pt-7 pb-6">
          <AlertDialogTitle className="text-[1.0625rem]/6 font-semibold">
            {question}
          </AlertDialogTitle>
          <AlertDialogDescription className="m-0 text-sm text-ink/70">
            {description}
          </AlertDialogDescription>
        </div>
        <div className="grid grid-cols-2 border-t border-canvas">
          <AlertDialogClose className={actionClass}>
            {t({ en: "Cancel", it: "Annulla" })}
          </AlertDialogClose>
          <AlertDialogClose
            value="confirm"
            className={`${actionClass} border-s border-canvas font-semibold`}
          >
            {action}
          </AlertDialogClose>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
