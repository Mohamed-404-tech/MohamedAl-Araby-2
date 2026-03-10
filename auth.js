// نظام المصادقة والمستخدمين

// الحساب الرئيسي الوحيد
const MAIN_ACCOUNT = {
    code: '404',
    password: '2006',
    username: 'MohamedAl-Araby',
    fullName: 'MohamedAl-Araby',
    email: 'admin@system.com',
    role: 'admin',
    permissions: ['*'], // جميع الصلاحيات
    status: 'active',
    canCreateAccounts: true,
    canEditPermissions: true,
    dateCreated: new Date().toISOString(),
    lastLogin: null
};

// مفتاح المطور لإنشاء حسابات جديدة
const DEVELOPER_KEY = '5510';

// تهيئة بيانات المستخدمين الافتراضية
function initializeUsers() {
    let users = JSON.parse(localStorage.getItem('users')) || [];

    // إذا لم يكن هناك أي مستخدم فاضف الحساب الرئيسي
    if (users.length === 0) {
        users = [MAIN_ACCOUNT];
    }

    // ترحيل أي حسابات قديمة بدون حقل code
    let migrated = false;
    users = users.map(u => {
        if (!u.code) {
            u.code = u.username || u.id || '';
            migrated = true;
        }
        return u;
    });

    // حفظ في حال تم ترحيل
    if (migrated) {
        localStorage.setItem('users', JSON.stringify(users));
    } else {
        // تأكد من وجود المفتاح حتى لو لم يتغير
        localStorage.setItem('users', JSON.stringify(users));
    }

    if (!localStorage.getItem('activities')) {
        localStorage.setItem('activities', JSON.stringify([]));
    }

    if (!localStorage.getItem('invoices')) {
        localStorage.setItem('invoices', JSON.stringify([]));
    }
}

// التحقق من تسجيل الدخول
function checkAuth() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        window.location.href = 'login.html';
        return null;
    }
    return currentUser;
}

// إنشاء حساب جديد (فقط من قبل MohamedAl-Araby)
function createNewAccount(code, password, username, fullName, email, developerKey, permissions = []) {
    // التحقق من مفتاح المطور
    if (developerKey !== DEVELOPER_KEY) {
        return { success: false, message: '❌ مفتاح المطور غير صحيح (5510)' };
    }

    // التحقق من أن المستخدم الحالي هو MohamedAl-Araby
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.code !== '404') {
        return { success: false, message: '❌ فقط MohamedAl-Araby يمكنه إنشاء حسابات جديدة' };
    }

    // التحقق من أن الكود لم يكن موجوداً
    const users = JSON.parse(localStorage.getItem('users')) || [];
    if (users.some(u => u.code === code)) {
        return { success: false, message: '❌ هذا الكود مستخدم بالفعل' };
    }

    // إنشاء حساب جديد
    const newUser = {
        id: Date.now().toString(),
        code: code,
        password: password,
        username: username,
        fullName: fullName,
        email: email,
        role: 'user',
        permissions: permissions || [],
        status: 'active',
        canCreateAccounts: false,
        canEditPermissions: false,
        dateCreated: new Date().toISOString(),
        lastLogin: null
    };

    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    // تسجيل النشاط
    logActivity('create_user', `إنشاء حساب جديد: ${code} (${fullName})`, { newUserCode: newUser.code });

    return { success: true, message: `✓ تم إنشاء الحساب بنجاح: ${fullName}` };
}

// تحديث صلاحيات المستخدم (فقط من قبل MohamedAl-Araby)
function updateUserPermissions(userCode, newPermissions) {
    // التحقق من أن المستخدم الحالي هو MohamedAl-Araby
    const currentUser = getCurrentUser();
    if (!currentUser || currentUser.code !== '404') {
        return { success: false, message: '❌ فقط MohamedAl-Araby يمكنه تعديل الصلاحيات' };
    }

    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.code === userCode);

    if (!user) {
        return { success: false, message: '❌ المستخدم غير موجود' };
    }

    const oldPermissions = user.permissions;
    user.permissions = newPermissions;
    localStorage.setItem('users', JSON.stringify(users));

    // تسجيل النشاط
    logActivity('update_permissions', `تحديث صلاحيات المستخدم: ${user.username}`, { 
        userId: userId, 
        oldPermissions: oldPermissions,
        newPermissions: newPermissions 
    });

    return { success: true, message: `✓ تم تحديث صلاحيات ${user.fullName}` };
}

// الحصول على المستخدم الحالي
function getCurrentUser() {
    return JSON.parse(localStorage.getItem('currentUser'));
}

// التحقق من الصلاحية
function hasPermission(permission) {
    const user = getCurrentUser();
    if (!user) return false;
    if (user.permissions && user.permissions.includes('*')) {
        // المطار الكلي يعطي صلاحية لكل شيء
        return true;
    }
    return user.permissions && user.permissions.includes(permission);
}

// التحقق من دور المستخدم
function hasRole(role) {
    const user = getCurrentUser();
    if (!user) return false;
    return user.role === role;
}

// تسجيل نشاط
function logActivity(action, description, details = {}) {
    const user = getCurrentUser();
    if (!user) return;

    const activity = {
        id: Date.now().toString(),
        code: user.code,
        username: user.username,
        userRole: user.role,
        action: action,
        description: description,
        timestamp: new Date().toISOString(),
        details: details
    };

    let activities = JSON.parse(localStorage.getItem('activities')) || [];
    activities.push(activity);
    localStorage.setItem('activities', JSON.stringify(activities));
}

// تسجيل الخروج
function logout(event) {
    if (event) event.preventDefault();
    
    const user = getCurrentUser();
    if (user) {
        logActivity('logout', `تسجيل خروج المستخدم ${user.username}`);
    }

    localStorage.removeItem('currentUser');
    localStorage.removeItem('loginTime');
    window.location.href = 'login.html';
}

// عرض اسم المستخدم في الصفحة
function displayUserInfo() {
    const user = getCurrentUser();
    if (user) {
        const userInfo = document.getElementById('userInfo');
        if (userInfo) {
            userInfo.innerHTML = `<span>${user.fullName}</span> <button onclick="logout()" class="btn btn-small btn-danger">تسجيل خروج</button>`;
        }
    }
}

// إضافة شريط المستخدم الحالي
function addUserBar() {
    const user = getCurrentUser();
    if (!user) return;

    // Update dropdown user info if it exists
    const userName = document.getElementById('dropdownUserName');
    const userRole = document.getElementById('dropdownUserRole');
    
    if (userName) {
        userName.textContent = user.fullName || user.username || 'المستخدم';
    }
    if (userRole) {
        userRole.textContent = getRoleLabel(user.role);
    }
}

// الحصول على تسميات الأدوار
function getRoleLabel(role) {
    const roleLabels = {
        'admin': '🔐 مسؤول النظام',
        'cashier': '💳 صراف',
        'warehouse_manager': '📦 مدير مخزون',
        'employee': '👨‍💼 موظف'
    };
    return roleLabels[role] || role;
}

// الحصول على تسميات الإجراءات
function getActionLabel(action) {
    const actionLabels = {
        'login': '🔓 تسجيل دخول',
        'logout': '🔒 تسجيل خروج',
        'add_product': '➕ إضافة منتج',
        'edit_product': '✏️ تعديل منتج',
        'delete_product': '🗑️ حذف منتج',
        'add_category': '📂 إضافة صنف',
        'edit_category': '✏️ تعديل صنف',
        'delete_category': '🗑️ حذف صنف',
        'make_sale': '💰 عملية بيع',
        'create_invoice': '📄 إنشاء فاتورة',
        'edit_user': '👤 تعديل مستخدم',
        'add_user': '➕ إضافة مستخدم',
        'delete_user': '🗑️ حذف مستخدم'
    };
    return actionLabels[action] || action;
}

// التحقق من صلاحية الوصول لصفحة
function checkPageAccess(requiredPermissions = []) {
    checkAuth(); // التحقق من المصادقة

    const user = getCurrentUser();
    // إذا كان المستخدم هو المطور الرئيسي فاعطِه حق الوصول دائماً
    if (user && user.code === '404') {
        addUserBar();
        return;
    }

    if (requiredPermissions.length > 0) {
        const hasAccess = requiredPermissions.some(permission => hasPermission(permission));
        if (!hasAccess) {
            alert(t('messages.accessDenied'));
            window.location.href = 'index.html';
        }
    }

    addUserBar();
}

// ==================== SIDEBAR MENU FUNCTIONS ====================
function toggleDropdown() {
    const sidebar = document.getElementById('dropdownContent');
    const body = document.body;
    
    if (sidebar) {
        sidebar.classList.toggle('active');
        body.classList.toggle('sidebar-open');
        updateDropdownUserInfo();
    }
}

function updateDropdownUserInfo() {
    const user = getCurrentUser();
    if (user) {
        const userName = document.getElementById('dropdownUserName');
        const userRole = document.getElementById('dropdownUserRole');
        if (userName) userName.textContent = user.fullName || 'المستخدم';
        if (userRole) userRole.textContent = getRoleLabel(user.role);
    }
}

function closeDropdown() {
    const sidebar = document.getElementById('dropdownContent');
    const body = document.body;
    if (sidebar) {
        sidebar.classList.remove('active');
        body.classList.remove('sidebar-open');
    }
}

// Close sidebar when clicking outside
document.addEventListener('click', function(event) {
    const sidebar = document.getElementById('dropdownContent');
    const dropdownBtn = document.querySelector('.dropdown-btn');
    
    if (sidebar && sidebar.classList.contains('active')) {
        if (!event.target.closest('.dropdown-menu') && !event.target.closest('.dropdown-btn')) {
            closeDropdown();
        }
    }
});

// Close sidebar when clicking on a link
document.addEventListener('click', function(event) {
    if (event.target.closest('.dropdown-links a')) {
        closeDropdown();
    }
});

// نظام الأدوار والصلاحيات الافتراضي
const rolePermissions = {
    'admin': [
        'view_all',
        'manage_users',
        'manage_inventory',
        'manage_sales',
        'view_reports',
        'manage_categories',
        'manage_permissions',
        'view_activities',
        'manage_employees',
        'view_performance',
        'make_sales',
        'create_purchase_invoice',
        'edit_categories'
    ],
    'cashier': [
        'view_inventory',
        'make_sales',
        'view_own_sales',
        'view_products'
    ],
    'warehouse_manager': [
        'view_inventory',
        'manage_inventory',
        'manage_categories',
        'view_reports',
        'view_products',
        'create_purchase_invoice'
    ],
    'employee': [
        'view_own_data',
        'view_notifications'
    ]
};

// تهيئة النظام عند التحميل
document.addEventListener('DOMContentLoaded', () => {
    initializeUsers();
    if (window.location.pathname.includes('login.html')) {
        // لا تفعل شيء على صفحة تسجيل الدخول
    } else {
        checkPageAccess();
    }
});
