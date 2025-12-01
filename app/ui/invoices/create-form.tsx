'use client';

import { useEffect, useRef, useState } from 'react';
import { CustomerField } from '@/app/lib/definitions';
import Link from 'next/link';
import {
  ExclamationCircleIcon,
} from '@heroicons/react/24/outline';
import { Button } from '@/app/ui/button';
import { 
  createNewOrder, 
  createCustomer, 
  createProject, 
  getProjectsByCustomer,
  generateNextOrderNumber,
  getProducts,
  getTrucks
} from '@/app/lib/actions';

type Props = {
  customers: CustomerField[];
};

type ProjectType = {
  id: string;
  name: string;
  description?: string;
};

type ProductType = {
  id: string;
  concrete_type: string;
  price_per_m3: number;
};

type TruckType = {
  id: string;
  plate: string;
  driver_name: string;
  driver_phone: string;
  capacity: number;
};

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

// Modal para crear cliente
function CreateCustomerModal({ isOpen, onClose, onSuccess }: { isOpen: boolean; onClose: () => void; onSuccess: () => void }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const formData = new FormData();
    formData.append('name', name);
    formData.append('phone', phone);
    formData.append('email', email);

    const result = await createCustomer(formData);
    setLoading(false);

    if (result.success) {
      setName('');
      setPhone('');
      setEmail('');
      onSuccess();
      onClose();
    } else {
      setError(result.error || 'Error creando cliente');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="w-full max-w-md rounded-lg bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">Crear Nuevo Cliente</h2>
        {error && (
          <div className="mb-4 flex gap-2 rounded-md bg-red-50 p-3 text-sm text-red-800">
            <ExclamationCircleIcon className="h-5 w-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium">Nombre *</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Teléfono *</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Correo *</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm"
              required
            />
          </div>
          <div className="flex gap-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-md bg-blue-600 px-3 py-2 text-sm text-white disabled:opacity-50"
            >
              {loading ? 'Creando...' : 'Crear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Modal para crear proyecto
function CreateProjectModal({ isOpen, onClose, customerId, onSuccess }: { isOpen: boolean; onClose: () => void; customerId: string | null; onSuccess: () => void }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId) {
      setError('Selecciona un cliente primero');
      return;
    }
    setError('');
    setLoading(true);

    const formData = new FormData();
    formData.append('customer_id', customerId);
    formData.append('name', name);
    formData.append('description', description);

    const result = await createProject(formData);
    setLoading(false);

    if (result.success) {
      setName('');
      setDescription('');
      onSuccess();
      onClose();
    } else {
      setError(result.error || 'Error creando proyecto');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="w-full max-w-md rounded-lg bg-white p-6">
        <h2 className="mb-4 text-lg font-semibold">Crear Nuevo Proyecto</h2>
        {error && (
          <div className="mb-4 flex gap-2 rounded-md bg-red-50 p-3 text-sm text-red-800">
            <ExclamationCircleIcon className="h-5 w-5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium">Nombre del Proyecto *</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Descripción</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex gap-2 pt-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-md bg-gray-100 px-3 py-2 text-sm text-gray-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 rounded-md bg-blue-600 px-3 py-2 text-sm text-white disabled:opacity-50"
            >
              {loading ? 'Creando...' : 'Crear'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function Form({ customers }: Props) {
  // Customers
  const [localCustomers, setLocalCustomers] = useState<CustomerField[]>(customers || []);
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('');
  const [showCreateCustomerModal, setShowCreateCustomerModal] = useState(false);

  // Projects
  const [projects, setProjects] = useState<ProjectType[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string>('');
  const [loadingProjects, setLoadingProjects] = useState(false);
  const [showCreateProjectModal, setShowCreateProjectModal] = useState(false);

  // Products & Trucks
  const [products, setProducts] = useState<ProductType[]>([]);
  const [loadingProducts, setLoadingProducts] = useState(false);
  const [trucks, setTrucks] = useState<TruckType[]>([]);
  const [loadingTrucks, setLoadingTrucks] = useState(false);
  // Plants
  const [plants, setPlants] = useState<{ id: string; name: string }[]>([]);
  const [loadingPlants, setLoadingPlants] = useState(false);
  const [selectedPlantId, setSelectedPlantId] = useState<string>('');

  // Order details
  const [orderNumber, setOrderNumber] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [volume, setVolume] = useState<number | ''>('');
  const [selectedTruckId, setSelectedTruckId] = useState<string>('');
  const [pump, setPump] = useState<'Yes' | 'No' | ''>('');
  const [shippingMethod, setShippingMethod] = useState<'truck delivery' | 'receive in plant' | ''>('');
  const [paymentMethod, setPaymentMethod] = useState('');
  const [status, setStatus] = useState<'pending' | 'paid' | 'cancelled' | 'in transit' | 'delivered' | ''>('');
  const [amount, setAmount] = useState<number | ''>('');

  // Date/time
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');

  // Address + map
  const [address, setAddress] = useState('');
  const [country, setCountry] = useState('');
  const [region, setRegion] = useState('');
  const [city, setCity] = useState('');
  const [zip, setZip] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  // Form state
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const mapRef = useRef<HTMLDivElement | null>(null);
  const autocompleteRef = useRef<any>(null);

  const mapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '';

  // Load Google Maps
  useEffect(() => {
    if (!mapsApiKey) return;
    let mounted = true;
    loadGoogleMaps(mapsApiKey)
      .then(() => {
        if (!mounted) return;
        if (!mapRef.current) return;
        const google = (window as any).google;
        const map = new google.maps.Map(mapRef.current, {
          center: { lat: 19.4326, lng: -99.1332 },
          zoom: 12,
        });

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
            new google.maps.Marker({ position: { lat, lng }, map });
          });
        }
      })
      .catch(() => {
        // silently fail
      });
    return () => {
      mounted = false;
    };
  }, [mapsApiKey]);

  // Load products on mount
  useEffect(() => {
    setLoadingProducts(true);
    getProducts().then((result) => {
      setLoadingProducts(false);
      if (result.success && result.data) {
        setProducts((result.data as unknown as ProductType[]) || []);
      }
    });
  }, []);

  // Load plants on mount
  useEffect(() => {
    setLoadingPlants(true);
    // getPlants is a server action-like helper in actions.ts
    // import dynamically to avoid bundling on client
    import('@/app/lib/actions').then(({ getPlants }) => {
      getPlants().then((res: any) => {
        setLoadingPlants(false);
        if (res.success && res.data) setPlants(res.data || []);
      }).catch(() => setLoadingPlants(false));
    }).catch(() => setLoadingPlants(false));
  }, []);

  // Load trucks on mount
  useEffect(() => {
    setLoadingTrucks(true);
    getTrucks().then((result) => {
      setLoadingTrucks(false);
      if (result.success && result.data) {
        setTrucks((result.data as unknown as TruckType[]) || []);
      }
    });
  }, []);

  // Generate order number on mount
  useEffect(() => {
    generateNextOrderNumber().then((result) => {
      if (result.success && result.orderNumber) {
        setOrderNumber(result.orderNumber);
      }
    });
  }, []);

  // Load projects when customer changes
  useEffect(() => {
    if (!selectedCustomerId) {
      setProjects([]);
      setSelectedProjectId('');
      return;
    }

    setLoadingProjects(true);
    getProjectsByCustomer(selectedCustomerId).then((result) => {
      setLoadingProjects(false);
      if (result.success && result.data) {
        setProjects((result.data as unknown as ProjectType[]) || []);
      }
    });
  }, [selectedCustomerId]);

  // Auto-calculate amount when product or volume changes
  useEffect(() => {
    if (!selectedProductId || !volume) {
      setAmount('');
      return;
    }
    const product = products.find(p => p.id === selectedProductId);
    if (product) {
      const calculated = (volume as number) * product.price_per_m3;
      setAmount(Math.round(calculated * 100) / 100);
    }
  }, [selectedProductId, volume, products]);

  // Refresh customers after creating one
  const handleCustomerCreated = () => {
    // In production, you might want to refetch from the server
  };

  // Refresh projects after creating one
  const handleProjectCreated = () => {
    if (selectedCustomerId) {
      getProjectsByCustomer(selectedCustomerId).then((result) => {
        if (result.success && result.data) {
          setProjects((result.data as unknown as ProjectType[]) || []);
        }
      });
    }
  };

  // Validate and submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    // Validation
    if (!selectedCustomerId) {
      setFormError('Por favor selecciona o crea un cliente');
      return;
    }
    if (!selectedProjectId) {
      setFormError('Por favor selecciona o crea un proyecto');
      return;
    }
    if (!orderNumber.trim()) {
      setFormError('El número de orden es requerido');
      return;
    }
    if (!selectedProductId) {
      setFormError('Por favor selecciona un tipo de concreto');
      return;
    }
    if (!volume || volume <= 0) {
      setFormError('La cantidad debe ser válida y mayor que cero');
      return;
    }
    if (!selectedTruckId) {
      setFormError('Por favor selecciona un camión');
      return;
    }
    if (!pump) {
      setFormError('Por favor selecciona si necesitas bomba');
      return;
    }
    if (!date) {
      setFormError('La fecha de entrega es requerida');
      return;
    }
    if (!time) {
      setFormError('La hora de entrega es requerida');
      return;
    }
    if (!shippingMethod) {
      setFormError('El método de envío es requerido');
      return;
    }
    if (!paymentMethod) {
      setFormError('El método de pago es requerido');
      return;
    }
    if (!status) {
      setFormError('El estado de la orden es requerido');
      return;
    }
    if (!address.trim()) {
      setFormError('La dirección es requerida');
      return;
    }
    if (!country.trim() || !city.trim() || !region.trim() || !zip.trim()) {
      setFormError('Todos los campos de dirección son requeridos');
      return;
    }
    if (!amount || amount <= 0) {
      setFormError('El monto válido es requerido');
      return;
    }

    setIsSubmitting(true);

    const formData = new FormData();
    formData.append('order_number', orderNumber);
    formData.append('customer_id', selectedCustomerId);
    formData.append('project_id', selectedProjectId);
    formData.append('product_id', selectedProductId);
    formData.append('volume', String(volume));
    formData.append('truck_id', selectedTruckId);
    formData.append('pump', pump);
    formData.append('delivery_date', date);
    formData.append('delivery_time', time);
    formData.append('shipping_method', shippingMethod);
    formData.append('payment_method', paymentMethod);
    formData.append('address', address);
    formData.append('country', country);
    formData.append('city', city);
    formData.append('state', region);
    formData.append('zip', zip);
    formData.append('latitude', String(latitude || ''));
    formData.append('longitude', String(longitude || ''));
    formData.append('amount', String(amount));
  formData.append('plant_id', selectedPlantId);
    formData.append('status', status);

    const result = await createNewOrder(formData);
    setIsSubmitting(false);

    if (result.success) {
      // Clear form
      setOrderNumber('');
      setSelectedCustomerId('');
      setSelectedProjectId('');
      setSelectedProductId('');
      setVolume('');
      setSelectedTruckId('');
      setPump('');
      setShippingMethod('');
      setPaymentMethod('');
      setAmount('');
      setDate('');
      setTime('');
      setAddress('');
      setCountry('');
      setRegion('');
      setCity('');
      setZip('');
      setLatitude(null);
      setLongitude(null);
      setStatus('');
      alert('¡Orden creada exitosamente!');
    } else {
      setFormError(result.error || 'Error al crear la orden');
    }
  };

  return (
    <>
      <CreateCustomerModal
        isOpen={showCreateCustomerModal}
        onClose={() => setShowCreateCustomerModal(false)}
        onSuccess={handleCustomerCreated}
      />

      <CreateProjectModal
        isOpen={showCreateProjectModal}
        onClose={() => setShowCreateProjectModal(false)}
        customerId={selectedCustomerId}
        onSuccess={handleProjectCreated}
      />

      <form onSubmit={handleSubmit} className="space-y-6 shadow-lg bg-white p-6 rounded-lg">
        {formError && (
          <div className="flex gap-2 rounded-md bg-red-50 p-3 text-sm text-red-800">
            <ExclamationCircleIcon className="h-5 w-5 flex-shrink-0" />
            <span>{formError}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Column 1 - Order details */}
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <h3 className="mb-3 text-sm font-semibold">Detalles de la Orden</h3>

            {/* Customer select */}
            <label className="mb-1 block text-xs font-medium">Cliente *</label>
            <div className="mb-3 flex gap-2">
              <select
                value={selectedCustomerId}
                onChange={(e) => setSelectedCustomerId(e.target.value)}
                className="flex-1 rounded-md border border-gray-200 px-3 py-2 text-sm"
              >
                <option value="">Selecciona cliente</option>
                {localCustomers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowCreateCustomerModal(true)}
                className="rounded-md bg-blue-600 px-3 py-2 text-xs text-white"
              >
                + Nuevo
              </button>
            </div>

            {/* Project select */}
            <label className="mb-1 block text-xs font-medium">Proyecto *</label>
            <div className="mb-3 flex gap-2">
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                disabled={!selectedCustomerId || loadingProjects}
                className="flex-1 rounded-md border border-gray-200 px-3 py-2 text-sm disabled:bg-gray-100"
              >
                <option value="">
                  {loadingProjects ? 'Cargando...' : 'Selecciona proyecto'}
                </option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setShowCreateProjectModal(true)}
                disabled={!selectedCustomerId}
                className="rounded-md bg-green-600 px-3 py-2 text-xs text-white disabled:opacity-50"
              >
                + Nuevo
              </button>
            </div>

            {/* Plant select */}
            <label className="mb-1 block text-xs font-medium">Planta *</label>
            <div className="mb-3">
              <select
                value={selectedPlantId}
                onChange={(e) => setSelectedPlantId(e.target.value)}
                disabled={loadingPlants}
                className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm disabled:bg-gray-100"
              >
                <option value="">{loadingPlants ? 'Cargando...' : 'Selecciona planta'}</option>
                {plants.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>

            {/* Order Number */}
            <label className="mb-1 block text-xs font-medium">Número de Orden *</label>
            <input
              value={orderNumber}
              readOnly
              className="mb-3 w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm"
            />

            {/* Shipping Method */}
            <label className="mb-1 block text-xs font-medium">Método de Envío *</label>
            <select
              value={shippingMethod}
              onChange={(e) => setShippingMethod(e.target.value as any)}
              className="mb-3 w-full rounded-md border border-gray-200 px-3 py-2 text-sm"
            >
              <option value="">Selecciona método</option>
              <option value="truck_delivery">Entrega por Camión</option>
              <option value="receive_in_plant">Recoger en Planta</option>
            </select>

            {/* Payment Method */}
            <label className="mb-1 block text-xs font-medium">Método de Pago *</label>
            <select
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
              className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm"
            >
              <option value="">Selecciona método</option>
              <option value="cash">Efectivo</option>
              <option value="bank_transfer">Transferencia Bancaria</option>
              <option value="credit_card">Tarjeta de Crédito</option>
            </select>
          </div>

          {/* Column 2 - Map / Address */}
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <h3 className="mb-3 text-sm font-semibold">Dirección</h3>

            <label className="mb-1 block text-xs font-medium">Buscar dirección *</label>
            <input
              id="autocomplete"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Comienza a escribir una dirección..."
              className="mb-3 w-full rounded-md border border-gray-200 px-3 py-2 text-sm"
            />

            <div className="mb-3 grid grid-cols-2 gap-2">
              <input
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                placeholder="País *"
                className="rounded-md border border-gray-200 px-3 py-2 text-sm"
              />
              <input
                value={zip}
                onChange={(e) => setZip(e.target.value)}
                placeholder="Código Postal *"
                className="rounded-md border border-gray-200 px-3 py-2 text-sm"
              />
              <input
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="Estado/Región *"
                className="rounded-md border border-gray-200 px-3 py-2 text-sm"
              />
              <input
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
                <input
                  value={longitude ?? ''}
                  readOnly
                  className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex-1">
                <label className="mb-1 block text-xs font-medium">Latitud</label>
                <input
                  value={latitude ?? ''}
                  readOnly
                  className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          {/* Column 3 - Product / Truck / date / actions */}
          <div className="rounded-lg border border-gray-200 bg-white p-4">
            <h3 className="mb-3 text-sm font-semibold">Producto & Entrega</h3>

            <label className="mb-1 block text-xs font-medium">Tipo de Concreto *</label>
            <select
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              disabled={loadingProducts}
              className="mb-3 w-full rounded-md border border-gray-200 px-3 py-2 text-sm disabled:bg-gray-100"
            >
              <option value="">
                {loadingProducts ? 'Cargando...' : 'Selecciona concreto'}
              </option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.concrete_type} (${p.price_per_m3.toFixed(2)}/m³)
                </option>
              ))}
            </select>

            <label className="mb-1 block text-xs font-medium">Cantidad (m³) *</label>
            <input
              type="number"
              value={volume as any}
              onChange={(e) =>
                setVolume(e.target.value === '' ? '' : Number(e.target.value))
              }
              className="mb-3 w-full rounded-md border border-gray-200 px-3 py-2 text-sm"
              placeholder="0"
              step="0.01"
            />

            <label className="mb-1 block text-xs font-medium">Camión *</label>
            <select
              value={selectedTruckId}
              onChange={(e) => setSelectedTruckId(e.target.value)}
              disabled={loadingTrucks}
              className="mb-3 w-full rounded-md border border-gray-200 px-3 py-2 text-sm disabled:bg-gray-100"
            >
              <option value="">
                {loadingTrucks ? 'Cargando...' : 'Selecciona camión'}
              </option>
              {trucks.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.plate} - {t.driver_name} (Cap: {t.capacity}m³)
                </option>
              ))}
            </select>

            <label className="mb-1 block text-xs font-medium">Bomba *</label>
            <select
              value={pump}
              onChange={(e) => setPump(e.target.value as any)}
              className="mb-3 w-full rounded-md border border-gray-200 px-3 py-2 text-sm"
            >
              <option value="">Selecciona</option>
              <option value="Yes">Sí</option>
              <option value="No">No</option>
            </select>

            <label className="mb-1 block text-xs font-medium">Monto ($) *</label>
            <input
              type="number"
              value={amount as any}
              readOnly
              className="mb-3 w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm"
              placeholder="0.00"
              step="0.01"
            />

            <label className="mb-1 block text-xs font-medium">Estado *</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="mb-3 w-full rounded-md border border-gray-200 px-3 py-2 text-sm"
            >
              <option value="">Selecciona estado</option>
              <option value="pending">Pendiente</option>
              <option value="paid">Pagado</option>
              <option value="cancelled">Cancelado</option>
            </select>

            <div className="mb-3 grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs font-medium">Fecha *</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">Hora *</label>
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full rounded-md border border-gray-200 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="mt-4 flex justify-center gap-3">
              <div className="w-40">
                <Link href="/dashboard/orders">
                  <button type="button" className="w-full h-10 rounded-md bg-red-500 text-sm font-medium text-white hover:bg-red-600">Cancelar</button>
                </Link>
              </div>
              <div className="w-40">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-10 rounded-md bg-blue-600 text-sm font-medium text-white hover:bg-blue-400 disabled:cursor-not-allowed disabled:bg-blue-600 flex items-center justify-center"
                >
                  {isSubmitting ? 'Creando...' : 'Crear Orden'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </form>
    </>
  );
}
