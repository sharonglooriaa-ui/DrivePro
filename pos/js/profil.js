// pos/js/profil.js
let profileCashier = null;

document.addEventListener('DOMContentLoaded', () => {
    profileCashier = getLoggedCashier();
    document.getElementById('navBranchLabel').textContent = profileCashier.branchName.toUpperCase();

    renderCashierProfileAndDrawer();
});

function renderCashierProfileAndDrawer() {
    document.getElementById('profileCashierName').textContent = profileCashier.name;
    document.getElementById('profileCashierRole').textContent = profileCashier.role;
    document.getElementById('profileCashierId').textContent = profileCashier.cashierId;
    document.getElementById('profileCashierBranch').textContent = profileCashier.branchName;
    document.getElementById('profileCashierShift').textContent = profileCashier.shift;
    document.getElementById('profileCashierEmail').textContent = profileCashier.email;

    const openingCash = Number(profileCashier.openingCash || 0);
    document.getElementById('editOpeningCashInput').value = openingCash;

    const branchPaidTrx = ensurePosPaidTransactions().filter(
        t => (t.branch || 'bandung').toLowerCase() === profileCashier.branchKey
    );

    const cashTransactions = branchPaidTrx.filter(t => t.paymentMethod === 'Tunai (Cash)');
    const onlineTransactions = branchPaidTrx.filter(t => t.paymentMethod !== 'Tunai (Cash)');

    const totalCashIn = cashTransactions.reduce((acc, t) => acc + Number(t.grandTotal || 0), 0);
    const totalOnlineIn = onlineTransactions.reduce((acc, t) => acc + Number(t.grandTotal || 0), 0);
    const currentDrawerCash = openingCash + totalCashIn;
    const grandTotalBalance = currentDrawerCash + totalOnlineIn;

    document.getElementById('kpiOpeningCash').textContent = formatRupiah(openingCash);
    document.getElementById('kpiCurrentDrawerCash').textContent = formatRupiah(currentDrawerCash);
    document.getElementById('kpiCashInDelta').textContent = `+ ${formatRupiah(totalCashIn)} dari ${cashTransactions.length} transaksi tunai`;
    document.getElementById('kpiOnlineIncome').textContent = formatRupiah(totalOnlineIn);
    document.getElementById('kpiOnlineCount').textContent = `${onlineTransactions.length} transaksi QRIS / Transfer / EDC`;
    document.getElementById('kpiGrandBalance').textContent = formatRupiah(grandTotalBalance);
}

function updateOpeningCashAmount() {
    const newOpening = Math.max(0, Number(document.getElementById('editOpeningCashInput').value || 0));
    profileCashier.openingCash = newOpening;
    localStorage.setItem('drivepro_logged_cashier', JSON.stringify(profileCashier));
    renderCashierProfileAndDrawer();
    alert('Nominal uang laci awal berhasil diperbarui.');
}