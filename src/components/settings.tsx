
'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Paintbrush, Save, UserCircle } from 'lucide-react';

// --- Helper function to convert HEX to HSL string ---
function hexToHsl(hex: string): string {
  hex = hex.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16) / 255;
  const g = parseInt(hex.substring(2, 4), 16) / 255;
  const b = parseInt(hex.substring(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  
  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

// --- Helper function to convert HSL string to HEX ---
function hslToHex(hsl: string): string {
  const match = hsl.match(/\d+/g);
  if (!match) return '#000000';
  const [h, s, l] = match.map(Number);
  const sDecimal = s / 100;
  const lDecimal = l / 100;

  let c = (1 - Math.abs(2 * lDecimal - 1)) * sDecimal;
  let x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  let m = lDecimal - c / 2;
  let r = 0, g = 0, b = 0;

  if (0 <= h && h < 60) { [r, g, b] = [c, x, 0]; }
  else if (60 <= h && h < 120) { [r, g, b] = [x, c, 0]; }
  else if (120 <= h && h < 180) { [r, g, b] = [0, c, x]; }
  else if (180 <= h && h < 240) { [r, g, b] = [0, x, c]; }
  else if (240 <= h && h < 300) { [r, g, b] = [x, 0, c]; }
  else if (300 <= h && h < 360) { [r, g, b] = [c, 0, x]; }
  
  const toHex = (n: number) => Math.round((n + m) * 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}


const themeSchema = z.object({
  background: z.string().startsWith('#', { message: 'Must be a hex color' }),
  primary: z.string().startsWith('#', { message: 'Must be a hex color' }),
  accent: z.string().startsWith('#', { message: 'Must be a hex color' }),
});
type ThemeFormValues = z.infer<typeof themeSchema>;

const profileSchema = z.object({
    fullName: z.string().min(2, "Full name must be at least 2 characters."),
    email: z.string().email("Please enter a valid email address."),
    password: z.string().min(8, "Password must be at least 8 characters.").or(z.literal('')),
});
type ProfileFormValues = z.infer<typeof profileSchema>;


function getCssVariableValue(variable: string): string {
    if (typeof window === 'undefined') return '#ffffff'; // Default for SSR
    const hslValue = getComputedStyle(document.documentElement).getPropertyValue(variable).trim();
    if (!hslValue) {
        if (variable === '--background') return '#f0f4f8';
        if (variable === '--primary') return '#3b82f6';
        if (variable === '--accent') return '#5bc0de';
        return '#ffffff';
    }
    return hslToHex(hslValue);
}

function setCssVariableValue(variable: string, hexValue: string) {
    if (typeof window === 'undefined') return;
    document.documentElement.style.setProperty(variable, hexToHsl(hexValue));
}

export default function Settings() {
  const { toast } = useToast();
  const [initialThemeValues, setInitialThemeValues] = useState<ThemeFormValues>({
    background: '#ffffff',
    primary: '#ffffff',
    accent: '#ffffff',
  });

  useEffect(() => {
    // We need to wait for the component to mount to access CSS variables
    setInitialThemeValues({
        background: getCssVariableValue('--background'),
        primary: getCssVariableValue('--primary'),
        accent: getCssVariableValue('--accent'),
    });
  }, []);
  
  const themeForm = useForm<ThemeFormValues>({
    resolver: zodResolver(themeSchema),
    values: initialThemeValues,
    enableReinitialize: true, // This ensures the form updates when initial values are fetched
  });

  const profileForm = useForm<ProfileFormValues>({
      resolver: zodResolver(profileSchema),
      defaultValues: {
          fullName: "John Doe",
          email: "john.doe@email.com",
          password: "",
      }
  })

  const onThemeSubmit = (data: ThemeFormValues) => {
    try {
        setCssVariableValue('--background', data.background);
        setCssVariableValue('--primary', data.primary);
        setCssVariableValue('--accent', data.accent);
        
        toast({
            title: 'Theme Updated',
            description: 'Your new theme has been applied.',
        });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to apply theme. Please check your values.',
      });
    }
  };

  const onProfileSubmit = (data: ProfileFormValues) => {
    toast({
        title: "Profile Updated",
        description: `Your details have been saved, ${data.fullName}.`,
    })
    // In a real app, you would handle password changes securely.
    profileForm.reset({ ...data, password: "" }); 
  };

  return (
    <div className="container mx-auto max-w-4xl p-4 sm:p-6 lg:p-8">
       <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
          Settings
        </h1>
        <p className="mt-2 text-muted-foreground">
          Customize your application experience.
        </p>
      </header>

      <div className='space-y-8'>
        <Card>
            <CardHeader>
            <CardTitle className='flex items-center gap-2'><UserCircle /> User Profile</CardTitle>
            <CardDescription>
                Manage your account details.
            </CardDescription>
            </CardHeader>
            <CardContent>
                 <Form {...profileForm}>
                    <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="space-y-6">
                        <FormField
                            control={profileForm.control}
                            name="fullName"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Full Name</FormLabel>
                                <FormControl>
                                <Input placeholder="e.g., Jane Doe" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={profileForm.control}
                            name="email"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Email Address</FormLabel>
                                <FormControl>
                                <Input type="email" placeholder="e.g., jane.doe@email.com" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={profileForm.control}
                            name="password"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>New Password</FormLabel>
                                <FormControl>
                                <Input type="password" placeholder="Enter new password" {...field} value={field.value ?? ''}/>
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                         <Button type="submit">
                            <Save className="mr-2 h-4 w-4" />
                            Update Profile
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>

        <Card>
            <CardHeader>
            <CardTitle className='flex items-center gap-2'><Paintbrush /> Theme Customization</CardTitle>
            <CardDescription>
                Change the look and feel of the app using color pickers.
            </CardDescription>
            </CardHeader>
            <CardContent>
            <Form {...themeForm}>
                <form onSubmit={themeForm.handleSubmit(onThemeSubmit)} className="space-y-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <FormField
                            control={themeForm.control}
                            name="background"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Background</FormLabel>
                                <FormControl>
                                    <Input type="color" {...field} className="h-12 w-full cursor-pointer p-1" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={themeForm.control}
                            name="primary"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Primary</FormLabel>
                                <FormControl>
                                    <Input type="color" {...field} className="h-12 w-full cursor-pointer p-1" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                        <FormField
                            control={themeForm.control}
                            name="accent"
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Accent</FormLabel>
                                <FormControl>
                                    <Input type="color" {...field} className="h-12 w-full cursor-pointer p-1" />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                            )}
                        />
                    </div>
                <Button type="submit">
                    <Save className="mr-2 h-4 w-4" />
                    Save Theme
                </Button>
                </form>
            </Form>
            </CardContent>
        </Card>
      </div>
    </div>
  );
}
