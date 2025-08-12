
'use client';

import { useState } from 'react';
import { addDays, format, startOfDay } from 'date-fns';
import { Calendar as CalendarIcon, PlusCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import type { Appointment } from '@/lib/types';
import { ScrollArea } from './ui/scroll-area';

const appointmentSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  details: z.string().optional(),
  date: z.date(),
});

const initialAppointments: Appointment[] = [
  {
    id: '1',
    title: 'Client Meeting - Johnson Project',
    date: new Date(),
    details: 'Finalize kitchen layout and materials.',
  },
  {
    id: '2',
    title: 'Site Visit - 123 Maple St',
    date: new Date(),
    details: 'Measure for bathroom vanity.',
  },
  {
    id: '3',
    title: 'Supplier Call - Cabinet World',
    date: addDays(new Date(), 2),
    details: 'Confirm delivery date for Anderson job.',
  },
  {
    id: '4',
    title: 'Team Standup',
    date: addDays(new Date(), 2),
    details: 'Weekly project sync.',
  },
];

export default function CalendarView() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [appointments, setAppointments] =
    useState<Appointment[]>(initialAppointments);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof appointmentSchema>>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      title: '',
      details: '',
      date: date ? startOfDay(date) : new Date(),
    },
  });

  const onDateSelect = (selectedDate: Date | undefined) => {
    setDate(selectedDate);
    form.setValue('date', selectedDate ? startOfDay(selectedDate) : new Date());
  };
  
  const onSubmit = (values: z.infer<typeof appointmentSchema>) => {
    const newAppointment: Appointment = {
      id: new Date().toISOString(),
      ...values,
    };
    setAppointments([...appointments, newAppointment]);
    toast({
      title: 'Appointment Scheduled',
      description: `"${values.title}" has been added to the calendar.`,
    });
    setIsFormOpen(false);
    form.reset({
      title: '',
      details: '',
      date: date ? startOfDay(date) : new Date(),
    });
  };

  const todaysAppointments = appointments.filter(
    (app) =>
      date &&
      format(app.date, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
  );

  return (
    <div className="flex h-full flex-col p-4 sm:p-6 lg:p-8">
      <header className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <h1 className="text-2xl font-bold md:text-3xl">Calendar</h1>
        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogTrigger asChild>
            <Button>
              <PlusCircle className="mr-2" />
              New Appointment
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Schedule New Appointment</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Client Meeting" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date</FormLabel>
                      <FormControl>
                        {/* We use a hidden calendar input for the form and display a prettier button */}
                        <Input type="date" value={format(field.value, 'yyyy-MM-dd')} onChange={e => field.onChange(new Date(e.target.value))} className="hidden" />
                        <Button variant="outline" className="w-full justify-start text-left font-normal">
                          <CalendarIcon className="mr-2 h-4 w-4" />
                          {format(field.value, 'PPP')}
                        </Button>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="details"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Details</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Add any relevant details..."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit">Schedule</Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </header>

      <div className="grid flex-1 grid-cols-1 gap-6 md:grid-cols-[340px_1fr] lg:grid-cols-[auto_1fr]">
        <div className="md:col-span-1">
          <Card className="p-0 sm:p-3">
            <Calendar
              mode="single"
              selected={date}
              onSelect={onDateSelect}
              className="p-0"
              classNames={{
                month: 'w-full space-y-4',
                table: 'w-full border-collapse',
                head_row: 'flex justify-around',
                row: 'flex w-full mt-2 justify-around',
              }}
              modifiers={{
                  withAppointment: appointments.map(app => app.date)
              }}
              modifiersStyles={{
                  withAppointment: {
                      color: 'hsl(var(--primary-foreground))',
                      backgroundColor: 'hsl(var(--accent))',
                      borderRadius: '0.25rem',
                  }
              }}
            />
          </Card>
        </div>
        <div className="md:col-span-1">
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarIcon className="size-5" />
                <span>
                  Appointments for {date ? format(date, 'PPP') : 'N/A'}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                {todaysAppointments.length > 0 ? (
                  <ul className="space-y-4 pr-4">
                    {todaysAppointments.map((app) => (
                      <li
                        key={app.id}
                        className="rounded-lg border p-4 transition-colors hover:bg-muted/50"
                      >
                        <h3 className="font-semibold">{app.title}</h3>
                        <p className="text-sm text-muted-foreground">
                          {app.details}
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="flex h-48 flex-col items-center justify-center text-center">
                    <p className="font-semibold">No appointments scheduled.</p>
                    <p className="text-sm text-muted-foreground">
                      Select another day or add a new appointment.
                    </p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
