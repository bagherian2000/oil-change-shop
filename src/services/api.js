const API_BASE_URL = 'http://localhost:5000/api';

class ApiService {
    // Health check
    async checkHealth() {
        try {
            const response = await fetch(`${API_BASE_URL}/health`);
            if (!response.ok) throw new Error(`Health check failed: ${response.status} ${response.statusText}`);
            return await response.json();
        } catch (error) {
            console.error('Health check failed:', error);
            throw error;
        }
    }

    // Get all services
    async getServices() {
        try {
            const response = await fetch(`${API_BASE_URL}/services`);
            if (!response.ok) throw new Error(`Failed to fetch services: ${response.status} ${response.statusText}`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching services:', error);
            throw error;
        }
    }

    // Get all oil types
    async getOilTypes() {
        try {
            const response = await fetch(`${API_BASE_URL}/oil-types`);
            if (!response.ok) throw new Error(`Failed to fetch oil types: ${response.status} ${response.statusText}`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching oil types:', error);
            throw error;
        }
    }

    // Create customer
    async createCustomer(customerData) {
        try {
            const response = await fetch(`${API_BASE_URL}/customers`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(customerData)
            });
            if (!response.ok) throw new Error(`Failed to create customer: ${response.status} ${response.statusText}`);
            return await response.json();
        } catch (error) {
            console.error('Error creating customer:', error);
            throw error;
        }
    }

    // Create vehicle
    async createVehicle(vehicleData) {
        try {
            const response = await fetch(`${API_BASE_URL}/vehicles`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(vehicleData)
            });
            if (!response.ok) throw new Error(`Failed to create vehicle: ${response.status} ${response.statusText}`);
            return await response.json();
        } catch (error) {
            console.error('Error creating vehicle:', error);
            throw error;
        }
    }

    // Create order
    async createOrder(orderData) {
        try {
            const response = await fetch(`${API_BASE_URL}/orders`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(orderData)
            });
            if (!response.ok) throw new Error(`Failed to create order: ${response.status} ${response.statusText}`);
            return await response.json();
        } catch (error) {
            console.error('Error creating order:', error);
            throw error;
        }
    }

    // Get order history
    async getOrders() {
        try {
            const response = await fetch(`${API_BASE_URL}/orders`);
            if (!response.ok) throw new Error(`Failed to fetch orders: ${response.status} ${response.statusText}`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching orders:', error);
            throw error;
        }
    }

    // Get order details
    async getOrderDetails(orderId) {
        try {
            const response = await fetch(`${API_BASE_URL}/orders/${orderId}`);
            if (!response.ok) throw new Error(`Failed to fetch order details: ${response.status} ${response.statusText}`);
            return await response.json();
        } catch (error) {
            console.error('Error fetching order details:', error);
            throw error;
        }
    }

    // Update order status
    async updateOrderStatus(orderId, status) {
        try {
            const response = await fetch(`${API_BASE_URL}/orders/${orderId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ status })
            });
            if (!response.ok) throw new Error(`Failed to update order status: ${response.status} ${response.statusText}`);
            return await response.json();
        } catch (error) {
            console.error('Error updating order status:', error);
            throw error;
        }
    }

    // Search customers
    async searchCustomers(query) {
        try {
            if (!query || query.trim() === '') {
                return [];
            }
            const response = await fetch(`${API_BASE_URL}/customers/search?query=${encodeURIComponent(query.trim())}`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Failed to search customers: ${response.status} ${response.statusText} - ${errorText}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Error searching customers:', error);
            throw new Error(`خطا در جستجوی مشتریان: ${error.message}`);
        }
    }

    // Get customer orders
    async getCustomerOrders(customerId) {
        try {
            if (!customerId || isNaN(customerId) || customerId <= 0) {
                throw new Error('شناسه مشتری نامعتبر است');
            }
            const response = await fetch(`${API_BASE_URL}/customers/${customerId}/orders`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Failed to fetch customer orders: ${response.status} ${response.statusText} - ${errorText}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Error fetching customer orders:', error);
            throw new Error(`خطا در بارگذاری تاریخچه سفارشات: ${error.message}`);
        }
    }

    // --- Admin: Services ---
    async adminCreateService(payload) {
        try {
            const res = await fetch(`${API_BASE_URL}/admin/services`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error(`Create service failed: ${res.status} ${res.statusText}`);
            return res.json();
        } catch (error) {
            console.error('Error creating service:', error);
            throw error;
        }
    }

    async adminUpdateService(id, payload) {
        try {
            const res = await fetch(`${API_BASE_URL}/admin/services/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error(`Update service failed: ${res.status} ${res.statusText}`);
            return res.json();
        } catch (error) {
            console.error('Error updating service:', error);
            throw error;
        }
    }

    async adminDeleteService(id) {
        try {
            const res = await fetch(`${API_BASE_URL}/admin/services/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error(`Delete service failed: ${res.status} ${res.statusText}`);
            return res.json();
        } catch (error) {
            console.error('Error deleting service:', error);
            throw error;
        }
    }

    // --- Admin: Oil Types ---
    async adminCreateOilType(payload) {
        try {
            const res = await fetch(`${API_BASE_URL}/admin/oil-types`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error(`Create oil type failed: ${res.status} ${res.statusText}`);
            return res.json();
        } catch (error) {
            console.error('Error creating oil type:', error);
            throw error;
        }
    }

    async adminUpdateOilType(id, payload) {
        try {
            const res = await fetch(`${API_BASE_URL}/admin/oil-types/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error(`Update oil type failed: ${res.status} ${res.statusText}`);
            return res.json();
        } catch (error) {
            console.error('Error updating oil type:', error);
            throw error;
        }
    }

    async adminDeleteOilType(id) {
        try {
            const res = await fetch(`${API_BASE_URL}/admin/oil-types/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error(`Delete oil type failed: ${res.status} ${res.statusText}`);
            return res.json();
        } catch (error) {
            console.error('Error deleting oil type:', error);
            throw error;
        }
    }

    // --- Admin: Orders ---
    async adminUpdateOrder(id, payload) {
        try {
            const res = await fetch(`${API_BASE_URL}/admin/orders/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error(`Update order failed: ${res.status} ${res.statusText}`);
            return res.json();
        } catch (error) {
            console.error('Error updating order:', error);
            throw error;
        }
    }

    async adminDeleteOrder(id) {
        try {
            const res = await fetch(`${API_BASE_URL}/admin/orders/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error(`Delete order failed: ${res.status} ${res.statusText}`);
            return res.json();
        } catch (error) {
            console.error('Error deleting order:', error);
            throw error;
        }
    }

    // --- Admin: Customers ---
    async adminGetCustomers() {
        try {
            const res = await fetch(`${API_BASE_URL}/admin/customers`);
            if (!res.ok) throw new Error(`List customers failed: ${res.status} ${res.statusText}`);
            return res.json();
        } catch (error) {
            console.error('Error listing customers:', error);
            throw error;
        }
    }

    async adminCreateCustomer(payload) {
        try {
            const res = await fetch(`${API_BASE_URL}/admin/customers`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error(`Create customer failed: ${res.status} ${res.statusText}`);
            return res.json();
        } catch (error) {
            console.error('Error creating customer:', error);
            throw error;
        }
    }

    async adminUpdateCustomer(id, payload) {
        try {
            const res = await fetch(`${API_BASE_URL}/admin/customers/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!res.ok) throw new Error(`Update customer failed: ${res.status} ${res.statusText}`);
            return res.json();
        } catch (error) {
            console.error('Error updating customer:', error);
            throw error;
        }
    }

    async adminDeleteCustomer(id) {
        try {
            const res = await fetch(`${API_BASE_URL}/admin/customers/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error(`Delete customer failed: ${res.status} ${res.statusText}`);
            return res.json();
        } catch (error) {
            console.error('Error deleting customer:', error);
            throw error;
        }
    }

    // --- Authentication ---
    async login(credentials) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(credentials)
            });
            
            if (!response.ok) {
                // Handle non-JSON responses (like HTML error pages)
                const contentType = response.headers.get('content-type');
                if (contentType && contentType.includes('application/json')) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || `Login failed: ${response.status} ${response.statusText}`);
                } else {
                    throw new Error(`Server error: ${response.status} ${response.statusText}`);
                }
            }
            
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                return await response.json();
            } else {
                // Fallback for development when backend is not available
                console.warn('Backend not available, using fallback authentication');
                return this.fallbackLogin(credentials);
            }
        } catch (error) {
            console.error('Error logging in:', error);
            // If it's a network error, try fallback authentication
            if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
                console.warn('Network error, using fallback authentication');
                return this.fallbackLogin(credentials);
            }
            throw error;
        }
    }

    async register(userData) {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userData)
            });
            
            if (!response.ok) {
                const contentType = response.headers.get('content-type');
                if (contentType && contentType.includes('application/json')) {
                    const errorData = await response.json();
                    throw new Error(errorData.message || `Registration failed: ${response.status} ${response.statusText}`);
                } else {
                    throw new Error(`Server error: ${response.status} ${response.statusText}`);
                }
            }
            
            const contentType = response.headers.get('content-type');
            if (contentType && contentType.includes('application/json')) {
                return await response.json();
            } else {
                console.warn('Backend not available, using fallback registration');
                return this.fallbackRegister(userData);
            }
        } catch (error) {
            console.error('Error registering user:', error);
            if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
                console.warn('Network error, using fallback registration');
                return this.fallbackRegister(userData);
            }
            throw error;
        }
    }

    async logout() {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/logout`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                }
            });
            if (!response.ok) throw new Error(`Logout failed: ${response.status} ${response.statusText}`);
            return await response.json();
        } catch (error) {
            console.error('Error logging out:', error);
            throw error;
        }
    }

    async getCurrentUser() {
        try {
            const response = await fetch(`${API_BASE_URL}/auth/me`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                }
            });
            if (!response.ok) throw new Error(`Get user failed: ${response.status} ${response.statusText}`);
            return await response.json();
        } catch (error) {
            console.error('Error getting current user:', error);
            throw error;
        }
    }

    // Fallback authentication methods for development
    fallbackLogin(credentials) {
        // Simulate API delay
        return new Promise((resolve) => {
            setTimeout(() => {
                // Simple validation for demo purposes
                if (credentials.username && credentials.password) {
                    const user = {
                        id: Date.now(),
                        username: credentials.username,
                        email: credentials.username + '@demo.com',
                        fullName: credentials.username,
                        role: credentials.username === 'admin' ? 'admin' : 'customer',
                        phone: '09123456789'
                    };
                    
                    resolve({
                        success: true,
                        user: user,
                        message: 'ورود موفق (حالت توسعه)'
                    });
                } else {
                    resolve({
                        success: false,
                        message: 'نام کاربری و رمز عبور الزامی است'
                    });
                }
            }, 1000);
        });
    }

    fallbackRegister(userData) {
        return new Promise((resolve) => {
            setTimeout(() => {
                if (userData.username && userData.password) {
                    const user = {
                        id: Date.now(),
                        username: userData.username,
                        email: userData.email || userData.username + '@demo.com',
                        fullName: userData.fullName || userData.username,
                        role: userData.role || 'customer',
                        phone: userData.phone || '09123456789'
                    };
                    
                    resolve({
                        success: true,
                        user: user,
                        message: 'ثبت‌نام موفق (حالت توسعه)'
                    });
                } else {
                    resolve({
                        success: false,
                        message: 'اطلاعات ناقص است'
                    });
                }
            }, 1000);
        });
    }
}

export default new ApiService();