// This file contains placeholder data that you'll be replacing with real data in the Data Fetching chapter:
// https://nextjs.org/learn/dashboard-app/fetching-data

import { v4 as uuid } from 'uuid';

const users = [
  {
    id: uuid(),
    name: 'Patrick Pérez',
    email: 'patrick@frumecar.com',
    password: '123456',
  },
  {
    id: uuid(),
    name: 'Admin User',
    email: 'admin@frumecar.com',
    password: 'admin123',
  },
];

const customers = [
  {
    id: uuid(),
    name: 'Concretos del Norte S.A.',
    phone: '+57 310 555 8765',
    email: 'ventas@concretosnorte.com',
  },
  {
    id: uuid(),
    name: 'Constructora Andes Ltda.',
    phone: '+57 311 222 9988',
    email: 'contacto@andesltda.com',
  },
  {
    id: uuid(),
    name: 'Cementos El Roble',
    phone: '+57 300 654 1122',
    email: 'info@elroble.com',
  },
  {
    id: uuid(),
    name: 'Urban Builders',
    phone: '+57 315 777 4433',
    email: 'ventas@urbanbuilders.com',
  },
];

const projects = [
  {
    id: uuid(),
    customer_id: customers[0].id,
    name: 'Planta Industrial Norte',
    description: 'Construcción de base de concreto para maquinaria pesada.',
  },
  {
    id: uuid(),
    customer_id: customers[1].id,
    name: 'Conjunto Residencial Los Andes',
    description: 'Proyecto de vivienda multifamiliar en Medellín.',
  },
  {
    id: uuid(),
    customer_id: customers[2].id,
    name: 'Centro Logístico El Roble',
    description: 'Pavimentación y estructura de patios industriales.',
  },
  {
    id: uuid(),
    customer_id: customers[3].id,
    name: 'Edificio Urban Plaza',
    description: 'Torre de oficinas y locales comerciales.',
  },
];

const trucks = [
  {
    id: uuid(),
    plate: 'ABC-234',
    driver_name: 'Carlos Méndez',
    driver_phone: '+57 320 456 7890',
    driver_email: 'carlos.mendez@frumecar.com',
    driver_license: 'LMX-2025-001',
    capacity: 8,
  },
  {
    id: uuid(),
    plate: 'XYZ-987',
    driver_name: 'Julián Torres',
    driver_phone: '+57 315 987 2211',
    driver_email: 'julian.torres@frumecar.com',
    driver_license: 'LMX-2025-002',
    capacity: 10,
  },
  {
    id: uuid(),
    plate: 'KLP-456',
    driver_name: 'Laura Ramírez',
    driver_phone: '+57 312 667 3344',
    driver_email: 'laura.ramirez@frumecar.com',
    driver_license: 'LMX-2025-003',
    capacity: 12,
  },
];

const plants = [
  {
    id: uuid(),
    name: 'Planta Norte - Rosales',
    address: 'Cra 45 # 12-34, Zona Industrial Norte',
    country: 'Colombia',
    state: 'Antioquia',
    city: 'Medellín',
    latitude: '6.2518',
    longitude: '-75.5636',
  },
  {
    id: uuid(),
    name: 'Planta Madrid',
    address: 'Cll 10 # 5-20, Polígono Industrial',
    country: 'Colombia',
    state: 'Cundinamarca',
    city: 'Bogotá',
    latitude: '4.7109',
    longitude: '-74.1150',
  },
  {
    id: uuid(),
    name: 'Planta Chapinero',
    address: 'Av. Chapinero 200',
    country: 'Colombia',
    state: 'Cundinamarca',
    city: 'Bogotá',
    latitude: '4.6486',
    longitude: '-74.0746',
  },
];

const orders = [
  {
    id: uuid(),
    order_number: 'ORD-1001',
    customer_id: customers[0].id,
    project_id: projects[0].id,
    plant_id: plants[0].id,
    shipping_method: 'Truck Delivery',
    payment_method: 'Credit',
    amount: 5600,
    details: 'Concreto reforzado para fundación base.',
    country: 'Colombia',
    state: 'Antioquia',
    city: 'Medellín',
    address: 'Cra 45 # 12-34, Zona Industrial Norte',
    zip: '050030',
    longitude: '-75.5636',
    latitude: '6.2518',
    concrete_type: 'C35',
    volume: 7.5,
    volume_remaining: 0,
    truck_id: trucks[0].id,
    pump: 'Yes',
    delivery_date: '2025-11-13',
    delivery_time: '07:00',
    status: 'pending',
  },
  {
    id: uuid(),
    order_number: 'ORD-1002',
    customer_id: customers[1].id,
    project_id: projects[1].id,
    plant_id: plants[1].id,
    shipping_method: 'Truck Delivery',
    payment_method: 'Cash',
    amount: 4200,
    details: 'Entrega de concreto premezclado para losas.',
    country: 'Colombia',
    state: 'Antioquia',
    city: 'Medellín',
    address: 'Av. El Poblado #101-22',
    zip: '050021',
    longitude: '-75.5740',
    latitude: '6.2080',
    concrete_type: 'C25',
    volume: 6.2,
    volume_remaining: 0,
    truck_id: trucks[1].id,
    pump: 'No',
    delivery_date: '2025-11-12',
    delivery_time: '09:30',
    status: 'paid',
  },
  {
    id: uuid(),
    order_number: 'ORD-1003',
    customer_id: customers[2].id,
    project_id: projects[2].id,
    plant_id: plants[1].id,
    shipping_method: 'Truck Delivery',
    payment_method: 'Transfer',
    amount: 8600,
    details: 'Concreto para pavimentación de área de carga.',
    country: 'Colombia',
    state: 'Cundinamarca',
    city: 'Bogotá',
    address: 'Calle 80 #200-55, Parque Logístico Roble',
    zip: '111156',
    longitude: '-74.1150',
    latitude: '4.7109',
    concrete_type: 'C40',
    volume: 10.5,
    volume_remaining: 0,
    truck_id: trucks[2].id,
    pump: 'Yes',
    delivery_date: '2025-11-10',
    delivery_time: '13:00',
    status: 'paid',
  },
  {
    id: uuid(),
    order_number: 'ORD-1004',
    customer_id: customers[3].id,
    project_id: projects[3].id,
    plant_id: plants[2].id,
    shipping_method: 'Truck Delivery',
    payment_method: 'Credit',
    amount: 9500,
    details: 'Concreto estructural para columnas principales.',
    country: 'Colombia',
    state: 'Valle del Cauca',
    city: 'Cali',
    address: 'Cl. 5 #34-12, Zona Empresarial Sur',
    zip: '760045',
    longitude: '-76.5320',
    latitude: '3.4516',
    concrete_type: 'C45',
    volume: 12.0,
    volume_remaining: 0,
    truck_id: trucks[1].id,
    pump: 'Yes',
    delivery_date: '2025-11-09',
    delivery_time: '10:15',
    status: 'pending',
  },
];

const concreteTypes = [
  {
    id: uuid(),
    code: "C20",
    price_per_m3: 85
  },
  {
    id: uuid(),
    code: "C25",
    price_per_m3: 95
  },
  {
    id: uuid(),
    code: "C30",
    price_per_m3: 110
  },
  {
    id: uuid(),
    code: "C35",
    price_per_m3: 125
  },
  {
    id: uuid(),
    code: "C40",
    price_per_m3: 145
  },
  {
    id: uuid(),
    code: "C45",
    price_per_m3: 165
  },
  {
    id: uuid(),
    code: "C50",
    price_per_m3: 180
  }
];
export { users, customers, projects, trucks, orders, concreteTypes, plants };
