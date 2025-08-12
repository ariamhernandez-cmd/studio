
'use client';

import { useState, useEffect, useMemo } from 'react';
import { addDays, format, startOfDay, isSameDay, isWithinInterval } from 'date-fns';
import type { DateRange } from 'react-day-picker';
import { Calendar as CalendarIcon, PlusCircle, Pencil, Trash2, MoreVertical, Search, Paperclip, X, File as FileIcon, MapPin, Phone, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
import type { Appointment, Attachment, Contact } from '@/lib/types';
import { ScrollArea } from './ui/scroll-area';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { cn } from '@/lib/utils';
import Image from 'next/image';
import { buttonVariants } from './ui/button';

const appointmentSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1, 'Title is required'),
  details: z.string().optional(),
  date: z.date(),
  attachments: z.any().optional(),
  location: z.string().optional(),
  contactName: z.string().optional(),
  contactPhone: z.string().optional(),
});

const initialAppointments: Appointment[] = [
  {
    id: '1',
    title: 'Client Meeting - Johnson Project',
    date: new Date(),
    details: 'Finalize kitchen layout and materials.',
    attachments: [],
    location: '123 Main St, Anytown, USA',
    contactName: 'Alice Johnson',
    contactPhone: '555-1234',
  },
  {
    id: '2',
    title: 'Site Visit - 123 Maple St',
    date: new Date(),
    details: 'Measure for bathroom vanity.',
    attachments: [],
    location: '123 Maple St, Anytown, USA',
    contactName: 'Bob Williams',
    contactPhone: '555-5678',
  },
  {
    id: '3',
    title: 'Supplier Call - Cabinet World',
    date: addDays(new Date(), 2),
    details: 'Confirm delivery date for Anderson job.',
    attachments: [],
  },
  {
    id: '4',
    title: 'Team Standup',
    date: addDays(new Date(), 2),
    details: 'Weekly project sync.',
    attachments: [],
  },
];

const initialContacts: Contact[] = [
    { id: '1', name: 'Alice Johnson', email: 'alice@example.com', phone: '555-1234' },
    { id: '2', name: 'Bob Williams', email: 'bob@example.com', phone: '555-5678' },
    { id: '3', name: 'Charlie Brown', email: 'charlie@example.com', phone: '555-8765' },
];


export default function CalendarView() {
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [appointments, setAppointments] =
    useState<Appointment[]>(initialAppointments);
  const [contacts] = useState<Contact[]>(initialContacts);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [appointmentToDelete, setAppointmentToDelete] = useState<Appointment | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState<DateRange | undefined>(undefined);
  const [selectedFiles, setSelectedFiles] = useState<Attachment[]>([]);
  const { toast } = useToast();

  const [contactSearch, setContactSearch] = useState("");
  const [showContactSuggestions, setShowContactSuggestions] = useState(false);

  const form = useForm<z.infer<typeof appointmentSchema>>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      title: '',
      details: '',
      date: date ? startOfDay(date) : new Date(),
      attachments: [],
      location: '',
      contactName: '',
      contactPhone: '',
    },
  });
  
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files) {
        const files = Array.from(event.target.files).map(file => ({
            file: file,
            preview: URL.createObjectURL(file)
        }));
        setSelectedFiles(prevFiles => [...prevFiles, ...files]);
    }
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
  };


  const filteredAppointments = useMemo(() => {
    return appointments.filter(app => {
      const isInDateRange = dateRange?.from && dateRange?.to
        ? isWithinInterval(app.date, { start: dateRange.from, end: dateRange.to })
        : true; // If no range, include all

      const matchesSearchTerm = searchTerm
        ? app.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (app.details && app.details.toLowerCase().includes(searchTerm.toLowerCase()))
        : true; // If no search term, include all

      return isInDateRange && matchesSearchTerm;
    });
  }, [appointments, searchTerm, dateRange]);

  const appointmentsForSelectedDate = useMemo(() => {
    return filteredAppointments
      .filter((app) => date && isSameDay(app.date, date))
      .sort((a, b) => a.date.getTime() - b.date.getTime());
  }, [filteredAppointments, date]);
  
  const filteredContacts = useMemo(() => {
    if (!contactSearch) return [];
    return contacts.filter(contact =>
      contact.name.toLowerCase().includes(contactSearch.toLowerCase())
    );
  }, [contactSearch, contacts]);

  useEffect(() => {
    if (!isFormOpen) {
      form.reset({
        id: undefined,
        title: '',
        details: '',
        date: date ? startOfDay(date) : new Date(),
        attachments: [],
        location: '',
        contactName: '',
        contactPhone: '',
      });
      setSelectedFiles([]);
      setContactSearch('');
    }
  }, [isFormOpen, date, form]);

  const onDateSelect = (selectedDate: Date | undefined) => {
    setDate(selectedDate);
    if (selectedDate) {
      form.setValue('date', startOfDay(selectedDate));
    }
  };
  
  const handleEdit = (appointment: Appointment) => {
    form.reset({
      ...appointment,
      details: appointment.details || '',
      location: appointment.location || '',
      contactName: appointment.contactName || '',
      contactPhone: appointment.contactPhone || '',
    });
    setSelectedFiles(appointment.attachments || []);
    setContactSearch(appointment.contactName || '');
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
    const isEditing = !!values.id;

    const finalAttachments = isEditing
      ? [...(appointments.find(a => a.id === values.id)?.attachments || []), ...selectedFiles]
      : selectedFiles;
      
    if (isEditing) {
        setAppointments(currentAppointments =>
            currentAppointments.map(app => {
                if (app.id === values.id) {
                    const existingAttachments = app.attachments || [];
                    const newAttachments = selectedFiles.filter(sf => !existingAttachments.some(ef => ef.file.name === sf.file.name && ef.file.size === sf.file.size));
                    return {
                        ...app,
                        ...values,
                        date: startOfDay(values.date),
                        attachments: [...existingAttachments, ...newAttachments], 
                    };
                }
                return app;
            })
        );
        toast({
            title: 'Appointment Updated',
            description: `"${values.title}" has been updated successfully.`,
        });
    } else {
        const newAppointment: Appointment = {
            id: new Date().toISOString(),
            ...values,
            date: startOfDay(values.date),
            attachments: selectedFiles,
        };
        setAppointments(currentAppointments => [...currentAppointments, newAppointment]);
        toast({
            title: 'Appointment Scheduled',
            description: `"${values.title}" has been added to the calendar.`,
        });
    }
    setIsFormOpen(false);
  };

  return (
    <div className="flex h-full flex-col p-4 sm:p-6 lg:p-8">
      <header className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Calendar</h1>
          <p className="text-muted-foreground">Schedule and manage your appointments.</p>
        </div>
        <div className="flex w-full flex-col gap-4 sm:w-auto sm:flex-row sm:items-center">
             <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                <DialogTrigger asChild>
                <Button className="w-full sm:w-auto">
                    <PlusCircle className="mr-2" />
                    New Appointment
                </Button>
                </DialogTrigger>
                <DialogContent className="max-h-[90vh] overflow-y-auto">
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
                        name="location"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Location</FormLabel>
                                <FormControl>
                                <Input placeholder="e.g., 123 Main St, Anytown" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <div className="relative">
                        <FormField
                            control={form.control}
                            name="contactName"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Contact Name</FormLabel>
                                    <FormControl>
                                        <Input
                                            placeholder="e.g., John Doe"
                                            {...field}
                                            onChange={(e) => {
                                                field.onChange(e);
                                                setContactSearch(e.target.value);
                                            }}
                                            onFocus={() => setShowContactSuggestions(true)}
                                            onBlur={() => setTimeout(() => setShowContactSuggestions(false), 100)}
                                            autoComplete="off"
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        {showContactSuggestions && filteredContacts.length > 0 && (
                            <Card className="absolute z-10 mt-1 w-full shadow-lg">
                                <CardContent className="p-2">
                                    {filteredContacts.map(contact => (
                                        <div
                                            key={contact.id}
                                            className="cursor-pointer rounded-md p-2 hover:bg-accent"
                                            onMouseDown={() => {
                                                form.setValue('contactName', contact.name);
                                                form.setValue('contactPhone', contact.phone);
                                                setContactSearch(contact.name);
                                                setShowContactSuggestions(false);
                                            }}
                                        >
                                            <p className="font-semibold">{contact.name}</p>
                                            <p className="text-sm text-muted-foreground">{contact.phone}</p>
                                        </div>
                                    ))}
                                </CardContent>
                            </Card>
                        )}
                    </div>
                     <FormField
                        control={form.control}
                        name="contactPhone"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Contact Phone</FormLabel>
                                <FormControl>
                                <Input placeholder="e.g., 555-123-4567" {...field} />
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
                    <FormItem>
                        <FormLabel>Attachments (Optional)</FormLabel>
                        <FormControl>
                            <Input type="file" multiple onChange={handleFileChange} className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"/>
                        </FormControl>
                        {selectedFiles.length > 0 && (
                            <div className="mt-2 space-y-2">
                                {selectedFiles.map((attachment, index) => (
                                    <div key={index} className="flex items-center justify-between text-sm p-2 rounded-md bg-muted">
                                        <span className="truncate">{attachment.file.name}</span>
                                        <Button type="button" variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeFile(index)}>
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        )}
                        <FormMessage />
                    </FormItem>
                    <Button type="submit">{form.getValues('id') ? 'Save Changes' : 'Schedule'}</Button>
                    </form>
                </Form>
                </DialogContent>
            </Dialog>
        </div>
      </header>

      <div className="mb-6 flex flex-col gap-4 rounded-lg border bg-card p-4 sm:flex-row">
            <div className="relative flex-1">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                type="search"
                placeholder="Search appointments..."
                className="w-full pl-8 sm:w-auto"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
             <Popover>
                <PopoverTrigger asChild>
                <Button
                    variant={'outline'}
                    className={cn(
                    'w-full justify-start text-left font-normal sm:w-auto md:w-[240px]'
                    )}
                >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateRange?.from ? (
                        dateRange.to ? (
                            <>
                            {format(dateRange.from, 'LLL dd, y')} -{' '}
                            {format(dateRange.to, 'LLL dd, y')}
                            </>
                        ) : (
                            format(dateRange.from, 'LLL dd, y')
                        )
                        ) : (
                        <span>Filter by date...</span>
                    )}
                </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="end">
                <Calendar
                    initialFocus
                    mode="range"
                    defaultMonth={dateRange?.from}
                    selected={dateRange}
                    onSelect={setDateRange}
                    numberOfMonths={2}
                />
                </PopoverContent>
            </Popover>
            <Button variant="ghost" onClick={() => {
                setSearchTerm('');
                setDateRange(undefined);
            }}>Clear</Button>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-3 xl:grid-cols-[350px_1fr]">
         <Card className="flex flex-col pt-3">
            <Calendar
              mode="single"
              selected={date}
              onSelect={onDateSelect}
              className="p-0"
              classNames={{
                month: 'space-y-4 p-3 sm:p-0',
                table: 'w-full border-collapse',
                head_row: 'flex justify-around',
                head_cell: 'w-full',
                row: 'flex w-full mt-2 justify-around',
              }}
              modifiers={{
                  withAppointment: appointments.map(app => startOfDay(app.date)),
                  searched: searchTerm || dateRange ? filteredAppointments.map(app => startOfDay(app.date)) : []
              }}
              modifiersStyles={{
                  withAppointment: {
                      backgroundColor: 'hsl(var(--accent))',
                      color: 'hsl(var(--accent-foreground))',
                  },
                  searched: {
                    color: 'hsl(var(--primary-foreground))',
                    backgroundColor: 'hsl(var(--primary))',
                    opacity: 0.8,
                  },
                  selected: {
                    backgroundColor: 'hsl(var(--primary))',
                    color: 'hsl(var(--primary-foreground))',
                  }
              }}
            />
        </Card>
        <Card className="lg:col-span-2 xl:col-span-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base md:text-xl">
                <CalendarIcon className="size-5" />
                <span>
                  Appointments for {date ? format(date, 'PPP') : 'N/A'}
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                {appointmentsForSelectedDate.length > 0 ? (
                  <ul className="space-y-4 pr-4">
                    {appointmentsForSelectedDate.map((app) => (
                      <li
                        key={app.id}
                        className="flex items-start justify-between rounded-lg border p-4 transition-colors hover:bg-muted/50"
                      >
                        <div className="flex-1 space-y-2">
                          <h3 className="font-semibold">{app.title}</h3>
                          {app.details && <p className="text-sm text-muted-foreground">{app.details}</p> }
                          
                          <div className="space-y-2 text-sm">
                            {app.location && (
                                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(app.location)}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-muted-foreground hover:text-primary hover:underline">
                                    <MapPin className="h-4 w-4 flex-shrink-0" />
                                    <span>{app.location}</span>
                                </a>
                            )}
                            {app.contactName && (
                                <div className="flex items-center gap-2 text-muted-foreground">
                                    <User className="h-4 w-4 flex-shrink-0" />
                                    <span>{app.contactName}</span>
                                </div>
                            )}
                            {app.contactPhone && (
                                <a href={`tel:${app.contactPhone}`} className="flex items-center gap-2 text-muted-foreground hover:text-primary hover:underline">
                                    <Phone className="h-4 w-4 flex-shrink-0" />
                                    <span>{app.contactPhone}</span>
                                </a>
                            )}
                          </div>

                          {app.attachments && app.attachments.length > 0 && (
                            <div className="mt-2">
                                <h4 className="text-xs font-semibold text-muted-foreground">Attachments:</h4>
                                <div className="flex flex-wrap gap-2 mt-1">
                                    {app.attachments.map((attachment, index) => (
                                        <a key={`${app.id}-file-${index}`} href={attachment.preview} target="_blank" rel="noopener noreferrer" className="relative group">
                                            {attachment.file.type.startsWith('image/') ? (
                                                <Image src={attachment.preview} alt={attachment.file.name} width={64} height={64} className="h-16 w-16 rounded-md object-cover" />
                                            ) : (
                                                <div className="flex h-16 w-16 flex-col items-center justify-center rounded-md border bg-muted">
                                                    <FileIcon className="h-6 w-6" />
                                                    <span className="mt-1 block max-w-[56px] truncate text-xs">{attachment.file.name}</span>
                                                </div>
                                            )}
                                        </a>
                                    ))}
                                </div>
                            </div>
                          )}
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
                    <p className="font-semibold">{searchTerm || dateRange ? 'No matching appointments on this day.' : 'No appointments scheduled.'}</p>
                    <p className="text-sm text-muted-foreground">
                      {searchTerm || dateRange ? 'Check highlighted dates for results.' : 'Select another day or add a new appointment.'}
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
