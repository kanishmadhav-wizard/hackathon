
"use client";

import { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { mockTickets } from "@/lib/data";
import { Ticket } from "@/types";
import { format } from "date-fns";
import { ArrowRight, Ticket as TicketIcon, TrainFront, Tag } from "lucide-react";
import { useRouter } from "next/navigation";
import { PassengerDetailsDialog, PassengerDetailsFormValues } from "@/components/tickets/passenger-details-dialog";

export default function MarketplacePage() {
  const { toast } = useToast();
  const router = useRouter();
  const [listedTickets, setListedTickets] = useState<Ticket[]>([]);

  useEffect(() => {
    // Combine base mock tickets with any user-purchased tickets from localStorage
    const purchasedTickets: Ticket[] = JSON.parse(localStorage.getItem('purchasedTickets') || '[]').map((ticket: any) => ({
      ...ticket,
      departureTime: new Date(ticket.departureTime),
      arrivalTime: new Date(ticket.arrivalTime),
      purchaseDate: new Date(ticket.purchaseDate),
    }));

    // Create a combined list, giving precedence to updated tickets from local storage
    const allTicketsMap = new Map<string, Ticket>();
    mockTickets.forEach(t => allTicketsMap.set(t.id, t));
    purchasedTickets.forEach(t => allTicketsMap.set(t.id, t));
    
    const allTickets = Array.from(allTicketsMap.values());

    // Filter for tickets that are listed for resale
    const ticketsForSale = allTickets.filter((ticket) => ticket.isListed);
    setListedTickets(ticketsForSale);
  }, []);

  const handlePurchase = (ticket: Ticket, passengerDetails: PassengerDetailsFormValues) => {
    console.log("Passenger Details:", passengerDetails);
    const params = new URLSearchParams();
    params.set('ticketId', ticket.id); // Pass ticket ID for resale
    params.set('from', ticket.from);
    params.set('to', ticket.to);
    params.set('price', (ticket.resalePrice ?? ticket.originalPrice).toFixed(2));
    params.set('train', `${ticket.trainName} #${ticket.trainNumber}`);
    params.set('departureTime', ticket.departureTime.toISOString());
    params.set('arrivalTime', ticket.arrivalTime.toISOString());
    params.set('seat', ticket.seat);
    router.push(`/payment?${params.toString()}`);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
          Ticket Marketplace
        </h1>
        <p className="text-muted-foreground mt-2">
          Browse tickets listed for resale by other users.
        </p>
      </div>

      {listedTickets.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {listedTickets.map((ticket) => (
            <Card key={ticket.id} className="flex flex-col">
              <CardHeader>
                <CardTitle className="font-headline text-xl flex items-center justify-between">
                  <span>{ticket.from}</span>
                  <ArrowRight className="w-5 h-5 mx-2 text-muted-foreground" />
                  <span>{ticket.to}</span>
                </CardTitle>
                <CardDescription className="font-mono text-xs">
                  {ticket.trainName} #{ticket.trainNumber}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex-1 space-y-3 text-sm">
                <div className="flex items-center">
                  <TrainFront className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span>{ticket.departureTime ? format(new Date(ticket.departureTime), "PPp") : "N/A"}</span>
                </div>
                 <div className="flex items-center">
                  <Tag className="mr-2 h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Original Price: ₹{ticket.originalPrice.toFixed(2)}</span>
                </div>
                <div className="flex items-center text-lg">
                  <span className="font-semibold text-primary">
                    Resale Price: ₹{ticket.resalePrice?.toFixed(2)}
                  </span>
                </div>
              </CardContent>
              <CardFooter>
                 <PassengerDetailsDialog 
                    ticket={ticket} 
                    onConfirm={(details) => handlePurchase(ticket, details)}
                    isMarketplace={true}
                  />
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="flex flex-col items-center justify-center text-center py-20 border-2 border-dashed border-muted rounded-lg">
            <CardHeader>
                <div className="mx-auto bg-primary/10 p-3 rounded-full">
                    <TicketIcon className="w-10 h-10 text-primary" />
                </div>
                <CardTitle className="mt-4 font-headline">No Tickets Available</CardTitle>
            </CardHeader>
            <CardContent>
                <p className="text-muted-foreground">
                There are currently no tickets listed for resale in the marketplace.
                </p>
            </CardContent>
        </Card>
      )}
    </div>
  );
}
