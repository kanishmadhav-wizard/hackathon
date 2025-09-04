"use client";

import type { ReactNode } from "react";
import Image from "next/image";
import { format } from "date-fns";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import type { Ticket } from "@/types";

interface QrCodeDialogProps {
  ticket: Ticket;
  children: ReactNode;
}

export function QrCodeDialog({ ticket, children }: QrCodeDialogProps) {
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(ticket.qrData)}`;

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-headline">Ticket QR Code</DialogTitle>
        </DialogHeader>
        <div className="flex flex-col items-center justify-center space-y-4 pt-4">
          <div className="p-4 bg-white rounded-lg border">
            <Image
              src={qrCodeUrl}
              alt={`QR Code for ticket ${ticket.id}`}
              width={256}
              height={256}
              data-ai-hint="qr code"
            />
          </div>
          <div className="text-center text-sm">
            <p className="font-semibold">{ticket.from} &rarr; {ticket.to}</p>
            <p className="text-muted-foreground">{format(ticket.departureTime, 'PPpp')}</p>
            <p className="text-muted-foreground">Seat: {ticket.seat}</p>
            <p className="font-mono text-xs text-muted-foreground mt-2 break-all">{ticket.qrData}</p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
