// pos/js/pos-store.js

const CASHIER_ACCOUNTS = [
    {
        cashierId: 'KSR-BDG-01',
        name: 'Nadia Putri',
        email: 'nadia.kasir@drivepro.id',
        password: '123',
        role: 'Head Cashier & Billing',
        branchKey: 'bandung',
        branchName: 'DrivePro Bandung',
        shift: 'Shift Pagi (08:00 - 17:00 WIB)',
        openingCash: 2500000
    },
    {
        cashierId: 'KSR-JKT-02',
        name: 'Alya Maharani',
        email: 'alya.kasir@drivepro.id',
        password: '123',
        role: 'Cashier & Billing',
        branchKey: 'jakarta',
        branchName: 'DrivePro Jakarta',
        shift: 'Shift Pagi (08:00 - 17:00 WIB)',
        openingCash: 3000000
    },
    {
        cashierId: 'KSR-SBY-03',
        name: 'Kevin Wijaya',
        email: 'kevin.kasir@drivepro.id',
        password: '123',
        role: 'Cashier & Billing',
        branchKey: 'surabaya',
        branchName: 'DrivePro Surabaya',
        shift: 'Shift Pagi (08:00 - 17:00 WIB)',
        openingCash: 2000000
    }
];

// Katalog Sparepart untuk Pembelian Langsung (Tanpa Jasa Pasang)
const POS_RETAIL_SPAREPARTS = [
    { partId: 'PRT-01', name: 'Filter Oli Original', category: 'Filter & Oli', partPrice: 85000, stock: 24 },
    { partId: 'PRT-02', name: 'Oli Mesin Sintetik 5W-30 (4 Liter)', category: 'Filter & Oli', partPrice: 365000, stock: 18 },
    { partId: 'PRT-03', name: 'Oli Mesin Hybrid 0W-16 (4 Liter)', category: 'Filter & Oli', partPrice: 460000, stock: 12 },
    { partId: 'PRT-04', name: 'Kampas Rem Depan (1 Set)', category: 'Sistem Rem', partPrice: 340000, stock: 15 },
    { partId: 'PRT-05', name: 'Kampas Rem Belakang (1 Set)', category: 'Sistem Rem', partPrice: 290000, stock: 14 },
    { partId: 'PRT-06', name: 'Busi Iridium (Per Pcs)', category: 'Pengapian', partPrice: 125000, stock: 32 },
    { partId: 'PRT-07', name: 'Filter Udara Mesin', category: 'Filter & Oli', partPrice: 145000, stock: 20 },
    { partId: 'PRT-08', name: 'Filter Kabin AC HEPA', category: 'AC & Kabin', partPrice: 175000, stock: 19 },
    { partId: 'PRT-09', name: 'Minyak Rem DOT 4 (Botol)', category: 'Sistem Rem', partPrice: 75000, stock: 30 },
    { partId: 'PRT-10', name: 'Wiper Blade Frameless (Sepasang)', category: 'Eksterior', partPrice: 160000, stock: 16 },
    { partId: 'PRT-11', name: 'Aki Kering Maintenance Free 45Ah', category: 'Kelistrikan', partPrice: 890000, stock: 9 },
    { partId: 'PRT-12', name: 'Air Radiator Coolant EV / Hybrid (1L)', category: 'Pendingin', partPrice: 135000, stock: 22 }
];

function getLoggedCashier() {
    const saved = localStorage.getItem('drivepro_logged_cashier');
    if (saved) return JSON.parse(saved);
    return CASHIER_ACCOUNTS[0];
}

function formatRupiah(num) {
    return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
}

function ensurePosBillsData() {
    let history = JSON.parse(localStorage.getItem('drivepro_completed_history') || '[]');
    if (history.length === 0) {
        const todayStr = new Date().toISOString().slice(0, 10);
        history = [
            {
                trxId: 'TRX-20261201-004',
                bookingId: 'BK-20261201-004',
                branch: 'bandung',
                branchName: 'DrivePro Bandung',
                date: todayStr,
                bookingTime: '08:00 WIB',
                startedAt: '08:05 WIB',
                finishedAt: '09:10 WIB',
                durationMinutes: 65,
                customerName: 'Hendrik Wijaya',
                customerPhone: '08122334455',
                car: 'Honda HR-V (D 1920 ZAA)',
                yearKm: '2021 • 58.000 km',
                staffAdvisor: 'Raka Pratama',
                mechanic: 'Rizky Maulana (Mekanik Senior Bensin)',
                servicesList: [
                    { name: 'Ganti Oli Mesin Sintetik 4L', price: 420000 },
                    { name: 'Pengecekan & Servis Rem 4 Roda', price: 180000 }
                ],
                sparepartsList: [
                    { name: 'Filter Oli Original', partPrice: 85000, installFee: 25000, qty: 1 },
                    { name: 'Kampas Rem Depan (1 Set)', partPrice: 340000, installFee: 90000, qty: 1 }
                ],
                totalAmount: 1140000,
                paymentStatus: 'Menunggu Pembayaran POS'
            }
        ];
        localStorage.setItem('drivepro_completed_history', JSON.stringify(history));
    }
    return history;
}

function ensurePosPaidTransactions() {
    const existing = JSON.parse(localStorage.getItem('drivepro_pos_transactions') || '[]');
    if (existing.length > 0) return existing;

    const todayStr = new Date().toISOString().slice(0, 10);
    const seedPaid = [
        {
            posReceiptId: 'POS-20261201-001',
            trxId: 'TRX-20261201-001',
            bookingId: 'BK-20261201-001',
            branch: 'bandung',
            branchName: 'DrivePro Bandung',
            date: todayStr,
            paidAt: '09:20 WIB',
            customerName: 'Budi Santoso',
            customerPhone: '081234567890',
            car: 'Toyota Avanza (D 1428 ABC)',
            staffAdvisor: 'Raka Pratama',
            cashierName: 'Nadia Putri',
            paymentMethod: 'QRIS / Transfer Online',
            subtotal: 530000,
            discount: 0,
            grandTotal: 530000,
            cashReceived: 530000,
            changeAmount: 0,
            servicesList: [{ name: 'Ganti Oli Mesin Sintetik 4L', price: 420000 }],
            sparepartsList: [{ name: 'Filter Oli Original', partPrice: 85000, installFee: 25000, qty: 1 }]
        }
    ];
    localStorage.setItem('drivepro_pos_transactions', JSON.stringify(seedPaid));
    return seedPaid;
}