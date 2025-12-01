// import postgres from 'postgres';

// const sql = postgres(process.env.POSTGRES_URL!, { ssl: 'require' });

// async function listOrders() {
// 	const data = await sql`
//     SELECT orders.state, customers.id
//     FROM orders
//     JOIN customers ON orders.customer_id = customers.id
//     WHERE orders.state = 'Antioquia' ;
//   `;

// 	return data;
// }

// export async function GET() {
//   try {
//   	return Response.json(await listOrders());
//   } catch (error) {
//   	return Response.json({ error }, { status: 500 });
//   }
// }
