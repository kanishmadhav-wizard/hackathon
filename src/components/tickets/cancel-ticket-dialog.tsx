
"use client";

import type { ReactNode } from "react";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cancelTicket } from "@/lib/actions";
import { mockTickets } from "@/lib/data";
import { Ticket } from "@/types";
import { Loader2 } from "lucide-react";

interface CancelTicketDialogProps {
  ticketId: string;
  originalPrice: number;
  children: ReactNode;
}

export function CancelTicketDialog({ ticketId, originalPrice, children }: CancelTicketDialogProps) {
  const [isCanceling, setIsCanceling] = useState(false);
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const refundAmount = (originalPrice * 0.57).toFixed(2);

  const handleCancel = async () => {
    setIsCanceling(true);

    const result = await cancelTicket(ticketId);

    if (result.success) {
      // Client-side state update
      // Remove from localStorage
      let purchasedTickets: Ticket[] = JSON.parse(localStorage.getItem('purchasedTickets') || '[]');
      purchasedTickets = purchasedTickets.filter(t => t.id !== ticketId);
      localStorage.setItem('purchasedTickets', JSON.stringify(purchasedTickets));
      
      // Remove from mock data array (for tickets that weren't purchased in session)
      const mockTicketIndex = mockTickets.findIndex(t => t.id === ticketId);
      if (mockTicketIndex > -1) {
        mockTickets.splice(mockTicketIndex, 1);
      }

      toast({
        title: "Ticket Canceled",
        description: `Your ticket has been canceled. A refund of ₹${refundAmount} will be processed.`,
      });
      
      setOpen(false);
      // Reload to reflect the change on the My Tickets page.
      window.location.reload();
    } else {
      toast({
        variant: "destructive",
        title: "Cancellation Failed",
        description: result.message || "There was an error canceling your ticket.",
      });
    }

    setIsCanceling(false);
  };

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild onClick={(e) => {
          // Prevent dialog from opening if button is disabled
          if (e.currentTarget.attributes.getNamedItem('disabled')) {
            e.preventDefault();
          }
      }}>{children}</AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you sure you want to cancel this ticket?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. You will be refunded 57% of the original ticket fare.
            <br /><br />
            Original Price: <strong>₹{originalPrice.toFixed(2)}</strong>
            <br />
            Refund Amount: <strong>₹{refundAmount}</strong>
            <br /><br />
            The refund will be processed to your original payment method within 4 business days.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Back</AlertDialogCancel>
          <AlertDialogAction onClick={handleCancel} disabled={isCanceling} className="bg-destructive hover:bg-destructive/90">
             {isCanceling && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Confirm Cancellation
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
