
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";

const profileSchema = z.object({
  name: z.string().min(2, {
    message: "Name must be at least 2 characters.",
  }),
  email: z.string().email(),
  walletAddress: z.string(),
  cardName: z.string(),
  cardNumber: z.string(),
  cardExpiry: z.string(),
  cardCvc: z.string(),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

export default function AccountPage() {
  const { user, updateUser, isLoading: isAuthLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [isSavingPhoto, setIsSavingPhoto] = useState(false);

  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      email: "",
      walletAddress: "",
      cardName: "",
      cardNumber: "",
      cardExpiry: "",
      cardCvc: "",
    },
    mode: "onChange",
  });
  
  useEffect(() => {
    if (user) {
        form.reset({
            name: user.name,
            email: user.email,
            walletAddress: user.walletAddress,
            cardName: `${user.name}`,
            cardNumber: "************1234",
            cardExpiry: "12/28",
            cardCvc: "***",
        });
    }
  }, [isAuthLoading, user, form.reset]);


  function onSubmit(data: ProfileFormValues) {
    setIsSaving(true);
    console.log("Saving profile data:", data);

    // Simulate API call
    setTimeout(() => {
      if (user) {
        updateUser({ ...user, name: data.name });
      }
      toast({
        title: "Profile Updated",
        description: "Your profile information has been saved successfully.",
      });
      setIsSaving(false);
    }, 1500);
  }

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handleSavePhoto = () => {
    if (!avatarPreview || !user) return;
    
    setIsSavingPhoto(true);
    // Simulate API call to upload photo
    setTimeout(() => {
        updateUser({ ...user, photoUrl: avatarPreview });
        toast({
            title: "Photo Updated",
            description: "Your new profile picture has been saved.",
        });
        setIsSavingPhoto(false);
        setAvatarPreview(null); // Reset preview to hide the save button
    }, 1500);
  };

  if (isAuthLoading || !user) {
    return null;
  }

  return (
    <div className="container mx-auto px-4 py-8">
       <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground font-headline">Account Settings</h1>
        <p className="text-muted-foreground mt-2">Manage your profile, settings, and billing information.</p>
      </div>
      <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
                <CardHeader>
                <CardTitle>Profile</CardTitle>
                <CardDescription>
                    This is how others will see you on the site.
                </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center gap-4">
                        <Avatar className="h-16 w-16">
                            <AvatarImage src={avatarPreview || user.photoUrl || `https://avatar.vercel.sh/${user.email}.png`} alt={user.name} />
                            <AvatarFallback>{user.name.charAt(0).toUpperCase()}</AvatarFallback>
                        </Avatar>
                         <input
                            type="file"
                            ref={fileInputRef}
                            onChange={handleAvatarChange}
                            className="hidden"
                            accept="image/png, image/jpeg, image/gif"
                         />
                        <Button variant="outline" type="button" onClick={() => fileInputRef.current?.click()}>Change Photo</Button>
                        {avatarPreview && (
                            <Button type="button" onClick={handleSavePhoto} disabled={isSavingPhoto}>
                                {isSavingPhoto && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save Photo
                            </Button>
                        )}
                    </div>
                    <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Name</FormLabel>
                            <FormControl>
                            <Input placeholder="Your name" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Email</FormLabel>
                            <FormControl>
                            <Input placeholder="Your email" {...field} readOnly disabled />
                            </FormControl>
                            <FormDescription>
                            Your email address is not editable.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="walletAddress"
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Wallet Address</FormLabel>
                            <FormControl>
                            <Input placeholder="Your wallet address" {...field} readOnly disabled />
                            </FormControl>
                            <FormDescription>
                              All your tickets are securely stored here using blockchain technology.
                            </FormDescription>
                            <FormMessage />
                        </FormItem>
                        )}
                    />
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                <CardTitle>Billing</CardTitle>
                <CardDescription>
                    Manage your payment methods.
                </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-4">
                        <h3 className="text-lg font-medium">Payment Card</h3>
                         <FormField
                            control={form.control}
                            name="cardName"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Name on Card</FormLabel>
                                <FormControl>
                                    <Input placeholder="Name on card" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="cardNumber"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Card Number</FormLabel>
                                <FormControl>
                                    <Input placeholder="Card number" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="cardExpiry"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Expiry</FormLabel>
                                    <FormControl>
                                        <Input placeholder="MM/YY" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="cardCvc"
                                render={({ field }) => (
                                <FormItem>
                                    <FormLabel>CVC</FormLabel>
                                    <FormControl>
                                        <Input placeholder="CVC" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                                )}
                            />
                        </div>
                    </div>
                </CardContent>
            </Card>
            
            <div className="flex justify-end">
              <Button type="submit" disabled={isSaving}>
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </div>
          </form>
        </Form>
    </div>
  );
}
