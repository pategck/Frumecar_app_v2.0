// This file contains type definitions for your data.
// It describes the shape of the data, and what data type each property should accept.
// For simplicity of teaching, we're manually defining these types.
// However, these types are generated automatically if you're using an ORM such as Prisma.
// export type User = {
//   id: string;
//   name: string;
//   email: string;
//   password: string;
// };

// export type Customer = {
//   id: string;
//   name: string;
//   email: string;
//   image_url: string;
// };

// export type Invoice = {
//   id: string;
//   customer_id: string;
//   amount: number;
//   date: string;
//   // In TypeScript, this is called a string union type.
//   // It means that the "status" property can only be one of the two strings: 'pending' or 'paid'.
//   status: 'pending' | 'paid';
// };

// export type Revenue = {
//   month: string;
//   revenue: number;
// };

// export type LatestInvoice = {
//   id: string;
//   name: string;
//   image_url: string;
//   email: string;
//   amount: string;
// };

// // The database returns a number for amount, but we later format it to a string with the formatCurrency function
// export type LatestInvoiceRaw = Omit<LatestInvoice, 'amount'> & {
//   amount: number;
// };

// export type InvoicesTable = {
//   id: string;
//   customer_id: string;
//   name: string;
//   email: string;
//   image_url: string;
//   date: string;
//   amount: number;
//   status: 'pending' | 'paid';
// };

// export type CustomersTableType = {
//   id: string;
//   name: string;
//   email: string;
//   image_url: string;
//   total_invoices: number;
//   total_pending: number;
//   total_paid: number;
// };

// export type FormattedCustomersTable = {
//   id: string;
//   name: string;
//   email: string;
//   image_url: string;
//   total_invoices: number;
//   total_pending: string;
//   total_paid: string;
// };

// export type CustomerField = {
//   id: string;
//   name: string;
// };

// export type InvoiceForm = {
//   id: string;
//   customer_id: string;
//   amount: number;
//   status: 'pending' | 'paid';
// };

export type User = {
  id: string;
  name: string;
  email: string;
  password: string;
  role?: 'admin' | 'employee' | 'driver'; // opcional: roles del sistema
};

export type Customer = {
  id: string;
  name: string;
  phone: string;
  email: string;
};

export type Project = {
  id: string;
  customer_id: string;
  name: string;
  description?: string;
  address_id?: string; // relación a tabla Address si la creas
};

export type Truck = {
  id: string;
  plate: string;
  driver_name: string;
  driver_phone: string;
  driver_id?: string;
  driver_email: string;
  driver_license: string;
  capacity: number;
};

export type Address = {
  id: string;
  country: string;
  state: string;
  city: string;
  address_line: string;
  zip: string;
  latitude?: string;
  longitude?: string;
};

export type Product = {
  id: string;
  concrete_type: string;
  price_per_m3: number;
};

export type Plant = {
  id: string;
  name: string;
  address?: string;
  country?: string;
  state?: string;
  city?: string;
  latitude?: string;
  longitude?: string;
};

export type Order = {
  id: string;
  order_number: string;
  customer_id: string;
  project_id: string;
  plant_id?: string;
  truck_id?: string;
  shipping_method: string;
  payment_method: string;
  volume: number; // m3
  volume_remaining: number; // m3 remaining to be delivered
  pump: boolean;
  amount: number;
  delivery_date: string;  // YYYY-MM-DD
  delivery_time: string;  // HH:mm
  status: 'pending' | 'paid' | 'cancelled' | 'in transit' | 'delivered' | 'planned';
  created_at?: string;
  updated_at?: string;
  concrete_type?: string; // optional for edit form compatibility
};

export type Revenue = {
  day: string;
  revenue: number;
};

export type LatestOrder = {
  order_id: string;
  order_number: string;
  customer_id: string;
  project_id: string;
  delivery_date: string;
  delivery_time: string;
  status: 'pending' | 'paid' | 'cancelled' | 'in transit' | 'delivered' | 'planned';
  amount: number;
  customer_name: string;
  project_name: string;
};

export type OrdersTable = {
  order_id: string;
  customer_id: string;
  project_id: string;
  order_number: string;
  delivery_date: string;
  delivery_time: string;
  amount: number;
  status: 'pending' | 'paid' | 'cancelled' | 'in transit' | 'delivered' | 'planned';
  customer_name: string;
  project_name: string;
};

export type CustomerField = {
  id: string;
  name: string;
};

// Additional convenience types expected by UI components
export type CustomersTableType = {
  id: string;
  name: string;
  email: string;
  image_url: string;
  total_invoices: number;
  total_pending: number;
  total_paid: number;
};

export type FormattedCustomersTable = {
  id: string;
  name: string;
  email: string;
  image_url: string;
  total_invoices: number;
  total_pending: string; // formatted string for display
  total_paid: string; // formatted string for display
};

export type ConcreteType = {
  id: string;
  code: string;          // Código técnico: C20, C25, C30...
  price_per_m3: number;  // Precio por metro cúbico
  created_at?: string;
  updated_at?: string;
};

export type OrderForm = {
  id: string;
  order_number: string;
  customer_id: string;
  project_id: string;
  plant_id?: string;
  truck_id?: string;
  shipping_method: string;
  payment_method: string;
  volume: number; // m3
  volume_remaining: number; // m3 remaining to be delivered
  pump: boolean;
  amount: number;
  delivery_date: string;  // YYYY-MM-DD
  delivery_time: string;  // HH:mm
  status: 'pending' | 'paid' | 'cancelled' | 'in transit' | 'delivered' | 'planned';
  address?: string;
  country?: string;
  state?: string;
  city?: string;
  zip?: string;
  latitude?: number | null;
  longitude?: number | null;
  concrete_type?: string;
  created_at?: string;
  updated_at?: string;
};

export type PlanificationForm = {
  id: string;
  order_id: string;
  planned_quantity: number; // m3
  scheduled_date: string;   // YYYY-MM-DD
  scheduled_time: string;   // HH:mm
  truck_id: string;
  driver_id: string;
  plant_id?: string;
  status: 'planned' | 'in transit' | 'delivered' | 'cancelled' | 'dosed';
  created_at?: string;
  updated_at?: string;
};