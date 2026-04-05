document.addEventListener('DOMContentLoaded', () => {
    // Select DOM elements
    const loginSection = document.getElementById('login-section');
    const mainDashboard = document.getElementById('main-dashboard');
    const loginForm = document.getElementById('login-form');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const navItems = document.querySelectorAll('.nav-item');
    const sectionContent = document.getElementById('section-content');
    const userDisplayName = document.getElementById('user-display-name');
    const modal = document.getElementById('modal-container');
    const modalBody = document.getElementById('modal-body');
    const closeModal = document.querySelector('.close-modal');
    const forgotPassBtn = document.getElementById('forgot-pass-btn');

    let currentRole = 'admin'; 
    let currentUser = null;

    // Handle role switching
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentRole = btn.getAttribute('data-role');
        });
    });

    // Handle Login
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value;
        const pass = document.getElementById('password').value;

        if (username && pass) {
            currentUser = { name: username, role: currentRole };
            loginSection.classList.remove('active');
            loginSection.classList.add('hidden');
            mainDashboard.classList.remove('hidden');
            mainDashboard.classList.add('active');
            userDisplayName.innerText = `مرحباً، ${username} (${currentRole === 'admin' ? 'الادمن' : 'الموظف'})`;
            
            if (currentRole !== 'admin') {
                document.querySelectorAll('.admin-only').forEach(el => el.classList.add('hidden'));
            }

            loadSection('kb-section');
        }
    });

    // Forgot Password
    forgotPassBtn.addEventListener('click', (e) => {
        e.preventDefault();
        alert('يرجى التواصل مع الدعم الفني أو الادمن لاسترجاع كلمة السر عبر نظام التكنولوجيا المتقدم.');
    });

    // Handle Navigation
    navItems.forEach(item => {
        item.addEventListener('click', () => {
            if (item.classList.contains('logout')) {
                logout();
                return;
            }
            navItems.forEach(i => i.classList.remove('active'));
            item.classList.add('active');
            const target = item.getAttribute('data-target');
            loadSection(target);
        });
    });

    function loadSection(sectionId) {
        const data = JSON.parse(localStorage.getItem('otobeesy_data'));
        let html = '';

        switch (sectionId) {
            case 'kb-section': html = renderKB(data); break;
            case 'shipping-section': html = renderShipping(data); break;
            case 'buses-section': html = renderBuses(data); break;
            case 'training-section': html = renderTraining(data); break;
            case 'booking-info-section': html = renderBookingInfo(data); break;
            case 'routes-section': html = renderRoutes(data); break;
            case 'admin-panel': html = renderAdminPanel(data); break;
            default: html = '<h2>قيد التطوير...</h2>';
        }

        sectionContent.innerHTML = html;
        attachSectionEvents(sectionId);
    }

    // --- Renderers ---

    function renderKB(data) {
        return `
            <div class="section-header">
                <h2>قاعدة المعرفة (KB)</h2>
            </div>
            <div class="search-box">
                <input type="text" id="kb-search" placeholder="ابحث عن محافظة أو مركز أو كود مكتب...">
                <i class="fas fa-search"></i>
            </div>
            <div class="kb-grid">
                ${data.governorates.map(gov => `
                    <div class="kb-card 3d-effect">
                        <h3><i class="fas fa-map-marker-alt"></i> ${gov.name}</h3>
                        <div class="centers-list">
                            ${gov.centers.map(center => `<button class="center-btn" onclick="showCenterDetails('${center}')">${center}</button>`).join('')}
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="offices-section mt-4">
                <h3><i class="fas fa-building"></i> المكاتب والعناوين</h3>
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>كود المكتب</th>
                            <th>اسم المكتب</th>
                            <th>العنوان</th>
                            <th>شحن؟</th>
                            <th>العمليات</th>
                        </tr>
                    </thead>
                    <tbody id="offices-table-body">
                        ${data.offices.map(office => `
                            <tr>
                                <td><span class="badge">${office.code}</span></td>
                                <td>${office.name}</td>
                                <td>${office.address}</td>
                                <td>${office.shippingAllowed ? '<span class="text-success">مسموح</span>' : '<span class="text-danger">ممنوع</span>'}</td>
                                <td>
                                    <button class="btn-sm" onclick="viewOfficeStaff('${office.id}')">الموظفين</button>
                                    ${currentRole === 'admin' ? `<button class="btn-sm btn-danger" onclick="deleteOffice('${office.id}')">حذف</button>` : ''}
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    function renderShipping(data) {
        return `
            <div class="section-header">
                <h2>قسم الشحن والطرود</h2>
            </div>
            <div class="shipping-tabs">
                <button class="tab-btn active" onclick="switchShippingTab('search')">بحث بوليصة</button>
                <button class="tab-btn" onclick="switchShippingTab('rates')">أسعار الشحن</button>
                <button class="tab-btn" onclick="switchShippingTab('complaint')">شكاوى الشحن</button>
            </div>
            <div id="shipping-tab-content">
                <div id="ship-search-view">
                    <div class="search-box">
                        <input type="text" id="shipping-search" placeholder="ادخل رقم البوليصة (بوليصة الشحن)...">
                        <i class="fas fa-search"></i>
                    </div>
                    <div id="shipping-result" class="kb-card hidden"></div>
                </div>
                <div id="ship-rates-view" class="hidden">
                    <table class="data-table">
                        <thead>
                            <tr><th>نوع الشحنة</th><th>السعر</th><th>الحالة</th></tr>
                        </thead>
                        <tbody>
                            ${data.shippingScripts.rates.map(r => `
                                <tr>
                                    <td>${r.item}</td>
                                    <td>${r.price}</td>
                                    <td>${r.allowed ? 'مسموح' : '<span class="alert-badge">ممنوع شحنه</span>'}</td>
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
                <div id="ship-complaint-view" class="hidden">
                    <div class="kb-card">
                        <h3>اسكربت شكوى عميل</h3>
                        <pre id="complaint-text">${data.shippingScripts.complaint}</pre>
                        <button class="btn-primary" onclick="copyText(document.getElementById('complaint-text').innerText)">نسخ الاسكربت</button>
                    </div>
                </div>
            </div>
        `;
    }

    function renderBuses(data) {
        return `
            <div class="section-header">
                <h2>فئات الباصات والخدمات</h2>
            </div>
            <div class="bus-grid">
                ${data.buses.map(bus => `
                    <div class="kb-card 3d-effect">
                        <img src="${bus.photos[0]}" alt="${bus.category}" class="bus-img">
                        <h3>${bus.category}</h3>
                        <div class="bus-info">
                            <p><i class="fas fa-users"></i> السعة: ${bus.capacity} راكب</p>
                            <p><i class="fas fa-concierge-bell"></i> الضيافة: ${bus.services.hospitality}</p>
                        </div>
                        <div class="services-icons">
                            <i class="fab fa-usb ${bus.services.usb ? 'active' : ''}" title="وصلات USB"></i>
                            <i class="fas fa-tv ${bus.services.screen ? 'active' : ''}" title="شاشة"></i>
                            <i class="fas fa-wifi ${bus.services.wifi ? 'active' : ''}" title="WiFi"></i>
                        </div>
                        <button class="btn-primary mt-2" onclick="viewBusDetails(${bus.id})">أكواد السيارات</button>
                    </div>
                `).join('')}
            </div>
        `;
    }

    function renderTraining(data) {
        return `
            <div class="section-header">
                <h2>اسكربتات التدريب</h2>
            </div>
            <div class="training-container">
                ${data.trainingScripts.map((s, i) => `
                    <div class="kb-card">
                        <div class="card-header">
                            <h3>${s.title}</h3>
                            <button class="btn-sm" onclick="copyText(document.getElementById('script-${i}').innerText)">نسخ</button>
                        </div>
                        <pre id="script-${i}" class="script-box">${s.content}</pre>
                    </div>
                `).join('')}
            </div>
        `;
    }

    function renderBookingInfo(data) {
        return `
            <div class="section-header">
                <h2>سياسة الحجز والإلغاء</h2>
            </div>
            <div class="table-responsive">
                <table class="data-table">
                    <thead>
                        <tr>
                            <th>طريقة الحجز</th>
                            <th>الدفع</th>
                            <th>الخطوات</th>
                            <th>التعديل/الإلغاء</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${data.bookingMethods.map(m => `
                            <tr>
                                <td><strong>${m.method}</strong></td>
                                <td>${m.payment}</td>
                                <td><small>${m.steps}</small></td>
                                <td><small>${m.modification}</small></td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
            <div class="mt-4">
                <h3><i class="fas fa-undo"></i> العودة المفتوحة (Open Return)</h3>
                <div class="kb-card">
                    <p>${data.openReturn.description}</p>
                    <ul>
                        ${data.openReturn.terms.map(t => `<li>${t}</li>`).join('')}
                    </ul>
                </div>
            </div>
        `;
    }

    function renderRoutes(data) {
        return `
            <div class="section-header">
                <h2>مسارات الرحلات</h2>
            </div>
            <div class="kb-card">
                <h3>استعلام عن مدة الرحلة</h3>
                <div class="route-search">
                    <select id="route-from">
                        <option value="">من محافظة</option>
                        ${data.governorates.map(g => `<option value="${g.name}">${g.name}</option>`).join('')}
                    </select>
                    <select id="route-to">
                        <option value="">إلى محافظة</option>
                        ${data.governorates.map(g => `<option value="${g.name}">${g.name}</option>`).join('')}
                    </select>
                    <button class="btn-primary" onclick="calculateDuration()">عرض المدة</button>
                </div>
                <div id="route-result" class="mt-3 text-center h4"></div>
            </div>
            <div class="routes-table mt-4">
                <h3>المسارات المسجلة</h3>
                <table class="data-table">
                    <thead>
                        <tr><th>من</th><th>إلى</th><th>المدة</th><th>السعر</th></tr>
                    </thead>
                    <tbody>
                        ${data.routes.map(r => `<tr><td>${r.from}</td><td>${r.to}</td><td>${r.duration}</td><td>${r.price}</td></tr>`).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    function renderAdminPanel(data) {
        return `
            <div class="section-header">
                <h2>لوحة الادمن المتقدمة</h2>
            </div>
            <div class="admin-grid">
                <div class="kb-card">
                    <h3><i class="fas fa-plus"></i> إدارة المكاتب</h3>
                    <input type="text" id="new-office-name" placeholder="اسم المكتب">
                    <input type="text" id="new-office-code" placeholder="كود المكتب">
                    <input type="text" id="new-office-address" placeholder="عنوان المكتب">
                    <input type="text" id="new-office-location" placeholder="رابط اللوكيشن">
                    <button class="btn-primary mt-2" onclick="addNewOffice()">إضافة مكتب</button>
                </div>
                <div class="kb-card">
                    <h3><i class="fas fa-plus"></i> إدارة المحافظات</h3>
                    <input type="text" id="new-gov-name" placeholder="اسم المحافظة">
                    <input type="text" id="new-gov-centers" placeholder="المراكز (فصل بفاصلة)">
                    <button class="btn-primary mt-2" onclick="addNewGovernorate()">إضافة محافظة</button>
                </div>
                <div class="kb-card">
                    <h3><i class="fas fa-route"></i> إضافة مسار رحلة</h3>
                    <input type="text" id="new-route-from" placeholder="من">
                    <input type="text" id="new-route-to" placeholder="إلى">
                    <input type="text" id="new-route-duration" placeholder="المدة">
                    <input type="text" id="new-route-price" placeholder="السعر">
                    <button class="btn-primary mt-2" onclick="addNewRoute()">إضافة مسار</button>
                </div>
                <div class="kb-card">
                    <h3><i class="fas fa-bell"></i> تنبيهات الموظفين</h3>
                    <textarea id="admin-alert" placeholder="اكتب التنبيه هنا..."></textarea>
                    <button class="btn-primary mt-2" onclick="sendAlert()">نشر التنبيه</button>
                </div>
                <div class="kb-card">
                    <h3><i class="fas fa-key"></i> تغيير كلمة السر</h3>
                    <input type="password" id="new-pass" placeholder="كلمة السر الجديدة">
                    <button class="btn-primary mt-2" onclick="alert('تم تغيير كلمة السر بنجاح')">تحديث</button>
                </div>
            </div>
        `;
    }

    // --- Global Actions ---

    window.addNewOffice = () => {
        const name = document.getElementById('new-office-name').value;
        const code = document.getElementById('new-office-code').value;
        const address = document.getElementById('new-office-address').value;
        const location = document.getElementById('new-office-location').value;

        if (!name || !code) return alert('يرجى إدخال الاسم والكود');

        const data = JSON.parse(localStorage.getItem('otobeesy_data'));
        const newOffice = {
            id: 'OFF' + Date.now(),
            name, code, address, location,
            shippingAllowed: true,
            morningShift: ["غير محدد", "000"],
            eveningShift: ["غير محدد", "000"]
        };

        data.offices.push(newOffice);
        localStorage.setItem('otobeesy_data', JSON.stringify(data));
        alert('تم إضافة المكتب بنجاح');
        loadSection('admin-panel');
    };

    window.deleteOffice = (officeId) => {
        if (!confirm('هل أنت متأكد من حذف هذا المكتب؟')) return;
        const data = JSON.parse(localStorage.getItem('otobeesy_data'));
        data.offices = data.offices.filter(o => o.id !== officeId);
        localStorage.setItem('otobeesy_data', JSON.stringify(data));
        loadSection('kb-section');
    };

    window.addNewGovernorate = () => {
        const name = document.getElementById('new-gov-name').value;
        const centersRaw = document.getElementById('new-gov-centers').value;
        if (!name) return alert('يرجى إدخال اسم المحافظة');

        const data = JSON.parse(localStorage.getItem('otobeesy_data'));
        const newGov = {
            id: data.governorates.length + 1,
            name,
            centers: centersRaw.split(',').map(c => c.trim())
        };

        data.governorates.push(newGov);
        localStorage.setItem('otobeesy_data', JSON.stringify(data));
        alert('تم إضافة المحافظة بنجاح');
        loadSection('admin-panel');
    };

    window.addNewRoute = () => {
        const from = document.getElementById('new-route-from').value;
        const to = document.getElementById('new-route-to').value;
        const duration = document.getElementById('new-route-duration').value;
        const price = document.getElementById('new-route-price').value;

        if (!from || !to) return alert('يرجى إدخال المسار');

        const data = JSON.parse(localStorage.getItem('otobeesy_data'));
        data.routes.push({ from, to, duration, price });
        localStorage.setItem('otobeesy_data', JSON.stringify(data));
        alert('تم إضافة المسار بنجاح');
        loadSection('admin-panel');
    };

    window.sendAlert = () => {
        const text = document.getElementById('admin-alert').value;
        if (!text) return alert('اكتب التنبيه أولاً');
        const data = JSON.parse(localStorage.getItem('otobeesy_data'));
        data.alerts.push({ id: Date.now(), text, date: new Date().toLocaleDateString() });
        localStorage.setItem('otobeesy_data', JSON.stringify(data));
        alert('تم نشر التنبيه للموظفين');
        document.getElementById('admin-alert').value = '';
    };

    window.viewOfficeStaff = (officeId) => {
        const data = JSON.parse(localStorage.getItem('otobeesy_data'));
        const office = data.offices.find(o => o.id === officeId);
        modalBody.innerHTML = `
            <h3>موظفي ${office.name} (كود: ${office.code})</h3>
            <div class="staff-grid">
                <div class="staff-card">
                    <h4><i class="fas fa-sun"></i> الشيفت الصباحي</h4>
                    <p id="staff-m-${office.id}">${office.morningShift[0]} - ${office.morningShift[1]}</p>
                </div>
                <div class="staff-card">
                    <h4><i class="fas fa-moon"></i> الشيفت المسائي</h4>
                    <p id="staff-e-${office.id}">${office.eveningShift[0]} - ${office.eveningShift[1]}</p>
                </div>
            </div>
            ${currentRole === 'admin' ? `
                <div class="admin-tools mt-4">
                    <h4>تعديل الطاقم</h4>
                    <select id="shift-type">
                        <option value="morning">صباحي</option>
                        <option value="evening">مسائي</option>
                    </select>
                    <input type="text" id="new-staff-name" placeholder="اسم الموظف">
                    <input type="text" id="new-staff-phone" placeholder="رقم الهاتف">
                    <button class="btn-sm" onclick="updateStaff('${office.id}')">تحديث الموظف</button>
                </div>
            ` : ''}
        `;
        modal.classList.remove('hidden');
    };

    window.updateStaff = (officeId) => {
        const type = document.getElementById('shift-type').value;
        const name = document.getElementById('new-staff-name').value;
        const phone = document.getElementById('new-staff-phone').value;

        if (!name || !phone) return alert('يرجى إدخال الاسم والهاتف');

        const data = JSON.parse(localStorage.getItem('otobeesy_data'));
        const officeIndex = data.offices.findIndex(o => o.id === officeId);
        
        if (type === 'morning') {
            data.offices[officeIndex].morningShift = [name, phone];
        } else {
            data.offices[officeIndex].eveningShift = [name, phone];
        }

        localStorage.setItem('otobeesy_data', JSON.stringify(data));
        alert('تم تحديث بيانات الموظف');
        viewOfficeStaff(officeId); // Refresh modal
    };

    window.calculateDuration = () => {
        const from = document.getElementById('route-from').value;
        const to = document.getElementById('route-to').value;
        const result = document.getElementById('route-result');
        
        if (!from || !to) return alert('يرجى اختيار المحافظات');

        const data = JSON.parse(localStorage.getItem('otobeesy_data'));
        const route = data.routes.find(r => 
            (r.from === from && r.to === to) || (r.from === to && r.to === from)
        );

        if (route) {
            result.innerHTML = `<span class="text-primary">المدة: ${route.duration} | السعر: ${route.price}</span>`;
        } else {
            result.innerHTML = `<span class="text-danger">عذراً، هذا المسار غير مسجل حالياً.</span>`;
        }
    };

    // Other existing window functions...
    window.switchShippingTab = (tab) => {
        document.getElementById('ship-search-view').classList.add('hidden');
        document.getElementById('ship-rates-view').classList.add('hidden');
        document.getElementById('ship-complaint-view').classList.add('hidden');
        
        if (tab === 'search') document.getElementById('ship-search-view').classList.remove('hidden');
        if (tab === 'rates') document.getElementById('ship-rates-view').classList.remove('hidden');
        if (tab === 'complaint') document.getElementById('ship-complaint-view').classList.remove('hidden');
    };

    window.showCenterDetails = (center) => {
        modalBody.innerHTML = `
            <h3><i class="fas fa-info-circle"></i> تفاصيل ${center}</h3>
            <div class="modal-info">
                <p><strong>العنوان:</strong> فرع ${center} - الشارع الرئيسي</p>
                <p><strong>اللوكيشن:</strong> <a href="https://maps.google.com" target="_blank" class="btn-sm">فتح الخريطة <i class="fas fa-external-link-alt"></i></a></p>
                <div class="alert-box mt-3">
                    <strong>ملاحظة الادمن:</strong> يرجى الالتزام بمواعيد الشحن المحددة لهذا المركز.
                </div>
            </div>
        `;
        modal.classList.remove('hidden');
    };

    window.viewBusDetails = (busId) => {
        const data = JSON.parse(localStorage.getItem('otobeesy_data'));
        const bus = data.buses.find(b => b.id === busId);
        modalBody.innerHTML = `
            <h3>تفاصيل فئة: ${bus.category}</h3>
            <div class="bus-details-modal">
                <img src="${bus.photos[0]}" style="width:100%; border-radius:15px; margin-bottom:15px;">
                <p><strong>عدد الركاب:</strong> ${bus.capacity} راكب</p>
                <p><strong>أكواد السيارات التابعة لهذه الفئة:</strong></p>
                <div class="codes-list">
                    ${bus.carCodes.map(c => `<span class="badge">${c}</span>`).join(' ')}
                </div>
                <div class="services-edit mt-3">
                    <p><strong>حالة الخدمات:</strong></p>
                    <label><input type="checkbox" ${bus.services.usb ? 'checked' : ''} ${currentRole !== 'admin' ? 'disabled' : ''}> USB</label>
                    <label><input type="checkbox" ${bus.services.screen ? 'checked' : ''} ${currentRole !== 'admin' ? 'disabled' : ''}> شاشات</label>
                    <label><input type="checkbox" ${bus.services.wifi ? 'checked' : ''} ${currentRole !== 'admin' ? 'disabled' : ''}> WiFi</label>
                </div>
            </div>
        `;
        modal.classList.remove('hidden');
    };

    window.copyText = (text) => {
        navigator.clipboard.writeText(text).then(() => alert('تم النسخ!'));
    };

    function logout() {
        mainDashboard.classList.add('hidden');
        loginSection.classList.remove('hidden');
        currentUser = null;
    }

    closeModal.onclick = () => modal.classList.add('hidden');

    function attachSectionEvents(sectionId) {
        if (sectionId === 'shipping-section') {
            const search = document.getElementById('shipping-search');
            search.addEventListener('keyup', (e) => {
                if (e.key === 'Enter') {
                    const res = document.getElementById('shipping-result');
                    res.innerHTML = `
                        <div class="res-header">تفاصيل بوليصة: ${search.value}</div>
                        <div class="res-body">
                            <p><strong>العميل:</strong> فلان الفلاني</p>
                            <p><strong>الراسل:</strong> شركة اكس (0100000000)</p>
                            <p><strong>المرسل إليه:</strong> عميل واي (0120000000)</p>
                            <p><strong>ملاحظات:</strong> يرجى التسليم في مكتب رمسيس</p>
                        </div>
                    `;
                    res.classList.remove('hidden');
                }
            });
        }
        
        if (sectionId === 'kb-section') {
            const searchInput = document.getElementById('kb-search');
            const officeRows = document.querySelectorAll('#offices-table-body tr');
            const govCards = document.querySelectorAll('.kb-grid .kb-card');

            searchInput.addEventListener('input', (e) => {
                const term = e.target.value.toLowerCase();
                
                // Filter offices
                officeRows.forEach(row => {
                    const text = row.innerText.toLowerCase();
                    row.style.display = text.includes(term) ? '' : 'none';
                });

                // Filter governorates
                govCards.forEach(card => {
                    const text = card.innerText.toLowerCase();
                    card.style.display = text.includes(term) ? '' : 'none';
                });
            });
        }
    }
});
