// نظام حفظ البيانات التلقائي وإدارة اللغة

// ===== تحديث السعة التخزينية =====
const STORAGE_KEYS = {
    users: 'users',
    currentUser: 'currentUser',
    activities: 'activities',
    invoices: 'invoices',
    siteConfig: 'siteConfig',
    language: 'language',
    rememberMe: 'rememberMe',
    rememberedLogin: 'rememberedLogin'
};

// ===== حفظ البيانات مع التحقق من الصلاحية =====
function saveData(key, value) {
    try {
        if (typeof value === 'object') {
            localStorage.setItem(key, JSON.stringify(value));
        } else {
            localStorage.setItem(key, value);
        }
        console.log(`✓ تم حفظ: ${key}`);
        return true;
    } catch (e) {
        console.error(`❌ خطأ في حفظ: ${key}`, e);
        showAlert('خطأ في حفظ البيانات', 'error');
        return false;
    }
}

// ===== قراءة البيانات =====
function getData(key, defaultValue = null) {
    try {
        const data = localStorage.getItem(key);
        if (data === null) return defaultValue;
        
        try {
            return JSON.parse(data);
        } catch (e) {
            return data;
        }
    } catch (e) {
        console.error(`❌ خطأ في قراءة: ${key}`, e);
        return defaultValue;
    }
}

// ===== حذف البيانات =====
function deleteData(key) {
    try {
        localStorage.removeItem(key);
        console.log(`✓ تم حذف: ${key}`);
        return true;
    } catch (e) {
        console.error(`❌ خطأ في حذف: ${key}`, e);
        return false;
    }
}

// ===== مسح جميع البيانات =====
function clearAllData() {
    if (confirm('⚠️ هل أنت متأكد من حذف جميع البيانات؟ هذا الإجراء غير قابل للرجوع!')) {
        try {
            localStorage.clear();
            console.log('✓ تم مسح جميع البيانات');
            showAlert('تم حذف جميع البيانات', 'success');
            return true;
        } catch (e) {
            console.error('❌ خطأ في مسح البيانات', e);
            return false;
        }
    }
    return false;
}

// ===== حفظ نسخة احتياطية =====
function backupData() {
    try {
        const backup = {
            users: getData(STORAGE_KEYS.users, []),
            activities: getData(STORAGE_KEYS.activities, []),
            siteConfig: getData(STORAGE_KEYS.siteConfig, {}),
            timestamp: new Date().toISOString()
        };
        
        const dataStr = JSON.stringify(backup, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `نسخة_احتياطية_${new Date().toISOString().slice(0, 10)}.json`;
        link.click();
        URL.revokeObjectURL(url);
        
        showAlert('تم تحميل النسخة الاحتياطية بنجاح', 'success');
        return true;
    } catch (e) {
        console.error('❌ خطأ في إنشاء النسخة الاحتياطية', e);
        showAlert('فشل إنشاء النسخة الاحتياطية', 'error');
        return false;
    }
}

// ===== استرجاع النسخة الاحتياطية =====
function restoreData(file) {
    const reader = new FileReader();
    
    reader.onload = (e) => {
        try {
            const backup = JSON.parse(e.target.result);
            
            if (backup.users) {
                saveData(STORAGE_KEYS.users, backup.users);
            }
            if (backup.activities) {
                saveData(STORAGE_KEYS.activities, backup.activities);
            }
            if (backup.siteConfig) {
                saveData(STORAGE_KEYS.siteConfig, backup.siteConfig);
            }
            
            showAlert('تم استرجاع البيانات بنجاح', 'success');
            setTimeout(() => location.reload(), 2000);
        } catch (error) {
            console.error('❌ خطأ في استرجاع البيانات', error);
            showAlert('فشل استرجاع البيانات - تحقق من صيغة الملف', 'error');
        }
    };
    
    reader.readAsText(file);
}

// ===== الحصول على إحصائيات التخزين =====
function getStorageStats() {
    const users = getData(STORAGE_KEYS.users, []);
    const activities = getData(STORAGE_KEYS.activities, []);
    const siteConfig = getData(STORAGE_KEYS.siteConfig, {});
    
    return {
        totalAccounts: users.length,
        totalActivities: activities.length,
        storageUsed: JSON.stringify(localStorage).length,
        lastUpdate: new Date().toLocaleString('ar-SA')
    };
}

// ===== عرض التنبيهات =====
function showAlert(message, type = 'info') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type}`;
    alertDiv.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()" style="background: none; border: none; color: inherit; cursor: pointer; font-size: 1.2rem; padding: 0 5px;">✕</button>
    `;
    
    // إضافة التنبيه إلى الصفحة
    const container = document.querySelector('.alert-container') || document.body;
    container.insertBefore(alertDiv, container.firstChild);
    
    // إزالة التنبيه بعد 4 ثواني
    setTimeout(() => {
        alertDiv.remove();
    }, 4000);
}

// ===== مراقبة تغييرات التخزين =====
window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEYS.siteConfig) {
        console.log('⚠️ تم تحديث إعدادات الموقع من نافذة أخرى');
        applyLanguage(getCurrentLanguage());
    }
    if (e.key === STORAGE_KEYS.language) {
        console.log('⚠️ تم تحديث اللغة من نافذة أخرى');
        applyLanguage(e.newValue || 'ar');
    }
});

// ===== التحقق من سعة التخزين =====
function checkStorageQuota() {
    if (navigator.storage && navigator.storage.estimate) {
        navigator.storage.estimate().then(({usage, quota}) => {
            const percent = Math.round((usage / quota) * 100);
            console.log(`📊 استخدام التخزين: ${percent}% من ${Math.round(quota / 1024 / 1024)}MB`);
        });
    }
}

// ===== تفريغ الذاكرة عند الحاجة =====
function cleanupOldActivities(daysToKeep = 30) {
    const activities = getData(STORAGE_KEYS.activities, []);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
    
    const filtered = activities.filter(activity => {
        return new Date(activity.timestamp) > cutoffDate;
    });
    
    if (filtered.length < activities.length) {
        saveData(STORAGE_KEYS.activities, filtered);
        console.log(`✓ تم حذف ${activities.length - filtered.length} نشاطات قديمة`);
        return true;
    }
    
    return false;
}

// ===== تهيئة عند التحميل =====
document.addEventListener('DOMContentLoaded', () => {
    // التحقق من سعة التخزين
    checkStorageQuota();
    
    // تنظيف الأنشطة القديمة
    cleanupOldActivities(30);
    
    // تطبيق اللغة المحفوظة
    const savedLanguage = getData(STORAGE_KEYS.language, 'ar');
    if (window.applyLanguage) {
        applyLanguage(savedLanguage);
    }
});

// ===== تصدير وظائف عامة =====
window.StorageManager = {
    save: saveData,
    get: getData,
    delete: deleteData,
    clear: clearAllData,
    backup: backupData,
    restore: restoreData,
    stats: getStorageStats,
    cleanup: cleanupOldActivities,
    showAlert: showAlert
};
