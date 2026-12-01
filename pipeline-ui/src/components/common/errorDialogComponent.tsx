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
    const error = useErrorStore((state) => state.error);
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