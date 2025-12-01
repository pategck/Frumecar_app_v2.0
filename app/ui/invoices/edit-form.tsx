"use client";

import { useEffect, useRef, useState } from 'react';
import { CustomerField, OrderForm, Project } from '@/app/lib/definitions';
import { getPlants } from '@/app/lib/actions';
import Link from 'next/link';
import { Button } from '@/app/ui/button';
import { getProducts, getTrucks, getProjectsByCustomer, updateOrder } from '@/app/lib/actions';

export default function EditInvoiceForm({ order, customers }: { order: any; customers: CustomerField[] }) {
  // Guard: if no order, show message
  if (!order || !order.id) {
    return <div className="p-4 text-red-600">Error: No se encontró la orden. Por favor intenta de nuevo.</div>;
  }

  // Basic state populated from `order` prop
  const [localCustomers] = useState<CustomerField[]>(customers || []);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>(order.customer_id || '');
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>(order.project_id || '');
  const [plants, setPlants] = useState<{ id: string; name: string }[]>([]);
  const [selectedPlantId, setSelectedPlantId] = useState<string>(order.plant_id || '');

  const [products, setProducts] = useState<any[]>([]);
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [trucks, setTrucks] = useState<any[]>([]);
  const [selectedTruckId, setSelectedTruckId] = useState<string>(order.truck_id || '');

  const [orderNumber] = useState<string>(order.order_number || '');
  const [volume, setVolume] = useState<number | ''>(order.volume ?? '');
  const [pump, setPump] = useState<'Yes' | 'No'>(order.pump ? 'Yes' : 'No');
  const [amount, setAmount] = useState<number | ''>(order.amount ?? '');
  const [date, setDate] = useState<string>(order.delivery_date ? String(order.delivery_date) : '');
  const [time, setTime] = useState<string>(order.delivery_time ? String(order.delivery_time) : '');
  const [shippingMethod, setShippingMethod] = useState<string>(order.shipping_method ? String(order.shipping_method) : '');
  const [paymentMethod, setPaymentMethod] = useState<string>(order.payment_method ? String(order.payment_method) : '');
  const [status, setStatus] = useState<string>(order.status || 'pending');
  const [formError, setFormError] = useState<string>('');

  // Address + map (controlled like create-form)
  const [address, setAddress] = useState<string>(order.address || '');
  const [country, setCountry] = useState<string>(order.country || '');
  const [region, setRegion] = useState<string>(order.state || '');
  const [city, setCity] = useState<string>(order.city || '');
  const [zip, setZip] = useState<string>(order.zip || '');
  const [latitude, setLatitude] = useState<number | null>(order.latitude ?? null);
  const [longitude, setLongitude] = useState<number | null>(order.longitude ?? null);

  const mapRef = useRef<HTMLDivElement | null>(null);
  const autocompleteRef = useRef<any>(null);
  const mapInstanceRef = useRef<any>(null);
  const mapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

  function loadGoogleMaps(apiKey: string) {
    return new Promise<void>((resolve, reject) => {
      if (typeof window === 'undefined') return reject(new Error('No window'));
      if ((window as any).google && (window as any).google.maps) return resolve();
      const existing = document.getElementById('google-maps-script');
      if (existing) {
        existing.addEventListener('load', () => resolve());
        return;
      }
      const script = document.createElement('script');
      script.id = 'google-maps-script';
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = (e) => reject(e);
      document.head.appendChild(script);
    });
  }

  // Load products and trucks
  useEffect(() => {
    getProducts().then((res) => {
      if (res.success && res.data) {
        setProducts(res.data as any[]);
        // try to map existing concrete_type to product id
        if (order.concrete_type) {
          const found = (res.data as any[]).find((p) => p.concrete_type === order.concrete_type || p.code === order.concrete_type);
          if (found) setSelectedProductId(found.id);
        }
      }
    });
    getTrucks().then((res) => {
      if (res.success && res.data) setTrucks(res.data as any[]);
    });
  }, [order]);

  // Load projects for selected customer
  useEffect(() => {
    if (!selectedCustomerId) return;
    getProjectsByCustomer(selectedCustomerId).then((res) => {
      if (res.success && res.data) setProjects(res.data as any[]);
    });
  }, [selectedCustomerId]);


  // Load plants list
  useEffect(() => {
    getPlants().then((res) => {
      if (res.success && res.data) setPlants(res.data as any[]);
    }).catch(() => {});
  }, []);

  // Ensure selectedPlantId is set after plants are loaded
  useEffect(() => {
    if (
      plants.length > 0 &&
      order.plant_id &&
      (!selectedPlantId || !plants.some((p) => p.id === selectedPlantId))
    ) {
      setSelectedPlantId(order.plant_id);
    }
  }, [plants, order.plant_id]);

  // Auto-calc amount when product or volume changes
  useEffect(() => {
    if (!selectedProductId || !volume) return;
    const p = products.find((x) => x.id === selectedProductId);
    if (p) setAmount(Math.round(((volume as number) * p.price_per_m3) * 100) / 100);
  }, [selectedProductId, volume, products]);

  // Load Google Maps and autocomplete (like create-form)
  useEffect(() => {
    if (!mapsApiKey) return;
    let mounted = true;
    
    loadGoogleMaps(mapsApiKey)
      .then(() => {
        if (!mounted) return;
        if (!mapRef.current) return;
        
        // Only initialize map once
        if (mapInstanceRef.current) return;
        
        const google = (window as any).google;
        
        // Use order's coordinates if available, otherwise default to Mexico City
        const initialCenter = latitude && longitude 
          ? { lat: latitude, lng: longitude }
          : { lat: 19.4326, lng: -99.1332 };
        
        const map = new google.maps.Map(mapRef.current, {
          center: initialCenter,
          zoom: 12,
        });
        
        mapInstanceRef.current = map;

        // Add marker if coordinates exist
        if (latitude && longitude) {
          new google.maps.Marker({ position: { lat: latitude, lng: longitude }, map });
        }

        const input = document.getElementById('autocomplete') as HTMLInputElement | null;
        if (input) {
          autocompleteRef.current = new google.maps.places.Autocomplete(input, {
            fields: ['address_components', 'geometry', 'formatted_address'],
          });
          autocompleteRef.current.addListener('place_changed', () => {
            const place = autocompleteRef.current.getPlace();
            if (!place.geometry) return;
            const lat = place.geometry.location.lat();
            const lng = place.geometry.location.lng();
            setLatitude(lat);
            setLongitude(lng);
            setAddress(place.formatted_address || '');

            const comps: any = {};
            (place.address_components || []).forEach((c: any) => {
              (c.types || []).forEach((t: string) => (comps[t] = c.long_name));
            });
            setCountry(comps['country'] || '');
            setRegion(comps['administrative_area_level_1'] || '');
            setCity(comps['locality'] || comps['administrative_area_level_2'] || '');
            setZip(comps['postal_code'] || '');

            map.setCenter({ lat, lng });
            // Clear previous markers and add new one
            new google.maps.Marker({ position: { lat, lng }, map });
          });
        }
      })
      .catch(() => {
        // ignore map load errors silently
      });
    
    return () => {
      mounted = false;
    };
  }, [mapsApiKey]);

  const updateOrderWithId = updateOrder.bind(null, order.id);

  const handleSubmit = (e: React.FormEvent) => {
    // Client-side validation - BLOCK form submission if required fields are empty
    const errors: string[] = [];
    
    if (!date) {
      errors.push('• Fecha de entrega es requerida');
    }
    if (!shippingMethod) {
      errors.push('• Método de envío es requerido');
    }
    if (!paymentMethod) {
      errors.push('• Método de pago es requerido');
    }
    
    if (errors.length > 0) {
      e.preventDefault();
      setFormError('Por favor completa los siguientes campos:\n' + errors.join('\n'));
      return;
    } else {
      setFormError('');
    }
  };

  return (
    <form action={updateOrderWithId} onSubmit={handleSubmit} className="space-y-6 shadow-lg bg-white p-6 rounded-lg">
      {formError && (
        <div className="flex gap-2 rounded-md bg-red-50 p-3 text-sm text-red-800">
          <span className="whitespace-pre-line">{formError}</span>
        </div>
      )}
      {/* DEBUG: Mostrar valores de plant_id para depuración */}
      {/* <div className="mb-2 p-2 bg-yellow-100 text-xs text-yellow-900 rounded">
        <div><b>order.plant_id:</b> {String(order.plant_id)}</div>
        <div><b>selectedPlantId:</b> {String(selectedPlantId)}</div>
        <div><b>plants:</b> [{plants.map(p => p.id).join(', ')}]</div>
      </div> */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <label className="mb-1 block text-xs font-medium">Cliente *</label>
          <div className="mb-3 flex gap-2">
            <select value={selectedCustomerId} onChange={(e) => setSelectedCustomerId(e.target.value)} name="customer_id" className="flex-1 rounded-md border border-gray-200 px-3 py-2 text-sm">
              <option value="">Selecciona cliente</option>
              {localCustomers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>

          <label className="mb-1 block text-xs font-medium">Proyecto *</label>
          <select value={selectedProjectId} onChange={(e) => setSelectedProjectId(e.target.value)} name="project_id" className="mb-3 w-full rounded-md border border-gray-200 px-3 py-2 text-sm">
            <option value="">Selecciona proyecto</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>

          <label className="mb-1 block text-xs font-medium">Planta</label>
          <select name="plant_id" value={selectedPlantId} onChange={(e) => setSelectedPlantId(e.target.value)} className="mb-3 w-full rounded-md border border-gray-200 px-3 py-2 text-sm">
            <option value="">Selecciona planta</option>
            {plants.map((pl) => <option key={pl.id} value={pl.id}>{pl.name}</option>)}
          </select>

          <label className="mb-1 block text-xs font-medium">Número de Orden</label>
          <input name="order_number" defaultValue={orderNumber} readOnly className="mb-3 w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm" />

          <label className="mb-1 block text-xs font-medium">Método de Envío</label>
          <select name="shipping_method" value={shippingMethod} onChange={(e) => setShippingMethod(e.target.value)} className="mb-3 w-full rounded-md border border-gray-200 px-3 py-2 text-sm">
            <option value="">Selecciona método</option>
            <option value="truck_delivery">Entrega por Camión</option>
            <option value="receive_in_plant">Recoger en Planta</option>
          </select>

          <label className="mb-1 block text-xs font-medium">Método de Pago</label>
          <select name="payment_method" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm">
            <option value="">Selecciona método</option>
            <option value="cash">Efectivo</option>
            <option value="bank_transfer">Transferencia Bancaria</option>
            <option value="credit_card">Tarjeta de Crédito</option>
          </select>
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <h3 className="mb-3 text-sm font-semibold">Dirección</h3>

          <label className="mb-1 block text-xs font-medium">Buscar dirección *</label>
          <input
            id="autocomplete"
            name="address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Comienza a escribir una dirección..."
            className="mb-3 w-full rounded-md border border-gray-200 px-3 py-2 text-sm"
          />

          <div className="mb-3 grid grid-cols-2 gap-2">
            <input
              name="country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              placeholder="País *"
              className="rounded-md border border-gray-200 px-3 py-2 text-sm"
            />
            <input
              name="zip"
              value={zip}
              onChange={(e) => setZip(e.target.value)}
              placeholder="Código Postal *"
              className="rounded-md border border-gray-200 px-3 py-2 text-sm"
            />
            <input
              name="state"
              value={region}
              onChange={(e) => setRegion(e.target.value)}
              placeholder="Estado/Región *"
              className="rounded-md border border-gray-200 px-3 py-2 text-sm"
            />
            <input
              name="city"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Ciudad *"
              className="rounded-md border border-gray-200 px-3 py-2 text-sm"
            />
          </div>

          <div className="mb-3 h-40 w-full overflow-hidden rounded border bg-gray-50" ref={mapRef} />

          <div className="flex gap-2 text-sm">
            <div className="flex-1">
              <label className="mb-1 block text-xs font-medium">Longitud</label>
              <input name="longitude" value={longitude ?? ''} readOnly className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm" />
            </div>
            <div className="flex-1">
              <label className="mb-1 block text-xs font-medium">Latitud</label>
              <input name="latitude" value={latitude ?? ''} readOnly className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm" />
            </div>
          </div>
          
          {/* Hidden inputs to ensure values are sent to server */}
          <input type="hidden" name="longitude" value={longitude ?? ''} />
          <input type="hidden" name="latitude" value={latitude ?? ''} />
        </div>

        <div className="rounded-lg border border-gray-200 bg-white p-4">
          <label className="mb-1 block text-xs font-medium">Tipo de Concreto</label>
          <select name="product_id" value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)} className="mb-3 w-full rounded-md border border-gray-200 px-3 py-2 text-sm">
            <option value="">Selecciona concreto</option>
            {products.map((p) => <option key={p.id} value={p.id}>{p.concrete_type} (${p.price_per_m3.toFixed(2)}/m³)</option>)}
          </select>

          <label className="mb-1 block text-xs font-medium">Cantidad (m³)</label>
          <input name="volume" type="number" value={volume as any} onChange={(e) => setVolume(e.target.value === '' ? '' : Number(e.target.value))} className="mb-3 w-full rounded-md border border-gray-200 px-3 py-2 text-sm" />

          <label className="mb-1 block text-xs font-medium">Camión</label>
          <select name="truck_id" value={selectedTruckId} onChange={(e) => setSelectedTruckId(e.target.value)} className="mb-3 w-full rounded-md border border-gray-200 px-3 py-2 text-sm">
            <option value="">Selecciona camión</option>
            {trucks.map((t) => <option key={t.id} value={t.id}>{t.plate} - {t.driver_name} (Cap: {t.capacity}m³)</option>)}
          </select>

          <label className="mb-1 block text-xs font-medium">Bomba</label>
          <select name="pump" value={pump} onChange={(e) => setPump(e.target.value as any)} className="mb-3 w-full rounded-md border border-gray-200 px-3 py-2 text-sm">
            <option value="Yes">Sí</option>
            <option value="No">No</option>
          </select>

          <label className="mb-1 block text-xs font-medium">Monto ($)</label>
          <input name="amount" type="number" value={amount as any} readOnly className="mb-3 w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm" />

          <label className="mb-1 block text-xs font-medium">Estado</label>
          <select name="status" value={status} onChange={(e) => setStatus(e.target.value)} className="mb-3 w-full rounded-md border border-gray-200 px-3 py-2 text-sm">
            <option value="pending">Pendiente</option>
            <option value="paid">Pagado</option>
            <option value="cancelled">Cancelado</option>
          </select>

          <div className="mb-3 grid grid-cols-2 gap-2">
            <input name="delivery_date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm" />
            <input name="delivery_time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm" />
          </div>

          <div className="mt-4 flex justify-center gap-3">
            <div className="w-40">
              <Link href="/dashboard/orders">
                <button type="button" className="w-full h-10 rounded-md bg-red-500 text-sm font-medium text-white hover:bg-red-600">Cancelar</button>
              </Link>
            </div>
            <div className="w-40">
              <Button type="submit" className="w-full h-10 justify-center">Actualizar Orden</Button>
            </div>
          </div>
        </div>
      </div>
      
    </form>
  );
}
