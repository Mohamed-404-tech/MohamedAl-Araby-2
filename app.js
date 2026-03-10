// Shared utilities for Library Management System

// Initialize default data if not exist
function initializeDefaultData() {
    if (!localStorage.getItem('items')) {
        // Add some sample books
        const sampleItems = [
            {
                id: '1',
                code: 'B001',
                name: 'دفاتر رياضيات - 100 ورقة',
                author: 'شركة التوزيع',
                category: 'أدوات كتابة',
                price: 15.00,
                quantity: 10,
                description: 'دفاتر عالية الجودة للرياضيات',
                dateAdded: new Date().toISOString()
            },
            {
                id: '2',
                code: 'B002',
                name: 'أقلام رصاص - كرتون 12 قطعة',
                author: 'شركة أقلام',
                category: 'أدوات كتابة',
                price: 8.00,
                quantity: 8,
                description: 'أقلام رصاص للرسم والكتابة',
                dateAdded: new Date().toISOString()
            },
            {
                id: '3',
                code: 'B003',
                name: 'علب الوان مائية - 24 لون',
                author: 'شركة الفنون',
                category: 'أدوات فنية',
                price: 35.00,
                quantity: 15,
                description: 'علب الوان فنية للتلاميذ',
                dateAdded: new Date().toISOString()
            },
            {
                id: '4',
                code: 'B004',
                name: 'لعبة بناء البرج - 100 قطعة',
                author: 'شركة الألعاب',
                category: 'ألعاب تعليمية',
                price: 45.00,
                quantity: 5,
                description: 'لعبة بناء وتطوير المهارات',
                dateAdded: new Date().toISOString()
            },
            {
                id: '5',
                code: 'B005',
                name: 'حقيبة مدرسية - جودة عالية',
                author: 'شركة الحقائب',
                category: 'لوازم مدرسية',
                price: 120.00,
                quantity: 12,
                description: 'حقيبة مدرسية متعددة الأقسام',
                dateAdded: new Date().toISOString()
            }
        ];
        localStorage.setItem('items', JSON.stringify(sampleItems));
    }

    if (!localStorage.getItem('categories')) {
        const sampleCategories = [
            { id: '1', name: 'أدوات كتابة', color: '#e74c3c', description: 'الأقلام والأوراق والدفاتر' },
            { id: '2', name: 'أدوات فنية', color: '#3498db', description: 'الألوان والفرش والأدوات الفنية' },
            { id: '3', name: 'ألعاب تعليمية', color: '#2ecc71', description: 'الألعاب التي تطور المهارات' },
            { id: '4', name: 'لوازم مدرسية', color: '#f39c12', description: 'الحقائب والدفاتر والأدوات' },
            { id: '5', name: 'تكنولوجيا تعليمية', color: '#9b59b6', description: 'الأجهزة التقنية التعليمية' }
        ];
        localStorage.setItem('categories', JSON.stringify(sampleCategories));
    }

    if (!localStorage.getItem('invoices')) {
        localStorage.setItem('invoices', JSON.stringify([]));
    }

    if (!localStorage.getItem('sales')) {
        localStorage.setItem('sales', JSON.stringify([]));
    }

    if (!localStorage.getItem('holidays')) {
        localStorage.setItem('holidays', JSON.stringify([]));
    }
}

// Call initialization on page load
document.addEventListener('DOMContentLoaded', initializeDefaultData);

// Note: checkPageAccess() is defined in auth.js to avoid conflicts

// Utility Functions
function formatCurrency(value) {
    return value.toFixed(2) + ' ج.م';
}

function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('ar-SA');
}

function formatDateTime(dateString) {
    return new Date(dateString).toLocaleString('ar-SA');
}

function generateReport() {
    const items = JSON.parse(localStorage.getItem('items')) || [];
    const invoices = JSON.parse(localStorage.getItem('invoices')) || [];
    const categories = JSON.parse(localStorage.getItem('categories')) || [];

    const totalBooks = items.reduce((sum, item) => sum + item.quantity, 0);
    const totalRevenue = invoices.reduce((sum, invoice) => sum + invoice.totalPrice, 0);
    const totalSales = invoices.length;

    return {
        timestamp: new Date(),
        totalBooks,
        totalRevenue,
        totalSales,
        items: items.length,
        categories: categories.length
    };
}

function exportToCSV(data, filename) {
    let csv = '';
    const keys = Object.keys(data[0]);
    
    csv += keys.join(',') + '\n';
    
    data.forEach(item => {
        csv += keys.map(key => {
            const value = item[key];
            if (typeof value === 'string' && value.includes(',')) {
                return '"' + value + '"';
            }
            return value;
        }).join(',') + '\n';
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
}

function clearAllData() {
    if (confirm('هل أنت متأكد من حذف جميع البيانات؟ هذا الإجراء لا يمكن التراجع عنه!')) {
        localStorage.clear();
        alert('تم حذف جميع البيانات');
        location.reload();
    }
}

function backupData() {
    const data = {
        items: JSON.parse(localStorage.getItem('items')) || [],
        categories: JSON.parse(localStorage.getItem('categories')) || [],
        invoices: JSON.parse(localStorage.getItem('invoices')) || [],
        sales: JSON.parse(localStorage.getItem('sales')) || [],
        holidays: JSON.parse(localStorage.getItem('holidays')) || [],
        timestamp: new Date().toISOString()
    };

    const dataStr = JSON.stringify(data, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'library_backup_' + new Date().getTime() + '.json';
    a.click();
}

function restoreData(file) {
    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const data = JSON.parse(e.target.result);
            localStorage.setItem('items', JSON.stringify(data.items || []));
            localStorage.setItem('categories', JSON.stringify(data.categories || []));
            localStorage.setItem('invoices', JSON.stringify(data.invoices || []));
            localStorage.setItem('sales', JSON.stringify(data.sales || []));
            localStorage.setItem('holidays', JSON.stringify(data.holidays || []));
            alert('تم استرجاع البيانات بنجاح');
            location.reload();
        } catch (error) {
            alert('خطأ في استرجاع البيانات: ' + error.message);
        }
    };
    reader.readAsText(file);
}

// Local Storage Monitor
function monitorLocalStorage() {
    window.addEventListener('storage', function(e) {
        console.log('Storage changed:', e.key);
    });
}

// Validation functions
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

function validatePhone(phone) {
    const re = /^[0-9+\-\s()]+$/;
    return re.test(phone) && phone.length >= 9;
}

function validateNumber(value, min = 0, max = Infinity) {
    const num = parseFloat(value);
    return !isNaN(num) && num >= min && num <= max;
}

// Notification system
function showNotification(message, type = 'success', duration = 3000) {
    const notification = document.createElement('div');
    notification.className = 'notification notification-' + type;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, duration);
}

// Dark mode toggle (optional)
function toggleDarkMode() {
    const isDark = localStorage.getItem('darkMode') === 'true';
    localStorage.setItem('darkMode', !isDark);
    applyDarkMode(!isDark);
}

function applyDarkMode(isDark) {
    if (isDark) {
        document.body.style.backgroundColor = '#1a1a1a';
        document.body.style.color = '#ffffff';
    } else {
        document.body.style.backgroundColor = '#f8f9fa';
        document.body.style.color = '#2c3e50';
    }
}

// Search functionality
function searchInArray(array, query, searchFields) {
    return array.filter(item => {
        return searchFields.some(field => {
            const value = item[field];
            if (typeof value === 'string') {
                return value.toLowerCase().includes(query.toLowerCase());
            } else if (typeof value === 'number') {
                return value.toString().includes(query);
            }
            return false;
        });
    });
}

// Date range filter
function filterByDateRange(array, startDate, endDate, dateField) {
    return array.filter(item => {
        const itemDate = new Date(item[dateField]);
        return itemDate >= new Date(startDate) && itemDate <= new Date(endDate);
    });
}

// Sort utilities
function sortArray(array, field, ascending = true) {
    return array.sort((a, b) => {
        if (typeof a[field] === 'string') {
            return ascending 
                ? a[field].localeCompare(b[field], 'ar')
                : b[field].localeCompare(a[field], 'ar');
        } else {
            return ascending ? a[field] - b[field] : b[field] - a[field];
        }
    });
}

// Mathematical functions for reports
function calculateAverage(array, field) {
    if (array.length === 0) return 0;
    const sum = array.reduce((acc, item) => acc + parseFloat(item[field]), 0);
    return sum / array.length;
}

function calculateTotal(array, field) {
    return array.reduce((sum, item) => sum + parseFloat(item[field]), 0);
}

// Note: addUserBar() and logout() are defined in auth.js to avoid conflicts

function findMax(array, field) {
    if (array.length === 0) return null;
    return Math.max(...array.map(item => parseFloat(item[field])));
}

function findMin(array, field) {
    if (array.length === 0) return null;
    return Math.min(...array.map(item => parseFloat(item[field])));
}

// API simulation (for future real API integration)
const API = {
    // Item operations
    getItems: () => JSON.parse(localStorage.getItem('items')) || [],
    saveItems: (items) => localStorage.setItem('items', JSON.stringify(items)),
    
    // Category operations
    getCategories: () => JSON.parse(localStorage.getItem('categories')) || [],
    saveCategories: (categories) => localStorage.setItem('categories', JSON.stringify(categories)),
    
    // Invoice operations
    getInvoices: () => JSON.parse(localStorage.getItem('invoices')) || [],
    saveInvoices: (invoices) => localStorage.setItem('invoices', JSON.stringify(invoices)),
    
    // Sales operations (legacy)
    getSales: () => JSON.parse(localStorage.getItem('sales')) || [],
    saveSales: (sales) => localStorage.setItem('sales', JSON.stringify(sales)),
    
    // Holiday operations
    getHolidays: () => JSON.parse(localStorage.getItem('holidays')) || [],
    saveHolidays: (holidays) => localStorage.setItem('holidays', JSON.stringify(holidays))
};

// Initialize on first load
initializeDefaultData();
