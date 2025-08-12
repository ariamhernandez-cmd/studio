
'use client';

import { useState, useEffect } from 'react';
import { addDays, format, startOfDay } from 'date-fns';
import { Calendar as CalendarIcon, PlusCircle, Pencil, Trash2, MoreVertical } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import {
  Card,
  CardContent,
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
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
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { cn } from '@/lib/utils';

const appointmentSchema = z.object({
  id: z.string().optional(),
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
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [appointmentToDelete, setAppointmentToDelete] = useState<Appointment | null>(null);
  const { toast } = useToast();

  const form = useForm<z.infer<typeof appointmentSchema>>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      title: '',
      details: '',
      date: date ? startOfDay(date) : new Date(),
    },
  });

  useEffect(() => {
    if (!isFormOpen) {
      form.reset({
        id: undefined,
        title: '',
        details: '',
        date: date ? startOfDay(date) : new Date(),
      });
    }
  }, [isFormOpen, date, form]);

  const onDateSelect = (selectedDate: Date | undefined) => {
    setDate(selectedDate);
    form.setValue('date', selectedDate ? startOfDay(selectedDate) : new Date());
  };
  
  const handleEdit = (appointment: Appointment) => {
    form.reset({
      ...appointment,
      details: appointment.details || '',
    });
    setIsFormOpen(true);
  };

  const handleDeleteClick = (appointment: Appointment) => {
    setAppointmentToDelete(appointment);
    setIsDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (appointmentToDelete) {
      setAppointments(appointments.filter((app) => app.id !== appointmentToDelete.id));
      toast({
        title: 'Appointment Deleted',
        description: `"${appointmentToDelete.title}" has been removed.`,
      });
      setIsDeleteDialogOpen(false);
      setAppointmentToDelete(null);
    }
  };

  const onSubmit = (values: z.infer<typeof appointmentSchema>) => {
    const processedValues = {
        ...values,
        date: startOfDay(values.date),
    };

    if (processedValues.id) {
      // Update existing appointment
      setAppointments(
        appointments.map((app) => (app.id === processedValues.id ? (processedValues as Appointment) : app))
      );
      toast({
        title: 'Appointment Updated',
        description: `"${values.title}" has been updated.`,
      });
    } else {
      // Create new appointment
      const newAppointment: Appointment = {
        id: new Date().toISOString(),
        ...processedValues,
        details: values.details || '',
      };
      setAppointments([...appointments, newAppointment]);
      toast({
        title: 'Appointment Scheduled',
        description: `"${values.title}" has been added to the calendar.`,
      });
    }
    setIsFormOpen(false);
  };

  const todaysAppointments = appointments.filter(
    (app) =>
      date &&
      format(app.date, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd')
  ).sort((a,b) => a.date.getTime() - b.date.getTime());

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
              <DialogTitle>{form.getValues('id') ? 'Edit' : 'Schedule New'} Appointment</DialogTitle>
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
                    <FormItem className='flex flex-col'>
                      <FormLabel>Date</FormLabel>
                        <Popover>
                            <PopoverTrigger asChild>
                                <FormControl>
                                    <Button
                                    variant={"outline"}
                                    className={cn(
                                        "w-full pl-3 text-left font-normal",
                                        !field.value && "text-muted-foreground"
                                    )}
                                    >
                                    {field.value ? (
                                        format(field.value, "PPP")
                                    ) : (
                                        <span>Pick a date</span>
                                    )}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                    </Button>
                                </FormControl>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0" align="start">
                                <Calendar
                                    mode="single"
                                    selected={field.value}
                                    onSelect={field.onChange}
                                    disabled={(date) =>
                                        date < new Date("1900-01-01")
                                    }
                                    initialFocus
                                />
                            </PopoverContent>
                        </Popover>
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
                <Button type="submit">{form.getValues('id') ? 'Save Changes' : 'Schedule'}</Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </header>

      <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-[350px_1fr]">
        <Card className="flex justify-center p-0 sm:p-3">
            <Calendar
              mode="single"
              selected={date}
              onSelect={onDateSelect}
              className="p-0"
              classNames={{
                month: 'space-y-4 p-3 sm:p-0',
                table: 'w-full border-collapse',
                head_row: 'flex justify-around',
                row: 'flex w-full mt-2 justify-around',
              }}
              modifiers={{
                  withAppointment: appointments.map(app => startOfDay(app.date))
              }}
              modifiersStyles={{
                  withAppointment: {
                      color: 'hsl(var(--primary-foreground))',
                      backgroundColor: 'hsl(var(--accent))',
                  },
                  selected: {
                    backgroundColor: 'hsl(var(--primary))',
                    color: 'hsl(var(--primary-foreground))',
                  }
              }}
            />
        </Card>
        <Card>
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
                        className="flex items-start justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
                      >
                        <div className="flex-1">
                          <h3 className="font-semibold">{app.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            {app.details}
                          </p>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
                              <MoreVertical className="h-4 w-4" />
                              <span className="sr-only">More options</span>
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => handleEdit(app)}>
                              <Pencil className="mr-2 h-4 w-4" />
                              Edit
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => handleDeleteClick(app)}
                              className="text-red-600 focus:text-red-600"
                            >
                              <Trash2 className="mr-2 h-4 w-4" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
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
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the appointment
              "{appointmentToDelete?.title}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className={buttonVariants({ variant: "destructive" })}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
