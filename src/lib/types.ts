export type Transaction = {
  id: string;
  type: 'Revenue' | 'Expense';
  amount: number;
  description: string;
  date: Date;
  category: string;
};

export type Attachment = {
    file: File;
    preview: string;
}

export type Appointment = {
  id: string;
  title: string;
  date: Date;
  details: string;
  attachments: Attachment[];
};
