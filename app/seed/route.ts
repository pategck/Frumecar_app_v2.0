import bcrypt from 'bcrypt';
import postgres from 'postgres';
import { users, customers, projects, trucks, orders, concreteTypes, plants } from '../lib/placeholder-data';

const sql = postgres(process.env.POSTGRES_URL!, { ssl: 'require' });

async function seedUsers() {
  await sql`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`;
  await sql`
    CREATE TABLE IF NOT EXISTS users (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password TEXT NOT NULL
    );
  `;

  const insertedUsers = await Promise.all(
    users.map(async (user) => {
      const hashedPassword = await bcrypt.hash(user.password, 10);
      return sql`
        INSERT INTO users (id, name, email, password)
        VALUES (${user.id}, ${user.name}, ${user.email}, ${hashedPassword})
        ON CONFLICT (id) DO NOTHING;
      `;
    }),
  );

  return insertedUsers;
}

// ----------------------------------------------
// CUSTOMERS
// ----------------------------------------------

async function seedCustomers() {
  await sql`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`;

  await sql`
    CREATE TABLE IF NOT EXISTS customers (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      phone VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE
    );
  `;

  const insertedCustomers = await Promise.all(
    customers.map(
      (customer) => sql`
        INSERT INTO customers (id, name, phone, email)
        VALUES (${customer.id}, ${customer.name}, ${customer.phone}, ${customer.email})
        ON CONFLICT (id) DO NOTHING;
      `,
    ),
  );

  return insertedCustomers;
}

// ----------------------------------------------
// PROJECTS
// ----------------------------------------------

async function seedProjects() {
  await sql`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`;

  await sql`
    CREATE TABLE IF NOT EXISTS projects (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      name VARCHAR(255) NOT NULL,
      description TEXT
    );
  `;

  const insertedProjects = await Promise.all(
    projects.map(
      (projects) => sql`
        INSERT INTO projects (id, customer_id, name, description)
        VALUES (${projects.id}, ${projects.customer_id}, ${projects.name}, ${projects.description})
        ON CONFLICT (id) DO NOTHING;
      `,
    ),
  );

  return insertedProjects;
}

// ----------------------------------------------
// TRUCKS
// ----------------------------------------------

async function seedTrucks() {
  await sql`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`;

  await sql`
    CREATE TABLE IF NOT EXISTS trucks (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      plate VARCHAR(20) NOT NULL UNIQUE,
      driver_name VARCHAR(255) NOT NULL,
      driver_phone VARCHAR(50) NOT NULL,
      driver_email VARCHAR(255) NOT NULL UNIQUE,
      driver_license VARCHAR(100) NOT NULL UNIQUE,
      capacity DECIMAL(10,2)
    );
  `;

  const insertedTrucks = await Promise.all(
    trucks.map(
      (trucks) => sql`
        INSERT INTO trucks (id, plate, driver_name, driver_phone, driver_email, driver_license, capacity)
        VALUES (${trucks.id}, ${trucks.plate}, ${trucks.driver_name}, ${trucks.driver_phone}, ${trucks.driver_email}, ${trucks.driver_license}, ${trucks.capacity})
        ON CONFLICT (id) DO NOTHING;
      `,
    ),
  );

  return insertedTrucks;
}

// ----------------------------------------------
// PLANTS
// ----------------------------------------------

async function seedPlants() {
  await sql`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`;

  await sql`
    CREATE TABLE IF NOT EXISTS plants (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      address TEXT,
      country VARCHAR(100),
      state VARCHAR(100),
      city VARCHAR(100),
      latitude VARCHAR(50),
      longitude VARCHAR(50),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  const insertedPlants = await Promise.all(
    plants.map(
      (p) => sql`
        INSERT INTO plants (id, name, address, country, state, city, latitude, longitude)
        VALUES (${p.id}, ${p.name}, ${p.address}, ${p.country}, ${p.state}, ${p.city}, ${p.latitude}, ${p.longitude})
        ON CONFLICT (id) DO NOTHING;
      `,
    ),
  );

  return insertedPlants;
}

// ----------------------------------------------
// ORDERS
// ----------------------------------------------

async function seedOrders() {
  await sql`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`;

  await sql`
    CREATE TABLE IF NOT EXISTS orders (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      order_number VARCHAR(20) NOT NULL UNIQUE,
      customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
      project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
      plant_id UUID NULL REFERENCES plants(id) ON DELETE SET NULL,
      truck_id UUID NOT NULL REFERENCES trucks(id),
      shipping_method VARCHAR(50) NOT NULL,
      payment_method VARCHAR(50) NOT NULL,
      amount DECIMAL(10,2) NOT NULL,
      details TEXT,
      country VARCHAR(100),
      state VARCHAR(100),
      city VARCHAR(100),
      address TEXT,
      zip VARCHAR(10),
      longitude VARCHAR(50),
      latitude VARCHAR(50),
      concrete_type VARCHAR(50),
      volume DECIMAL(10,2),
      volume_remaining DECIMAL(10,2),
      pump BOOLEAN,
      delivery_date DATE NOT NULL,
      delivery_time TIME NOT NULL,
      status VARCHAR(20) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  const insertedOrders = await Promise.all(
    orders.map(
      (orders) => sql`
        INSERT INTO orders (id, order_number, customer_id, project_id, plant_id, truck_id,
          shipping_method, payment_method, amount, details,
          country, state, city, address, zip, longitude, latitude,
          concrete_type, volume, volume_remaining, pump, delivery_date, delivery_time, status)
        VALUES (${orders.id}, ${orders.order_number}, ${orders.customer_id}, ${orders.project_id}, ${orders.plant_id || null}, ${orders.truck_id},
          ${orders.shipping_method}, ${orders.payment_method}, ${orders.amount}, ${orders.details},
          ${orders.country}, ${orders.state}, ${orders.city}, ${orders.address}, ${orders.zip}, ${orders.longitude}, ${orders.latitude},
          ${orders.concrete_type}, ${orders.volume}, ${orders.volume_remaining}, ${orders.pump.toLowerCase() === 'yes'}, ${orders.delivery_date}, ${orders.delivery_time}, ${orders.status})
        ON CONFLICT (id) DO NOTHING;
      `,
    ),
  );

  return insertedOrders;
}

// ----------------------------------------------
// CONCRETE TYPES
// ----------------------------------------------

async function seedConcreteTypes() {
  await sql`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`;

  await sql`
    CREATE TABLE IF NOT EXISTS concrete_types (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      code VARCHAR(20) NOT NULL UNIQUE,
      price_per_m3 DECIMAL(10,2) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;

  const insertedConcreteTypes = await Promise.all(
    concreteTypes.map(
      (type) => sql`
        INSERT INTO concrete_types (id, code, price_per_m3)
        VALUES (${type.id}, ${type.code}, ${type.price_per_m3})
        ON CONFLICT (id) DO NOTHING;
      `,
    ),
  );

  return insertedConcreteTypes;
}

// ----------------------------------------------
// PLANNED ORDERS
// ----------------------------------------------

async function seedPlanification() {
  await sql`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`;
  
  await sql`
    CREATE TABLE IF NOT EXISTS planned_orders (
      id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
      order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      planned_quantity DECIMAL(10,2) NOT NULL,
      scheduled_date DATE NOT NULL,
      scheduled_time TIME NOT NULL,
      truck_id UUID NOT NULL REFERENCES trucks(id),
      driver_id UUID NOT NULL REFERENCES users(id),
      plant_id UUID NULL REFERENCES plants(id) ON DELETE SET NULL,
      status VARCHAR(20) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `;
  
  // No placeholder data for planned orders yet
}

// ----------------------------------------------
// MAIN SEED FUNCTION
// ----------------------------------------------

export async function GET() {
  try {
    const result = await sql.begin(async (sql) => {
      await seedUsers();
      await seedCustomers();
      await seedProjects();
      await seedTrucks();
      await seedPlants();
      await seedConcreteTypes();
      await seedOrders();
      await seedPlanification();
  });

    return Response.json({ message: 'Database seeded successfully✅' });
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    return Response.json({ error }, { status: 500 });
  }
}
