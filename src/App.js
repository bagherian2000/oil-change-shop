import React, { useState, useEffect, useCallback } from 'react';
import './App.css';
import ApiService from './services/api';
import debounce from 'lodash/debounce';

function App() {
  // Customer Information
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');

  // Vehicle Information
  const [carBrand, setCarBrand] = useState('');
  const [carModel, setCarModel] = useState('');
  const [carYear, setCarYear] = useState('');
  const [carPlate, setCarPlate] = useState('');
  const [carMileage, setCarMileage] = useState('');

  // Service Selection
  const [selectedServices, setSelectedServices] = useState([]);
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');
  const [notes, setNotes] = useState('');

  // State Management
  const [currentStep, setCurrentStep] = useState(1);
  const [showReceipt, setShowReceipt] = useState(false);
  const [orderId, setOrderId] = useState('');
  const [totalPrice, setTotalPrice] = useState(0);
  const [customerHistory, setCustomerHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState(null);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'signup'
  const [authForm, setAuthForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    fullName: '',
    phone: '',
    role: 'customer' // 'customer' or 'admin'
  });
  const [dbServices, setDbServices] = useState([]);
  const [dbOilTypes, setDbOilTypes] = useState([]);
  const [customerSearchResults, setCustomerSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);

  // Admin Dashboard State
  const [showAdmin, setShowAdmin] = useState(false);
  const [adminTab, setAdminTab] = useState('services');
  const [adminServices, setAdminServices] = useState([]);
  const [adminOils, setAdminOils] = useState([]);
  const [adminOrders, setAdminOrders] = useState([]);
  const [serviceSearch, setServiceSearch] = useState('');
  const [oilSearch, setOilSearch] = useState('');
  const [orderSearch, setOrderSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [adminCustomers, setAdminCustomers] = useState([]);
  const [customerForm, setCustomerForm] = useState({ CustomerName: '', CustomerPhone: '', CustomerAddress: '', IsActive: 1, editId: null });
  const [serviceForm, setServiceForm] = useState({ ServiceName: '', ServiceCategory: '', ServicePrice: 0, ServiceDuration: 0, IsActive: 1, editId: null });
  const [oilForm, setOilForm] = useState({ OilName: '', OilPrice: 0, IsActive: 1, editId: null });
  const [orderEdit, setOrderEdit] = useState({ id: null, status: 'Pending' });

  // Helpers: normalize strings for Persian-friendly search
  const normalize = (val) => {
    if (!val && val !== 0) return '';
    const s = String(val)
      .toLowerCase()
      .trim()
      .replace(/ي/g, 'ی')
      .replace(/ك/g, 'ک')
      .replace(/[۰-۹]/g, (d) => '0123456789'[d.charCodeAt(0) - '۰'.charCodeAt(0)])
      .replace(/\s+/g, ' ');
    return s;
  };

  // Iranian Car Brands (Expanded)
  const iranianCarBrands = [
    'سمند', 'پژو', 'رنو', 'هیوندای', 'کیا', 'تویوتا', 'نیسان', 'میتسوبیشی',
    'هوندا', 'فولکس واگن', 'بنز', 'بی ام و', 'آئودی', 'شورولت', 'فورد',
    'سایپا', 'ایران خودرو', 'خودروسازان', 'پارس خودرو', 'بایک', 'جک',
    'چری', 'جیلی', 'لیفان', 'مزدا', 'سوزوکی', 'ایسوزو', 'دایاتسو',
    'لکسوس', 'اینفینیتی', 'آکورا', 'جنسیس', 'لینکلن', 'کادیلاک'
  ];

  // Comprehensive Service Catalog
  const serviceCatalog = {
    'basic': { name: 'سرویس‌های پایه', services: [
      { id: 'oil-change', name: 'تعویض روغن موتور', price: 800000, duration: 30 },
      { id: 'oil-filter', name: 'تعویض فیلتر روغن', price: 300000, duration: 15 },
      { id: 'air-filter', name: 'تعویض فیلتر هوا', price: 250000, duration: 20 },
      { id: 'fuel-filter', name: 'تعویض فیلتر سوخت', price: 400000, duration: 25 },
      { id: 'cabin-filter', name: 'تعویض فیلتر کابین', price: 350000, duration: 20 },
      { id: 'spark-plug-check', name: 'بررسی شمع‌ها', price: 150000, duration: 15 }
    ]},
    'engine': { name: 'سرویس‌های موتور', services: [
      { id: 'spark-plugs', name: 'تعویض شمع‌ها', price: 600000, duration: 45 },
      { id: 'timing-belt', name: 'تعویض تسمه تایم', price: 2500000, duration: 120 },
      { id: 'water-pump', name: 'تعویض پمپ آب', price: 1800000, duration: 90 },
      { id: 'thermostat', name: 'تعویض ترموستات', price: 500000, duration: 30 }
    ]},
    'brake': { name: 'سرویس‌های ترمز', services: [
      { id: 'brake-pads', name: 'تعویض لنت ترمز', price: 1200000, duration: 60 },
      { id: 'brake-discs', name: 'تعویض دیسک ترمز', price: 2000000, duration: 90 },
      { id: 'brake-fluid', name: 'تعویض روغن ترمز', price: 400000, duration: 30 },
      { id: 'brake-lines', name: 'تعویض لوله‌های ترمز', price: 800000, duration: 45 }
    ]},
    'transmission': { name: 'سرویس‌های گیربکس', services: [
      { id: 'transmission-oil', name: 'تعویض روغن گیربکس', price: 600000, duration: 45 },
      { id: 'clutch', name: 'تعویض کلاچ', price: 3500000, duration: 180 },
      { id: 'gear-oil', name: 'تعویض روغن دنده', price: 400000, duration: 30 }
    ]},
    'electrical': { name: 'سرویس‌های برقی', services: [
      { id: 'battery', name: 'تعویض باتری', price: 1500000, duration: 20 },
      { id: 'alternator', name: 'تعویض آلترناتور', price: 2500000, duration: 90 },
      { id: 'starter', name: 'تعویض استارت', price: 2000000, duration: 60 },
      { id: 'lights', name: 'تعمیر چراغ‌ها', price: 300000, duration: 30 }
    ]},
    'suspension': { name: 'سرویس‌های تعلیق', services: [
      { id: 'shock-absorbers', name: 'تعویض کمک‌فنر', price: 2000000, duration: 90 },
      { id: 'springs', name: 'تعویض فنر', price: 1500000, duration: 60 },
      { id: 'bushings', name: 'تعویض بوش', price: 800000, duration: 45 },
      { id: 'wheel-alignment', name: 'تنظیم فرمان', price: 500000, duration: 30 }
    ]},
    'tire': { name: 'سرویس‌های لاستیک', services: [
      { id: 'tire-change', name: 'تعویض لاستیک', price: 800000, duration: 30 },
      { id: 'tire-balance', name: 'بالانس لاستیک', price: 200000, duration: 20 },
      { id: 'tire-rotation', name: 'جابجایی لاستیک', price: 150000, duration: 15 },
      { id: 'tire-patch', name: 'پنچرگیری', price: 100000, duration: 20 }
    ]},
    'air-conditioning': { name: 'سرویس‌های کولر', services: [
      { id: 'ac-gas', name: 'شارژ گاز کولر', price: 600000, duration: 45 },
      { id: 'ac-filter', name: 'تعویض فیلتر کولر', price: 200000, duration: 15 },
      { id: 'ac-compressor', name: 'تعمیر کمپرسور', price: 3000000, duration: 120 }
    ]},
    'full-service': { name: 'سرویس کامل', services: [
      { id: 'comprehensive', name: 'سرویس کامل خودرو', price: 5000000, duration: 240 },
      { id: 'pre-purchase', name: 'بررسی قبل از خرید', price: 1500000, duration: 120 },
      { id: 'warranty-check', name: 'بررسی گارانتی', price: 800000, duration: 60 }
    ]},
    'iranian-specific': { name: 'خدمات ویژه ایرانی', services: [
      { id: 'gas-system-check', name: 'بررسی سیستم گازسوز', price: 600000, duration: 45 },
      { id: 'gas-filter', name: 'تعویض فیلتر گاز', price: 200000, duration: 20 },
      { id: 'gas-converter', name: 'تنظیم کیت گازسوز', price: 800000, duration: 60 },
      { id: 'dust-filter', name: 'تعویض فیلتر گرد و غبار', price: 300000, duration: 25 },
      { id: 'engine-flush', name: 'شستشوی موتور', price: 400000, duration: 30 }
    ]},
    'seasonal': { name: 'خدمات فصلی', services: [
      { id: 'winter-prep', name: 'آماده‌سازی زمستانی', price: 1200000, duration: 90 },
      { id: 'summer-prep', name: 'آماده‌سازی تابستانی', price: 1000000, duration: 75 },
      { id: 'coolant-change', name: 'تعویض ضد یخ', price: 500000, duration: 30 },
      { id: 'heater-check', name: 'بررسی بخاری', price: 300000, duration: 20 },
      { id: 'ac-service', name: 'سرویس کولر', price: 800000, duration: 60 }
    ]},
    'inspection': { name: 'بازرسی و تست', services: [
      { id: 'safety-inspection', name: 'بازرسی فنی', price: 400000, duration: 45 },
      { id: 'emission-test', name: 'تست آلایندگی', price: 300000, duration: 30 },
      { id: 'brake-test', name: 'تست ترمز', price: 200000, duration: 20 },
      { id: 'alignment-check', name: 'بررسی فرمان', price: 250000, duration: 25 },
      { id: 'computer-diagnosis', name: 'تشخیص کامپیوتری', price: 500000, duration: 40 }
    ]},
    'cleaning': { name: 'شستشو و نظافت', services: [
      { id: 'engine-wash', name: 'شستشوی موتور', price: 300000, duration: 30 },
      { id: 'interior-clean', name: 'شستشوی داخلی', price: 400000, duration: 45 },
      { id: 'exterior-wash', name: 'شستشوی خارجی', price: 200000, duration: 20 },
      { id: 'wax-polish', name: 'واکس و پولیش', price: 600000, duration: 60 },
      { id: 'full-detail', name: 'شستشوی کامل', price: 1000000, duration: 120 }
    ]},
    'emergency': { name: 'خدمات اضطراری', services: [
      { id: 'battery-jump', name: 'شارژ باتری', price: 200000, duration: 15 },
      { id: 'tire-change', name: 'تعویض لاستیک پنچر', price: 300000, duration: 20 },
      { id: 'fuel-delivery', name: 'ارسال سوخت', price: 500000, duration: 30 },
      { id: 'towing-service', name: 'کشیدن خودرو', price: 800000, duration: 45 },
      { id: 'lockout-service', name: 'باز کردن قفل', price: 400000, duration: 25 }
    ]}
  };

  // Oil Types for Iranian Market (Expanded)
  const oilTypes = [
    { name: 'روغن 5W-30 (سینتتیک)', price: 1200000 },
    { name: 'روغن 10W-40 (نیمه سینتتیک)', price: 800000 },
    { name: 'روغن 15W-40 (معدنی)', price: 600000 },
    { name: 'روغن 5W-20 (سینتتیک)', price: 1400000 },
    { name: 'روغن 0W-20 (سینتتیک)', price: 1600000 },
    { name: 'روغن 10W-30 (نیمه سینتتیک)', price: 900000 },
    { name: 'روغن 20W-50 (معدنی)', price: 500000 },
    { name: 'روغن 5W-40 (سینتتیک)', price: 1300000 },
    { name: 'روغن 10W-60 (نیمه سینتتیک)', price: 1000000 },
    { name: 'روغن 0W-30 (سینتتیک)', price: 1500000 }
  ];

  const [selectedOil, setSelectedOil] = useState(null);
  
  // Additional Iranian Oil Change Shop Facilities
  const additionalFacilities = {
    'waiting-area': {
      name: 'سالن انتظار',
      features: ['تهویه مطبوع', 'صندلی راحت', 'تلویزیون', 'وای‌فای رایگان', 'نوشیدنی رایگان']
    },
    'payment-methods': {
      name: 'روش‌های پرداخت',
      features: ['نقدی', 'کارت بانکی', 'پرداخت آنلاین', 'چک', 'قسطی']
    },
    'warranty': {
      name: 'گارانتی خدمات',
      features: ['گارانتی 6 ماهه', 'گارانتی قطعات', 'خدمات پس از فروش', 'پشتیبانی 24 ساعته']
    },
    'special-services': {
      name: 'خدمات ویژه',
      features: ['سرویس در منزل', 'سرویس شبانه', 'سرویس تعطیلات', 'سرویس اضطراری', 'نوبت‌دهی آنلاین']
    }
  };

  // Debounced search function
  const debouncedSearch = useCallback(
    debounce(async (query) => {
      if (!query || query.trim() === '') {
        setCustomerSearchResults([]);
        return;
      }
      try {
        setIsSearching(true);
        const results = await ApiService.searchCustomers(query);
        setCustomerSearchResults(results);
      } catch (err) {
        console.error('Error searching customers:', err);
        setError(`خطا در جستجوی مشتریان: ${err.message}`);
      } finally {
        setIsSearching(false);
      }
    }, 300),
    []
  );

  // Handle customer search input
  const handleCustomerSearch = (value, field) => {
    if (field === 'name') {
      setCustomerName(value);
    } else {
      setCustomerPhone(value);
    }
    debouncedSearch(value);
  };

  // Select customer from search results and load order history
  const selectCustomer = async (customer) => {
    setCustomerName(customer.CustomerName);
    setCustomerPhone(customer.CustomerPhone);
    setCustomerAddress(customer.CustomerAddress || '');
    setCustomerSearchResults([]);

    try {
      const orders = await ApiService.getCustomerOrders(customer.CustomerID);
      setCustomerHistory(
        orders.map((order) => ({
          id: order.OrderNumber,
          customerName: order.CustomerName,
          customerPhone: customer.CustomerPhone,
          carBrand: order.CarBrand,
          carModel: order.CarModel,
          services: order.services || 'بدون خدمات',
          totalPrice: order.TotalPrice,
          date: new Date(order.CreatedDate).toLocaleDateString('fa-IR'),
          time: new Date(order.CreatedDate).toLocaleTimeString('fa-IR'),
        }))
      );
    } catch (err) {
      console.error('Error loading customer orders:', err);
      setError(`خطا در بارگذاری تاریخچه سفارشات: ${err.message}`);
    }
  };

  // Load data from database on component mount
  useEffect(() => {
    loadDataFromDatabase();
    checkAuthentication();
  }, []);

  // Check if user is already authenticated
  const checkAuthentication = async () => {
    try {
      const response = await ApiService.getCurrentUser();
      if (response.success && response.user) {
        setUser(response.user);
        setIsAuthenticated(true);
      }
    } catch (err) {
      // User is not authenticated, which is fine
      console.log('No active session found');
      // In development mode, you can set a default user for testing
      if (process.env.NODE_ENV === 'development') {
        console.log('Development mode: No authentication required');
      }
    }
  };

  const loadDataFromDatabase = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const healthCheck = await ApiService.checkHealth();
      console.log('Database connection:', healthCheck);

      const [servicesData, oilTypesData] = await Promise.all([
        ApiService.getServices(),
        ApiService.getOilTypes()
      ]);

      setDbServices(servicesData);
      setDbOilTypes(oilTypesData);

      if (oilTypesData.length > 0) {
        setSelectedOil(oilTypesData[0]);
      }
    } catch (err) {
      console.error('Error loading data from database:', err);
      setError('خطا در اتصال به پایگاه داده. از داده‌های محلی استفاده می‌شود.');

      setDbServices([]);
      setDbOilTypes(oilTypes);
      setSelectedOil(oilTypes[0]);
    } finally {
      setIsLoading(false);
    }
  };

  // Admin loaders
  useEffect(() => {
    if (!showAdmin) return;
    const loadAdmin = async () => {
      try {
        if (adminTab === 'services') {
          const services = await ApiService.getServices();
          setAdminServices(services);
        } else if (adminTab === 'oils') {
          const oils = await ApiService.getOilTypes();
          setAdminOils(oils);
        } else if (adminTab === 'orders') {
          const orders = await ApiService.getOrders();
          setAdminOrders(orders);
        } else if (adminTab === 'customers') {
          const customers = await ApiService.adminGetCustomers();
          setAdminCustomers(customers);
        }
      } catch (e) {
        console.error('Admin load failed', e);
      }
    };
    loadAdmin();
  }, [showAdmin, adminTab]);

  // Admin actions
  const saveService = async () => {
    const payload = { ...serviceForm };
    const { editId, ...data } = payload;
    data.ServicePrice = Number(data.ServicePrice);
    data.ServiceDuration = Number(data.ServiceDuration);
    try {
      setIsLoading(true);
      if (editId) await ApiService.adminUpdateService(editId, data);
      else await ApiService.adminCreateService(data);
      const list = await ApiService.getServices();
      setAdminServices(list);
      setServiceForm({ ServiceName: '', ServiceCategory: '', ServicePrice: 0, ServiceDuration: 0, IsActive: 1, editId: null });
    } catch (e) {
      console.error('Save service failed', e);
      setError('خطا در ذخیره سرویس');
    } finally {
      setIsLoading(false);
    }
  };

  const editService = (s) => {
    setServiceForm({
      ServiceName: s.ServiceName,
      ServiceCategory: s.ServiceCategory,
      ServicePrice: s.ServicePrice,
      ServiceDuration: s.ServiceDuration,
      IsActive: s.IsActive,
      editId: s.ServiceID
    });
  };

  const deleteService = async (id) => {
    try {
      setIsLoading(true);
      if (!window.confirm('آیا از حذف سرویس مطمئن هستید؟')) return;
      await ApiService.adminDeleteService(id);
      setAdminServices(await ApiService.getServices());
    } catch (e) {
      console.error('Delete service failed', e);
      setError('خطا در حذف سرویس');
    } finally {
      setIsLoading(false);
    }
  };

  const saveOil = async () => {
    const payload = { ...oilForm };
    const { editId, ...data } = payload;
    data.OilPrice = Number(data.OilPrice);
    try {
      setIsLoading(true);
      if (editId) await ApiService.adminUpdateOilType(editId, data);
      else await ApiService.adminCreateOilType(data);
      setAdminOils(await ApiService.getOilTypes());
      setOilForm({ OilName: '', OilPrice: 0, IsActive: 1, editId: null });
    } catch (e) {
      console.error('Save oil failed', e);
      setError('خطا در ذخیره روغن');
    } finally {
      setIsLoading(false);
    }
  };

  const editOil = (o) => {
    setOilForm({ OilName: o.OilName, OilPrice: o.OilPrice, IsActive: o.IsActive, editId: o.OilTypeID });
  };

  const deleteOil = async (id) => {
    try {
      setIsLoading(true);
      if (!window.confirm('آیا از حذف روغن مطمئن هستید؟')) return;
      await ApiService.adminDeleteOilType(id);
      setAdminOils(await ApiService.getOilTypes());
    } catch (e) {
      console.error('Delete oil failed', e);
      setError('خطا در حذف روغن');
    } finally {
      setIsLoading(false);
    }
  };

  const updateOrderStatusAdmin = async () => {
    if (!orderEdit.id) return;
    try {
      setIsLoading(true);
      await ApiService.adminUpdateOrder(orderEdit.id, { OrderStatus: orderEdit.status });
      setAdminOrders(await ApiService.getOrders());
      setOrderEdit({ id: null, status: 'Pending' });
    } catch (e) {
      console.error('Update order failed', e);
      setError('خطا در بروزرسانی سفارش');
    } finally {
      setIsLoading(false);
    }
  };

  const deleteOrderAdmin = async (id) => {
    try {
      setIsLoading(true);
      if (!window.confirm('آیا از حذف سفارش مطمئن هستید؟')) return;
      await ApiService.adminDeleteOrder(id);
      setAdminOrders(await ApiService.getOrders());
    } catch (e) {
      console.error('Delete order failed', e);
      setError('خطا در حذف سفارش');
    } finally {
      setIsLoading(false);
    }
  };

  // Calculate total price
  useEffect(() => {
    let total = 0;

    selectedServices.forEach((serviceId) => {
      if (dbServices.length > 0) {
        const service = dbServices.find((s) => s.ServiceID.toString() === serviceId);
        if (service) {
          total += parseFloat(service.ServicePrice);
        }
      } else {
        Object.values(serviceCatalog).forEach((category) => {
          const service = category.services.find((s) => s.id === serviceId);
          if (service) {
            total += service.price;
          }
        });
      }
    });

    if (selectedOil) {
      if (dbOilTypes.length > 0) {
        total += parseFloat(selectedOil.OilPrice || selectedOil.price);
      } else {
        total += selectedOil.price;
      }
    }

    setTotalPrice(total);
  }, [selectedServices, selectedOil, dbServices, dbOilTypes]);

  const handleServiceToggle = (serviceId) => {
    setSelectedServices((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const customerResult = await ApiService.createCustomer({
        customerName,
        customerPhone,
        customerAddress
      });

      const vehicleResult = await ApiService.createVehicle({
        customerId: customerResult.customerId,
        carBrand,
        carModel,
        carYear: parseInt(carYear),
        carPlate,
        carMileage: parseInt(carMileage) || 0
      });

      const servicesForDb = selectedServices.map((serviceId) => {
        if (dbServices.length > 0) {
          const service = dbServices.find((s) => s.ServiceID.toString() === serviceId);
          return {
            serviceId: service.ServiceID,
            price: parseFloat(service.ServicePrice)
          };
        } else {
          let serviceData = null;
          Object.values(serviceCatalog).forEach((category) => {
            const service = category.services.find((s) => s.id === serviceId);
            if (service) serviceData = service;
          });
          return {
            serviceId: serviceData ? serviceData.id : serviceId,
            price: serviceData ? serviceData.price : 0
          };
        }
      });

      const orderResult = await ApiService.createOrder({
        customerId: customerResult.customerId,
        vehicleId: vehicleResult.vehicleId,
        services: servicesForDb,
        oilTypeId: selectedOil ? selectedOil.OilTypeID || selectedOil.id : null,
        totalPrice,
        appointmentDate,
        appointmentTime,
        notes
      });

      setOrderId(orderResult.orderNumber);
      setShowReceipt(true);

      const newOrder = {
        id: orderResult.orderNumber,
        customerName,
        customerPhone,
        carBrand,
        carModel,
        services: selectedServices,
        totalPrice,
        date: new Date().toLocaleDateString('fa-IR'),
        time: new Date().toLocaleTimeString('fa-IR')
      };
      setCustomerHistory((prev) => [newOrder, ...prev]);
    } catch (err) {
      console.error('Error saving order:', err);
      setError('خطا در ذخیره سفارش. لطفاً دوباره تلاش کنید.');

      const newOrderId = 'ORD-' + Date.now();
      setOrderId(newOrderId);
      setShowReceipt(true);

      const newOrder = {
        id: newOrderId,
        customerName,
        customerPhone,
        carBrand,
        carModel,
        services: selectedServices,
        totalPrice,
        date: new Date().toLocaleDateString('fa-IR'),
        time: new Date().toLocaleTimeString('fa-IR')
      };
      setCustomerHistory((prev) => [newOrder, ...prev]);
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setCustomerName('');
    setCustomerPhone('');
    setCustomerAddress('');
    setCarBrand('');
    setCarModel('');
    setCarYear('');
    setCarPlate('');
    setCarMileage('');
    setSelectedServices([]);
    setAppointmentDate('');
    setAppointmentTime('');
    setNotes('');
    setCurrentStep(1);
    setShowReceipt(false);
    setTotalPrice(0);
    setCustomerSearchResults([]);
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat('fa-IR').format(price) + ' ریال';
  };

  const toNumber = (val) => Number(String(val).replace(/[,٬\s]/g, '')) || 0;
  const formatInputPrice = (val) => new Intl.NumberFormat('fa-IR').format(toNumber(val));

  // Authentication Functions
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (authMode === 'login') {
        // Login with database
        const credentials = {
          username: authForm.username,
          password: authForm.password
        };
        
        const response = await ApiService.login(credentials);
        
        if (response.success && response.user) {
          setUser(response.user);
          setIsAuthenticated(true);
          setShowAuth(false);
          setAuthForm({
            username: '',
            email: '',
            password: '',
            confirmPassword: '',
            fullName: '',
            phone: '',
            role: 'customer'
          });
        } else {
          setError(response.message || 'خطا در ورود. لطفاً دوباره تلاش کنید.');
        }
      } else {
        // Signup logic
        if (authForm.password !== authForm.confirmPassword) {
          setError('رمز عبور و تأیید رمز عبور مطابقت ندارند');
          return;
        }
        
        const userData = {
          username: authForm.username,
          email: authForm.email,
          password: authForm.password,
          fullName: authForm.fullName,
          phone: authForm.phone,
          role: authForm.role
        };
        
        const response = await ApiService.register(userData);
        
        if (response.success && response.user) {
          setUser(response.user);
          setIsAuthenticated(true);
          setShowAuth(false);
          setAuthForm({
            username: '',
            email: '',
            password: '',
            confirmPassword: '',
            fullName: '',
            phone: '',
            role: 'customer'
          });
        } else {
          setError(response.message || 'خطا در ثبت‌نام. لطفاً دوباره تلاش کنید.');
        }
      }
    } catch (err) {
      console.error('Authentication error:', err);
      setError(err.message || 'خطا در ورود/ثبت‌نام. لطفاً دوباره تلاش کنید.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await ApiService.logout();
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setIsAuthenticated(false);
      setUser(null);
      setShowAdmin(false);
      setCurrentStep(1);
      setShowReceipt(false);
      resetForm();
    }
  };

  const handleAuthInputChange = (field, value) => {
    setAuthForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  if (showReceipt) {
    return (
      <div className="App">
        <div className="App-header">
          <div className="shop-header">
            <h1>مرکز سرویس خودرو ایران</h1>
            <p>خدمات تخصصی خودرو با کیفیت بالا</p>
          </div>

          <div className="receipt">
            <h2>فاکتور خدمات</h2>
            <div className="receipt-details">
              <p><strong>شماره فاکتور:</strong> {orderId}</p>
              <p><strong>تاریخ:</strong> {new Date().toLocaleDateString('fa-IR')}</p>
              <p><strong>ساعت:</strong> {new Date().toLocaleTimeString('fa-IR')}</p>
              <hr />
              <p><strong>مشتری:</strong> {customerName}</p>
              <p><strong>تلفن:</strong> {customerPhone}</p>
              <p><strong>خودرو:</strong> {carBrand} {carModel} ({carYear})</p>
              <p><strong>پلاک:</strong> {carPlate}</p>
              <p><strong>کیلومتر:</strong> {carMileage}</p>
              <hr />
              <h3>خدمات انتخاب شده:</h3>
              <ul>
                {selectedServices.map((serviceId) => {
                  let serviceName = '';
                  Object.values(serviceCatalog).forEach((category) => {
                    const service = category.services.find((s) => s.id === serviceId);
                    if (service) serviceName = service.name;
                  });
                  return <li key={serviceId}>{serviceName}</li>;
                })}
                <li>روغن: {selectedOil.name}</li>
              </ul>
              <hr />
              <p><strong>مجموع کل:</strong> {formatPrice(totalPrice)}</p>
              {appointmentDate && <p><strong>تاریخ نوبت:</strong> {appointmentDate}</p>}
              {appointmentTime && <p><strong>ساعت نوبت:</strong> {appointmentTime}</p>}
              {notes && (
                <div className="notes">
                  <strong>یادداشت:</strong> {notes}
                </div>
              )}
            </div>
            <button className="new-order-btn" onClick={resetForm}>
              سفارش جدید
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Authentication Page
  if (showAuth) {
    return (
      <div className="App">
        <div className="App-header">
          <div className="shop-header">
            <h1>مرکز سرویس خودرو ایران</h1>
            <p>خدمات تخصصی خودرو با کیفیت بالا</p>
          </div>

          <div className="auth-container">
            <div className="auth-form">
              <div className="auth-header">
                <h2>{authMode === 'login' ? 'ورود به حساب کاربری' : 'ثبت‌نام جدید'}</h2>
                <p>{authMode === 'login' ? 'به حساب کاربری خود وارد شوید' : 'حساب کاربری جدید ایجاد کنید'}</p>
              </div>

              {error && <div className="error-message">{error}</div>}

              <form onSubmit={handleAuthSubmit}>
                {authMode === 'signup' && (
                  <div className="form-row">
                    <label>
                      نام و نام خانوادگی:
                      <input
                        type="text"
                        value={authForm.fullName}
                        onChange={(e) => handleAuthInputChange('fullName', e.target.value)}
                        required
                        placeholder="نام کامل خود را وارد کنید"
                      />
                    </label>
                    <label>
                      شماره تلفن:
                      <input
                        type="tel"
                        value={authForm.phone}
                        onChange={(e) => handleAuthInputChange('phone', e.target.value)}
                        required
                        placeholder="09123456789"
                      />
                    </label>
                  </div>
                )}

                <div className="form-row">
                  <label>
                    نام کاربری:
                    <input
                      type="text"
                      value={authForm.username}
                      onChange={(e) => handleAuthInputChange('username', e.target.value)}
                      required
                      placeholder="نام کاربری خود را وارد کنید"
                    />
                  </label>
                  {authMode === 'signup' && (
                    <label>
                      ایمیل:
                      <input
                        type="email"
                        value={authForm.email}
                        onChange={(e) => handleAuthInputChange('email', e.target.value)}
                        required
                        placeholder="example@email.com"
                      />
                    </label>
                  )}
                </div>

                <div className="form-row">
                  <label>
                    رمز عبور:
                    <input
                      type="password"
                      value={authForm.password}
                      onChange={(e) => handleAuthInputChange('password', e.target.value)}
                      required
                      placeholder="رمز عبور خود را وارد کنید"
                    />
                  </label>
                  {authMode === 'signup' && (
                    <label>
                      تأیید رمز عبور:
                      <input
                        type="password"
                        value={authForm.confirmPassword}
                        onChange={(e) => handleAuthInputChange('confirmPassword', e.target.value)}
                        required
                        placeholder="رمز عبور را مجدداً وارد کنید"
                      />
                    </label>
                  )}
                </div>

                {authMode === 'signup' && (
                  <label>
                    نوع حساب:
                    <select
                      value={authForm.role}
                      onChange={(e) => handleAuthInputChange('role', e.target.value)}
                    >
                      <option value="customer">مشتری</option>
                      <option value="admin">مدیر</option>
                    </select>
                  </label>
                )}

                <div className="form-actions">
                  <button type="submit" disabled={isLoading}>
                    {isLoading ? 'در حال پردازش...' : (authMode === 'login' ? 'ورود' : 'ثبت‌نام')}
                  </button>
                </div>

                <div className="auth-switch">
                  <p>
                    {authMode === 'login' ? 'حساب کاربری ندارید؟' : 'قبلاً ثبت‌نام کرده‌اید؟'}
                    <button
                      type="button"
                      onClick={() => {
                        setAuthMode(authMode === 'login' ? 'signup' : 'login');
                        setError(null);
                      }}
                      className="link-button"
                    >
                      {authMode === 'login' ? 'ثبت‌نام کنید' : 'وارد شوید'}
                    </button>
                  </p>
                </div>

                <div className="auth-actions">
                  <button
                    type="button"
                    onClick={() => setShowAuth(false)}
                    className="back-button"
                  >
                    بازگشت
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <div className="App-header">
        <div className="shop-header">
          <h1>مرکز سرویس خودرو ایران</h1>
          <p>خدمات تخصصی خودرو با کیفیت بالا</p>
          {process.env.NODE_ENV === 'development' && (
            <div style={{ 
              background: 'rgba(255, 193, 7, 0.2)', 
              color: '#856404', 
              padding: '8px 16px', 
              borderRadius: '8px', 
              fontSize: '12px', 
              margin: '10px 0',
              border: '1px solid #ffc107'
            }}>
              ⚠️ حالت توسعه - سرور پایگاه داده در دسترس نیست
            </div>
          )}
          {isLoading && <div className="loading"></div>}
          {error && <div className="error-message">{error}</div>}
          <div style={{ marginTop: '10px', display: 'flex', gap: '10px', justifyContent: 'center' }}>
            {!isAuthenticated ? (
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <button onClick={() => setShowAuth(true)}>
                  ورود / ثبت‌نام
                </button>
                {process.env.NODE_ENV === 'development' && (
                  <button 
                    onClick={() => {
                      const demoUser = {
                        id: 1,
                        username: 'admin',
                        email: 'admin@demo.com',
                        fullName: 'مدیر سیستم',
                        role: 'admin',
                        phone: '09123456789'
                      };
                      setUser(demoUser);
                      setIsAuthenticated(true);
                    }}
                    style={{ 
                      background: 'linear-gradient(135deg, #28a745, #20c997)',
                      fontSize: '12px',
                      padding: '8px 12px'
                    }}
                  >
                    ورود سریع (توسعه)
                  </button>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <div className="user-info">
                  <div className="user-avatar">
                    {(user?.fullName || user?.username || 'U').charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <span style={{ color: 'white', fontSize: '14px' }}>
                      خوش آمدید، {user?.fullName || user?.username}
                    </span>
                    <div>
                      <span className={`role-badge role-${user?.role}`}>
                        {user?.role === 'admin' ? 'مدیر' : 'مشتری'}
                      </span>
                    </div>
                  </div>
                </div>
                <button onClick={handleLogout}>
                  خروج
                </button>
              </div>
            )}
            <button onClick={() => setShowAdmin((s) => !s)}>
              {showAdmin ? 'بازگشت به پذیرش' : 'پنل مدیریت'}
            </button>
          </div>
        </div>

        {/* Step Indicator */}
        {!showAdmin && !showReceipt && (
          <div className="step-indicator">
            <div className={`step ${currentStep >= 1 ? (currentStep === 1 ? 'active' : 'completed') : ''}`}>
              {currentStep > 1 ? '✓' : '1'}
            </div>
            <div className={`step ${currentStep >= 2 ? (currentStep === 2 ? 'active' : 'completed') : ''}`}>
              {currentStep > 2 ? '✓' : '2'}
            </div>
            <div className={`step ${currentStep >= 3 ? (currentStep === 3 ? 'active' : 'completed') : ''}`}>
              {currentStep > 3 ? '✓' : '3'}
            </div>
            <div className={`step ${currentStep >= 4 ? (currentStep === 4 ? 'active' : 'completed') : ''}`}>
              {currentStep > 4 ? '✓' : '4'}
            </div>
          </div>
        )}

        {/* Progress Bar */}
        {!showAdmin && !showReceipt && (
          <div className="progress-bar">
            <div 
              className="progress-fill" 
              style={{ width: `${(currentStep / 4) * 100}%` }}
            ></div>
          </div>
        )}

        {showAdmin && (
          <div className="form-section">
            <h2>پنل مدیریت</h2>
            {user?.role !== 'admin' && (
              <div className="error-message">
                شما دسترسی به پنل مدیریت ندارید. لطفاً با حساب مدیر وارد شوید.
              </div>
            )}
            {user?.role === 'admin' && (
              <>
                <div className="form-actions" style={{ marginTop: 0 }}>
                  <button onClick={() => setAdminTab('services')}>سرویس‌ها</button>
                  <button onClick={() => setAdminTab('oils')}>روغن‌ها</button>
                  <button onClick={() => setAdminTab('orders')}>سفارش‌ها</button>
                  <button onClick={() => setAdminTab('customers')}>مشتریان</button>
                </div>

            {adminTab === 'services' && (
              <div>
                <h3>مدیریت سرویس‌ها</h3>
                <label>
                  جستجو
                  <input
                    placeholder="نام یا دسته‌بندی"
                    value={serviceSearch}
                    onChange={(e) => setServiceSearch(e.target.value)}
                  />
                </label>
                <div className="services-grid">
                  {adminServices
                    .filter(
                      (s) =>
                        normalize(s.ServiceName).includes(normalize(serviceSearch)) ||
                        normalize(s.ServiceCategory).includes(normalize(serviceSearch))
                    )
                    .map((s) => (
                      <div key={s.ServiceID} className="service-checkbox">
                        <div className="service-info">
                          <strong>{s.ServiceName}</strong>
                          <span className="service-details">
                            {s.ServiceCategory} | قیمت: {formatPrice(s.ServicePrice)} | مدت: {s.ServiceDuration} دقیقه
                          </span>
                          <div className="form-actions" style={{ justifyContent: 'flex-start' }}>
                            <button onClick={() => editService(s)}>ویرایش</button>
                            <button onClick={() => deleteService(s.ServiceID)}>حذف</button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
                <div className="form-section" style={{ marginTop: '20px' }}>
                  <h3>{serviceForm.editId ? 'ویرایش سرویس' : 'افزودن سرویس'}</h3>
                  <div className="form-row">
                    <label>
                      نام سرویس
                      <input
                        value={serviceForm.ServiceName}
                        onChange={(e) => setServiceForm({ ...serviceForm, ServiceName: e.target.value })}
                      />
                    </label>
                    <label>
                      دسته‌بندی
                      <input
                        value={serviceForm.ServiceCategory}
                        onChange={(e) => setServiceForm({ ...serviceForm, ServiceCategory: e.target.value })}
                      />
                    </label>
                  </div>
                  <div className="form-row">
                    <label>
                      قیمت (ریال)
                      <input
                        inputMode="numeric"
                        value={formatInputPrice(serviceForm.ServicePrice)}
                        onChange={(e) => {
                          const raw = toNumber(e.target.value);
                          setServiceForm({ ...serviceForm, ServicePrice: raw });
                        }}
                      />
                    </label>
                    <label>
                      مدت (دقیقه)
                      <input
                        type="number"
                        value={serviceForm.ServiceDuration}
                        onChange={(e) => setServiceForm({ ...serviceForm, ServiceDuration: e.target.value })}
                      />
                    </label>
                  </div>
                  <label>
                    فعال
                    <select
                      value={serviceForm.IsActive}
                      onChange={(e) => setServiceForm({ ...serviceForm, IsActive: Number(e.target.value) })}
                    >
                      <option value={1}>بله</option>
                      <option value={0}>خیر</option>
                    </select>
                  </label>
                  <div className="form-actions">
                    <button onClick={saveService}>ذخیره</button>
                    {serviceForm.editId && (
                      <button
                        onClick={() =>
                          setServiceForm({
                            ServiceName: '',
                            ServiceCategory: '',
                            ServicePrice: 0,
                            ServiceDuration: 0,
                            IsActive: 1,
                            editId: null
                          })
                        }
                      >
                        لغو
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {adminTab === 'oils' && (
              <div>
                <h3>مدیریت روغن‌ها</h3>
                <label>
                  جستجو
                  <input
                    placeholder="نام روغن"
                    value={oilSearch}
                    onChange={(e) => setOilSearch(e.target.value)}
                  />
                </label>
                <div className="services-grid">
                  {adminOils
                    .filter((o) => normalize(o.OilName).includes(normalize(oilSearch)))
                    .map((o) => (
                      <div key={o.OilTypeID} className="service-checkbox">
                        <div className="service-info">
                          <strong>{o.OilName}</strong>
                          <span className="service-details">قیمت: {formatPrice(o.OilPrice)}</span>
                          <div className="form-actions" style={{ justifyContent: 'flex-start' }}>
                            <button onClick={() => editOil(o)}>ویرایش</button>
                            <button onClick={() => deleteOil(o.OilTypeID)}>حذف</button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
                <div className="form-section" style={{ marginTop: '20px' }}>
                  <h3>{oilForm.editId ? 'ویرایش روغن' : 'افزودن روغن'}</h3>
                  <div className="form-row">
                    <label>
                      نام روغن
                      <input
                        value={oilForm.OilName}
                        onChange={(e) => setOilForm({ ...oilForm, OilName: e.target.value })}
                      />
                    </label>
                    <label>
                      قیمت (ریال)
                      <input
                        inputMode="numeric"
                        value={formatInputPrice(oilForm.OilPrice)}
                        onChange={(e) => {
                          const raw = toNumber(e.target.value);
                          setOilForm({ ...oilForm, OilPrice: raw });
                        }}
                      />
                    </label>
                  </div>
                  <label>
                    فعال
                    <select
                      value={oilForm.IsActive}
                      onChange={(e) => setOilForm({ ...oilForm, IsActive: Number(e.target.value) })}
                    >
                      <option value={1}>بله</option>
                      <option value={0}>خیر</option>
                    </select>
                  </label>
                  <div className="form-actions">
                    <button onClick={saveOil}>ذخیره</button>
                    {oilForm.editId && (
                      <button
                        onClick={() => setOilForm({ OilName: '', OilPrice: 0, IsActive: 1, editId: null })}
                      >
                        لغو
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}

            {adminTab === 'orders' && (
              <div>
                <h3>مدیریت سفارش‌ها</h3>
                <label>
                  جستجو
                  <input
                    placeholder="شماره سفارش یا نام مشتری"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                  />
                </label>
                <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                  {adminOrders
                    .filter(
                      (o) =>
                        normalize(o.OrderNumber).includes(normalize(orderSearch)) ||
                        normalize(o.CustomerName).includes(normalize(orderSearch))
                    )
                    .map((o) => (
                      <div key={o.OrderID} className="customer-history-item">
                        <p>
                          <strong>شماره:</strong> {o.OrderNumber} | <strong>مشتری:</strong> {o.CustomerName} |{' '}
                          <strong>وضعیت:</strong> <span className={`status-badge status-${o.OrderStatus.toLowerCase().replace(' ', '-')}`}>
                            {o.OrderStatus}
                          </span>
                        </p>
                        <div className="form-actions" style={{ justifyContent: 'flex-start' }}>
                          <button onClick={() => setOrderEdit({ id: o.OrderID, status: o.OrderStatus })}>
                            تغییر وضعیت
                          </button>
                          <button onClick={() => deleteOrderAdmin(o.OrderID)}>حذف</button>
                        </div>
                      </div>
                    ))}
                </div>
                {orderEdit.id && (
                  <div className="form-section" style={{ marginTop: '20px' }}>
                    <h3>تغییر وضعیت سفارش</h3>
                    <label>
                      وضعیت
                      <select
                        value={orderEdit.status}
                        onChange={(e) => setOrderEdit({ ...orderEdit, status: e.target.value })}
                      >
                        <option value="Pending">در انتظار</option>
                        <option value="InProgress">در حال انجام</option>
                        <option value="Completed">تکمیل شد</option>
                        <option value="Cancelled">لغو شد</option>
                      </select>
                    </label>
                    <div className="form-actions">
                      <button onClick={updateOrderStatusAdmin}>ذخیره</button>
                      <button onClick={() => setOrderEdit({ id: null, status: 'Pending' })}>بستن</button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {adminTab === 'customers' && (
              <div>
                <h3>مدیریت مشتریان</h3>
                <label>
                  جستجو
                  <input
                    placeholder="نام یا تلفن"
                    value={customerSearch}
                    onChange={(e) => setCustomerSearch(e.target.value)}
                  />
                </label>
                <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                  {adminCustomers
                    .filter(
                      (c) =>
                        normalize(c.CustomerName).includes(normalize(customerSearch)) ||
                        normalize(c.CustomerPhone).includes(normalize(customerSearch))
                    )
                    .map((c) => (
                      <div key={c.CustomerID} className="customer-history-item">
                        <p>
                          <strong>{c.CustomerName}</strong> | {c.CustomerPhone}
                        </p>
                        <p style={{ opacity: 0.8 }}>{c.CustomerAddress || ''}</p>
                        <div className="form-actions" style={{ justifyContent: 'flex-start' }}>
                          <button
                            onClick={() =>
                              setCustomerForm({
                                CustomerName: c.CustomerName,
                                CustomerPhone: c.CustomerPhone,
                                CustomerAddress: c.CustomerAddress || '',
                                IsActive: c.IsActive ? 1 : 0,
                                editId: c.CustomerID
                              })
                            }
                          >
                            ویرایش
                          </button>
                          <button
                            onClick={async () => {
                              if (!window.confirm('حذف مشتری؟')) return;
                              try {
                                setIsLoading(true);
                                await ApiService.adminDeleteCustomer(c.CustomerID);
                                setAdminCustomers(await ApiService.adminGetCustomers());
                              } catch (e) {
                                console.error('Delete customer failed:', {
                                  message: e.message,
                                  stack: e.stack,
                                  customerId: c.CustomerID
                                });
                                setError(`خطا در حذف مشتری: ${e.message}`);
                              } finally {
                                setIsLoading(false);
                              }
                            }}
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
                <div className="form-section" style={{ marginTop: '20px' }}>
                  <h3>{customerForm.editId ? 'ویرایش مشتری' : 'افزودن مشتری'}</h3>
                  <div className="form-row">
                    <label>
                      نام و نام خانوادگی
                      <input
                        value={customerForm.CustomerName}
                        onChange={(e) => setCustomerForm({ ...customerForm, CustomerName: e.target.value })}
                      />
                    </label>
                    <label>
                      تلفن
                      <input
                        value={customerForm.CustomerPhone}
                        onChange={(e) => setCustomerForm({ ...customerForm, CustomerPhone: e.target.value })}
                      />
                    </label>
                  </div>
                  <label>
                    آدرس
                    <textarea
                      rows="2"
                      value={customerForm.CustomerAddress}
                      onChange={(e) => setCustomerForm({ ...customerForm, CustomerAddress: e.target.value })}
                    />
                  </label>
                  <label>
                    فعال
                    <select
                      value={customerForm.IsActive}
                      onChange={(e) => setCustomerForm({ ...customerForm, IsActive: Number(e.target.value) })}
                    >
                      <option value={1}>بله</option>
                      <option value={0}>خیر</option>
                    </select>
                  </label>
                  <div className="form-actions">
                    <button
                      onClick={async () => {
                        try {
                          setIsLoading(true);
                          const payload = {
                            CustomerName: customerForm.CustomerName,
                            CustomerPhone: customerForm.CustomerPhone,
                            CustomerAddress: customerForm.CustomerAddress,
                            IsActive: customerForm.IsActive
                          };
                          if (customerForm.editId) await ApiService.adminUpdateCustomer(customerForm.editId, payload);
                          else await ApiService.adminCreateCustomer(payload);
                          setAdminCustomers(await ApiService.adminGetCustomers());
                          setCustomerForm({ CustomerName: '', CustomerPhone: '', CustomerAddress: '', IsActive: 1, editId: null });
                        } catch (e) {
                          setError('خطا در ذخیره مشتری');
                        } finally {
                          setIsLoading(false);
                        }
                      }}
                    >
                      ذخیره
                    </button>
                    {customerForm.editId && (
                      <button
                        onClick={() =>
                          setCustomerForm({ CustomerName: '', CustomerPhone: '', CustomerAddress: '', IsActive: 1, editId: null })
                        }
                      >
                        لغو
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
              </>
            )}
          </div>
        )}

        {/* Step 1: Customer Information */}
        {currentStep === 1 && (
          <div className="form-section">
            <h2>اطلاعات مشتری</h2>
            <div className="form-row">
              <label>
                نام و نام خانوادگی:
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => handleCustomerSearch(e.target.value, 'name')}
                  required
                />
              </label>
              <label>
                شماره تلفن:
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => handleCustomerSearch(e.target.value, 'phone')}
                  required
                />
              </label>
            </div>
            {isSearching && <div className="search-loading">در حال جستجو...</div>}
            {customerSearchResults.length > 0 && (
              <div className="search-results" style={{ maxHeight: '200px', overflowY: 'auto', border: '1px solid #ccc', borderRadius: '5px', marginTop: '10px' }}>
                {customerSearchResults.map((customer) => (
                  <div
                    key={customer.CustomerID}
                    className="search-result-item"
                    style={{ padding: '10px', cursor: 'pointer', borderBottom: '1px solid #eee' }}
                    onClick={() => selectCustomer(customer)}
                  >
                    <p style={{ margin: 0 }}>
                      <strong>{customer.CustomerName}</strong> - {customer.CustomerPhone}
                    </p>
                    {customer.CustomerAddress && <p style={{ margin: 0, opacity: 0.7 }}>{customer.CustomerAddress}</p>}
                  </div>
                ))}
              </div>
            )}
            <label>
              آدرس:
              <textarea
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                rows="3"
              />
            </label>
            <button onClick={() => setCurrentStep(2)}>مرحله بعد</button>
          </div>
        )}

        {/* Step 2: Vehicle Information */}
        {currentStep === 2 && (
          <div className="form-section">
            <h2>اطلاعات خودرو</h2>
            <div className="form-row">
              <label>
                برند خودرو:
                <select value={carBrand} onChange={(e) => setCarBrand(e.target.value)} required>
                  <option value="">انتخاب کنید</option>
                  {iranianCarBrands.map((brand) => (
                    <option key={brand} value={brand}>
                      {brand}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                مدل خودرو:
                <input
                  type="text"
                  value={carModel}
                  onChange={(e) => setCarModel(e.target.value)}
                  placeholder="مثال: 206، پژو 207، سمند EF7"
                  required
                />
              </label>
            </div>
            <div className="form-row">
              <label>
                سال ساخت:
                <input
                  type="number"
                  value={carYear}
                  onChange={(e) => setCarYear(e.target.value)}
                  min="1990"
                  max="2024"
                  required
                />
              </label>
              <label>
                شماره پلاک:
                <input
                  type="text"
                  value={carPlate}
                  onChange={(e) => setCarPlate(e.target.value)}
                  placeholder="12 الف 123 45"
                />
              </label>
            </div>
            <label>
              کیلومتر فعلی:
              <input
                type="number"
                value={carMileage}
                onChange={(e) => setCarMileage(e.target.value)}
                placeholder="مثال: 150000"
              />
            </label>
            <div className="form-actions">
              <button onClick={() => setCurrentStep(1)}>مرحله قبل</button>
              <button onClick={() => setCurrentStep(3)}>مرحله بعد</button>
            </div>
          </div>
        )}

        {/* Step 3: Service Selection */}
        {currentStep === 3 && (
          <div className="form-section">
            <h2>انتخاب خدمات</h2>

            <div style={{ marginBottom: '30px' }}>
              <h3>انتخاب روغن:</h3>
              <select
                value={selectedOil ? (selectedOil.OilName || selectedOil.name) : ''}
                onChange={(e) => {
                  const oilList = dbOilTypes.length > 0 ? dbOilTypes : oilTypes;
                  const oil = oilList.find((o) => (o.OilName || o.name) === e.target.value);
                  setSelectedOil(oil);
                }}
                style={{ width: '100%', padding: '10px', marginBottom: '10px' }}
              >
                {(dbOilTypes.length > 0 ? dbOilTypes : oilTypes).map((oil) => (
                  <option key={oil.OilTypeID || oil.id} value={oil.OilName || oil.name}>
                    {oil.OilName || oil.name} - {formatPrice(oil.OilPrice || oil.price)}
                  </option>
                ))}
              </select>
            </div>

            {dbServices.length > 0 ? (
              Object.entries(
                dbServices.reduce((acc, service) => {
                  if (!acc[service.ServiceCategory]) {
                    acc[service.ServiceCategory] = [];
                  }
                  acc[service.ServiceCategory].push(service);
                  return acc;
                }, {})
              ).map(([categoryName, services]) => (
                <div key={categoryName} style={{ marginBottom: '25px' }}>
                  <div className="service-category-header">
                    {categoryName}
                  </div>
                  <div className="services-grid">
                    {services.map((service) => (
                      <div key={service.ServiceID} className="service-checkbox">
                        <label>
                          <input
                            type="checkbox"
                            checked={selectedServices.includes(service.ServiceID.toString())}
                            onChange={() => handleServiceToggle(service.ServiceID.toString())}
                          />
                          <div className="service-info">
                            <strong>{service.ServiceName}</strong>
                            <span className="service-details">
                              قیمت: {formatPrice(service.ServicePrice)} | مدت: {service.ServiceDuration} دقیقه
                            </span>
                          </div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            ) : (
              Object.entries(serviceCatalog).map(([categoryKey, category]) => (
                <div key={categoryKey} style={{ marginBottom: '25px' }}>
                  <div className="service-category-header">
                    {category.name}
                  </div>
                  <div className="services-grid">
                    {category.services.map((service) => (
                      <div key={service.id} className="service-checkbox">
                        <label>
                          <input
                            type="checkbox"
                            checked={selectedServices.includes(service.id)}
                            onChange={() => handleServiceToggle(service.id)}
                          />
                          <div className="service-info">
                            <strong>{service.name}</strong>
                            <span className="service-details">
                              قیمت: {formatPrice(service.price)} | مدت: {service.duration} دقیقه
                            </span>
                          </div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}

            <div className="form-actions">
              <button onClick={() => setCurrentStep(2)}>مرحله قبل</button>
              <button onClick={() => setCurrentStep(4)}>مرحله بعد</button>
            </div>
          </div>
        )}

        {/* Step 4: Appointment & Final Details */}
        {currentStep === 4 && (
          <div className="form-section">
            <h2>تکمیل سفارش</h2>

            <div className="form-row">
              <label>
                تاریخ نوبت:
                <input
                  type="date"
                  value={appointmentDate}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                />
              </label>
              <label>
                ساعت نوبت:
                <select value={appointmentTime} onChange={(e) => setAppointmentTime(e.target.value)}>
                  <option value="">انتخاب ساعت</option>
                  <option value="08:00">08:00 صبح</option>
                  <option value="09:00">09:00 صبح</option>
                  <option value="10:00">10:00 صبح</option>
                  <option value="11:00">11:00 صبح</option>
                  <option value="12:00">12:00 ظهر</option>
                  <option value="13:00">01:00 بعدازظهر</option>
                  <option value="14:00">02:00 بعدازظهر</option>
                  <option value="15:00">03:00 بعدازظهر</option>
                  <option value="16:00">04:00 بعدازظهر</option>
                  <option value="17:00">05:00 بعدازظهر</option>
                  <option value="18:00">06:00 عصر</option>
                  <option value="19:00">07:00 عصر</option>
                </select>
              </label>
            </div>

            <label>
              یادداشت‌های اضافی:
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows="3"
                placeholder="هر گونه توضیح یا درخواست خاص..."
              />
            </label>

            <div className="price-summary">
              <h3>خلاصه قیمت</h3>
              <p>مجموع کل: {formatPrice(totalPrice)}</p>
            </div>

            <div className="form-actions">
              <button onClick={() => setCurrentStep(3)}>مرحله قبل</button>
              <button
                type="submit"
                className="submit-btn"
                onClick={handleSubmit}
                disabled={isLoading}
              >
                {isLoading ? 'در حال ذخیره...' : 'ثبت سفارش'}
              </button>
            </div>
          </div>
        )}

        {/* Customer History */}
        {customerHistory.length > 0 && (
          <div className="form-section">
            <h2>تاریخچه سفارشات</h2>
            <div style={{ maxHeight: '300px', overflowY: 'auto' }}>
              {customerHistory.slice(0, 5).map((order) => (
                <div
                  key={order.id}
                  style={{
                    background: '#f8f9fa',
                    padding: '15px',
                    margin: '10px 0',
                    borderRadius: '10px',
                    border: '1px solid #e9ecef'
                  }}
                >
                  <p>
                    <strong>شماره سفارش:</strong> {order.id}
                  </p>
                  <p>
                    <strong>مشتری:</strong> {order.customerName}
                  </p>
                  <p>
                    <strong>خودرو:</strong> {order.carBrand} {order.carModel}
                  </p>
                  <p>
                    <strong>خدمات:</strong> {order.services}
                  </p>
                  <p>
                    <strong>مبلغ:</strong> {formatPrice(order.totalPrice)}
                  </p>
                  <p>
                    <strong>تاریخ:</strong> {order.date} - {order.time}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Additional Facilities */}
        {!showAdmin && !showReceipt && (
          <div className="form-section">
            <h2>امکانات و خدمات اضافی</h2>
            <div className="services-grid">
              {Object.entries(additionalFacilities).map(([key, facility]) => (
                <div key={key} className="service-checkbox" style={{ cursor: 'default' }}>
                  <div className="service-info">
                    <strong style={{ color: '#667eea', fontSize: '1.1em' }}>{facility.name}</strong>
                    <div style={{ marginTop: '10px' }}>
                      {facility.features.map((feature, index) => (
                        <span 
                          key={index}
                          style={{
                            display: 'inline-block',
                            background: 'linear-gradient(135deg, #e3f2fd, #f3e5f5)',
                            color: '#667eea',
                            padding: '4px 8px',
                            margin: '2px',
                            borderRadius: '12px',
                            fontSize: '12px',
                            fontWeight: 'bold'
                          }}
                        >
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Floating Action Button */}
        {!showAdmin && !showReceipt && (
          <button 
            className="fab"
            onClick={() => setShowAdmin(true)}
            title="پنل مدیریت"
          >
            ⚙️
          </button>
        )}
      </div>
    </div>
  );
}

export default App;