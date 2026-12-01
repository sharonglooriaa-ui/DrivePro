// pos/js/kasir.js
let activeCashier = null;
let posMode = 'service';
let selectedTrxId = null;
let selectedPaymentMethod = 'Tunai (Cash)';
let retailCart = [];

document.addEventListener('DOMContentLoaded', () => {
    activeCashier = getLoggedCashier();
    document.getElementById('navBranchLabel').textContent = activeCashier.branchName.toUpperCase();

    ensurePosBillsData();
    ensurePosPaidTransactions();
    renderPosCashierWorkspace();
});

function switchPosMode(mode) {
    posMode = mode;
    selectedPaymentMethod = 'Tunai (Cash)';

    const btnService = document.getElementById('btnTabServiceBill');
    const btnRetail = document.getElementById('btnTabRetailPart');

    if (mode === 'service') {
        btnService.style.background = '#ffffff';
        btnService.style.color = '#07193d';
        btnRetail.style.background = 'transparent';
        btnRetail.style.color = '#ffffff';
    } else {
        btnRetail.style.background = '#ffffff';
        btnRetail.style.color = '#07193d';
        btnService.style.background = 'transparent';
        btnService.style.color = '#ffffff';
    }

    renderPosCashierWorkspace();
}

function selectPosPaymentMethod(method) {
    selectedPaymentMethod = method;
    renderPosCashierWorkspace();
}

function renderPosCashierWorkspace() {
    if (posMode === 'retail') {
        renderRetailSparepartMode();
    } else {
        renderServiceBillingMode();
    }
}

/* =========================================================
   MODE A: TAGIHAN SERVIS BENGKEL
   ========================================================= */
function selectBillForCheckout(trxId) {
    selectedTrxId = trxId;
    renderServiceBillingMode();
}

function renderServiceBillingMode() {
    const leftPanel = document.getElementById('posLeftPanel');
    const detailEl = document.getElementById('checkoutDetailContainer');
    const currentKeyword = (document.getElementById('searchBillInput')?.value || '').trim();
    const kwLower = currentKeyword.toLowerCase();

    const unpaidList = ensurePosBillsData().filter(item =>
        (item.branch || 'bandung').toLowerCase() === activeCashier.branchKey &&
        item.paymentStatus !== 'Lunas' &&
        (!kwLower ||
            (item.trxId || '').toLowerCase().includes(kwLower) ||
            (item.bookingId || '').toLowerCase().includes(kwLower) ||
            (item.customerName || '').toLowerCase().includes(kwLower) ||
            (item.car || '').toLowerCase().includes(kwLower))
    );

    if (unpaidList.length > 0 && !unpaidList.some(b => b.trxId === selectedTrxId)) {
        selectedTrxId = unpaidList[0].trxId;
    }

    leftPanel.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
            <h3 style="font-size:16px; font-weight:800; color:var(--blue-dark);">Menunggu Pembayaran</h3>
            <span class="status-pill unpaid">${unpaidList.length} Tagihan</span>
        </div>
        <div style="margin-bottom:12px;">
            <input type="text" id="searchBillInput" value="${currentKeyword}" placeholder="Cari No. Transaksi / Plat / Nama..." oninput="renderServiceBillingMode()">
        </div>
        <div>
            ${unpaidList.length === 0
                ? `<div style="text-align:center; padding:32px 16px; border:1px dashed #cbd5e1; border-radius:12px; color:var(--text-muted); font-size:13px;">
                        Semua tagihan servis selesai sudah lunas dibayar.
                   </div>`
                : unpaidList.map(bill => `
                    <div class="bill-queue-card ${bill.trxId === selectedTrxId ? 'active-bill' : ''}" onclick="selectBillForCheckout('${bill.trxId}')">
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
                            <strong style="font-size:13.5px; color:var(--blue-primary);">${bill.trxId}</strong>
                            <span class="status-pill unpaid">Belum Bayar</span>
                        </div>
                        <div style="font-size:14px; font-weight:800; color:var(--text-dark);">${bill.car}</div>
                        <div style="display:flex; justify-content:space-between; align-items:center; margin-top:6px; font-size:12px; color:var(--text-muted);">
                            <span>${bill.customerName}</span>
                            <strong style="font-size:13.5px; color:var(--blue-dark);">${formatRupiah(bill.totalAmount)}</strong>
                        </div>
                    </div>
                `).join('')
            }
        </div>
    `;

    const searchBox = document.getElementById('searchBillInput');
    if (searchBox && currentKeyword) {
        searchBox.focus();
        searchBox.setSelectionRange(currentKeyword.length, currentKeyword.length);
    }

    if (unpaidList.length === 0) {
        detailEl.innerHTML = `
            <div class="card-box" style="text-align:center; padding:48px 24px;">
                <h3 style="font-size:17px; font-weight:800; color:var(--blue-dark); margin-bottom:6px;">Tidak Ada Tagihan Servis Aktif</h3>
                <p style="font-size:13px; color:var(--text-muted); margin-bottom:16px;">Klik tombol di bawah jika ada pelanggan yang ingin membeli sparepart tanpa servis.</p>
                <button type="button" class="btn-primary" onclick="switchPosMode('retail')">+ Transaksi Beli Sparepart Saja</button>
            </div>
        `;
        return;
    }

    const currentBill = unpaidList.find(b => b.trxId === selectedTrxId);
    const isCash = selectedPaymentMethod === 'Tunai (Cash)';

    detailEl.innerHTML = `
        <div class="card-box">
            <div style="display:flex; justify-content:space-between; align-items:flex-start; padding-bottom:14px; border-bottom:1px solid #e2e8f0; margin-bottom:16px;">
                <div>
                    <span style="font-size:11.5px; font-weight:800; color:var(--blue-accent);">${currentBill.trxId} • Booking: ${currentBill.bookingId}</span>
                    <h2 style="font-size:19px; font-weight:800; color:var(--blue-dark); margin-top:2px;">${currentBill.car}</h2>
                    <small style="color:var(--text-muted);">Pelanggan: <strong>${currentBill.customerName}</strong> (${currentBill.customerPhone}) • PIC SA: ${currentBill.staffAdvisor}</small>
                </div>
                <span class="status-pill unpaid">Servis Bengkel</span>
            </div>

            <div style="margin-bottom:14px;">
                <strong style="display:block; font-size:12.5px; color:var(--blue-dark); margin-bottom:6px;">Rincian Jasa Servis:</strong>
                ${(currentBill.servicesList || []).map(s => `
                    <div style="display:flex; justify-content:space-between; font-size:13px; padding:6px 10px; background:#f8fafd; border-radius:8px; margin-bottom:5px;">
                        <span>${s.name}</span>
                        <strong>${formatRupiah(s.price)}</strong>
                    </div>
                `).join('')}
            </div>

            <div style="margin-bottom:16px;">
                <strong style="display:block; font-size:12.5px; color:var(--blue-dark); margin-bottom:6px;">Rincian Sparepart &amp; Jasa Pasang:</strong>
                ${(currentBill.sparepartsList || []).length === 0
                    ? `<div style="font-size:12.5px; color:var(--text-muted); padding:6px 10px; background:#f8fafd; border-radius:8px;">Tidak ada penggantian sparepart.</div>`
                    : currentBill.sparepartsList.map(p => `
                        <div style="display:flex; justify-content:space-between; font-size:13px; padding:6px 10px; background:#f8fafd; border-radius:8px; margin-bottom:5px;">
                            <span>${p.name} (${p.qty}x)</span>
                            <strong>${formatRupiah((Number(p.partPrice) + Number(p.installFee)) * Number(p.qty))}</strong>
                        </div>
                    `).join('')
                }
            </div>

            ${buildPaymentBoxHtml(currentBill.totalAmount, `processServicePosPayment('${currentBill.trxId}', ${currentBill.totalAmount})`, isCash)}
        </div>
    `;
}

/* =========================================================
   MODE B: PEMBELIAN SPAREPART LANGSUNG (TANPA SERVIS)
   ========================================================= */
function addPartToRetailCart(partId) {
    const item = POS_RETAIL_SPAREPARTS.find(p => p.partId === partId);
    if (!item) return;

    const existing = retailCart.find(c => c.partId === partId);
    if (existing) {
        if (existing.qty < item.stock) existing.qty += 1;
    } else {
        retailCart.push({ ...item, qty: 1 });
    }
    renderRetailSparepartMode();
}

function updateRetailPartQty(partId, delta) {
    const idx = retailCart.findIndex(c => c.partId === partId);
    if (idx === -1) return;

    const nextQty = retailCart[idx].qty + delta;
    if (nextQty <= 0) {
        retailCart.splice(idx, 1);
    } else if (nextQty <= retailCart[idx].stock) {
        retailCart[idx].qty = nextQty;
    }
    renderRetailSparepartMode();
}

function renderRetailSparepartMode() {
    const leftPanel = document.getElementById('posLeftPanel');
    const detailEl = document.getElementById('checkoutDetailContainer');

    const rawSearch = document.getElementById('searchRetailPartInput')?.value || '';
    const searchLower = rawSearch.trim().toLowerCase();
    const savedCustName = document.getElementById('retailCustName')?.value || 'Pelanggan Walk-In';
    const savedCustPhone = document.getElementById('retailCustPhone')?.value || '';

    const filteredParts = POS_RETAIL_SPAREPARTS.filter(p =>
        !searchLower ||
        p.name.toLowerCase().includes(searchLower) ||
        p.category.toLowerCase().includes(searchLower) ||
        p.partId.toLowerCase().includes(searchLower)
    );

    leftPanel.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:10px;">
            <h3 style="font-size:16px; font-weight:800; color:var(--blue-dark);">Katalog Sparepart Retail</h3>
            <span class="status-pill paid">${filteredParts.length} Produk</span>
        </div>
        <p style="font-size:12px; color:var(--text-muted); margin-bottom:12px;">
            Harga khusus pembelian bawa pulang (<strong>tanpa biaya jasa pasang</strong>).
        </p>

        <div style="margin-bottom:12px;">
            <input type="text" id="searchRetailPartInput" value="${rawSearch}" placeholder="Cari nama sparepart / kategori (oli, rem, busi)..." oninput="renderRetailSparepartMode()">
        </div>

        <div style="display:flex; flex-direction:column; gap:8px; max-height:470px; overflow-y:auto; padding-right:2px;">
            ${filteredParts.map(p => {
                const inCart = retailCart.find(c => c.partId === p.partId);
                return `
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; border:1px solid #dbe3f0; border-radius:12px; padding:11px 12px; background:#ffffff;">
                        <div>
                            <div style="display:flex; align-items:center; gap:6px; margin-bottom:2px;">
                                <span style="font-size:10.5px; font-weight:800; color:var(--blue-accent); background:var(--blue-soft); padding:2px 7px; border-radius:5px;">${p.category}</span>
                                <small style="color:var(--text-muted);">Stok: ${p.stock}</small>
                            </div>
                            <strong style="display:block; font-size:13.5px; color:var(--blue-dark);">${p.name}</strong>
                            <strong style="font-size:13px; color:var(--blue-primary);">${formatRupiah(p.partPrice)}</strong>
                        </div>
                        <button type="button" class="btn-primary" style="padding:8px 12px; font-size:12px; flex-shrink:0;" onclick="addPartToRetailCart('${p.partId}')">
                            ${inCart ? `+ Tambah (${inCart.qty})` : '+ Pilih'}
                        </button>
                    </div>
                `;
            }).join('')}
        </div>
    `;

    const retailSearchEl = document.getElementById('searchRetailPartInput');
    if (retailSearchEl && rawSearch) {
        retailSearchEl.focus();
        retailSearchEl.setSelectionRange(rawSearch.length, rawSearch.length);
    }

    const retailSubtotal = retailCart.reduce((acc, item) => acc + (Number(item.partPrice) * Number(item.qty)), 0);
    const isCash = selectedPaymentMethod === 'Tunai (Cash)';

    detailEl.innerHTML = `
        <div class="card-box">
            <div style="display:flex; justify-content:space-between; align-items:center; padding-bottom:12px; border-bottom:1px solid #e2e8f0; margin-bottom:14px;">
                <div>
                    <h2 style="font-size:18px; font-weight:800; color:var(--blue-dark);">Keranjang Pembelian Sparepart</h2>
                    <small style="color:var(--text-muted);">Transaksi Walk-In Retail (Tanpa Pengerjaan Bengkel)</small>
                </div>
                <span class="status-pill paid">Beli Part Saja</span>
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-bottom:14px;">
                <div class="field-group">
                    <label>Nama Pembeli *</label>
                    <input type="text" id="retailCustName" value="${savedCustName}" placeholder="Contoh: Rian Saputra">
                </div>
                <div class="field-group">
                    <label>No. HP / WhatsApp (Opsional)</label>
                    <input type="text" id="retailCustPhone" value="${savedCustPhone}" placeholder="Contoh: 08123456789">
                </div>
            </div>

            <div style="margin-bottom:16px;">
                <strong style="display:block; font-size:12.5px; color:var(--blue-dark); margin-bottom:8px;">
                    Daftar Sparepart Dibeli (${retailCart.length} Jenis):
                </strong>
                ${retailCart.length === 0
                    ? `<div style="text-align:center; padding:24px 14px; border:1.5px dashed #cbd5e1; border-radius:12px; font-size:13px; color:var(--text-muted);">
                            Belum ada sparepart dipilih. Klik <strong>+ Pilih</strong> pada daftar katalog di sebelah kiri.
                       </div>`
                    : retailCart.map(item => `
                        <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; background:#f8fafd; border:1px solid #e2e8f0; border-radius:10px; padding:9px 12px; margin-bottom:7px;">
                            <div>
                                <strong style="display:block; font-size:13px; color:var(--blue-dark);">${item.name}</strong>
                                <small style="color:var(--text-muted);">${formatRupiah(item.partPrice)} / pcs</small>
                            </div>
                            <div style="display:flex; align-items:center; gap:10px;">
                                <div style="display:inline-flex; align-items:center; gap:7px; background:#ffffff; border:1px solid #cbd5e1; border-radius:8px; padding:3px 7px;">
                                    <button type="button" onclick="updateRetailPartQty('${item.partId}', -1)" style="border:none; background:none; font-weight:800; cursor:pointer; color:var(--blue-primary);">-</button>
                                    <span style="font-size:12.5px; font-weight:800;">${item.qty}</span>
                                    <button type="button" onclick="updateRetailPartQty('${item.partId}', 1)" style="border:none; background:none; font-weight:800; cursor:pointer; color:var(--blue-primary);">+</button>
                                </div>
                                <strong style="font-size:13px; color:var(--blue-primary); min-width:88px; text-align:right;">
                                    ${formatRupiah(item.partPrice * item.qty)}
                                </strong>
                            </div>
                        </div>
                    `).join('')
                }
            </div>

            ${retailCart.length > 0 ? buildPaymentBoxHtml(retailSubtotal, `processRetailSparepartPayment(${retailSubtotal})`, isCash) : ''}
        </div>
    `;
}

function buildPaymentBoxHtml(subtotal, onConfirmFnCall, isCash) {
    return `
        <div style="background:var(--blue-soft); border:1px solid #bfdbfe; border-radius:12px; padding:14px; margin-bottom:16px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                <span style="font-size:13px; font-weight:700;">Subtotal Tagihan</span>
                <strong>${formatRupiah(subtotal)}</strong>
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:10px;">
                <span style="font-size:13px; font-weight:700;">Potongan / Voucher (Rp)</span>
                <input type="number" id="posDiscountInput" value="0" min="0" max="${subtotal}" style="width:150px; padding:6px 10px; text-align:right;" oninput="recalcPosCheckout(${subtotal})">
            </div>
            <div style="display:flex; justify-content:space-between; align-items:center; padding-top:10px; border-top:1px dashed #93c5fd; font-size:17px; color:var(--blue-primary);">
                <strong>Total Akhir Dibayar</strong>
                <strong id="posGrandTotalDisplay">${formatRupiah(subtotal)}</strong>
            </div>
        </div>

        <div>
            <label style="display:block; font-size:12.5px; font-weight:800; color:var(--blue-dark);">Pilih Metode Pembayaran:</label>
            <div class="pay-method-grid">
                <button type="button" class="pay-method-btn ${selectedPaymentMethod === 'Tunai (Cash)' ? 'active' : ''}" onclick="selectPosPaymentMethod('Tunai (Cash)')">
                    Tunai (Cash)
                </button>
                <button type="button" class="pay-method-btn ${selectedPaymentMethod === 'QRIS / Transfer Online' ? 'active' : ''}" onclick="selectPosPaymentMethod('QRIS / Transfer Online')">
                    QRIS / Transfer Online
                </button>
                <button type="button" class="pay-method-btn ${selectedPaymentMethod === 'Kartu Debit / Kredit EDC' ? 'active' : ''}" onclick="selectPosPaymentMethod('Kartu Debit / Kredit EDC')">
                    Debit / Kredit EDC
                </button>
            </div>

            ${isCash ? `
                <div style="display:grid; grid-template-columns:1fr 1fr; gap:12px; background:#f8fafd; border:1px solid #e2e8f0; border-radius:12px; padding:12px; margin-bottom:14px;">
                    <div class="field-group">
                        <label>Uang Tunai Diterima (Rp)</label>
                        <input type="number" id="posCashReceivedInput" value="${subtotal}" min="0" oninput="recalcPosCheckout(${subtotal})">
                    </div>
                    <div class="field-group">
                        <label>Kembalian Pelanggan</label>
                        <input type="text" id="posChangeDisplay" value="Rp 0" readonly style="background:#eef4ff; font-weight:800; color:var(--blue-primary);">
                    </div>
                </div>
            ` : `
                <div style="background:#f0fdfa; border:1px solid #99f6e4; border-radius:10px; padding:10px 12px; font-size:12.5px; color:#0f766e; margin-bottom:14px;">
                    Pembayaran <strong>${selectedPaymentMethod}</strong> otomatis tercatat ke saldo pemasukan non-tunai / online cabang.
                </div>
            `}

            <button type="button" class="btn-primary" style="width:100%; padding:12px; font-size:14.5px;" onclick="${onConfirmFnCall}">
                &#10003; Konfirmasi Pembayaran &amp; Cetak Struk
            </button>
        </div>
    `;
}

function recalcPosCheckout(subtotal) {
    const discount = Math.max(0, Math.min(subtotal, Number(document.getElementById('posDiscountInput')?.value || 0)));
    const grandTotal = subtotal - discount;
    const totalEl = document.getElementById('posGrandTotalDisplay');
    if (totalEl) totalEl.textContent = formatRupiah(grandTotal);

    const cashInput = document.getElementById('posCashReceivedInput');
    const changeEl = document.getElementById('posChangeDisplay');
    if (cashInput && changeEl) {
        const cash = Number(cashInput.value || 0);
        const change = Math.max(0, cash - grandTotal);
        changeEl.value = formatRupiah(change);
    }
}

function processServicePosPayment(trxId, subtotal) {
    const discount = Math.max(0, Math.min(subtotal, Number(document.getElementById('posDiscountInput')?.value || 0)));
    const grandTotal = subtotal - discount;

    let cashReceived = grandTotal;
    let changeAmount = 0;

    if (selectedPaymentMethod === 'Tunai (Cash)') {
        cashReceived = Number(document.getElementById('posCashReceivedInput')?.value || 0);
        if (cashReceived < grandTotal) {
            alert('Nominal uang tunai yang diterima kurang dari total tagihan.');
            return;
        }
        changeAmount = cashReceived - grandTotal;
    }

    const history = ensurePosBillsData();
    const hIdx = history.findIndex(h => h.trxId === trxId);
    if (hIdx === -1) return;
    const bill = history[hIdx];
    bill.paymentStatus = 'Lunas';
    localStorage.setItem('drivepro_completed_history', JSON.stringify(history));

    saveAndShowReceipt({
        trxId: bill.trxId,
        bookingId: bill.bookingId,
        customerName: bill.customerName,
        customerPhone: bill.customerPhone,
        car: bill.car,
        staffAdvisor: bill.staffAdvisor,
        subtotal,
        discount,
        grandTotal,
        cashReceived,
        changeAmount,
        servicesList: bill.servicesList || [],
        sparepartsList: bill.sparepartsList || []
    });

    renderPosCashierWorkspace();
}

function processRetailSparepartPayment(subtotal) {
    if (retailCart.length === 0) return;

    const custName = (document.getElementById('retailCustName')?.value || '').trim() || 'Pelanggan Walk-In';
    const custPhone = (document.getElementById('retailCustPhone')?.value || '').trim() || '-';

    const discount = Math.max(0, Math.min(subtotal, Number(document.getElementById('posDiscountInput')?.value || 0)));
    const grandTotal = subtotal - discount;

    let cashReceived = grandTotal;
    let changeAmount = 0;

    if (selectedPaymentMethod === 'Tunai (Cash)') {
        cashReceived = Number(document.getElementById('posCashReceivedInput')?.value || 0);
        if (cashReceived < grandTotal) {
            alert('Nominal uang tunai yang diterima kurang dari total tagihan.');
            return;
        }
        changeAmount = cashReceived - grandTotal;
    }

    const now = new Date();
    const dateSlug = now.toISOString().slice(0, 10).replace(/-/g, '');
    const randNum = String(Math.floor(100 + Math.random() * 899));

    saveAndShowReceipt({
        trxId: `PRT-${dateSlug}-${randNum}`,
        bookingId: 'RETAIL-SPAREPART',
        customerName: custName,
        customerPhone: custPhone,
        car: 'Pembelian Sparepart Saja (Tanpa Servis)',
        staffAdvisor: '-',
        subtotal,
        discount,
        grandTotal,
        cashReceived,
        changeAmount,
        servicesList: [],
        sparepartsList: retailCart.map(c => ({
            name: c.name,
            partPrice: c.partPrice,
            installFee: 0,
            qty: c.qty
        }))
    });

    retailCart = [];
    renderPosCashierWorkspace();
}

function saveAndShowReceipt(payload) {
    const paidList = ensurePosPaidTransactions();
    const now = new Date();
    const paidTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')} WIB`;
    const receiptId = `POS-${now.toISOString().slice(0, 10).replace(/-/g, '')}-${String(paidList.length + 1).padStart(3, '0')}`;

    const newPaidRecord = {
        posReceiptId: receiptId,
        trxId: payload.trxId,
        bookingId: payload.bookingId,
        branch: activeCashier.branchKey,
        branchName: activeCashier.branchName,
        date: now.toISOString().slice(0, 10),
        paidAt: paidTime,
        customerName: payload.customerName,
        customerPhone: payload.customerPhone,
        car: payload.car,
        staffAdvisor: payload.staffAdvisor,
        cashierName: activeCashier.name,
        paymentMethod: selectedPaymentMethod,
        subtotal: payload.subtotal,
        discount: payload.discount,
        grandTotal: payload.grandTotal,
        cashReceived: payload.cashReceived,
        changeAmount: payload.changeAmount,
        servicesList: payload.servicesList,
        sparepartsList: payload.sparepartsList
    };

    paidList.unshift(newPaidRecord);
    localStorage.setItem('drivepro_pos_transactions', JSON.stringify(paidList));

    document.getElementById('receiptMetaText').textContent = `${receiptId} • ${paidTime} • Kasir: ${activeCashier.name}`;
    document.getElementById('receiptBodyContent').innerHTML = `
        <div><strong>Kode Transaksi:</strong> ${payload.trxId} (${payload.bookingId})</div>
        <div><strong>Pembeli:</strong> ${payload.customerName} — ${payload.car}</div>
        <div><strong>Metode Bayar:</strong> ${selectedPaymentMethod}</div>
        <hr style="border:none; border-top:1px dashed #cbd5e1; margin:4px 0;">
        <div style="display:flex; justify-content:space-between;"><span>Subtotal</span><strong>${formatRupiah(payload.subtotal)}</strong></div>
        <div style="display:flex; justify-content:space-between;"><span>Diskon</span><strong>- ${formatRupiah(payload.discount)}</strong></div>
        <div style="display:flex; justify-content:space-between; font-size:15px; color:var(--blue-primary);"><strong>Total Bayar</strong><strong>${formatRupiah(payload.grandTotal)}</strong></div>
        ${selectedPaymentMethod === 'Tunai (Cash)' ? `
            <div style="display:flex; justify-content:space-between;"><span>Tunai Diterima</span><strong>${formatRupiah(payload.cashReceived)}</strong></div>
            <div style="display:flex; justify-content:space-between; color:#15803d;"><strong>Kembalian</strong><strong>${formatRupiah(payload.changeAmount)}</strong></div>
        ` : ''}
    `;
    document.getElementById('receiptModal').style.display = 'flex';
}