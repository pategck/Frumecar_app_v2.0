'use server';

// Obtener órdenes por planta
export async function getOrdersByPlant(plantId: string) {
    try {
        const orders = await sql`
            SELECT * FROM orders WHERE plant_id = ${plantId} ORDER BY delivery_date DESC, delivery_time DESC
        `;
        return { success: true, data: orders };
    } catch (error) {
        console.error('Error fetching orders by plant:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Error al obtener órdenes por planta' };
    }
}

import { z } from 'zod';
import bcrypt from 'bcrypt';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import postgres from 'postgres';
import { v4 as uuidv4 } from 'uuid';
import { signIn } from '@/auth';
import { AuthError } from 'next-auth';

const sql = postgres(process.env.POSTGRES_URL!, { ssl: 'require' });

// ===== SCHEMAS =====

const FormSchema = z.object({
    id: z.string(),
    customerId: z.string(),
    amount: z.coerce.number(),
    status: z.enum(['pending', 'paid']),
    date: z.string(),
});

const CreateOrder = FormSchema.omit({ id: true, date: true});
const UpdateOrder = FormSchema.omit({ id: true, date: true });

// Customer creation schema
const CreateCustomerSchema = z.object({
    name: z.string().min(1, 'Customer name is required'),
    phone: z.string().min(1, 'Phone is required'),
    email: z.string().email('Invalid email'),
});

// Project creation schema
const CreateProjectSchema = z.object({
    customer_id: z.string().min(1, 'Customer ID is required'),
    name: z.string().min(1, 'Project name is required'),
    description: z.string().optional(),
});

// Order creation schema (for new order form)
const CreateOrderNewSchema = z.object({
    order_number: z.string().min(1, 'Número de orden requerido'),
    customer_id: z.string().min(1, 'ID de cliente requerido'),
    project_id: z.string().min(1, 'ID de proyecto requerido'),
    product_id: z.string().min(1, 'ID de producto requerido'),
    volume: z.coerce.number().positive('La cantidad debe ser positiva'),
    truck_id: z.string().min(1, 'ID de camión requerido'),
    pump: z.enum(['Yes', 'No']).default('No'),
    delivery_date: z.string().min(1, 'Fecha de entrega requerida'),
    delivery_time: z.string().min(1, 'Hora de entrega requerida'),
    shipping_method: z.enum(['truck_delivery', 'receive_in_plant']).default('truck_delivery'),
    payment_method: z.string().min(1, 'Método de pago requerido'),
    address: z.string().min(1, 'Dirección requerida'),
    country: z.string().min(1, 'País requerido'),
    city: z.string().min(1, 'Ciudad requerida'),
    state: z.string().min(1, 'Estado/Región requerido'),
    zip: z.string().min(1, 'Código postal requerido'),
    latitude: z.coerce.number().optional(),
    longitude: z.coerce.number().optional(),
    amount: z.coerce.number().positive('El monto debe ser positivo'),
    plant_id: z.string().optional(),
    status: z.enum(['pending', 'paid', 'cancelled', 'in transit', 'delivered', 'planned']).default('pending'),
});

// ===== ACTIONS =====

// Create a new customer
export async function createCustomer(formData: FormData) {
    try {
        const { name, phone, email } = CreateCustomerSchema.parse({
            name: formData.get('name'),
            phone: formData.get('phone'),
            email: formData.get('email'),
        });

        const id = uuidv4();
        
        await sql`
            INSERT INTO customers (id, name, phone, email)
            VALUES (${id}, ${name}, ${phone}, ${email})
        `;

        revalidatePath('/dashboard/orders');
        return { success: true, id, message: 'Customer created successfully' };
    } catch (error) {
        console.error('Error creating customer:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Failed to create customer' };
    }
}

// Get all projects for a customer
export async function getProjectsByCustomer(customerId: string) {
    try {
        const projects = await sql`
            SELECT id, name, description
            FROM projects
            WHERE customer_id = ${customerId}
            ORDER BY name ASC
        `;
        return { success: true, data: projects };
    } catch (error) {
        console.error('Error fetching projects:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Failed to fetch projects' };
    }
}

// Create a new project
export async function createProject(formData: FormData) {
    try {
        const { customer_id, name, description } = CreateProjectSchema.parse({
            customer_id: formData.get('customer_id'),
            name: formData.get('name'),
            description: formData.get('description') || undefined,
        });

        const id = uuidv4();
        
        await sql`
            INSERT INTO projects (id, customer_id, name, description)
            VALUES (${id}, ${customer_id}, ${name}, ${description || null})
        `;

        revalidatePath('/dashboard/orders');
        return { success: true, id, message: 'Project created successfully' };
    } catch (error) {
        console.error('Error creating project:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Failed to create project' };
    }
}

// Create a new order (main function)
export async function createNewOrder(formData: FormData) {
    try {
        const parsed = CreateOrderNewSchema.parse({
            order_number: formData.get('order_number'),
            customer_id: formData.get('customer_id'),
            project_id: formData.get('project_id'),
            product_id: formData.get('product_id'),
            volume: formData.get('volume'),
            truck_id: formData.get('truck_id'),
            pump: formData.get('pump'),
            delivery_date: formData.get('delivery_date'),
            delivery_time: formData.get('delivery_time'),
            shipping_method: formData.get('shipping_method'),
            payment_method: formData.get('payment_method'),
            address: formData.get('address'),
            country: formData.get('country'),
            city: formData.get('city'),
            state: formData.get('state'),
            zip: formData.get('zip'),
            latitude: formData.get('latitude'),
            longitude: formData.get('longitude'),
            amount: formData.get('amount'),
            plant_id: formData.get('plant_id'),
            status: formData.get('status') || 'pending',
        });

        const id = uuidv4();
        
        // Get the concrete_type code from the product_id
        const productResult = await sql`
            SELECT code FROM concrete_types WHERE id = ${parsed.product_id}
        `;
        const concreteTypeCode = productResult && productResult.length > 0 ? productResult[0].code : 'Unknown';
        
        // Insert order including plant_id (DB migration should add the column).
        await sql`
            INSERT INTO orders (
                id, order_number, customer_id, project_id, plant_id, concrete_type,
                volume, truck_id, pump, delivery_date, delivery_time,
                shipping_method, payment_method, address, country, city, state, zip,
                latitude, longitude, amount, status, created_at, updated_at
            )
            VALUES (
                ${id}, ${parsed.order_number}, ${parsed.customer_id}, ${parsed.project_id}, ${parsed.plant_id || null}, ${concreteTypeCode},
                ${parsed.volume}, ${parsed.truck_id}, ${parsed.pump === 'Yes'}, ${parsed.delivery_date}, ${parsed.delivery_time},
                ${parsed.shipping_method}, ${parsed.payment_method}, ${parsed.address}, ${parsed.country}, ${parsed.city}, ${parsed.state}, ${parsed.zip},
                ${parsed.latitude || null}, ${parsed.longitude || null}, ${parsed.amount}, ${parsed.status}, NOW(), NOW()
            )
        `;

        revalidatePath('/dashboard/orders');
        return { success: true, id, message: 'Orden creada exitosamente' };
    } catch (error) {
        console.error('Error creating order:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Error al crear la orden' };
    }
}

// Legacy function (kept for backward compatibility)
export async function createOrder(formData: FormData) {
    const { customerId, amount, status } = CreateOrder.parse({
        customerId: formData.get('customerId'),
        amount: formData.get('amount'),
        status: formData.get('status'),
    });
    const amountInCents = amount * 100;
    const date = new Date().toISOString().split('T')[0];

    await sql`
        INSERT INTO invoices (customer_id, amount, status, date)
        VALUES (${customerId}, ${amountInCents}, ${status}, ${date})
    `;

    revalidatePath('/dashboard/orders');
}

// ===== NEW FUNCTIONS FOR ORDER FORM =====

// Generate next order number
export async function generateNextOrderNumber() {
    try {
        const result = await sql`
            SELECT order_number FROM orders 
            ORDER BY CAST(SUBSTRING(order_number, 5) AS INTEGER) DESC 
            LIMIT 1
        `;

        if (!result || result.length === 0) {
            return { success: true, orderNumber: 'ORD-1001' };
        }

        const lastOrder = result[0];
        const lastNumber = parseInt(lastOrder.order_number.split('-')[1] || '0');
        const nextNumber = (lastNumber + 1).toString().padStart(4, '0');
        
        return { success: true, orderNumber: `ORD-${nextNumber}` };
    } catch (error) {
        console.error('Error generating order number:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Error al generar número de orden' };
    }
}

// Get all products (concrete types)
export async function getProducts() {
    try {
        // Tomamos los tipos de concreto desde la tabla concrete_types
        const products = await sql`
            SELECT id, code AS concrete_type, price_per_m3
            FROM concrete_types
            ORDER BY code ASC
        `;

        // postgres devuelve DECIMAL/NUMERIC como string — convertir a number
        const parsed = (products || []).map((p: any) => ({
            id: p.id,
            concrete_type: p.concrete_type,
            price_per_m3: p.price_per_m3 !== null && p.price_per_m3 !== undefined ? Number(p.price_per_m3) : 0,
        }));

        return { success: true, data: parsed };
    } catch (error) {
        console.error('Error fetching products:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Error al obtener productos' };
    }
}

// Get all trucks
export async function getTrucks() {
    try {
        const trucks = await sql`
            SELECT id, plate, driver_name, driver_phone, driver_email, driver_license, capacity
            FROM trucks
            ORDER BY plate ASC
        `;
        return { success: true, data: trucks };
    } catch (error) {
        console.error('Error fetching trucks:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Error al obtener camiones' };
    }
}

const TruckSchema = z.object({
  id: z.string(),
  plate: z.string().min(1, 'La matrícula es requerida'),
  driver_name: z.string().min(1, 'El nombre del conductor es requerido'),
  driver_phone: z.string().optional(),
  driver_email: z.string().email('Email inválido').optional().or(z.literal('')),
  driver_license: z.string().optional(),
  capacity: z.coerce.number().gt(0, 'La capacidad debe ser mayor a 0').lte(10, 'La capacidad máxima es 10'),
});

const CreateTruckSchema = TruckSchema.omit({ id: true });
const UpdateTruckSchema = TruckSchema.omit({ id: true });

export type TruckState = {
  errors?: {
    plate?: string[];
    driver_name?: string[];
    driver_phone?: string[];
    driver_email?: string[];
    driver_license?: string[];
    capacity?: string[];
  };
  message?: string | null;
};

export async function createTruck(prevState: TruckState, formData: FormData) {
    const validatedFields = CreateTruckSchema.safeParse({
        plate: formData.get('plate'),
        driver_name: formData.get('driver_name'),
        driver_phone: formData.get('driver_phone'),
        driver_email: formData.get('driver_email'),
        driver_license: formData.get('driver_license'),
        capacity: formData.get('capacity'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Faltan campos requeridos. Error al crear camión.',
        };
    }

    const { plate, driver_name, driver_phone, driver_email, driver_license, capacity } = validatedFields.data;

    try {
        await sql`
        INSERT INTO trucks (plate, driver_name, driver_phone, driver_email, driver_license, capacity)
        VALUES (${plate}, ${driver_name}, ${driver_phone || null}, ${driver_email || null}, ${driver_license || null}, ${capacity})
        `;
    } catch (error) {
        return {
            message: 'Error de base de datos: Fallo al crear camión.',
        };
    }

    revalidatePath('/dashboard/trucks');
    redirect('/dashboard/trucks');
}

export async function updateTruck(id: string, prevState: TruckState, formData: FormData) {
    const validatedFields = UpdateTruckSchema.safeParse({
        plate: formData.get('plate'),
        driver_name: formData.get('driver_name'),
        driver_phone: formData.get('driver_phone'),
        driver_email: formData.get('driver_email'),
        driver_license: formData.get('driver_license'),
        capacity: formData.get('capacity'),
    });

    if (!validatedFields.success) {
        return {
            errors: validatedFields.error.flatten().fieldErrors,
            message: 'Faltan campos requeridos. Error al actualizar camión.',
        };
    }

    const { plate, driver_name, driver_phone, driver_email, driver_license, capacity } = validatedFields.data;

    try {
        await sql`
        UPDATE trucks
        SET plate = ${plate}, driver_name = ${driver_name}, driver_phone = ${driver_phone || null}, driver_email = ${driver_email || null}, driver_license = ${driver_license || null}, capacity = ${capacity}
        WHERE id = ${id}
        `;
    } catch (error) {
        return {
            message: 'Error de base de datos: Fallo al actualizar camión.',
        };
    }

    revalidatePath('/dashboard/trucks');
    redirect('/dashboard/trucks');
}

export async function deleteTruck(id: string) {
    try {
        await sql`DELETE FROM trucks WHERE id = ${id}`;
        revalidatePath('/dashboard/trucks');
        return { message: 'Camión eliminado.' };
    } catch (error) {
        return { message: 'Error de base de datos: Fallo al eliminar camión.' };
    }
}

export async function updateOrder(id: string, formData: FormData) {
    try {
        // Parse using the same schema as create (server-side validation)
        const parsed = CreateOrderNewSchema.parse({
            order_number: formData.get('order_number'),
            customer_id: formData.get('customer_id'),
            project_id: formData.get('project_id'),
            product_id: formData.get('product_id'),
            volume: formData.get('volume'),
            truck_id: formData.get('truck_id'),
            pump: formData.get('pump'),
            delivery_date: formData.get('delivery_date'),
            delivery_time: formData.get('delivery_time'),
            shipping_method: formData.get('shipping_method'),
            payment_method: formData.get('payment_method'),
            address: formData.get('address'),
            country: formData.get('country'),
            city: formData.get('city'),
            state: formData.get('state'),
            zip: formData.get('zip'),
            latitude: formData.get('latitude'),
            longitude: formData.get('longitude'),
            amount: formData.get('amount'),
            plant_id: formData.get('plant_id'),
            status: formData.get('status') || 'pending',
        });

        // Resolve concrete_type from product_id (table concrete_types)
        const productResult = await sql`
            SELECT code FROM concrete_types WHERE id = ${parsed.product_id}
        `;
        const concreteTypeCode = productResult && productResult.length > 0 ? productResult[0].code : null;

        await sql`
            UPDATE orders SET
                order_number = ${parsed.order_number},
                customer_id = ${parsed.customer_id},
                project_id = ${parsed.project_id},
                concrete_type = ${concreteTypeCode},
                volume = ${parsed.volume},
                truck_id = ${parsed.truck_id},
                pump = ${parsed.pump === 'Yes'},
                delivery_date = ${parsed.delivery_date},
                delivery_time = ${parsed.delivery_time},
                shipping_method = ${parsed.shipping_method},
                payment_method = ${parsed.payment_method},
                address = ${parsed.address},
                country = ${parsed.country},
                city = ${parsed.city},
                state = ${parsed.state},
                zip = ${parsed.zip},
                latitude = ${parsed.latitude || null},
                longitude = ${parsed.longitude || null},
                plant_id = ${parsed.plant_id || null},
                amount = ${parsed.amount},
                status = ${parsed.status},
                updated_at = NOW()
            WHERE id = ${id}
        `;

        revalidatePath('/dashboard/orders');
        redirect('/dashboard/orders');
    } catch (error) {
        console.error('Error updating order:', error);
        throw error instanceof Error ? error : new Error('Error al actualizar la orden');
    }
}

export async function deleteOrder(id: string) {
  await sql`DELETE FROM orders WHERE id = ${id}`;
  revalidatePath('/dashboard/orders');
}

export async function authenticate(
  prevState: string | undefined,
  formData: FormData,
) {
  try {
    await signIn('credentials', formData);
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case 'CredentialsSignin':
          return 'Invalid credentials.';
        default:
          return 'Something went wrong.';
      }
    }
    throw error;
  }
}

// Get all plants
export async function getPlants() {
    try {
        const plants = await sql`
            SELECT id, name, address, country, state, city, latitude, longitude
            FROM plants
            ORDER BY name ASC
        `;
        return { success: true, data: plants };
    } catch (error) {
        console.error('Error fetching plants from DB, falling back to placeholder data:', error);
        // Fallback to placeholder data if table doesn't exist or DB query fails
        try {
            const pd = await import('./placeholder-data');
            return { success: true, data: pd.plants || [] };
        } catch (err) {
            return { success: false, error: error instanceof Error ? error.message : 'Error al obtener plantas' };
        }
    }
}

// Get planned orders by plant
export async function getPlannedOrdersByPlant(plantId: string) {
    try {
        const rows = await sql`
            SELECT p.id, p.order_id, o.order_number, o.volume, o.volume_remaining, p.planned_quantity, p.scheduled_date, p.scheduled_time, p.truck_id, t.plate AS truck_plate
            FROM planned_orders p
            JOIN orders o ON p.order_id = o.id
            LEFT JOIN trucks t ON p.truck_id = t.id
            WHERE p.plant_id = ${plantId}
            ORDER BY p.scheduled_date ASC, p.scheduled_time ASC, t.plate ASC
        `;
        return { success: true, data: rows };
    } catch (error) {
        console.error('Error fetching planned orders by plant:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Error al obtener planned orders' };
    }
}

// Create a planned order with validations
export async function createPlannedOrder(data: {
    order_id: string;
    planned_quantity: number;
    scheduled_date: string;
    scheduled_time: string;
    truck_id: string;
    plant_id?: string;
}) {
    try {
        const { order_id, planned_quantity, scheduled_date, scheduled_time, truck_id, plant_id } = data;

        if (!order_id || !truck_id || !scheduled_date || !scheduled_time) {
            return { success: false, error: 'Missing required fields' };
        }

        if (typeof planned_quantity !== 'number' || isNaN(planned_quantity) || planned_quantity <= 0) {
            return { success: false, error: 'Planned quantity must be a positive number' };
        }

        if (planned_quantity > 10) {
            return { success: false, error: 'Planned quantity cannot exceed 10 m3' };
        }

        // Check duplicate: same date, time and truck
        const dup = await sql`
            SELECT COUNT(*) AS cnt FROM planned_orders
            WHERE scheduled_date = ${scheduled_date} AND scheduled_time = ${scheduled_time} AND truck_id = ${truck_id}
        `;
        const dupCount = Number(dup && dup[0] && (dup[0] as any).cnt ? (dup[0] as any).cnt : 0);
        if (dupCount > 0) {
            return { success: false, error: 'Ya existe una orden planificada con la misma fecha, hora y camión' };
        }

        // Compute remaining based on order volume minus sum of existing planned quantities
        const orderRes = await sql`
            SELECT id, volume, volume_remaining
            FROM orders WHERE id = ${order_id}
        `;
        if (!orderRes || orderRes.length === 0) {
            return { success: false, error: 'Order not found' };
        }
        const orderRow: any = orderRes[0];

        // Helper to parse numeric DB values that may come as strings with comma decimals
        function parseNumericValue(v: any) {
            if (v === null || v === undefined) return 0;
            if (typeof v === 'string') {
                // replace comma decimal separator with dot, trim whitespace
                v = v.replace(/\s+/g, '').replace(',', '.');
            }
            const n = Number(v);
            return Number.isFinite(n) ? n : 0;
        }

        const volume = parseNumericValue(orderRow.volume);
        // `orders.volume_remaining` is used here as the accumulated planned quantity (starts at 0)
        //const remainingBefore = orders.volume - orders.volume_remaining
        const accumulatedPlanned = parseNumericValue(orderRow.volume_remaining);
        const remainingBefore = Math.max(0, volume - accumulatedPlanned);
        if (planned_quantity > remainingBefore) {
            const msg = `Planned quantity ${planned_quantity} exceeds remaining ${remainingBefore} (volume=${volume}, accumulatedPlanned=${accumulatedPlanned})`;
            // Log raw DB values (before parsing) and parsed values for debugging
            try {
                console.error('Planned quantity exceeds remaining:', {
                    order_id,
                    planned_quantity,
                    // raw DB fields
                    raw_volume: orderRow.volume,
                    raw_volume_remaining: orderRow.volume_remaining,
                    // parsed numeric values
                    volume,
                    accumulatedPlanned,
                    remainingBefore,
                });
            } catch (e) {
                console.error('Error logging planning diagnostic', e);
            }
            return { success: false, error: msg, details: { order_id, planned_quantity, volume, accumulatedPlanned, remainingBefore } };
        }

        // Ensure we have a driver_id for the planned_orders row (planned_orders.driver_id is NOT NULL)
        const truckRes = await sql`
            SELECT id, plate, driver_email FROM trucks WHERE id = ${truck_id}
        `;
        if (!truckRes || truckRes.length === 0) {
            return { success: false, error: 'Truck not found' };
        }
        const truckRow: any = truckRes[0];
        let driverId: string | null = null;
        // Prefer an explicit driver_id column on trucks if available
        if (truckRow.driver_id) {
            driverId = truckRow.driver_id;
        } else if (truckRow.driver_email) {
            const userRes = await sql`
                SELECT id FROM users WHERE email = ${truckRow.driver_email} LIMIT 1
            `;
            if (userRes && userRes.length > 0) {
                driverId = userRes[0].id;
            }
        }
        if (!driverId) {
            // Try to auto-create a users entry for the driver if we have an email on the truck
            if (truckRow.driver_email) {
                try {
                    const existing = await sql`
                        SELECT id FROM users WHERE email = ${truckRow.driver_email} LIMIT 1
                    `;
                    if (existing && existing.length > 0) {
                        driverId = existing[0].id;
                    } else {
                        const newUserId = uuidv4();
                        const pwd = `changeme-${newUserId.slice(0,6)}`;
                        const hashed = await bcrypt.hash(pwd, 10);
                        await sql`
                            INSERT INTO users (id, name, email, password)
                            VALUES (${newUserId}, ${truckRow.driver_name || truckRow.plate}, ${truckRow.driver_email}, ${hashed})
                        `;
                        driverId = newUserId;
                        console.info('Auto-created driver user for truck', { truck_id, driverId, email: truckRow.driver_email });
                    }
                } catch (e) {
                    console.error('Error auto-creating driver user', e);
                }
            }

            if (!driverId) {
                const msg = `No driver user found for truck ${truckRow.plate} and auto-creation failed (driver_id=${truckRow.driver_id || null}, email=${truckRow.driver_email || null}). Please create a user or update the truck record.`;
                console.error('Missing driver mapping for truck:', { truck_id, truckRow });
                return { success: false, error: msg, details: { truck_id, truckRow } };
            }
        }

        const id = uuidv4();
        await sql`
            INSERT INTO planned_orders (id, order_id, planned_quantity, scheduled_date, scheduled_time, truck_id, driver_id, plant_id, status, created_at, updated_at)
            VALUES (
                ${id}, ${order_id}, ${planned_quantity}, ${scheduled_date}, ${scheduled_time}, ${truck_id}, ${driverId || null}, ${plant_id || null}, 'planned', NOW(), NOW()
            )
        `;

        // Update orders.volume_remaining to represent accumulated planned quantity
        const newAccumulatedPlanned = accumulatedPlanned + planned_quantity;
        const remainingAfter = Math.max(0, volume - newAccumulatedPlanned);
        await sql`
            UPDATE orders SET volume_remaining = ${newAccumulatedPlanned}, status = 'planned', updated_at = NOW() WHERE id = ${order_id}
        `;

        return { success: true, id, message: 'Planned order created', data: { id, newRemaining: remainingAfter } };
    } catch (error) {
        console.error('Error creating planned order:', error);
        return { success: false, error: error instanceof Error ? error.message : 'Error al crear planned order' };
    }
}

// Update a planned order
export async function updatePlannedOrder(
    id: string,
    plannedQuantity: number,
    scheduledDate: string,
    scheduledTime: string,
    truckId: string
) {
    try {
        // Get current planned order
        const current = await sql`SELECT * FROM planned_orders WHERE id = ${id}`;
        if (!current || current.length === 0) {
            return { success: false, error: 'Planned order not found' };
        }
        const orderId = current[0].order_id;

        // Get order volume
        const orderRes = await sql`SELECT volume FROM orders WHERE id = ${orderId}`;
        if (!orderRes || orderRes.length === 0) {
            return { success: false, error: 'Order not found' };
        }
        const totalVolume = Number(orderRes[0].volume);

        // Calculate total planned from OTHER orders
        const otherOrders = await sql`
            SELECT COALESCE(SUM(planned_quantity), 0) as sum
            FROM planned_orders
            WHERE order_id = ${orderId} AND id != ${id}
        `;
        const sumOthers = Number(otherOrders[0].sum);

        const newTotalPlanned = sumOthers + plannedQuantity;

        if (newTotalPlanned > totalVolume) {
             return { success: false, error: `Quantity exceeds total volume. Total Volume: ${totalVolume}, Current Planned (others): ${sumOthers}, New: ${plannedQuantity}, Total would be: ${newTotalPlanned}` };
        }

        // Update planned order
        await sql`
            UPDATE planned_orders
            SET planned_quantity = ${plannedQuantity},
                scheduled_date = ${scheduledDate},
                scheduled_time = ${scheduledTime},
                truck_id = ${truckId}
            WHERE id = ${id}
        `;

        // Update order volume_remaining (which stores Total Planned)
        await sql`
            UPDATE orders
            SET volume_remaining = ${newTotalPlanned}
            WHERE id = ${orderId}
        `;

        revalidatePath('/dashboard/planification');
        return { success: true, message: 'Planned order updated successfully' };
    } catch (error) {
        console.error('Error updating planned order:', error);
        return { success: false, error: 'Failed to update planned order' };
    }
}

// Delete a planned order
export async function deletePlannedOrder(id: string) {
    try {
        const current = await sql`SELECT order_id FROM planned_orders WHERE id = ${id}`;
        if (!current || current.length === 0) {
            return { success: false, error: 'Planned order not found' };
        }
        const orderId = current[0].order_id;

        // Delete
        await sql`DELETE FROM planned_orders WHERE id = ${id}`;

        // Recalculate total planned
        const sumRes = await sql`
            SELECT COALESCE(SUM(planned_quantity), 0) as sum
            FROM planned_orders
            WHERE order_id = ${orderId}
        `;
        const newTotalPlanned = Number(sumRes[0].sum);

        // Update order volume_remaining
        await sql`
            UPDATE orders
            SET volume_remaining = ${newTotalPlanned}
            WHERE id = ${orderId}
        `;

        revalidatePath('/dashboard/planification');
        return { success: true, message: 'Planned order deleted successfully' };
    } catch (error) {
        console.error('Error deleting planned order:', error);
        return { success: false, error: 'Failed to delete planned order' };
    }
}

// Mark a planned order as dosed
export async function markAsDosed(id: string) {
    try {
        // 1. Update planned order status to 'dosed' and get order_id
        const result = await sql`
            UPDATE planned_orders
            SET status = 'dosed', updated_at = NOW()
            WHERE id = ${id}
            RETURNING order_id
        `;

        if (!result || result.length === 0) {
             return { success: false, error: 'Planned order not found' };
        }
        const orderId = result[0].order_id;

        // 2. Default: Update parent order status to 'in transit'
        await sql`
            UPDATE orders
            SET status = 'in transit', updated_at = NOW()
            WHERE id = ${orderId}
        `;

        // 3. Check if it should be 'delivered'
        // Get order details
        const orderRes = await sql`SELECT volume, volume_remaining FROM orders WHERE id = ${orderId}`;
        if (orderRes && orderRes.length > 0) {
            const volume = Number(orderRes[0].volume);
            // volume_remaining column stores the Total Planned Quantity
            const totalPlanned = Number(orderRes[0].volume_remaining);

            // Check if fully planned (Total Planned >= Volume)
            if (totalPlanned >= volume - 0.01) {
                // Check if all planned orders are dosed
                const pendingRes = await sql`
                    SELECT COUNT(*) as cnt 
                    FROM planned_orders 
                    WHERE order_id = ${orderId} AND status != 'dosed'
                `;
                const pendingCount = Number(pendingRes[0].cnt);

                if (pendingCount === 0) {
                    // All loads dosed and fully planned -> Delivered
                    await sql`
                        UPDATE orders
                        SET status = 'delivered', updated_at = NOW()
                        WHERE id = ${orderId}
                    `;
                }
            }
        }

        revalidatePath('/dashboard/dosage');
        revalidatePath('/dashboard/orders');
        return { success: true, message: 'Order marked as dosed' };
    } catch (error) {
        console.error('Error marking order as dosed:', error);
        return { success: false, error: 'Error marking order as dosed' };
    }
}