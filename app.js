// VS FITNESS CLUB - INTERACTIVE LOGIC, AUTHENTICATION & ADMIN ENGINE

// Default Initial State
const DEFAULT_STATE = {
    pricing: {
        tier1: {
            title: 'Starter Gym Access',
            monthly: 1499,
            quarterly: 3499,
            desc: 'Ideal for experienced lifters in Dharampeth who just need superior imported machines, heavy dumbbells, and cardio decks.'
        },
        tier2: {
            title: 'Pro Transformation Coaching',
            monthly: 3499,
            quarterly: 8499,
            desc: 'The complete transformation formula. A certified coach supervises your technique, fixes your diet, and tracks your body composition weekly.'
        },
        tier3: {
            title: 'Elite 1-on-1 VIP Coach',
            monthly: 6999,
            quarterly: 16999,
            desc: 'Strictly limited to 10 clients at any time. Direct coaching by Head Coach with biofeedback, bloodwork analysis, and reserved time slots.'
        }
    },
    coupons: [
        { code: 'VSFIRST50', type: 'percent', value: 50, desc: '50% Off First Month / Quarter' },
        { code: 'SUMMERFIT', type: 'flat', value: 500, desc: '₹500 Flat Off Coaching Admission' },
        { code: 'NAGPURFIT', type: 'flat', value: 300, desc: '₹300 Flat Off Floor Access' }
    ],
    gymSettings: {
        alertText: '🔥 Limited Coaching Slots: Only 5 Personal Coaching Passes remaining in Dharampeth / Giripeth batch!',
        slotsRemaining: 5,
        phone: '+91 95797 16331',
        deskPhone: '+91 712 2548900',
        timings: 'Mon - Sat: 6:00 AM - 10:00 PM | Sun: 7:00 AM - 1:00 PM'
    },
    orders: [
        { id: 'VS-2026-9041', name: 'Rohan Deshmukh', phone: '9823011223', plan: 'Pro Transformation Coaching', amount: 3499, method: 'UPI (GPay)', date: '2026-11-22', status: 'Active / Paid' },
        { id: 'VS-2026-8812', name: 'Pooja Kulkarni', phone: '9422188441', plan: 'Starter Gym Access', amount: 3499, method: 'UPI (PhonePe)', date: '2026-11-21', status: 'Active / Paid' },
        { id: 'VS-2026-7650', name: 'Dr. Amit Bhave', phone: '9764500912', plan: 'Elite 1-on-1 VIP Coach', amount: 6999, method: 'Pay At Desk', date: '2026-11-20', status: 'Reserved (Desk)' }
    ],
    users: [
        { email: 'admin@vsfitness.com', phone: '9579716331', password: 'admin123', role: 'admin', name: 'Vikram Sharma (Head Coach / Admin)' },
        { email: 'rohit@gmail.com', phone: '9823011223', password: 'user123', role: 'member', name: 'Rohit Verma', plan: 'Pro Transformation Coaching', memberId: 'VS-MEM-8921', coach: 'Vikram Sharma, CSCS' }
    ],
    currentUser: null
};

// Global App State
let appState = loadAppState();
let currentBillingCycle = 'monthly';
let currentPlan = {
    name: 'Pro Transformation Coaching',
    basePrice: 3499,
    finalPrice: 3499,
    cycle: 'Monthly Membership',
    tierKey: 'tier2'
};
let appliedDiscount = 0;
let selectedPaymentMethod = 'upi';
const PAYMENT_UPI_ID = '7219100733@fam';
const PAYMENT_QR_SRC = 'assets/payment-qr.jpeg?v=20261212';

// ==================== STATE MANAGEMENT ====================
function loadAppState() {
    try {
        const saved = localStorage.getItem('vs_fitness_club_state');
        if (saved) {
            const parsed = JSON.parse(saved);
            return {
                ...DEFAULT_STATE,
                ...parsed,
                pricing: { ...DEFAULT_STATE.pricing, ...(parsed.pricing || {}) },
                gymSettings: { ...DEFAULT_STATE.gymSettings, ...(parsed.gymSettings || {}) },
                coupons: parsed.coupons || DEFAULT_STATE.coupons,
                orders: parsed.orders || DEFAULT_STATE.orders,
                users: parsed.users || DEFAULT_STATE.users,
                currentUser: parsed.currentUser || null
            };
        }
    } catch (e) {
        console.error('Failed to parse saved state:', e);
    }
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
}

function saveAppState() {
    try {
        localStorage.setItem('vs_fitness_club_state', JSON.stringify(appState));
    } catch (e) {
        console.error('Failed to save state:', e);
    }
}

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
    initTransformationSlider();
    initSchedule('morning');
    calculateMetrics();
    setupMobileMenu();
    setupModalKeyListeners();

    // Render initial dynamic state
    renderLivePricing();
    renderUrgencyBar();
    renderAuthUI();
    startPricingCountdown();
    initLiveActivityToasts();
});

// Setup ESC key and backdrop click to close any modal
function setupModalKeyListeners() {
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeAllModals();
        }
    });

    const modalIds = ['checkoutModal', 'successModal', 'vipModal', 'authModal', 'adminModal', 'memberModal', 'programModal'];
    modalIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('click', (e) => {
                if (e.target === el) {
                    el.classList.add('hidden');
                }
            });
        }
    });
}

function closeAllModals() {
    closeCheckoutModal();
    closeSuccessModal();
    closeVipModal();
    closeAuthModal();
    closeAdminModal();
    closeMemberModal();
    closeProgramModal();
}

// ==================== RENDER LIVE PRICING & URGENCY ====================
function renderLivePricing() {
    const isQuarterly = currentBillingCycle === 'quarterly';

    // Tier 1
    const t1 = appState.pricing.tier1;
    const price1 = isQuarterly ? t1.quarterly : t1.monthly;
    const p1El = document.getElementById('priceTier1');
    const per1El = document.getElementById('periodTier1');
    const title1El = document.getElementById('titleTier1');
    const desc1El = document.getElementById('descTier1');
    if (p1El) p1El.textContent = `₹${price1.toLocaleString('en-IN')}`;
    if (per1El) per1El.textContent = isQuarterly ? '/ 3 months' : '/ month';
    if (title1El) title1El.textContent = t1.title;
    if (desc1El) desc1El.textContent = t1.desc;

    // Tier 2
    const t2 = appState.pricing.tier2;
    const price2 = isQuarterly ? t2.quarterly : t2.monthly;
    const p2El = document.getElementById('priceTier2');
    const per2El = document.getElementById('periodTier2');
    const title2El = document.getElementById('titleTier2');
    const desc2El = document.getElementById('descTier2');
    if (p2El) p2El.textContent = `₹${price2.toLocaleString('en-IN')}`;
    if (per2El) per2El.textContent = isQuarterly ? '/ 3 months' : '/ month';
    if (title2El) title2El.textContent = t2.title;
    if (desc2El) desc2El.textContent = t2.desc;

    // Tier 3
    const t3 = appState.pricing.tier3;
    const price3 = isQuarterly ? t3.quarterly : t3.monthly;
    const p3El = document.getElementById('priceTier3');
    const per3El = document.getElementById('periodTier3');
    const title3El = document.getElementById('titleTier3');
    const desc3El = document.getElementById('descTier3');
    if (p3El) p3El.textContent = `₹${price3.toLocaleString('en-IN')}`;
    if (per3El) per3El.textContent = isQuarterly ? '/ 3 months' : '/ month';
    if (title3El) title3El.textContent = t3.title;
    if (desc3El) desc3El.textContent = t3.desc;
}

function setBillingCycle(cycle) {
    currentBillingCycle = cycle;
    const btnMonthly = document.getElementById('btnMonthly');
    const btnQuarterly = document.getElementById('btnQuarterly');

    if (cycle === 'quarterly') {
        btnQuarterly.classList.add('bg-brand-volt', 'text-black');
        btnQuarterly.classList.remove('text-[#D4CEC3]');
        btnMonthly.classList.remove('bg-brand-volt', 'text-black');
        btnMonthly.classList.add('text-[#D4CEC3]');
    } else {
        btnMonthly.classList.add('bg-brand-volt', 'text-black');
        btnMonthly.classList.remove('text-[#D4CEC3]');
        btnQuarterly.classList.remove('bg-brand-volt', 'text-black');
        btnQuarterly.classList.add('text-[#D4CEC3]');
    }

    renderLivePricing();
}

function renderUrgencyBar() {
    const barText = document.getElementById('urgencyBarText');
    if (barText && appState.gymSettings) {
        barText.innerHTML = `🔥 Limited Coaching Slots: Only <strong>${appState.gymSettings.slotsRemaining} Personal Coaching Passes</strong> remaining in Dharampeth / Giripeth batch!`;
    }
}

// ==================== CHECKOUT & PAYMENT MODAL ====================
function selectPlanKey(tierKey) {
    const tier = appState.pricing[tierKey] || appState.pricing.tier2;
    const isQuarterly = currentBillingCycle === 'quarterly';
    const price = isQuarterly ? tier.quarterly : tier.monthly;

    currentPlan.tierKey = tierKey;
    currentPlan.name = tier.title;
    currentPlan.basePrice = price;
    currentPlan.finalPrice = price;
    currentPlan.cycle = isQuarterly ? 'Quarterly (3-Months)' : 'Monthly Membership';
    appliedDiscount = 0;

    // Reset coupon
    const couponInput = document.getElementById('couponCode');
    const couponMessage = document.getElementById('couponMessage');
    if (couponInput) couponInput.value = '';
    if (couponMessage) {
        couponMessage.classList.add('hidden');
        couponMessage.textContent = '';
    }

    // Auto-fill logged in user info
    const nameInput = document.getElementById('checkoutFullName');
    const phoneInput = document.getElementById('checkoutPhone');
    const emailInput = document.getElementById('checkoutEmail');
    const authNote = document.getElementById('checkoutAuthNote');

    if (appState.currentUser) {
        if (nameInput) nameInput.value = appState.currentUser.name || '';
        if (phoneInput) phoneInput.value = appState.currentUser.phone || '';
        if (emailInput) emailInput.value = appState.currentUser.email || '';
        if (authNote) authNote.innerHTML = `<span class="text-[#B8925A] font-bold">✓ Logged in as ${appState.currentUser.name}</span>`;
    } else {
        if (authNote) authNote.innerHTML = `<button type="button" onclick="closeCheckoutModal(); openAuthModal('login');" class="text-brand-volt hover:underline">Log in to auto-fill & save pass</button>`;
    }

    updateCheckoutModalView();

    const modal = document.getElementById('checkoutModal');
    if (modal) modal.classList.remove('hidden');
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

function selectPlanAndPay(planName, price) {
    currentPlan.name = planName;
    currentPlan.basePrice = price;
    currentPlan.finalPrice = price;
    currentPlan.cycle = currentBillingCycle === 'quarterly' ? 'Quarterly (3-Months)' : 'Monthly Membership';
    appliedDiscount = 0;
    updateCheckoutModalView();
    const modal = document.getElementById('checkoutModal');
    if (modal) modal.classList.remove('hidden');
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

function updateCheckoutModalView() {
    document.getElementById('modalPlanName').textContent = currentPlan.name;
    document.getElementById('modalPlanCycle').textContent = currentPlan.cycle;
    document.getElementById('modalPlanPrice').textContent = `₹${currentPlan.finalPrice.toLocaleString('en-IN')}`;
    document.getElementById('btnPayText').textContent = `Authorize & Pay ₹${currentPlan.finalPrice.toLocaleString('en-IN')}`;

    const displayUpiVpa = document.getElementById('displayUpiVpa');
    if (displayUpiVpa) displayUpiVpa.textContent = PAYMENT_UPI_ID;

    const upiQrCode = document.getElementById('upiQrCodeImg');
    if (upiQrCode) upiQrCode.src = PAYMENT_QR_SRC;
}

function closeCheckoutModal() {
    const modal = document.getElementById('checkoutModal');
    if (modal) modal.classList.add('hidden');
}

function setPayMethod(method) {
    selectedPaymentMethod = method;

    const tabs = {
        upi: document.getElementById('payTabUpi'),
        card: document.getElementById('payTabCard'),
        desk: document.getElementById('payTabDesk')
    };

    const containers = {
        upi: document.getElementById('methodUpi'),
        card: document.getElementById('methodCard'),
        desk: document.getElementById('methodDesk')
    };

    Object.keys(tabs).forEach(key => {
        if (tabs[key] && containers[key]) {
            if (key === method) {
                tabs[key].classList.add('border-brand-volt', 'bg-brand-volt/10', 'text-brand-volt');
                tabs[key].classList.remove('border-brand-border', 'bg-brand-dark', 'text-[#D4CEC3]');
                containers[key].classList.remove('hidden');
            } else {
                tabs[key].classList.remove('border-brand-volt', 'bg-brand-volt/10', 'text-brand-volt');
                tabs[key].classList.add('border-brand-border', 'bg-brand-dark', 'text-[#D4CEC3]');
                containers[key].classList.add('hidden');
            }
        }
    });

    const btnPayText = document.getElementById('btnPayText');
    if (btnPayText) {
        if (method === 'desk') {
            btnPayText.textContent = `Reserve Slot & Pay ₹${currentPlan.finalPrice.toLocaleString('en-IN')} At Desk`;
        } else {
            btnPayText.textContent = `Authorize & Pay ₹${currentPlan.finalPrice.toLocaleString('en-IN')}`;
        }
    }
}

function applyCoupon() {
    const code = document.getElementById('couponCode').value.trim().toUpperCase();
    const msg = document.getElementById('couponMessage');
    msg.classList.remove('hidden');

    const coupon = appState.coupons.find(c => c.code === code);

    if (coupon) {
        let discount = 0;
        if (coupon.type === 'percent') {
            discount = Math.round(currentPlan.basePrice * (coupon.value / 100));
        } else {
            discount = coupon.value;
        }
        currentPlan.finalPrice = Math.max(499, currentPlan.basePrice - discount);
        appliedDiscount = discount;
        msg.className = 'text-[11px] mt-1 font-semibold text-[#B8925A]';
        msg.textContent = `🎉 Promo '${coupon.code}' applied! You saved ₹${discount.toLocaleString('en-IN')}!`;
    } else {
        msg.className = 'text-[11px] mt-1 font-semibold text-red-400';
        msg.textContent = `Invalid code. Try 'VSFIRST50' or 'SUMMERFIT'.`;
        currentPlan.finalPrice = currentPlan.basePrice;
    }
    updateCheckoutModalView();
}

function processPayment() {
    const nameInput = document.getElementById('checkoutFullName');
    const phoneInput = document.getElementById('checkoutPhone');
    const emailInput = document.getElementById('checkoutEmail');

    if (!nameInput.value.trim() || !phoneInput.value.trim()) {
        alert('Please enter your full name and WhatsApp contact number to activate your membership pass.');
        return;
    }

    const btn = document.getElementById('btnProcessPayment');
    const originalText = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = `<span class="inline-block w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></span> Connecting Secure Bank Gateway...`;

    setTimeout(() => {
        btn.innerHTML = `<span class="inline-block w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin"></span> Generating Member Pass...`;
    }, 1000);

    setTimeout(() => {
        btn.disabled = false;
        btn.innerHTML = originalText;
        closeCheckoutModal();

        const randomId = 'VS-2026-' + Math.floor(1000 + Math.random() * 9000);
        const orderData = {
            id: randomId,
            name: nameInput.value,
            phone: phoneInput.value,
            email: emailInput.value || '',
            plan: `${currentPlan.name} (${currentPlan.cycle})`,
            amount: currentPlan.finalPrice,
            method: selectedPaymentMethod === 'desk' ? 'Pay At Desk' : (selectedPaymentMethod === 'card' ? 'Card Payment' : 'UPI (Authenticated)'),
            date: new Date().toISOString().split('T')[0],
            status: selectedPaymentMethod === 'desk' ? 'Reserved (Desk)' : 'Active / Paid'
        };

        // Add to state orders ledger
        appState.orders.unshift(orderData);

        // If logged in, update user active plan
        if (appState.currentUser) {
            appState.currentUser.plan = currentPlan.name;
            appState.currentUser.memberId = randomId;
            const userIdx = appState.users.findIndex(u => u.email === appState.currentUser.email);
            if (userIdx !== -1) {
                appState.users[userIdx].plan = currentPlan.name;
                appState.users[userIdx].memberId = randomId;
            }
        }

        saveAppState();

        // Populate Success Pass Receipt
        document.getElementById('recMemberId').textContent = randomId;
        document.getElementById('recMemberName').textContent = nameInput.value;
        document.getElementById('recPlan').textContent = `${currentPlan.name} (${currentPlan.cycle})`;
        document.getElementById('recAmount').textContent = `₹${currentPlan.finalPrice.toLocaleString('en-IN')} (${orderData.method})`;

        const recQr = document.getElementById('recQr');
        if (recQr) {
            recQr.src = `https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=VS-FITNESS-${randomId}-${encodeURIComponent(nameInput.value)}`;
        }

        const successModal = document.getElementById('successModal');
        if (successModal) successModal.classList.remove('hidden');

        renderAuthUI();
        showNotification(`🎉 Congratulations ${nameInput.value}! Membership ID ${randomId} generated.`);
    }, 2200);
}

function closeSuccessModal() {
    const successModal = document.getElementById('successModal');
    if (successModal) successModal.classList.add('hidden');
}

// ==================== AUTHENTICATION (LOGIN & SIGN UP) ====================
function openAuthModal(mode = 'login') {
    const modal = document.getElementById('authModal');
    if (modal) modal.classList.remove('hidden');
    setAuthTab(mode === 'signup' ? 'signup' : 'login');
}

function closeAuthModal() {
    const modal = document.getElementById('authModal');
    if (modal) modal.classList.add('hidden');
    const loginErr = document.getElementById('loginError');
    const signupErr = document.getElementById('signupError');
    if (loginErr) loginErr.classList.add('hidden');
    if (signupErr) signupErr.classList.add('hidden');
}

function setAuthTab(tab) {
    const btnLogin = document.getElementById('tabAuthLogin');
    const btnSignup = document.getElementById('tabAuthSignup');
    const viewLogin = document.getElementById('viewAuthLogin');
    const viewSignup = document.getElementById('viewAuthSignup');

    if (tab === 'signup') {
        btnSignup.className = 'flex-1 py-2 text-xs font-bold rounded-[3px] bg-brand-volt text-[#141311] transition';
        btnLogin.className = 'flex-1 py-2 text-xs font-bold rounded-[3px] text-[#9A948A] hover:text-[#EDE8DF] transition';
        viewSignup.classList.remove('hidden');
        viewLogin.classList.add('hidden');
    } else {
        btnLogin.className = 'flex-1 py-2 text-xs font-bold rounded-[3px] bg-brand-volt text-[#141311] transition';
        btnSignup.className = 'flex-1 py-2 text-xs font-bold rounded-[3px] text-[#9A948A] hover:text-[#EDE8DF] transition';
        viewLogin.classList.remove('hidden');
        viewSignup.classList.add('hidden');
    }
}

function quickLogin(role) {
    if (role === 'admin') {
        document.getElementById('loginEmail').value = 'admin@vsfitness.com';
        document.getElementById('loginPassword').value = 'admin123';
        handleLogin(new Event('submit'));
    } else {
        document.getElementById('loginEmail').value = 'rohit@gmail.com';
        document.getElementById('loginPassword').value = 'user123';
        handleLogin(new Event('submit'));
    }
}

function handleLogin(e) {
    if (e && e.preventDefault) e.preventDefault();

    const email = document.getElementById('loginEmail').value.trim().toLowerCase();
    const password = document.getElementById('loginPassword').value.trim();
    const errorEl = document.getElementById('loginError');

    const user = appState.users.find(u =>
        (u.email.toLowerCase() === email || u.phone === email) && u.password === password
    );

    if (user) {
        appState.currentUser = user;
        saveAppState();
        closeAuthModal();
        renderAuthUI();

        showNotification(`Welcome back, ${user.name}!`);

        if (user.role === 'admin') {
            openAdminModal();
        } else {
            openMemberModal();
        }
    } else {
        if (errorEl) {
            errorEl.classList.remove('hidden');
            errorEl.textContent = 'Invalid credentials. Check email/phone and password.';
        }
    }
}

function handleSignup(e) {
    if (e && e.preventDefault) e.preventDefault();

    const name = document.getElementById('signupName').value.trim();
    const phone = document.getElementById('signupPhone').value.trim();
    const email = document.getElementById('signupEmail').value.trim().toLowerCase();
    const password = document.getElementById('signupPassword').value.trim();
    const goal = document.getElementById('signupGoal').value;
    const errorEl = document.getElementById('signupError');

    if (!name || !phone || !email || !password) {
        if (errorEl) {
            errorEl.classList.remove('hidden');
            errorEl.textContent = 'Please fill out all required fields.';
        }
        return;
    }

    const existing = appState.users.find(u => u.email.toLowerCase() === email || u.phone === phone);
    if (existing) {
        if (errorEl) {
            errorEl.classList.remove('hidden');
            errorEl.textContent = 'An account with this email or phone already exists. Please log in.';
        }
        return;
    }

    const newUser = {
        name,
        phone,
        email,
        password,
        role: 'member',
        goal,
        memberId: 'VS-MEM-' + Math.floor(1000 + Math.random() * 9000),
        plan: 'Starter Gym Access',
        coach: 'Vikram Sharma, CSCS'
    };

    appState.users.push(newUser);
    appState.currentUser = newUser;
    saveAppState();

    closeAuthModal();
    renderAuthUI();
    openMemberModal();
    showNotification(`🎉 Account created! Welcome to VS Fitness Club, ${name}!`);
}

function handleLogout() {
    appState.currentUser = null;
    saveAppState();
    closeAllModals();
    renderAuthUI();
    showNotification('Logged out successfully.');
}

function renderAuthUI() {
    const desktopContainer = document.getElementById('authNavDesktop');
    const mobileContainer = document.getElementById('authNavMobile');
    const u = appState.currentUser;

    if (!desktopContainer) return;

    if (u) {
        if (u.role === 'admin') {
            desktopContainer.innerHTML = `
                <button onclick="openAdminModal()" class="px-2 sm:px-3 py-1 sm:py-1.5 rounded-[3px] bg-brand-volt/15 hover:bg-brand-volt/25 border border-brand-volt/40 text-brand-volt text-[10px] sm:text-xs font-bold uppercase tracking-wider flex items-center gap-1 sm:gap-1.5 transition whitespace-nowrap">
                    <i data-lucide="shield-alert" class="w-3.5 h-3.5"></i> <span>Admin<span class="hidden sm:inline"> Panel</span></span>
                </button>
                <div class="flex items-center gap-1.5 sm:gap-2 bg-brand-surface border border-brand-border px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-[3px] text-[10px] sm:text-xs whitespace-nowrap">
                    <span class="w-2 h-2 rounded-full bg-brand-volt"></span>
                    <span class="hidden sm:inline font-bold text-[#EDE8DF]">${u.name.split(' ')[0]}</span>
                    <button onclick="handleLogout()" class="text-[#9A948A] hover:text-brand-volt sm:ml-0.5" title="Logout">
                        <i data-lucide="log-out" class="w-3 h-3"></i>
                    </button>
                </div>
            `;
            if (mobileContainer) {
                mobileContainer.innerHTML = `
                    <button onclick="openAdminModal()" class="w-full py-2.5 rounded-[3px] bg-[#B8925A] text-[#141311] font-extrabold text-xs uppercase flex items-center justify-center gap-2">
                        <i data-lucide="shield-alert" class="w-4 h-4"></i> Admin Panel
                    </button>
                    <button onclick="handleLogout()" class="w-full py-2 rounded-[3px] bg-brand-dark border border-brand-border text-[#D4CEC3] text-xs font-bold">
                        Logout (${u.name.split(' ')[0]})
                    </button>
                `;
            }
        } else {
            desktopContainer.innerHTML = `
                <button onclick="openMemberModal()" class="px-2 sm:px-3 py-1 sm:py-1.5 rounded-[3px] bg-brand-volt/15 hover:bg-brand-volt/25 border border-brand-volt/40 text-brand-volt text-[10px] sm:text-xs font-bold uppercase tracking-wider flex items-center gap-1 sm:gap-1.5 transition whitespace-nowrap">
                    <i data-lucide="user" class="w-3.5 h-3.5"></i> <span>My Pass</span>
                </button>
                <div class="flex items-center gap-1.5 sm:gap-2 bg-brand-surface border border-brand-border px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-[3px] text-[10px] sm:text-xs whitespace-nowrap">
                    <span class="w-2 h-2 rounded-full bg-emerald-600"></span>
                    <span class="hidden sm:inline font-bold text-[#EDE8DF]">${u.name.split(' ')[0]}</span>
                    <button onclick="handleLogout()" class="text-[#9A948A] hover:text-brand-volt sm:ml-0.5" title="Logout">
                        <i data-lucide="log-out" class="w-3 h-3"></i>
                    </button>
                </div>
            `;
            if (mobileContainer) {
                mobileContainer.innerHTML = `
                    <button onclick="openMemberModal()" class="w-full py-2.5 rounded-[3px] bg-brand-volt text-[#141311] font-extrabold text-xs uppercase flex items-center justify-center gap-2">
                        <i data-lucide="user" class="w-4 h-4"></i> My Member Pass
                    </button>
                    <button onclick="handleLogout()" class="w-full py-2 rounded-[3px] bg-brand-dark border border-brand-border text-[#D4CEC3] text-xs font-bold">
                        Logout (${u.name.split(' ')[0]})
                    </button>
                `;
            }
        }
    } else {
        desktopContainer.innerHTML = `
            <button onclick="openAuthModal('login')" class="px-2 sm:px-3 py-1 sm:py-1.5 rounded-[3px] border border-brand-border text-[#D4CEC3] hover:text-[#B8925A] hover:border-brand-volt/50 text-[10px] sm:text-xs font-bold uppercase tracking-wider flex items-center gap-1 transition whitespace-nowrap">
                <i data-lucide="log-in" class="hidden sm:inline-block w-3.5 h-3.5"></i> <span>Sign In</span>
            </button>
            <button onclick="openAuthModal('signup')" class="px-2 sm:px-3 py-1 sm:py-1.5 rounded-[3px] bg-brand-card hover:bg-brand-volt hover:text-[#141311] border border-brand-volt/40 text-brand-volt text-[10px] sm:text-xs font-bold uppercase tracking-wider transition whitespace-nowrap">
                <span>Register</span>
            </button>
        `;
        if (mobileContainer) {
            mobileContainer.innerHTML = `
                <div class="grid grid-cols-2 gap-2">
                    <button onclick="openAuthModal('login')" class="py-2.5 rounded-[3px] border border-brand-border text-[#D4CEC3] font-bold text-xs uppercase text-center">
                        Sign In
                    </button>
                    <button onclick="openAuthModal('signup')" class="py-2.5 rounded-[3px] bg-brand-volt text-[#141311] font-extrabold text-xs uppercase text-center">
                        Register
                    </button>
                </div>
            `;
        }
    }

    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
}

// ==================== ADMIN DASHBOARD LOGIC ====================
function openAdminModal() {
    if (!appState.currentUser || appState.currentUser.role !== 'admin') {
        openAuthModal('login');
        showNotification('Please log in with Admin credentials (admin@vsfitness.com)');
        return;
    }
    populateAdminInputs();
    renderAdminCoupons();
    renderAdminOrders();
    renderAdminUsers();

    const modal = document.getElementById('adminModal');
    if (modal) modal.classList.remove('hidden');
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

function closeAdminModal() {
    const modal = document.getElementById('adminModal');
    if (modal) modal.classList.add('hidden');
}

function setAdminTab(tab) {
    const tabs = ['pricing', 'coupons', 'orders', 'users', 'settings'];
    tabs.forEach(t => {
        const btn = document.getElementById(`adminTabBtn${capitalize(t)}`);
        const content = document.getElementById(`adminTab${capitalize(t)}`);
        if (btn && content) {
            if (t === tab) {
                btn.className = 'px-4 py-2 rounded-[3px] text-xs font-bold bg-[#B8925A] text-[#141311] flex items-center gap-1.5 whitespace-nowrap';
                content.classList.remove('hidden');
            } else {
                btn.className = 'px-4 py-2 rounded-[3px] text-xs font-bold bg-brand-card text-[#D4CEC3] hover:text-[#EDE8DF] border border-brand-border flex items-center gap-1.5 whitespace-nowrap';
                content.classList.add('hidden');
            }
        }
    });
}

function capitalize(s) {
    return s.charAt(0).toUpperCase() + s.slice(1);
}

// ==================== USER MANAGEMENT (ADMIN) ====================

let _userSearchQuery = '';

function renderAdminUsers() {
    const tbody = document.getElementById('adminUsersTableBody');
    if (!tbody) return;

    const q = _userSearchQuery.toLowerCase();
    const filtered = appState.users.filter(u =>
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.phone || '').includes(q)
    );

    // Update stats
    const total = appState.users.length;
    const disabled = appState.users.filter(u => u.disabled).length;
    const active = total - disabled;
    const statTotal = document.getElementById('statTotalUsers');
    const statActive = document.getElementById('statActiveUsers');
    const statDisabled = document.getElementById('statDisabledUsers');
    if (statTotal) statTotal.textContent = total;
    if (statActive) statActive.textContent = active;
    if (statDisabled) statDisabled.textContent = disabled;

    if (filtered.length === 0) {
        tbody.innerHTML = `<div class="p-6 text-center text-[#9A948A] text-sm">No accounts found.</div>`;
        return;
    }

    tbody.innerHTML = filtered.map(u => {
        const isCurrentAdmin = appState.currentUser && (u.email === appState.currentUser.email);
        const identifier = u.email || u.phone;
        const roleTag = u.role === 'admin'
            ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#B8925A]/15 text-[#B8925A] border border-amber-500/30">⚡ Admin</span>`
            : u.disabled
                ? `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-red-500/20 text-red-400 border border-red-500/30">🚫 Disabled</span>`
                : `<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-brand-volt/10 text-brand-volt border border-brand-volt/20">👤 Member</span>`;

        let actions = '';
        if (isCurrentAdmin) {
            actions = `<span class="text-[#9A948A] text-[10px] italic">You (Owner)</span>`;
        } else {
            const disableBtn = u.disabled
                ? `<button onclick="toggleUserDisable('${identifier}', false)" title="Enable Account" class="p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/30 text-[#B8925A] border border-emerald-500/20 transition" title="Enable">✅</button>`
                : `<button onclick="toggleUserDisable('${identifier}', true)" title="Disable Account" class="p-1.5 rounded-lg bg-orange-500/10 hover:bg-orange-500/30 text-orange-400 border border-orange-500/20 transition">🚫</button>`;

            const roleBtn = u.role !== 'admin'
                ? `<button onclick="toggleUserRole('${identifier}', 'admin')" title="Make Admin" class="p-1.5 rounded-lg bg-[#B8925A]/10 hover:bg-amber-500/30 text-[#B8925A] border border-amber-500/20 transition">⚡</button>`
                : `<button onclick="toggleUserRole('${identifier}', 'member')" title="Remove Admin" class="p-1.5 rounded-lg bg-slate-500/10 hover:bg-slate-500/30 text-[#9A948A] border border-slate-500/20 transition">👤</button>`;

            const deleteBtn = `<button onclick="deleteUserAccount('${identifier}')" title="Delete Account" class="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/30 text-red-400 border border-red-500/20 transition">🗑️</button>`;

            actions = `<div class="flex gap-1 justify-end">${disableBtn}${roleBtn}${deleteBtn}</div>`;
        }

        return `
        <div class="grid grid-cols-12 gap-2 px-4 py-3 items-center hover:bg-brand-dark/60 transition ${u.disabled ? 'opacity-50' : ''}">
            <div class="col-span-3">
                <div class="text-xs font-bold text-[#EDE8DF] truncate">${u.name || '—'}</div>
                <div class="text-[10px] text-[#9A948A] mt-0.5">${u.memberId || 'No ID'}</div>
            </div>
            <div class="col-span-3 text-[11px] text-[#9A948A] truncate">
                <div>${u.email || '—'}</div>
                <div class="text-[#9A948A]">${u.phone || '—'}</div>
            </div>
            <div class="col-span-2">${roleTag}</div>
            <div class="col-span-2 text-[10px] text-[#9A948A] truncate">${u.plan || 'No plan'}</div>
            <div class="col-span-2">${actions}</div>
        </div>`;
    }).join('');
}

function filterAdminUsers() {
    const input = document.getElementById('userSearchInput');
    _userSearchQuery = input ? input.value : '';
    renderAdminUsers();
}

function toggleUserRole(identifier, newRole) {
    const user = appState.users.find(u => u.email === identifier || u.phone === identifier);
    if (user) {
        user.role = newRole;
        saveAppState();
        renderAdminUsers();
        showNotification(newRole === 'admin' ? `⚡ ${user.name} is now an Admin!` : `👤 ${user.name} changed to Member.`);
    }
}

function toggleUserDisable(identifier, disable) {
    const user = appState.users.find(u => u.email === identifier || u.phone === identifier);
    if (user) {
        user.disabled = disable;
        saveAppState();
        renderAdminUsers();
        showNotification(disable ? `🚫 Account disabled: ${user.name}` : `✅ Account enabled: ${user.name}`);
    }
}

function deleteUserAccount(identifier) {
    const user = appState.users.find(u => u.email === identifier || u.phone === identifier);
    if (!user) return;
    if (!confirm(`Are you sure you want to PERMANENTLY DELETE the account of "${user.name}"? This cannot be undone.`)) return;
    appState.users = appState.users.filter(u => u.email !== identifier && u.phone !== identifier);
    saveAppState();
    renderAdminUsers();
    showNotification(`🗑️ Account deleted: ${user.name}`);
}

function grantAdminByEmail(e) {
    e.preventDefault();
    const email = document.getElementById('grantAdminEmail').value.trim().toLowerCase();
    const user = appState.users.find(u => (u.email || '').toLowerCase() === email);
    if (user) {
        user.role = 'admin';
        saveAppState();
        renderAdminUsers();
        showNotification(`⚡ Admin access granted to ${user.name}!`);
        e.target.reset();
    } else {
        alert('No account found with that email. Ask the user to register first.');
    }
}

function populateAdminInputs() {
    const p = appState.pricing;
    document.getElementById('admTier1Title').value = p.tier1.title;
    document.getElementById('admTier1Monthly').value = p.tier1.monthly;
    document.getElementById('admTier1Quarterly').value = p.tier1.quarterly;

    document.getElementById('admTier2Title').value = p.tier2.title;
    document.getElementById('admTier2Monthly').value = p.tier2.monthly;
    document.getElementById('admTier2Quarterly').value = p.tier2.quarterly;

    document.getElementById('admTier3Title').value = p.tier3.title;
    document.getElementById('admTier3Monthly').value = p.tier3.monthly;
    document.getElementById('admTier3Quarterly').value = p.tier3.quarterly;

    const g = appState.gymSettings;
    document.getElementById('admAlertText').value = g.alertText;
    document.getElementById('admSlotsRemaining').value = g.slotsRemaining;
    document.getElementById('admPhone').value = g.phone;
    document.getElementById('admTimings').value = g.timings;
}

function saveAdminPricing(e) {
    e.preventDefault();

    appState.pricing.tier1.title = document.getElementById('admTier1Title').value.trim();
    appState.pricing.tier1.monthly = parseFloat(document.getElementById('admTier1Monthly').value) || 1499;
    appState.pricing.tier1.quarterly = parseFloat(document.getElementById('admTier1Quarterly').value) || 3499;

    appState.pricing.tier2.title = document.getElementById('admTier2Title').value.trim();
    appState.pricing.tier2.monthly = parseFloat(document.getElementById('admTier2Monthly').value) || 3499;
    appState.pricing.tier2.quarterly = parseFloat(document.getElementById('admTier2Quarterly').value) || 8499;

    appState.pricing.tier3.title = document.getElementById('admTier3Title').value.trim();
    appState.pricing.tier3.monthly = parseFloat(document.getElementById('admTier3Monthly').value) || 6999;
    appState.pricing.tier3.quarterly = parseFloat(document.getElementById('admTier3Quarterly').value) || 16999;

    saveAppState();
    renderLivePricing();
    showNotification('✅ New membership pricing saved & deployed live to the website!');
}

function renderAdminCoupons() {
    const list = document.getElementById('adminCouponsList');
    if (!list) return;

    list.innerHTML = appState.coupons.map(c => `
        <div class="flex items-center justify-between p-3 rounded-[3px] bg-brand-dark border border-brand-border">
            <div>
                <span class="font-mono font-bold text-[#B8925A] text-xs tracking-wider">${c.code}</span>
                <span class="text-[11px] text-[#D4CEC3] ml-2">(${c.type === 'percent' ? c.value + '%' : '₹' + c.value} OFF)</span>
                <p class="text-[10px] text-[#9A948A]">${c.desc || 'Promotional coupon'}</p>
            </div>
            <button onclick="deleteAdminCoupon('${c.code}')" class="p-1.5 text-[#9A948A] hover:text-red-400 rounded-lg hover:bg-brand-surface transition" title="Delete">
                <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
        </div>
    `).join('');

    if (typeof lucide !== 'undefined') lucide.createIcons();
}

function addAdminCoupon(e) {
    e.preventDefault();
    const code = document.getElementById('newCouponCode').value.trim().toUpperCase();
    const type = document.getElementById('newCouponType').value;
    const value = parseFloat(document.getElementById('newCouponValue').value) || 10;
    const desc = document.getElementById('newCouponDesc').value.trim();

    if (!code) return;

    if (appState.coupons.some(c => c.code === code)) {
        alert(`Coupon code ${code} already exists!`);
        return;
    }

    appState.coupons.push({ code, type, value, desc });
    saveAppState();
    renderAdminCoupons();
    e.target.reset();
    showNotification(`Promo code ${code} created successfully!`);
}

function deleteAdminCoupon(code) {
    if (confirm(`Delete coupon code ${code}?`)) {
        appState.coupons = appState.coupons.filter(c => c.code !== code);
        saveAppState();
        renderAdminCoupons();
        showNotification(`Coupon ${code} deleted.`);
    }
}

function renderAdminOrders() {
    const tbody = document.getElementById('adminOrdersTableBody');
    if (!tbody) return;

    tbody.innerHTML = appState.orders.map(order => `
        <tr class="hover:bg-brand-dark/50 transition">
            <td class="p-3 font-mono font-bold text-brand-volt">${order.id}</td>
            <td class="p-3 font-semibold text-[#EDE8DF]">${order.name}</td>
            <td class="p-3 text-[#9A948A]">${order.phone}</td>
            <td class="p-3 text-brand-accent">${order.plan}</td>
            <td class="p-3 font-bold text-[#EDE8DF]">₹${order.amount.toLocaleString('en-IN')}</td>
            <td class="p-3 text-[#D4CEC3]">${order.method}</td>
            <td class="p-3">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${order.status.includes('Paid') ? 'bg-emerald-500/10 text-[#B8925A] border border-emerald-500/20' : 'bg-[#B8925A]/10 text-[#B8925A] border border-amber-500/20'}">
                    ${order.status}
                </span>
            </td>
        </tr>
    `).join('');
}

function saveAdminGymSettings(e) {
    e.preventDefault();
    appState.gymSettings.alertText = document.getElementById('admAlertText').value.trim();
    appState.gymSettings.slotsRemaining = parseInt(document.getElementById('admSlotsRemaining').value) || 5;
    appState.gymSettings.phone = document.getElementById('admPhone').value.trim();
    appState.gymSettings.timings = document.getElementById('admTimings').value.trim();

    saveAppState();
    renderUrgencyBar();
    showNotification('Club settings & Urgency bar updated live!');
}

function exportOrdersCSV() {
    let csv = 'Member ID,Name,Phone,Plan,Amount,Payment Method,Date,Status\n';
    appState.orders.forEach(o => {
        csv += `"${o.id}","${o.name}","${o.phone}","${o.plan}","${o.amount}","${o.method}","${o.date || ''}","${o.status}"\n`;
    });

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `VS_Fitness_Orders_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
}

// ==================== MEMBER DASHBOARD MODAL ====================
function openMemberModal() {
    if (!appState.currentUser) {
        openAuthModal('login');
        return;
    }

    const u = appState.currentUser;
    document.getElementById('memCardName').textContent = u.name;
    document.getElementById('memCardId').textContent = u.memberId || 'VS-MEM-2026';
    document.getElementById('memCardPlan').textContent = u.plan || 'Pro Transformation Coaching';
    document.getElementById('memCardCoach').textContent = u.coach || 'Vikram Sharma, CSCS';

    const qr = document.getElementById('memCardQr');
    if (qr) {
        qr.src = `https://api.qrserver.com/v1/create-qr-code/?size=64x64&data=VS-MEMBER-${u.memberId || '2026'}-${encodeURIComponent(u.name)}`;
    }

    const modal = document.getElementById('memberModal');
    if (modal) modal.classList.remove('hidden');
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

function closeMemberModal() {
    const modal = document.getElementById('memberModal');
    if (modal) modal.classList.add('hidden');
}

// ==================== VIP DAY PASS GENERATOR ====================
function openVipModal() {
    const modal = document.getElementById('vipModal');
    if (modal) modal.classList.remove('hidden');
}

function closeVipModal() {
    const modal = document.getElementById('vipModal');
    if (modal) modal.classList.add('hidden');
}

function generateVipPass(e) {
    e.preventDefault();
    const name = document.getElementById('vipName').value;
    const phone = document.getElementById('vipPhone').value;

    const passCode = 'VIP-NGP-' + Math.floor(1000 + Math.random() * 9000);
    document.getElementById('vipCardName').textContent = name;
    document.getElementById('vipCardCode').textContent = passCode;

    const card = document.getElementById('vipGeneratedCard');
    card.classList.remove('hidden');

    const btn = document.getElementById('btnGenVip');
    btn.textContent = 'Pass Ready! Check WhatsApp / Show at Desk';
    btn.classList.add('bg-emerald-400');

    showNotification(`VIP Guest Pass ${passCode} generated for ${name}!`);
}

// Quick Consult Form
function handleQuickConsult(e) {
    e.preventDefault();
    const name = document.getElementById('qcName').value;
    const phone = document.getElementById('qcPhone').value;
    const goal = document.getElementById('qcGoal').value;

    showNotification(`Thanks ${name}! Coach assigned for ${goal}. Calling ${phone} shortly!`);
    e.target.reset();
}

function bookCoachConsultation(coachName) {
    openVipModal();
    const nameField = document.getElementById('vipName');
    if (nameField) {
        nameField.placeholder = `Booking consultation with Coach ${coachName}`;
    }
}

// ==================== INTERACTIVE BEFORE / AFTER SLIDER ====================
function initTransformationSlider() {
    const container = document.getElementById('transformationSlider');
    const beforeWrapper = document.getElementById('beforeImageWrapper');
    const beforeImg = document.getElementById('beforeTransformationImg');
    const handle = document.getElementById('sliderHandle');

    if (!container || !beforeWrapper || !handle) return;

    function syncBeforeImageWidth() {
        if (beforeImg && container.offsetWidth > 0) {
            beforeImg.style.width = `${container.offsetWidth}px`;
        }
    }
    syncBeforeImageWidth();
    window.addEventListener('resize', syncBeforeImageWidth);

    let isSliding = false;

    function setSliderPosition(x) {
        const rect = container.getBoundingClientRect();
        let posX = x - rect.left;
        if (posX < 0) posX = 0;
        if (posX > rect.width) posX = rect.width;

        const percent = (posX / rect.width) * 100;
        beforeWrapper.style.width = `${percent}%`;
        handle.style.left = `${percent}%`;
    }

    container.addEventListener('pointerdown', (e) => {
        isSliding = true;
        setSliderPosition(e.clientX);
    });

    window.addEventListener('pointermove', (e) => {
        if (!isSliding) return;
        setSliderPosition(e.clientX);
    });

    window.addEventListener('pointerup', () => {
        isSliding = false;
    });
}

// ==================== FITNESS & MACRO CALCULATOR ====================
function calculateMetrics() {
    const gender = document.getElementById('calcGender').value;
    const age = parseFloat(document.getElementById('calcAge').value) || 28;
    const weight = parseFloat(document.getElementById('calcWeight').value) || 75;
    const height = parseFloat(document.getElementById('calcHeight').value) || 175;
    const goal = document.getElementById('calcGoal').value;
    const activity = parseFloat(document.getElementById('calcActivity').value) || 1.375;

    // BMR using Mifflin-St Jeor Formula
    let bmr;
    if (gender === 'male') {
        bmr = 10 * weight + 6.25 * height - 5 * age + 5;
    } else {
        bmr = 10 * weight + 6.25 * height - 5 * age - 161;
    }

    const tdee = Math.round(bmr * activity);

    // Goal adjustments
    let targetCalories = tdee;
    let targetProtein = Math.round(weight * 2.0); // 2g per kg
    let recommendationText = '';

    if (goal === 'fat_loss') {
        targetCalories = Math.round(tdee - 500);
        targetProtein = Math.round(weight * 2.2);
        recommendationText = `<strong>VS Rapid Fat Shred Coaching</strong>: You need a calibrated 500 kcal deficit (${targetCalories} kcal) with ${targetProtein}g daily protein to burn 1.5 - 2kg pure fat per month while maintaining metabolic rate.`;
    } else if (goal === 'muscle_gain') {
        targetCalories = Math.round(tdee + 350);
        targetProtein = Math.round(weight * 2.0);
        recommendationText = `<strong>VS Hypertrophy & Muscle Protocol</strong>: You need a lean surplus (${targetCalories} kcal) coupled with progressive load training on our 4th floor machines to trigger muscle hypertrophy with minimal fat gain.`;
    } else {
        targetCalories = tdee;
        targetProtein = Math.round(weight * 2.0);
        recommendationText = `<strong>VS Pro Recomposition Coaching</strong>: Maintaining at ${targetCalories} kcal with high protein (${targetProtein}g) to replace body fat with lean muscle tissue simultaneously.`;
    }

    // BMI Calculation
    const heightInMeters = height / 100;
    const bmi = (weight / (heightInMeters * heightInMeters)).toFixed(1);
    const badge = document.getElementById('resBmiBadge');

    if (bmi < 18.5) {
        badge.textContent = `BMI: ${bmi} (Underweight)`;
        badge.className = 'text-xs px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-400 font-bold border border-blue-500/20';
    } else if (bmi <= 24.9) {
        badge.textContent = `BMI: ${bmi} (Optimal Range)`;
        badge.className = 'text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-[#B8925A] font-bold border border-emerald-500/20';
    } else if (bmi <= 29.9) {
        badge.textContent = `BMI: ${bmi} (Overweight / High Mass)`;
        badge.className = 'text-xs px-2.5 py-0.5 rounded-full bg-[#B8925A]/10 text-[#B8925A] font-bold border border-amber-500/20';
    } else {
        badge.textContent = `BMI: ${bmi} (Obese Range)`;
        badge.className = 'text-xs px-2.5 py-0.5 rounded-full bg-red-500/10 text-red-400 font-bold border border-red-500/20';
    }

    document.getElementById('resCalories').textContent = `${targetCalories.toLocaleString('en-IN')} KCAL`;
    document.getElementById('resProtein').textContent = `${targetProtein} GRAMS`;
    document.getElementById('resRecommendation').innerHTML = recommendationText;
}

// ==================== BATCH SCHEDULE SYSTEM ====================
const scheduleData = {
    morning: [
        { time: '06:00 AM - 07:00 AM', title: 'Power Lifting & Heavy Iron', coach: 'Coach Vikram', slots: '3 Slots Left', intensity: 'High' },
        { time: '07:15 AM - 08:15 AM', title: 'Rapid Fat Burn HIIT Circuit', coach: 'Coach Sameer', slots: '2 Slots Left', intensity: 'Very High' },
        { time: '08:30 AM - 09:30 AM', title: 'Women\'s Glute & Core Conditioning', coach: 'Coach Ananya', slots: '4 Slots Left', intensity: 'Moderate' },
        { time: '09:45 AM - 10:45 AM', title: 'Executive Strength & Mobility', coach: 'Coach Sameer', slots: '5 Slots Left', intensity: 'Moderate' },
    ],
    evening: [
        { time: '05:00 PM - 06:00 PM', title: 'Metabolic Shred & Kettlebell', coach: 'Coach Sameer', slots: '3 Slots Left', intensity: 'High' },
        { time: '06:15 PM - 07:15 PM', title: 'Hypertrophy Muscle Mass Split', coach: 'Coach Vikram', slots: '1 Slot Left (Hot)', intensity: 'High' },
        { time: '07:30 PM - 08:30 PM', title: 'Zumba & Aerobic Cardio (5th Flr)', coach: 'Specialist Sneha', slots: '6 Slots Left', intensity: 'Moderate' },
        { time: '08:45 PM - 09:45 PM', title: 'Late Night Heavy Iron Lifters', coach: 'Coach Vikram', slots: '4 Slots Left', intensity: 'Very High' },
    ]
};

function initSchedule(period) {
    const container = document.getElementById('scheduleContainer');
    if (!container) return;

    const list = scheduleData[period] || scheduleData.morning;
    container.innerHTML = list.map(item => `
        <div class="bg-brand-surface border border-brand-border rounded-[4px] p-5 hover:border-brand-volt/50 transition duration-300 flex flex-col justify-between space-y-4">
            <div>
                <div class="flex items-center justify-between text-xs mb-2">
                    <span class="font-bold text-brand-volt">${item.time}</span>
                    <span class="px-2 py-0.5 rounded-full bg-[#2E2B26] text-[#D4CEC3] text-[10px] font-semibold">${item.intensity} Intensity</span>
                </div>
                <h4 class="text-base font-extrabold text-[#EDE8DF]">${item.title}</h4>
                <div class="text-xs text-[#9A948A] mt-1 flex items-center gap-1.5">
                    <span>Mentor: <strong class="text-[#EDE8DF]">${item.coach}</strong></span>
                </div>
            </div>
            <div class="pt-3 border-t border-brand-border/60 flex items-center justify-between">
                <span class="text-[11px] text-[#B8925A] font-bold">${item.slots}</span>
                <button onclick="openVipModal()" class="px-3 py-1.5 bg-brand-card hover:bg-brand-volt hover:text-[#141311] rounded-lg text-xs font-bold transition">
                    Reserve
                </button>
            </div>
        </div>
    `).join('');
}

function filterSchedule(period) {
    const btnMorning = document.getElementById('schBtnMorning');
    const btnEvening = document.getElementById('schBtnEvening');

    if (period === 'morning') {
        btnMorning.className = 'px-4 py-2 rounded-[3px] text-xs font-bold bg-brand-volt text-[#141311]';
        btnEvening.className = 'px-4 py-2 rounded-[3px] text-xs font-bold bg-brand-card text-[#D4CEC3] border border-brand-border';
    } else {
        btnEvening.className = 'px-4 py-2 rounded-[3px] text-xs font-bold bg-brand-volt text-[#141311]';
        btnMorning.className = 'px-4 py-2 rounded-[3px] text-xs font-bold bg-brand-card text-[#D4CEC3] border border-brand-border';
    }

    initSchedule(period);
}

// ==================== FAQ ACCORDION ====================
function toggleFaq(index) {
    const items = document.querySelectorAll('.faq-item');
    items.forEach((item, i) => {
        const content = item.querySelector('.faq-content');
        const icon = item.querySelector('.faq-icon');
        if (i === index) {
            const isHidden = content.classList.contains('hidden');
            if (isHidden) {
                content.classList.remove('hidden');
                icon.classList.add('rotate-180');
            } else {
                content.classList.add('hidden');
                icon.classList.remove('rotate-180');
            }
        } else {
            content.classList.add('hidden');
            icon.classList.remove('rotate-180');
        }
    });
}

// ==================== TOAST NOTIFICATION SYSTEM ====================
function showNotification(text) {
    const toast = document.createElement('div');
    toast.className = 'fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-brand-surface border border-brand-volt text-[#EDE8DF] px-5 py-3 rounded-[4px] shadow-2xl flex items-center gap-3 text-xs font-bold animate-bounce';
    toast.innerHTML = `<span class="w-2.5 h-2.5 rounded-full bg-brand-volt"></span><span>${text}</span>`;
    document.body.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 4500);
}

// ==================== MOBILE MENU ====================
function setupMobileMenu() {
    const btn = document.getElementById('mobileMenuBtn');
    const menu = document.getElementById('mobileMenu');
    const links = document.querySelectorAll('.mobile-link');

    if (btn && menu) {
        btn.addEventListener('click', () => {
            menu.classList.toggle('hidden');
        });

        links.forEach(link => {
            link.addEventListener('click', () => {
                menu.classList.add('hidden');
            });
        });
    }
}

function scrollToPricing() {
    const el = document.getElementById('pricing');
    if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
    }
}

// ==================== PROGRAM DETAIL MODAL ====================
let currentSelectedProgramKey = 'shred';

const programDetailsData = {
    hypertrophy: {
        badge: 'Muscle & Aesthetics',
        title: 'Hypertrophy & Muscle Protocol',
        subtitle: '12-Week Biomechanical Hypertrophy, Upper/Lower Split & Dense Muscle Mass',
        tierKey: 'tier2'
    },
    shred: {
        badge: 'Most Demanded Nagpur Program',
        title: 'Rapid Fat Shred Protocol',
        subtitle: '12-Week Accelerated Metabolic Conditioning, Targeted Fat Loss & Preserved Muscle',
        tierKey: 'tier2'
    },
    strength: {
        badge: 'Executive Track',
        title: 'Strength & Longevity Protocol',
        subtitle: '12-Week Joint Armor, Posterior Chain Power, Mobility & Core Structural Integrity',
        tierKey: 'tier3'
    }
};

function openProgramDetail(key) {
    currentSelectedProgramKey = key;
    const p = programDetailsData[key] || programDetailsData.shred;
    const badgeEl = document.getElementById('progModalBadge');
    const titleEl = document.getElementById('progModalTitle');
    const subtitleEl = document.getElementById('progModalSubtitle');
    if (badgeEl) badgeEl.textContent = p.badge;
    if (titleEl) titleEl.textContent = p.title;
    if (subtitleEl) subtitleEl.textContent = p.subtitle;

    const modal = document.getElementById('programModal');
    if (modal) modal.classList.remove('hidden');
    if (typeof lucide !== 'undefined') lucide.createIcons();
}

function closeProgramModal() {
    const modal = document.getElementById('programModal');
    if (modal) modal.classList.add('hidden');
}

function enrollFromProgramModal() {
    closeProgramModal();
    const p = programDetailsData[currentSelectedProgramKey] || programDetailsData.shred;
    selectPlanKey(p.tierKey);
}

// ==================== 1-CLICK COPY UPI VPA ====================
function copyUpiVpa() {
    const vpa = PAYMENT_UPI_ID;
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(vpa).then(() => {
            const lbl = document.getElementById('copyUpiLabel');
            if (lbl) {
                lbl.textContent = 'Copied!';
                setTimeout(() => { lbl.textContent = 'Copy'; }, 2500);
            }
            showNotification('✅ UPI ID copied: ' + vpa);
        }).catch(() => {
            showNotification('UPI ID: ' + vpa);
        });
    } else {
        showNotification('UPI ID: ' + vpa);
    }
}

// ==================== LIVE COUNTDOWN TIMER ====================
function startPricingCountdown() {
    let totalSeconds = (6 * 3600) + (42 * 60) + 19;
    
    function tick() {
        if (totalSeconds > 0) totalSeconds--;
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;

        const hEl = document.getElementById('countHours');
        const mEl = document.getElementById('countMinutes');
        const sEl = document.getElementById('countSeconds');
        if (hEl) hEl.textContent = String(hours).padStart(2, '0');
        if (mEl) mEl.textContent = String(minutes).padStart(2, '0');
        if (sEl) sEl.textContent = String(seconds).padStart(2, '0');
    }

    tick();
    setInterval(tick, 1000);
}

// ==================== REAL-TIME BUYER ACTIVITY TOASTS ====================
const buyerActivities = [
    { name: 'Rohit M. • Dharampeth', action: 'Enrolled in 1-on-1 Personal Coaching', time: '3m ago', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop' },
    { name: 'Dr. Sneha K. • Ramdaspeth', action: 'Claimed Free 1-Day VIP Trial Pass', time: '6m ago', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop' },
    { name: 'Amit V. • Civil Lines', action: 'Upgraded to 3-Month Rapid Fat Shred', time: '14m ago', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&h=100&fit=crop' },
    { name: 'Pooja D. • Giripeth', action: 'Booked InBody Body Composition Scan', time: '21m ago', avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&h=100&fit=crop' },
    { name: 'Nikhil T. • Dhantoli', action: 'Paid via Google Pay for Quarterly Protocol', time: '32m ago', avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=100&h=100&fit=crop' }
];

let currentToastIdx = 0;

function showNextActivityToast() {
    const toast = document.getElementById('liveActivityToast');
    if (!toast) return;

    const data = buyerActivities[currentToastIdx];
    currentToastIdx = (currentToastIdx + 1) % buyerActivities.length;

    const nameEl = document.getElementById('toastName');
    const actionEl = document.getElementById('toastAction');
    const timeEl = document.getElementById('toastTime');
    const avatarEl = document.getElementById('toastAvatar');

    if (nameEl) nameEl.textContent = data.name;
    if (actionEl) actionEl.textContent = data.action;
    if (timeEl) timeEl.textContent = data.time;
    if (avatarEl) avatarEl.src = data.avatar;

    // Slide in
    toast.classList.remove('translate-y-36', 'opacity-0', 'pointer-events-none');
    toast.classList.add('translate-y-0', 'opacity-100');

    // Slide out after 5.5s
    setTimeout(() => {
        toast.classList.add('translate-y-36', 'opacity-0', 'pointer-events-none');
        toast.classList.remove('translate-y-0', 'opacity-100');
    }, 5500);
}

function dismissActivityToast() {
    const toast = document.getElementById('liveActivityToast');
    if (toast) {
        toast.classList.add('translate-y-36', 'opacity-0', 'pointer-events-none');
        toast.classList.remove('translate-y-0', 'opacity-100');
    }
}

function initLiveActivityToasts() {
    // First toast after 3.5 seconds
    setTimeout(() => {
        showNextActivityToast();
        // Repeat every 22 seconds
        setInterval(showNextActivityToast, 22000);
    }, 3500);
}
