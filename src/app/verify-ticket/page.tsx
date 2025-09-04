
"use client";

import { useEffect, useRef, useState } from "react";
import { Html5QrcodeScanner, Html5Qrcode } from "html5-qrcode";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Camera,
  CheckCircle,
  Loader2,
  ScanLine,
  XCircle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { mockTickets } from "@/lib/data";
import { Ticket } from "@/types";
import { format } from "date-fns";

type ScanResult =
  | {
      status: "success";
      message: string;
      ticket: Ticket;
    }
  | {
      status: "error";
      message: string;
      ticket?: null;
    }
  | {
      status: "idle";
      message?: null;
      ticket?: null;
    };

export default function VerifyTicketPage() {
  const scannerRegionId = "qr-scanner-region";
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult>({ status: "idle" });
  const [hasPermission, setHasPermission] = useState(false);
  const { toast } = useToast();

  const startScan = async () => {
    setScanResult({ status: "idle" });
    setIsScanning(true);

    try {
      const devices = await Html5Qrcode.getCameras();
      if (devices && devices.length) {
        const cameraId = devices[0].id;
        scannerRef.current = new Html5Qrcode(scannerRegionId);
        await scannerRef.current.start(
          cameraId,
          {
            fps: 10,
            qrbox: { width: 250, height: 250 },
          },
          (decodedText) => {
            handleScanSuccess(decodedText);
            stopScan();
          },
          (errorMessage) => {
            // Ignore parse errors, they happen constantly.
          }
        );
        setHasPermission(true);
      } else {
        throw new Error("No cameras found.");
      }
    } catch (err: any) {
      console.error("Error starting scanner:", err);
      setHasPermission(false);
      setIsScanning(false);
      toast({
        variant: "destructive",
        title: "Scanner Error",
        description:
          err.name === "NotAllowedError"
            ? "Camera permission denied. Please allow camera access in your browser settings."
            : "Could not start the camera. Please ensure it's not being used by another application.",
      });
    }
  };

  const stopScan = () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      scannerRef.current
        .stop()
        .then(() => {
          setIsScanning(false);
          console.log("QR scanner stopped.");
        })
        .catch((err) => {
          console.error("Error stopping scanner:", err);
          setIsScanning(false);
        });
    } else {
      setIsScanning(false);
    }
  };

  const handleScanSuccess = (decodedText: string) => {
    console.log(`Scanned QR Code: ${decodedText}`);
    try {
      const parsedData = JSON.parse(decodedText);
      // In a real app, you'd fetch ticket details from your backend/Firestore
      // For this MVP, we'll find it in the mock data
      const foundTicket = mockTickets.find(
        (t) => t.id === parsedData.ticketId && t.qrData === decodedText
      );

      if (foundTicket && parsedData.validity === "VALID") {
        setScanResult({
          status: "success",
          message: "Ticket is authentic and valid for travel.",
          ticket: foundTicket,
        });
      } else {
        setScanResult({
          status: "error",
          message: "Invalid or forged ticket. Do not allow travel.",
        });
      }
    } catch (error) {
      setScanResult({
        status: "error",
        message: "Could not read QR code. It may be malformed or not a valid ticket.",
      });
    }
  };

  // Cleanup on component unmount
  useEffect(() => {
    return () => {
      if (scannerRef.current && scannerRef.current.isScanning) {
        scannerRef.current.stop().catch(err => console.error("Cleanup failed", err));
      }
    };
  }, []);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">
          Verify Ticket
        </h1>
        <p className="text-muted-foreground mt-2">
          Scan a ticket's QR code to verify its authenticity in real-time.
        </p>
      </div>
      <Card className="max-w-xl mx-auto">
        <CardHeader>
          <CardTitle>Ticket Scanner</CardTitle>
          <CardDescription>
            {isScanning
              ? "Position the QR code inside the frame."
              : "Click 'Start Scan' to activate the camera."}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div
            id={scannerRegionId}
            className="w-full aspect-square bg-muted rounded-lg flex items-center justify-center overflow-hidden"
            style={{ display: isScanning ? "block" : "none" }}
          ></div>

          {!isScanning && (
            <div className="w-full aspect-square bg-muted/50 rounded-lg flex flex-col items-center justify-center border-2 border-dashed">
              {scanResult.status === "idle" && (
                <>
                  <Camera className="w-16 h-16 text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">Camera is ready</p>
                </>
              )}
              {scanResult.status === "success" && (
                <div className="p-4 text-center">
                  <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-green-600">
                    Verification Successful
                  </h3>
                  <p className="text-sm text-muted-foreground">{scanResult.message}</p>
                </div>
              )}
              {scanResult.status === "error" && (
                <div className="p-4 text-center">
                  <XCircle className="w-16 h-16 text-destructive mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-destructive">
                    Verification Failed
                  </h3>
                  <p className="text-sm text-muted-foreground">{scanResult.message}</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
        <CardFooter className="flex-col gap-4">
          {!isScanning ? (
            <Button
              className="w-full"
              onClick={startScan}
              disabled={isScanning}
            >
              <ScanLine className="mr-2" /> Start Scan
            </Button>
          ) : (
            <Button
              variant="destructive"
              className="w-full"
              onClick={stopScan}
              disabled={!isScanning}
            >
              <Loader2 className="mr-2 animate-spin" /> Stop Scan
            </Button>
          )}

          {!hasPermission && isScanning && (
             <Alert variant="destructive">
               <AlertTitle>Camera Permission Required</AlertTitle>
               <AlertDescription>
                 You must grant camera permissions for the scanner to work. Please check your browser settings.
               </AlertDescription>
             </Alert>
           )}

        </CardFooter>
      </Card>
      {scanResult.status === 'success' && scanResult.ticket && (
        <Card className="max-w-xl mx-auto mt-6">
          <CardHeader>
            <CardTitle>Ticket Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
             <p><strong>From:</strong> {scanResult.ticket.from}</p>
             <p><strong>To:</strong> {scanResult.ticket.to}</p>
             <p><strong>Train:</strong> {scanResult.ticket.trainName} ({scanResult.ticket.trainNumber})</p>
             <p><strong>Departure:</strong> {format(scanResult.ticket.departureTime, 'PPpp')}</p>
             <p><strong>Seat:</strong> {scanResult.ticket.seat}</p>
             <p><strong>Original Price:</strong> ₹{scanResult.ticket.originalPrice.toFixed(2)}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

    