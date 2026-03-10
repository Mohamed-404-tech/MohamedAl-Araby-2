// نظام متعدد اللغات - Language System

const languages = {
    ar: {
        name: 'العربية',
        direction: 'rtl',
        
        // الصفحات العامة
        pages: {
            login: 'تسجيل الدخول',
            dashboard: 'لوحة التحكم',
            forgotPassword: 'نسيت كلمة المرور',
            settings: 'الإعدادات',
            manageAccounts: 'إدارة الحسابات',
            categories: 'الأصناف',
            inventory: 'المخزون',
            reports: 'التقارير',
            performance: 'الأداء',
            permissions: 'الصلاحيات',
            users: 'المستخدمون',
            holidays: 'الإجازات'
        },

        // الأزرار
        buttons: {
            login: 'تسجيل الدخول',
            logout: 'تسجيل خروج',
            submit: 'إرسال',
            cancel: 'إلغاء',
            save: 'حفظ',
            delete: 'حذف',
            edit: 'تعديل',
            create: 'إنشاء',
            add: 'إضافة',
            search: 'بحث',
            back: 'رجوع',
            next: 'التالي',
            previous: 'السابق',
            export: 'تصدير',
            import: 'استيراد'
        },

        // الرسائل
        messages: {
            welcome: 'مرحباً بك',
            error: 'خطأ',
            success: 'نجح',
            warning: 'تحذير',
            info: 'معلومات',
            accessDenied: '❌ عذراً! فقط MohamedAl-Araby يمكنه الوصول إلى هذه الصفحة',
            invalidCredentials: '❌ الكود أو كلمة المرور غير صحيحة',
            passwordRequired: '❌ كلمة المرور مطلوبة',
            emailRequired: '❌ البريد الإلكتروني مطلوب',
            codeRequired: '❌ الكود مطلوب',
            invalidCode: '❌ الكود غير صحيح',
            InvalidKey: '❌ مفتاح المطور غير صحيح',
            accountCreated: '✅ تم إنشاء الحساب بنجاح',
            accountDeleted: '✅ تم حذف الحساب بنجاح',
            savedSuccessfully: '✅ تم الحفظ بنجاح',
            noPermission: '❌ ليس لديك صلاحية لهذا الإجراء'
        },

        // نماذج
        forms: {
            code: 'الكود',
            password: 'كلمة المرور',
            username: 'اسم المستخدم',
            fullName: 'الاسم الكامل',
            email: 'البريد الإلكتروني',
            phone: 'رقم الهاتف',
            role: 'الدور',
            permissions: 'الصلاحيات',
            newAccount: 'حساب جديد',
            confirmPassword: 'تأكيد كلمة المرور',
            rememberMe: 'تذكر بيانات الدخول'
        }
    },
    en: {
        name: 'English',
        direction: 'ltr',
        
        // Pages
        pages: {
            login: 'Login',
            dashboard: 'Dashboard',
            forgotPassword: 'Forgot Password',
            settings: 'Settings',
            manageAccounts: 'Manage Accounts',
            categories: 'Categories',
            inventory: 'Inventory',
            reports: 'Reports',
            performance: 'Performance',
            permissions: 'Permissions',
            users: 'Users',
            holidays: 'Holidays'
        },

        // Buttons
        buttons: {
            login: 'Login',
            logout: 'Logout',
            submit: 'Submit',
            cancel: 'Cancel',
            save: 'Save',
            delete: 'Delete',
            edit: 'Edit',
            create: 'Create',
            add: 'Add',
            search: 'Search',
            back: 'Back',
            next: 'Next',
            previous: 'Previous',
            export: 'Export',
            import: 'Import'
        },

        // Messages
        messages: {
            welcome: 'Welcome',
            error: 'Error',
            success: 'Success',
            warning: 'Warning',
            info: 'Information',
            accessDenied: '❌ Sorry! Only MohamedAl-Araby can access this page',
            invalidCredentials: '❌ Invalid code or password',
            passwordRequired: '❌ Password is required',
            emailRequired: '❌ Email is required',
            codeRequired: '❌ Code is required',
            invalidCode: '❌ Invalid code',
            InvalidKey: '❌ Invalid developer key',
            accountCreated: '✅ Account created successfully',
            accountDeleted: '✅ Account deleted successfully',
            savedSuccessfully: '✅ Saved successfully',
            noPermission: '❌ You do not have permission for this action'
        },

        // Forms
        forms: {
            code: 'Code',
            password: 'Password',
            username: 'Username',
            fullName: 'Full Name',
            email: 'Email',
            phone: 'Phone Number',
            role: 'Role',
            permissions: 'Permissions',
            newAccount: 'New Account',
            confirmPassword: 'Confirm Password',
            rememberMe: 'Remember me'
        }
    }
};

// الحصول على اللغة الحالية
function getCurrentLanguage() {
    return localStorage.getItem('language') || 'ar';
}

// تعيين اللغة
function setLanguage(lang) {
    if (languages[lang]) {
        localStorage.setItem('language', lang);
        applyLanguage(lang);
        return true;
    }
    return false;
}

// تطبيق اللغة
function applyLanguage(lang) {
    const html = document.documentElement;
    const dir = languages[lang].direction;
    
    html.lang = lang;
    html.dir = dir;
    
    // تطبيق اتجاه النص على كل عنصر
    if (dir === 'rtl') {
        document.body.classList.add('rtl');
        document.body.classList.remove('ltr');
    } else {
        document.body.classList.add('ltr');
        document.body.classList.remove('rtl');
    }
    
    // تحديث كل العناصر ذات data-i18n
    document.querySelectorAll('[data-i18n]').forEach(element => {
        const key = element.getAttribute('data-i18n');
        const text = getTranslation(key, lang);
        
        if (element.tagName === 'INPUT' || element.tagName === 'TEXTAREA') {
            element.placeholder = text;
        } else {
            element.textContent = text;
        }
    });
}

// الحصول على الترجمة
function getTranslation(key, lang = null) {
    lang = lang || getCurrentLanguage();
    const parts = key.split('.');
    let value = languages[lang];
    
    for (let part of parts) {
        if (value[part] !== undefined) {
            value = value[part];
        } else {
            return key; // إرجاع المفتاح إذا لم توجد الترجمة
        }
    }
    
    return value;
}

// اختصار للترجمة
function t(key) {
    return getTranslation(key);
}

// التهيئة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
    const currentLang = getCurrentLanguage();
    applyLanguage(currentLang);
});
