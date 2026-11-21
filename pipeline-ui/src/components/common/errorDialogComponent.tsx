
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
import { useNavigate } from "react-router-dom";

interface ErrorDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title?: string;
    message: string;
    buttonText?: string;
    buttonRoute?: string;
}

export default function ErrorDialog({
    open,
    onOpenChange,
    title = "Something went wrong",
    message,
    buttonText = "Dismiss",
    buttonRoute
}: ErrorDialogProps) {
    const navigate = useNavigate();
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="bg-white border border-[#e4e4e7] rounded-lg shadow-md max-w-md p-6 gap-4">
                <DialogHeader className="gap-1">
                    <DialogTitle className="flex items-center gap-2 text-sm font-semibold text-[#dc2626]">
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        {title}
                    </DialogTitle>
                    <DialogDescription className="text-sm text-[#52525b] pl-6">
                        {message}
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <DialogClose asChild>
                        <button
                            className="px-4 py-1.5 text-sm font-medium rounded-md bg-[#18181b] text-white hover:bg-[#27272a] transition-colors"
                            onClick={() => {
                                if (buttonRoute) {
                                    navigate(buttonRoute);
                                } else {
                                    onOpenChange(false);
                                }
                            }}
                        >
                            {buttonText}
                        </button>
                    </DialogClose>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}                                                                           