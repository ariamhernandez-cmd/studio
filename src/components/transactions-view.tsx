
'use client';

import { useState, useEffect } from 'react';
import type { DateRange } from 'react-day-picker';
import { addDays, format, isWithinInterval } from 'date-fns';
import {
  Calendar as CalendarIcon,
  Search,
  ListFilter,
  DollarSign,
  PlusCircle,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { Calendar } from './ui/calendar';
import type { Transaction } from '@/lib/types';
import { Input } from './ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { TransactionForm } from './transaction-form';
import { Separator } from './ui/separator';

const initialTransactions: Transaction[] = [
    { id: '1', type: 'Revenue', amount: 4500, description: 'Kitchen Remodel - Phase 1', date: new Date(), category: 'Remodeling' },
    { id: '2', type: 'Expense', amount: 250, description: 'Lumber Supplies', date: new Date(), category: 'Materials' },
    { id: '3', type: 'Expense', amount: 800, description: 'Subcontractor - Plumbing', date: addDays(new Date(), -1), category: 'Labor' },
    { id: '4', type: 'Revenue', amount: 1200, description: 'Bathroom Vanity Installation', date: addDays(new Date(), -2), category: 'Installation' },
    { id: '5', type: 'Expense', amount: 120, description: 'Fuel for Company Truck', date: addDays(new Date(), -3), category: 'Operational' },
    { id: '6', type: 'Revenue', amount: 350, description: 'Drywall Repair', date: addDays(new Date(), -5), category: 'Remodeling' },
    { id: '7', type: 'Expense', amount: 55, description: 'Paint and brushes', date: addDays(new Date(), -5), category: 'Materials' },
    { id: '8', type: 'Expense', amount: 1500, description: 'Window Replacement', date: addDays(new Date(), -10), category: 'Installation' },
    { id: '9', type: 'Revenue', amount: 750, description: 'Deck Staining', date: addDays(new Date(), -12), category: 'Remodeling' },
    { id: '10', type: 'Expense', amount: 300, description: 'Permit Fees', date: addDays(new Date(), -15), category: 'Operational' },
    { id: '11', type: 'Expense', amount: 650, description: 'Electrician Services', date: addDays(new Date(), -20), category: 'Labor' },
    { id: '12', type: 'Revenue', amount: 2200, description: 'Basement Finishing - Deposit', date: addDays(new Date(), -25), category: 'Remodeling' },
    { id: '13', type: 'Expense', amount: 180, description: 'Hardware and Fixtures', date: addDays(new Date(), -32), category: 'Materials' },
];

export default function TransactionsView() {
  const [transactions, setTransactions] = useState<Transaction[]>(initialTransactions);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>(initialTransactions);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState<DateRange | undefined>({
    from: addDays(new Date(), -30),
    to: new Date(),
  });

  const addTransaction = (newTransaction: Transaction) => {
    const updatedTransactions = [newTransaction, ...transactions];
    setTransactions(updatedTransactions);
  };

  useEffect(() => {
    let result = transactions.filter(transaction => {
        // Search term filter
        const matchesSearch = transaction.description.toLowerCase().includes(searchTerm.toLowerCase());
        
        // Type filter
        const matchesType = typeFilter === 'all' || transaction.type.toLowerCase() === typeFilter.toLowerCase();

        // Date range filter
        const matchesDate = !dateFilter?.from || !dateFilter?.to || isWithinInterval(transaction.date, { start: dateFilter.from, end: dateFilter.to });

        return matchesSearch && matchesType && matchesDate;
    });

    setFilteredTransactions(result);
  }, [searchTerm, typeFilter, dateFilter, transactions]);


  return (
    <div className="flex-1 space-y-4 p-4 sm:p-6 lg:p-8">
       <header className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold md:text-3xl">Transactions</h1>
          <p className="text-muted-foreground">View and manage all your transactions.</p>
        </div>
        <div className="flex w-full gap-2 sm:w-auto">
            <TransactionForm type="Revenue" onSuccess={addTransaction}>
              <Button
                className={cn('w-full sm:w-auto', 'bg-green-600 hover:bg-green-700')}
              >
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Revenue
              </Button>
            </TransactionForm>
            <TransactionForm type="Expense" onSuccess={addTransaction}>
                <Button
                variant={'destructive'}
                className={'w-full sm:w-auto'}
              >
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Expense
              </Button>
            </TransactionForm>
        </div>
      </header>
      
      <Card>
        <CardHeader>
          <CardTitle className='flex items-center gap-2'><ListFilter /> Filter Transactions</CardTitle>
          <CardDescription>Refine your view of financial activities.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-4 md:flex-row">
                <div className="relative flex-1">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                        type="search"
                        placeholder="Search by description..."
                        className="pl-8"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
                <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-full md:w-[180px]">
                        <SelectValue placeholder="Filter by type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Types</SelectItem>
                        <SelectItem value="Revenue">Revenue</SelectItem>
                        <SelectItem value="Expense">Expense</SelectItem>
                    </SelectContent>
                </Select>
                <Popover>
                    <PopoverTrigger asChild>
                    <Button
                        variant={'outline'}
                        className={cn(
                        'w-full justify-start text-left font-normal md:w-[280px]'
                        )}
                    >
                        <CalendarIcon className="mr-2 h-4 w-4" />
                        {dateFilter?.from ? (
                        dateFilter.to ? (
                            <>
                            {format(dateFilter.from, 'LLL dd, y')} -{' '}
                            {format(dateFilter.to, 'LLL dd, y')}
                            </>
                        ) : (
                            format(dateFilter.from, 'LLL dd, y')
                        )
                        ) : (
                        <span>Pick a date</span>
                        )}
                    </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="end">
                    <Calendar
                        initialFocus
                        mode="range"
                        defaultMonth={dateFilter?.from}
                        selected={dateFilter}
                        onSelect={setDateFilter}
                        numberOfMonths={2}
                    />
                    </PopoverContent>
                </Popover>
            </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
            <CardTitle>All Transactions</CardTitle>
            <CardDescription>{filteredTransactions.length} transactions matching your criteria.</CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead className="hidden sm:table-cell">Date</TableHead>
                        <TableHead className="hidden md:table-cell">Category</TableHead>
                        <TableHead className="hidden sm:table-cell">Type</TableHead>
                        <TableHead className="text-right">Amount</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredTransactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                        <TableCell>
                          <div className="font-medium">{transaction.description}</div>
                           <div className="text-sm text-muted-foreground sm:hidden">{format(transaction.date, 'MMM d, yyyy')}</div>
                        </TableCell>
                        <TableCell className="hidden text-sm text-muted-foreground sm:table-cell">
                          {format(transaction.date, 'PPP')}
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                           <span className="text-sm text-muted-foreground">{transaction.category}</span>
                        </TableCell>
                        <TableCell className="hidden sm:table-cell">
                        <span
                            className={cn(
                            'rounded-full px-2 py-1 text-xs',
                            transaction.type === 'Revenue'
                                ? 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-400'
                                : 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-400'
                            )}
                        >
                            {transaction.type}
                        </span>
                        </TableCell>
                        <TableCell className={cn(
                          "text-right font-medium",
                          transaction.type === 'Revenue' ? 'text-green-600 dark:text-green-500' : 'text-red-600 dark:text-red-500'
                        )}>
                          ${transaction.amount.toLocaleString()}
                        </TableCell>
                    </TableRow>
                    ))}
                </TableBody>
            </Table>
             {filteredTransactions.length === 0 && (
                <div className="flex h-48 flex-col items-center justify-center text-center">
                  <p className="font-semibold">No transactions found.</p>
                  <p className="text-sm text-muted-foreground">
                    Try adjusting your filters.
                  </p>
                </div>
            )}
        </CardContent>
      </Card>
    </div>
  );
}
