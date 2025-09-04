
"use client";

import type { Ticket } from "@/types";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, QrCode, Tag, TrainFront, Users, XCircle } from "lucide-react";
import { format } from "date-fns";
import { QrCodeDialog } from "./qr-code-dialog";
import { ResaleTicketDialog } from "./resale-ticket-dialog";
import { CancelTicketDialog } from "./cancel-ticket-dialog";

interface MyTicketCardProps {
  ticket: Ticket;
}

export function MyTicketCard({ ticket }: MyTicketCardProps) {
  return (
    <Card className="flex flex-col">
      <CardHeader>
        <div className="flex justify-between items-start">
            <div>
                <CardTitle className="font-headline text-xl">{ticket.from} to {ticket.to}</CardTitle>
                <CardDescription className="font-mono text-xs">{ticket.trainName} #{ticket.trainNumber}</CardDescription>
            </div>
            {ticket.isListed ? (
                <Badge variant="secondary">Listed</Badge>
            ) : (
                <Badge variant="outline">Active</Badge>
            )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 space-y-4 text-sm">
        <div className="flex items-center">
            <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
            <span className="font-medium">{format(ticket.departureTime, 'EEE, MMM d, yyyy')}</span>
        </div>
        <div className="flex items-center">
            <Clock className="mr-2 h-4 w-4 text-muted-foreground" />
            <span>{format(ticket.departureTime, 'h:mm a')} - {format(ticket.arrivalTime, 'h:mm a')}</span>
        </div>
        <div className="flex items-center">
            <TrainFront className="mr-2 h-4 w-4 text-muted-foreground" />
            <span>Seat: <span className="font-semibold text-primary">{ticket.seat}</span></span>
        </div>
        <div className="flex items-center">
            <span className="mr-1 text-muted-foreground">₹</span>
            <span>Original Price: {ticket.originalPrice.toFixed(2)}</span>
        </div>
        {ticket.isListed && ticket.resalePrice && (
            <div className="flex items-center text-accent-foreground">
                <Tag className="mr-2 h-4 w-4 text-accent" />
                <span>Listed for: <span className="font-semibold">₹{ticket.resalePrice.toFixed(2)}</span></span>
            </div>
        )}
      </CardContent>
      <CardFooter className="flex flex-col gap-2">
        <div className="flex w-full gap-2">
          <QrCodeDialog ticket={ticket}>
              <Button variant="outline" className="w-full">
                  <QrCode className="mr-2"/> View QR
              </Button>
          </QrCodeDialog>

          <ResaleTicketDialog ticket={ticket}>
              <Button className="w-full" disabled={ticket.isListed}>
                  <Users className="mr-2"/> Resell
              </Button>
          </ResaleTicketDialog>
        </div>
         <CancelTicketDialog ticketId={ticket.id} originalPrice={ticket.originalPrice}>
            <Button variant="destructive" className="w-full" disabled={ticket.isListed}>
                <XCircle className="mr-2"/> Cancel Ticket
            </Button>
        </CancelTicketDialog>
      </CardFooter>
    </Card>
  );
}
