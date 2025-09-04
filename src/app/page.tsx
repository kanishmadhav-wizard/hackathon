
'use client';

import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      <main className="flex-1">
        <section className="w-full py-12 md:py-24 lg:py-32 xl:py-48">
          <div className="container px-4 md:px-6">
            <div className="grid gap-6 lg:grid-cols-[1fr_400px] lg:gap-12 xl:grid-cols-[1fr_600px]">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold tracking-tighter sm:text-5xl xl:text-6xl/none font-headline">
                    Welcome to Railz
                  </h1>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl">
                    An innovative and enhanced ticket booking system designed for the modern traveler. Our platform uses decentralized servers to securely manage all ticket bookings, ensuring greater transparency, security, and reliability. 
                  </p>
                  <p className="max-w-[600px] text-muted-foreground md:text-base">
                    Tickets are issued using NFT (Non-Fungible Token) technology, ensuring secure and unique ownership for every traveler. Since our system runs on a decentralized server, we believe it offers greater reliability and uptime, minimizing the chances of server downtime.
                  </p>
                   <p className="max-w-[600px] text-muted-foreground md:text-base">
                    Please note that Railz is currently in the development stage. While we strive for a smooth and secure experience, there may still be occasional bugs or issues. If you encounter any problems or notice anything unusual, please help us improve by reporting the issues to our support team.
                  </p>
                </div>
                <div className="flex flex-col gap-2 min-[400px]:flex-row">
                  <Link href="/book">
                    <Button size="lg">Book a Ticket</Button>
                  </Link>
                  <Link href="/my-tickets">
                    <Button size="lg" variant="outline">View My Tickets</Button>
                  </Link>
                </div>
              </div>
              <Image
                alt="Vande Bharat Train"
                className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full lg:order-last"
                height="540"
                src="https://images.livemint.com/img/2023/02/15/960x540/Vande_Bharat__1676446328347_1676446328597_1676446328597.jpg"
                width="960"
                data-ai-hint="vande bharat"
              />
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
