"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useRouter } from "next/navigation";

export function SubmissionReviewActions({ submissionId, currentStatus }: { submissionId: string, currentStatus: string }) {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [comment, setComment] = useState("");
    const [open, setOpen] = useState(false);

    async function updateStatus(status: string, message?: string) {
        setLoading(true);
        try {
            const res = await fetch(`/api/submissions/${submissionId}`, {
                method: "PATCH",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ status, message }),
            });
            if (!res.ok) throw new Error("Failed");
            router.refresh();
            setOpen(false);
        } catch (err) {
            alert("Error updating status");
        } finally {
            setLoading(false);
        }
    }

    if (currentStatus === "APPROVED") {
        return <Button disabled variant="outline" className="text-green-600 border-green-200 bg-green-50">Approved</Button>;
    }

    return (
        <div className="flex gap-2">
            <Button
                className="bg-green-600 hover:bg-green-700"
                onClick={() => updateStatus("APPROVED")}
                disabled={loading || currentStatus === "REQUEST_CHANGES"}
                title={currentStatus === "REQUEST_CHANGES" ? "Waiting for updates from Representative" : "Approve Submission"}
            >
                Approve
            </Button>

            <Dialog open={open} onOpenChange={setOpen}>
                <DialogTrigger asChild>
                    <Button variant="destructive">Request Changes</Button>
                </DialogTrigger>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Request Changes / Reject</DialogTitle>
                    </DialogHeader>
                    <div className="py-4">
                        <Textarea
                            placeholder="Please explain what needs to be fixed..."
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                        />
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                        <Button
                            variant="destructive"
                            onClick={() => updateStatus("REQUEST_CHANGES", comment)}
                            disabled={!comment || loading}
                        >
                            Send Feedback
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
