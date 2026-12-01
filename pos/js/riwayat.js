// pos/js/riwayat.js
let currentPosCashier = null;

document.addEventListener('DOMContentLoaded', () => {
    currentPosCashier = getLoggedCashier();
    document.getElementById('navBranchLabel').textContent = currentPosCashier.branchName.toUpperCase();

    const cashierSel = document.getElementById('filterPosCashier');
    const branchCashiers = CASHIER_ACCOUNTS.filter(c => c.branchKey === currentPosCashier.branchKey);
    cashierSel.innerHTML = `<option value="ALL">Semua Kasir Cabang</option>` + branchCashiers.map(c =>
        `<option value="${c.name}">${c.name}</option>`
    ).join('');

    applyPosHistoryFilter();
});

function resetPosHistoryFilter() {
    document.getElementById('filterPosDate').value = '';
    document.getElementById('filterPosCashier').value = 'ALL';
    document.getElementById('filterPosCode').value = '';
    applyPosHistoryFilter();
}

function applyPosHistoryFilter() {
    const filterDate = document.getElementById('filterPosDate').value;
    const filterCashier = document.getElementById('filterPosCashier').value;
    const filterCode = document.getElementById('filterPosCode').value.trim().toLowerCase();

    const allPaid = ensurePosPaidTransactions().filter(
        t => (t.branch || 'bandung').toLowerCase() === currentPosCashier.branchKey
    );

    const filtered = allPaid.filter(item => {
        const matchDate = !filterDate || item.date === filterDate;
        const matchCashier = filterCashier === 'ALL' || (item.cashierName || '').toLowerCase() === filterCashier.toLowerCase();
        const matchCode = !filterCode ||
            (item.trxId || '').toLowerCase().includes(filterCode) ||
            (item.bookingId || '').toLowerCase().includes(filterCode) ||
            (item.posReceiptId || '').toLowerCase().includes(filterCode) ||
            (item.customerName || '').toLowerCase().includes(filterCode) ||
            (item.car || '').toLowerCase().includes(filterCode);

        return matchDate && matchCashier && matchCode;
    });

    const tbody = document.getElementById('posHistoryTableBody');
    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="padding:36px 16px; text-align:center; color:var(--text-muted);">
                    Tidak ada transaksi pembayaran yang sesuai dengan filter.
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filtered.map(t => {
        const isOnline = t.paymentMethod !== 'Tunai (Cash)';
        return `
            <tr style="border-bottom:1px solid #e2e8f0;">
                <td style="padding:14px 16px;">
                    <strong style="display:block; color:var(--blue-primary);">${t.trxId}</strong>
                    <small style="color:var(--text-muted);">Struk: ${t.posReceiptId} • ${t.bookingId}</small>
                </td>
                <td style="padding:14px 16px;">
                    <strong style="display:block;">${t.date}</strong>
                    <small style="color:var(--text-muted);">${t.paidAt}</small>
                </td>
                <td style="padding:14px 16px;">
                    <strong style="display:block; color:var(--blue-dark);">${t.customerName}</strong>
                    <small style="color:var(--text-muted);">${t.car}</small>
                </td>
                <td style="padding:14px 16px;">
                    <strong>${t.cashierName}</strong>
                </td>
                <td style="padding:14px 16px;">
                    <span class="status-pill ${isOnline ? 'paid' : 'unpaid'}">${t.paymentMethod}</span>
                </td>
                <td style="padding:14px 16px; text-align:right;">
                    <strong style="font-size:14px; color:var(--blue-primary);">${formatRupiah(t.grandTotal)}</strong>
                </td>
            </tr>
        `;
    }).join('');
}