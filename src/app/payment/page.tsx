
"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import {
  CreditCard,
  Train,
  ArrowRight,
  Loader2,
  CheckCircle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Ticket } from "@/types";
import { mockTickets } from "@/lib/data";
import { useAuth } from "@/hooks/use-auth";

function PaymentGateway() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();

  const from = searchParams.get("from") || "N/A";
  const to = searchParams.get("to") || "N/A";
  const price = searchParams.get("price") || "0.00";
  const train = searchParams.get("train") || "N/A";
  const departureTime = searchParams.get("departureTime");
  const arrivalTime = searchParams.get("arrivalTime");
  const seat = searchParams.get("seat");
  const ticketId = searchParams.get("ticketId");

  const [isLoading, setIsLoading] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);

  useEffect(() => {
    if (!isAuthLoading && !isAuthenticated) {
        router.push('/login');
    }
  }, [isAuthLoading, isAuthenticated, router]);

  const handlePayment = () => {
    if (!user) {
        toast({
            variant: 'destructive',
            title: 'Not Logged In',
            description: 'You must be logged in to make a purchase.',
        });
        return;
    }

    setIsLoading(true);
    setTimeout(() => {
      // Save to localStorage
      try {
        const purchasedTickets: Ticket[] = JSON.parse(localStorage.getItem('purchasedTickets') || '[]').map(t => ({...t, departureTime: new Date(t.departureTime), arrivalTime: new Date(t.arrivalTime)}));
        
        if (ticketId) { // This is a resale purchase
          const allTicketsMap = new Map<string, Ticket>();
          mockTickets.forEach(t => allTicketsMap.set(t.id, t));
          purchasedTickets.forEach(t => allTicketsMap.set(t.id, t));
          
          const ticketToUpdate = allTicketsMap.get(ticketId);

          if (ticketToUpdate) {
            ticketToUpdate.userId = user.id;
            ticketToUpdate.isListed = false;
            delete ticketToUpdate.resalePrice;
            ticketToUpdate.purchaseDate = new Date();
            
            // Now update the ticket in the correct place
            const mockTicketIndex = mockTickets.findIndex(t => t.id === ticketId);
            const purchasedTicketIndex = purchasedTickets.findIndex(t => t.id === ticketId);

            if (purchasedTicketIndex > -1) {
              purchasedTickets[purchasedTicketIndex] = ticketToUpdate;
            } else if (mockTicketIndex > -1) {
              // If the ticket was from the original mock data, add it to purchasedTickets for the new user
               mockTickets.splice(mockTicketIndex, 1); // remove from original owner in mock data
               purchasedTickets.push(ticketToUpdate);
            }
             localStorage.setItem('purchasedTickets', JSON.stringify(purchasedTickets));
          }

        } else { // This is a new ticket purchase
            const newTicket: Ticket = {
              id: `tkt_${new Date().getTime()}`,
              userId: user.id,
              trainName: train.split(" #")[0],
              trainNumber: train.split(" #")[1],
              from,
              to,
              departureTime: departureTime ? new Date(departureTime) : new Date(),
              arrivalTime: arrivalTime ? new Date(arrivalTime) : new Date(),
              seat: seat || `C${Math.floor(Math.random() * 10) + 1}-${Math.floor(Math.random() * 50) + 1}`,
              originalPrice: parseFloat(price),
              purchaseDate: new Date(),
              isListed: false,
              qrData: JSON.stringify({ ticketId: `tkt_${new Date().getTime()}`, userId: user.id, validity: "VALID" }),
            };
            const existingTickets: Ticket[] = JSON.parse(localStorage.getItem('purchasedTickets') || '[]');
            localStorage.setItem('purchasedTickets', JSON.stringify([...existingTickets, newTicket]));
        }

      } catch (error) {
        console.error("Could not save ticket to local storage", error);
      }

      setIsLoading(false);
      setPaymentSuccess(true);
      toast({
        title: "Payment Successful!",
        description: "Your ticket has been confirmed. Redirecting...",
      });
      setTimeout(() => {
        router.push("/");
      }, 2000);
    }, 2000);
  };

  const btcAddress = "bc1qar0srrr7xfkvy5l643lydnw9re59gtzzwf5mdq";
  const btcQrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=bitcoin:${btcAddress}?amount=${(
    parseFloat(price) / 3000000
  ).toFixed(6)}`;

  if (isAuthLoading || !isAuthenticated) {
    return null;
  }

  if (paymentSuccess) {
    return (
      <div className="container mx-auto px-4 py-8 flex items-center justify-center min-h-[60vh]">
        <Card className="w-full max-w-md text-center p-8">
          <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold font-headline mb-2">
            Payment Received!
          </h2>
          <p className="text-muted-foreground">
            Your ticket is confirmed. You will be redirected to your tickets
            page shortly.
          </p>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline mb-6">
          Complete Your Payment
        </h1>
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <Card>
              <CardHeader>
                <CardTitle>Order Summary</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Route</span>
                  <div className="font-medium flex items-center gap-2">
                    <span>{from}</span> <ArrowRight className="w-4 h-4" />{" "}
                    <span>{to}</span>
                  </div>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Train</span>
                  <span className="font-medium">{train}</span>
                </div>
                 <div className="flex justify-between">
                  <span className="text-muted-foreground">Seat</span>
                  <span className="font-medium">{seat}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-xl font-bold">
                  <span>Total</span>
                  <span>₹{price}</span>
                </div>
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Payment Method</CardTitle>
              <CardDescription>
                Select how you'd like to pay.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="card" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="card">Card</TabsTrigger>
                  <TabsTrigger value="upi">UPI</TabsTrigger>
                  <TabsTrigger value="btc">BTC</TabsTrigger>
                </TabsList>
                <TabsContent value="card" className="pt-4">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="card-number">Card Number</Label>
                      <Input
                        id="card-number"
                        placeholder="0000 0000 0000 0000"
                        disabled={isLoading}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="expiry">Expiry</Label>
                        <Input id="expiry" placeholder="MM/YY" disabled={isLoading} />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="cvc">CVC</Label>
                        <Input id="cvc" placeholder="123" disabled={isLoading} />
                      </div>
                    </div>
                  </div>
                </TabsContent>
                <TabsContent value="upi" className="pt-4">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="upi-id">UPI ID</Label>
                      <Input
                        id="upi-id"
                        placeholder="yourname@bank"
                        disabled={isLoading}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      You will receive a payment request on your UPI app.
                    </p>
                  </div>
                </TabsContent>
                <TabsContent value="btc" className="pt-4 text-center">
                  <div className="flex flex-col items-center space-y-2">
                    <Image
                      src={btcQrUrl}
                      width={150}
                      height={150}
                      alt="BTC QR Code"
                      className="rounded-lg"
                      data-ai-hint="qr code"
                    />
                    <p className="text-xs text-muted-foreground break-all">
                      {btcAddress}
                    </p>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
            <CardFooter>
              <Button
                className="w-full"
                onClick={handlePayment}
                disabled={isLoading}
              >
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <CreditCard className="mr-2" />
                )}
                Pay ₹{price}
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <PaymentGateway />
    </Suspense>
  )
}

    