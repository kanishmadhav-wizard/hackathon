
"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/hooks/use-auth";

import type { Ticket } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Ticket as TicketIcon } from "lucide-react";

const passengerDetailsSchema = z.object({
  name: z.string().min(2, { message: "Name must be at least 2 characters." }),
  aadhaar: z.string().regex(/^\d{12}$/, { message: "Must be a valid 12-digit Aadhaar number." }),
  seatPreference: z.string().optional(),
  insurance: z.boolean().default(false),
  autoUpgradation: z.boolean().default(false),
});

export type PassengerDetailsFormValues = z.infer<typeof passengerDetailsSchema>;

interface PassengerDetailsDialogProps {
  ticket: Ticket;
  onConfirm: (details: PassengerDetailsFormValues) => void;
  isMarketplace: boolean;
}

export function PassengerDetailsDialog({ ticket, onConfirm, isMarketplace }: PassengerDetailsDialogProps) {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();

  const form = useForm<PassengerDetailsFormValues>({
    resolver: zodResolver(passengerDetailsSchema),
    defaultValues: {
      name: user?.name || "",
      aadhaar: "",
      seatPreference: "any",
      insurance: false,
      autoUpgradation: false,
    },
  });

  useEffect(() => {
    if (user) {
        form.setValue("name", user.name);
    }
  }, [user, form]);


  const onSubmit = (values: PassengerDetailsFormValues) => {
    onConfirm(values);
    setOpen(false);
  };

  const buttonText = isMarketplace ? "Buy Now" : "Purchase Ticket";
  const buttonIcon = <TicketIcon className="mr-2" />;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="w-full">
            {buttonIcon} {buttonText}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-headline">Passenger Details</DialogTitle>
          <DialogDescription>
            Please provide the following details to complete your booking.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter passenger's full name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="aadhaar"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Aadhaar Number</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter 12-digit Aadhaar number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {!isMarketplace && (
                <FormField
                    control={form.control}
                    name="seatPreference"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Seat Preference</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a preference" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                <SelectItem value="any">No Preference</SelectItem>
                                <SelectItem value="window">Window</SelectItem>
                                <SelectItem value="aisle">Aisle</SelectItem>
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            )}

            <FormField
              control={form.control}
              name="insurance"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                  <div className="space-y-0.5">
                    <FormLabel>Travel Insurance</FormLabel>
                    <FormMessage />
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
             <FormField
              control={form.control}
              name="autoUpgradation"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                  <div className="space-y-0.5">
                    <FormLabel>Consider for Auto-upgradation</FormLabel>
                    <FormMessage />
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <DialogFooter>
                <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Cancel</Button>
                <Button type="submit">Confirm and Proceed</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
