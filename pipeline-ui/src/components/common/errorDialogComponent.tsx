import { AlertCircle } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
    DialogClose,
} from "../ui/dialog";
import { useErrorStore } from "../../store/errorStore";

export default function ErrorDialog() {
    // Get the error state and action from the error store
    // action is optional and can be null if no action is provided, if null no button is shown
    const error = useErrorStore((state) => state.error);
    const action = useErrorStore((state) => state.action);
    const clearError = useErrorStore((state) => state.clearError);

    return (
        <Dialog open={!!error} onOpenChange={(open) => { if (!open) clearError(); }}>
            <DialogContent className="bg-white border border-[#e4e4e7] rounded-lg shadow-md max-w-md p-6 gap-4">
                <DialogHeader className="gap-1">
                    <DialogTitle className="flex items-center gap-2 text-sm font-semibold text-[#dc2626]">
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        {error?.title ?? "Something went wrong"}
                    </DialogTitle>
                    <DialogDescription className="text-sm text-[#52525b] pl-6">
                        {error?.message}
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    {action && (
                        <button
                            className="px-4 py-1.5 text-sm font-medium rounded-md bg-white text-[#18181b] border border-[#e4e4e7] hover:bg-[#f4f4f5] transition-colors"
                            onClick={() => { action.onAction(); clearError(); }}
                        >
                            {action.label}
                        </button>
                    )}
                    <DialogClose asChild>
                        <button
                            className="px-4 py-1.5 text-sm font-medium rounded-md bg-[#18181b] text-white hover:bg-[#27272a] transition-colors"
                            onClick={clearError}
                        >
                            Dismiss
                        </button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}