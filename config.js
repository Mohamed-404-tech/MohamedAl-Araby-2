// إعدادات الموقع - يمكن للمطور تعديلها
const SITE_CONFIG = {
    siteName: 'متجر التعليم',
    logoUrl: 'logo.png',
    developerCode: '404',
    developerName: 'MohamedAl-Araby',
    developerPhone: '01228342877',
    forgotPasswordKey: '5510',
    currency: 'EGP',
    currencyName: 'الجنيه المصري',
    currencySymbol: 'ج.م',
    currencyCode: 'EGP'
};

// حفظ إعدادات الموقع
function setSiteConfig(config) {
    if (JSON.parse(localStorage.getItem('currentUser'))?.code !== '404') {
        return { success: false, message: '❌ فقط المطور يمكنه تغيير الإعدادات' };
    }
    localStorage.setItem('siteConfig', JSON.stringify(config));
    return { success: true, message: '✓ تم حفظ الإعدادات بنجاح' };
}

// الحصول على إعدادات الموقع
function getSiteConfig() {
    const saved = localStorage.getItem('siteConfig');
    return saved ? JSON.parse(saved) : SITE_CONFIG;
}

// تحديث اسم الموقع
function updateSiteName(newName) {
    const config = getSiteConfig();
    config.siteName = newName;
    return setSiteConfig(config);
}

// تحديث رقم هاتف المطور
function updateDeveloperPhone(newPhone) {
    const config = getSiteConfig();
    config.developerPhone = newPhone;
    return setSiteConfig(config);
}

// تطبيق إعدادات الموقع على الصفحة
function applySiteConfig() {
    const config = getSiteConfig();
    const siteName = document.querySelector('.site-name');
    const logo = document.querySelector('.site-logo');
    
    if (siteName) siteName.textContent = config.siteName;
    if (logo) logo.src = config.logoUrl;
}

// استدعاء الدالة عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', applySiteConfig);
