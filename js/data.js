const INITIAL_DATA = {
    governorates: [
        { id: 1, name: "القاهرة", centers: ["المرج", "السلام", "عين شمس", "النزهة", "حلوان", "المعادي"] },
        { id: 2, name: "الجيزة", centers: ["الدقي", "العجوزة", "الهرم", "فيصل", "المهندسين"] },
        { id: 3, name: "الإسكندرية", centers: ["محرم بك", "سيدي جابر", "العصافرة", "العجمي"] }
    ],
    offices: [
        { id: "OFF001", name: "مكتب رمسيس", address: "القاهرة - رمسيس بجوار المحطة", code: "RAM01", shippingAllowed: true, morningShift: ["أحمد محمد", "01001234567"], eveningShift: ["محمود علي", "01111234567"] },
        { id: "OFF002", name: "مكتب الجيزة", address: "الجيزة - المنيب أسفل الدائري", code: "GIZ01", shippingAllowed: true, morningShift: ["سارة إبراهيم", "01221234567"], eveningShift: ["ياسر سعيد", "01551234567"] },
        { id: "OFF003", name: "مكتب الإسكندرية", address: "محرم بك - موقف الأقاليم", code: "ALX01", shippingAllowed: false, morningShift: ["كريم حسن", "01009876543"], eveningShift: ["نهى كمال", "01119876543"] }
    ],
    buses: [
        { 
            id: 1, 
            category: "درجة أولى (First Class)", 
            capacity: 49, 
            services: { usb: true, screen: true, wifi: true, hospitality: "وجبة خفيفة + مشروب" }, 
            photos: ["https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=400"],
            carCodes: ["BUS-101", "BUS-102"]
        },
        { 
            id: 2, 
            category: "سوبر جيت (Super Jet)", 
            capacity: 45, 
            services: { usb: true, screen: false, wifi: true, hospitality: "مشروب" }, 
            photos: ["https://images.unsplash.com/photo-1570125909232-eb263c188f7e?w=400"],
            carCodes: ["BUS-201", "BUS-202"]
        },
        { 
            id: 3, 
            category: "نخبة (Elite/VIP)", 
            capacity: 36, 
            services: { usb: true, screen: true, wifi: true, hospitality: "وجبة كاملة + مشروب ساخن" }, 
            photos: ["https://images.unsplash.com/photo-1562620644-65bb47164c8a?w=400"],
            carCodes: ["VIP-001", "VIP-002"]
        }
    ],
    shippingScripts: {
        complaint: `يشتكي العميل ان (.......) \n رقم بوليصة الشحن: \n اسم الموظف المستقبل للشكوى: `,
        rates: [
            { item: "طرد صغير", price: "50 ج.م", allowed: true },
            { item: "طرد كبير", price: "100 ج.م", allowed: true },
            { item: "مواد سائلة", price: "--", allowed: false, note: "ممنوع شحن السوائل لسلامة الرحلة" },
            { item: "أجهزة كهربائية", price: "150 ج.م", allowed: true }
        ]
    },
    trainingScripts: [
        {
            title: "اسكربت الحجز",
            content: `اجينت: صباح الخير/ مساء الخير … اتوبيسي ... (اسم الموظف) مع حضرتك (مع مراعاة استبدال اتوبيسي بـ الحصان الذهبي حسب الـ Q )
العميل: صباح الخير / مساء الخير
اجينت: اتفضل يا فندم
العميل: لوسمحت عايز احجز / بستفسر عن مواعيد الرحلات من .. الى
اجينت: هتابع مع حضرتك حالا .. فى البداية اتشرف بالاسم
العميل: ...........
اهلا وسهلا استاذ/استاذة ........`
        },
        {
            title: "اسكربت الاستفسارات",
            content: `يتم الاستماع جيدا الى استفسار العميل وطرح الاسئلة المناسبة ... واتباع الخطوات التالية لتوضيح المعلومة بشكل صحيح وكامل.
فى حالة عدم توفر المعلومة يتم الاعتذار للعميل ووعده بالاتصال به فى وقت لاحق.`
        },
        {
            title: "اسكربت الشكاوى",
            content: `اجينت: صباح الخير/ مساء الخير … اتوبيسي ... (اسم الموظف) مع حضرتك
يتم الاستماع جيدا الى شكوى العميل والاعتذار له بشكل مبدأى ... ثم تسجيل تفاصيل الشكوى طبقا لنوعها.`
        }
    ],
    bookingMethods: [
        { method: "خدمة العملاء", payment: "فورى او امان", steps: "الاتصال على 19934 والحجز واستلام كود خاص بالدفع والتوجه لأقرب منفذ فوري خلال 3 ساعات.", modification: "قبل موعد الرحلة بـاكثر من 4 ساعات (خصم 15%)", cancellation: "خصم 15% من قيمة التذكره" },
        { method: "المكتب", payment: "مباشر (عادى)", steps: "زيارة المكتب ودفع قيمة التذكرة (نقدي أو فيزا) واستلامها مباشرة.", modification: "قبل موعد الرحلة بـاكثر من 4 ساعات (خصم 15%)", cancellation: "خصم 15% من قيمة التذكره" },
        { method: "الموقع الإلكتروني", payment: "كريديت كارد", steps: "الدخول على www.otobeesy.com واتباع خطوات الحجز والدفع بالبطاقة الائتمانية.", modification: "لا يوجد تعديل (إلغاء فقط)", cancellation: "خصم 15% والمبلغ يرد خلال 15 يوم عمل" }
    ],
    routes: [
        { from: "القاهرة", to: "الإسكندرية", duration: "3 ساعات", price: "150 ج.م" },
        { from: "القاهرة", to: "شرم الشيخ", duration: "7 ساعات", price: "350 ج.م" },
        { from: "القاهرة", to: "الغردقة", duration: "6 ساعات", price: "300 ج.م" }
    ],
    openReturn: {
        description: "الخدمة تتيح للعملاء حجز رحلة ذهاب وعودة بدون تحديد موعد العودة.",
        terms: [
            "يتم حساب تذكرة العودة بنفس سعر فئة باص الذهاب.",
            "يحصل العميل على خصم الذهاب والعودة.",
            "فترة سماح العودة المفتوحة لمدة 3 شهور من تاريخ حجز الذهاب.",
            "يجب حظر مقعد الذهاب وإخطار الموظف عند تأكيد الحجز من خلال المكتب."
        ]
    },
    alerts: [
        { id: 1, text: "تنبيه هام: يرجى التأكد من بيانات العملاء عند الحجز أونلاين.", date: "2026-04-05" }
    ]
};

// Initialize localStorage if empty or outdated
localStorage.setItem('otobeesy_data', JSON.stringify(INITIAL_DATA));
