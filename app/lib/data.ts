import postgres from 'postgres';
import {
  Revenue,
  LatestOrder,
  OrdersTable,
  CustomerField,
  OrderForm,
  Truck
} from './definitions';
import { formatCurrency } from './utils';

const sql = postgres(process.env.POSTGRES_URL!, { ssl: 'require' });

export async function fetchRevenue() {
  try {
    // Artificially delay a response for demo purposes.
    // Don't do this in production :)

    // console.log('Fetching revenue data...');
    // await new Promise((resolve) => setTimeout(resolve, 3000));

    const data = await sql<Revenue[]>`
    SELECT EXTRACT(DAY FROM orders.created_at) AS "day", SUM(orders.amount) AS "revenue"
    FROM orders
    GROUP BY "day"
    ORDER BY "day" ASC`;

    // console.log('Data fetch completed after 3 seconds.');

    return data;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch revenue data.');
  }
}

export async function fetchLatestOrders() {
  try {
    const data = await sql<LatestOrder[]>`
      SELECT orders.id AS order_id, orders.order_number, orders.customer_id, orders.project_id,
            customers.name AS customer_name, projects.name AS project_name,
            orders.amount, orders.status, orders.delivery_date, orders.delivery_time
      FROM orders
      JOIN customers ON orders.customer_id = customers.id
      JOIN projects ON orders.project_id = projects.id
      ORDER BY orders.created_at DESC
      LIMIT 5`;

    const latestOrders = data.map((order) => ({
      ...order,
    }));
    return latestOrders;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch the latest invoices.');
  }
}

export async function fetchCardData() {
  try {
    const orderCountPromise = sql`SELECT COUNT(*) FROM orders`;
    const customerCountPromise = sql`SELECT COUNT(*) FROM customers`;

    const orderStatusPromise = sql`
      SELECT
        COALESCE(SUM(CASE WHEN status = 'paid' THEN amount END), 0)      AS paid,
        COUNT(CASE WHEN status = 'pending' THEN 1 END)   AS pending,
        COUNT(CASE WHEN status = 'cancelled' THEN 1 END) AS cancelled,
        COUNT(CASE WHEN status = 'in transit' THEN 1 END) AS in_transit,
        COUNT(CASE WHEN status = 'delivered' THEN 1 END) AS delivered
      FROM orders
    `;

    const data = await Promise.all([
      orderCountPromise,
      customerCountPromise,
      orderStatusPromise,
    ]);

    const numberOfOrders = Number(data[0][0].count ?? '0');
    const numberOfCustomers = Number(data[1][0].count ?? '0');

    const {
      paid,
      pending,
      cancelled,
      in_transit,
      delivered,
    } = data[2][0];

    return {
      numberOfCustomers,
      numberOfOrders,
      totalPaidOrders: formatCurrency(paid),
      totalPendingOrders: Number(pending),
      totalCancelledOrders: Number(cancelled),
      totalInTransitOrders: Number(in_transit),
      totalDeliveredOrders: Number(delivered),
    };
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch card data.');
  }
}

const ITEMS_PER_PAGE = 6;

export async function fetchFilteredOrders(
  query: string,
  currentPage: number,
) {
  const offset = (currentPage - 1) * ITEMS_PER_PAGE;

  try {
    const orders = await sql<OrdersTable[]>`
      SELECT
        orders.id AS order_id,
        orders.customer_id,
        orders.project_id,
        orders.order_number,
        orders.delivery_date,
        orders.delivery_time,
        orders.amount,
        orders.status,
        customers.name AS customer_name,
        projects.name AS project_name
      FROM orders
      JOIN projects ON orders.project_id = projects.id
      JOIN customers ON orders.customer_id = customers.id
      WHERE
        customers.name ILIKE ${`%${query}%`} OR
        projects.name ILIKE ${`%${query}%`} OR
        orders.amount::text ILIKE ${`%${query}%`} OR
        orders.order_number ILIKE ${`%${query}%`} OR
        orders.delivery_date::text ILIKE ${`%${query}%`} OR
        orders.delivery_time::text ILIKE ${`%${query}%`} OR
        orders.status ILIKE ${`%${query}%`}
      ORDER BY orders.created_at DESC
      LIMIT ${ITEMS_PER_PAGE} OFFSET ${offset}
    `;

    return orders;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch invoices.');
  }
}


export async function fetchOrdersPages(query: string) {
  try {
    const data = await sql`SELECT COUNT(*)
    FROM orders
    JOIN projects ON orders.project_id = projects.id
    JOIN customers ON orders.customer_id = customers.id
    WHERE
      customers.name ILIKE ${`%${query}%`} OR
      projects.name ILIKE ${`%${query}%`} OR
      orders.amount::text ILIKE ${`%${query}%`} OR
      orders.order_number ILIKE ${`%${query}%`} OR
      orders.delivery_date::text ILIKE ${`%${query}%`} OR
      orders.delivery_time::text ILIKE ${`%${query}%`} OR
      orders.status ILIKE ${`%${query}%`}
  `;

    const totalPages = Math.ceil(Number(data[0].count) / ITEMS_PER_PAGE);
    return totalPages;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch total number of invoices.');
  }
}

export async function fetchOrderById(id: string) {
  try {
    const data = await sql<OrderForm[]>`
      SELECT
        orders.id,
        orders.order_number,
        orders.customer_id,
        orders.project_id,
        orders.plant_id,
        orders.truck_id,
        orders.shipping_method,
        orders.payment_method,
        orders.amount,
        orders.details,
        orders.country,
        orders.state,
        orders.city,
        orders.address,
        orders.zip,
        orders.longitude,
        orders.latitude,
        orders.concrete_type,
        orders.volume,
        orders.pump,
        orders.delivery_date,
        orders.delivery_time,
        orders.status
      FROM orders
      WHERE orders.id = ${id};
    `;

    const order = data.map((order) => {
      // Convert delivery_date to YYYY-MM-DD format if it exists
      let formattedDeliveryDate = '';
      if (order.delivery_date) {
        const date = new Date(order.delivery_date);
        if (!isNaN(date.getTime())) {
          formattedDeliveryDate = date.toISOString().split('T')[0];
        }
      }

      return {
        ...order,
        delivery_date: formattedDeliveryDate,
        latitude: order.latitude ? Number(order.latitude) : null,
        longitude: order.longitude ? Number(order.longitude) : null,
      };
    });

    return order[0];
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch invoice.');
  }
}

export async function fetchCustomers() {
  try {
    const customers = await sql<CustomerField[]>`
      SELECT
        id,
        name
      FROM customers
      ORDER BY name ASC
    `;

    return customers;
  } catch (err) {
    console.error('Database Error:', err);
    throw new Error('Failed to fetch all customers.');
  }
}

export async function fetchTrucks() {
  try {
    const trucks = await sql<Truck[]>`
      SELECT
        id,
        plate
      FROM trucks
      ORDER BY plate ASC
    `;

    return trucks;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch invoice.');
  }
}

export async function fetchPlants() {
  try {
    const plants = await sql`
      SELECT id, name
      FROM plants
      ORDER BY name ASC
    `;
    return plants;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch plants.');
  }
}

export async function fetchPlannedOrdersByPlantTruckDateAndTime(plantId: string, scheduled_date?: string) {
  try {
    const rows = await sql`
      SELECT p.id, p.order_id, o.order_number, o.volume, p.planned_quantity, p.scheduled_date, p.scheduled_time, p.truck_id, t.plate AS truck_plate, p.status
      FROM planned_orders p
      JOIN orders o ON p.order_id = o.id
      LEFT JOIN trucks t ON p.truck_id = t.id
      WHERE p.plant_id = ${plantId}
      ${scheduled_date ? sql`AND p.scheduled_date::date = ${scheduled_date}::date` : sql``}
      ORDER BY p.scheduled_time ASC, t.plate ASC
    `;

    return rows;
  } catch (error) {
    console.error('Database Error fetching planned orders:', error);
    throw new Error('Failed to fetch planned orders for plant');
  }
}

export async function fetchPlannedOrderById(id: string) {
  try {
    const rows = await sql`
      SELECT p.id, p.order_id, o.order_number, o.volume, o.volume_remaining, p.planned_quantity, p.scheduled_date, p.scheduled_time, p.truck_id, t.plate AS truck_plate
      FROM planned_orders p
      JOIN orders o ON p.order_id = o.id
      LEFT JOIN trucks t ON p.truck_id = t.id
      WHERE p.id = ${id}
    `;

    if (rows.length === 0) return null;

    const order = rows[0];
    return {
      ...order,
      scheduled_date: order.scheduled_date instanceof Date ? order.scheduled_date.toISOString().split('T')[0] : String(order.scheduled_date),
      scheduled_time: String(order.scheduled_time),
      volume: Number(order.volume),
      volume_remaining: Number(order.volume_remaining),
      planned_quantity: Number(order.planned_quantity)
    };
  } catch (error) {
    console.error('Database Error fetching planned order:', error);
    throw new Error('Failed to fetch planned order');
  }
}

export async function fetchFilteredTrucks(query: string, currentPage: number) {
  const offset = (currentPage - 1) * ITEMS_PER_PAGE;
  try {
    const trucks = await sql<Truck[]>`
      SELECT
        id,
        plate,
        driver_name,
        driver_phone,
        driver_email,
        driver_license,
        capacity
      FROM trucks
      WHERE
        plate ILIKE ${`%${query}%`} OR
        driver_name ILIKE ${`%${query}%`}
      ORDER BY plate ASC
      LIMIT ${ITEMS_PER_PAGE} OFFSET ${offset}
    `;
    return trucks;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch trucks.');
  }
}

export async function fetchTrucksPages(query: string) {
  try {
    const count = await sql`SELECT COUNT(*)
    FROM trucks
    WHERE
      plate ILIKE ${`%${query}%`} OR
      driver_name ILIKE ${`%${query}%`}
  `;

    const totalPages = Math.ceil(Number(count[0].count) / ITEMS_PER_PAGE);
    return totalPages;
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch total number of trucks.');
  }
}

export async function fetchTruckById(id: string) {
  try {
    const data = await sql<Truck[]>`
      SELECT
        id,
        plate,
        driver_name,
        driver_phone,
        driver_email,
        driver_license,
        capacity
      FROM trucks
      WHERE id = ${id}
    `;

    return data[0];
  } catch (error) {
    console.error('Database Error:', error);
    throw new Error('Failed to fetch truck.');
  }
}

// export async function fetchFilteredCustomers(query: string) {
//   try {
//     const data = await sql<CustomersTableType[]>`
// 		SELECT
// 		  customers.id,
// 		  customers.name,
// 		  customers.email,
// 		  customers.image_url,
// 		  COUNT(invoices.id) AS total_invoices,
// 		  SUM(CASE WHEN invoices.status = 'pending' THEN invoices.amount ELSE 0 END) AS total_pending,
// 		  SUM(CASE WHEN invoices.status = 'paid' THEN invoices.amount ELSE 0 END) AS total_paid
// 		FROM customers
// 		LEFT JOIN invoices ON customers.id = invoices.customer_id
// 		WHERE
// 		  customers.name ILIKE ${`%${query}%`} OR
//         customers.email ILIKE ${`%${query}%`}
// 		GROUP BY customers.id, customers.name, customers.email, customers.image_url
// 		ORDER BY customers.name ASC
// 	  `;

//     const customers = data.map((customer) => ({
//       ...customer,
//       total_pending: formatCurrency(customer.total_pending),
//       total_paid: formatCurrency(customer.total_paid),
//     }));

//     return customers;
//   } catch (err) {
//     console.error('Database Error:', err);
//     throw new Error('Failed to fetch customer table.');
//   }
// }
