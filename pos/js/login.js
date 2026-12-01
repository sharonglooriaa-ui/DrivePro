// pos/js/login.js
document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('posLoginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('cashierEmail').value.trim().toLowerCase();
        const pass = document.getElementById('cashierPassword').value.trim();

        const found = CASHIER_ACCOUNTS.find(c => c.email.toLowerCase() === email && c.password === pass);
        if (!found) {
            alert('Email atau kata sandi kasir tidak sesuai.');
            return;
        }

        localStorage.setItem('drivepro_logged_cashier', JSON.stringify(found));
        window.location.href = 'kasir.html';
    });
});

function fillCashierDemo(idx) {
    const acc = CASHIER_ACCOUNTS[Number(idx)];
    if (!acc) return;
    document.getElementById('cashierEmail').value = acc.email;
    document.getElementById('cashierPassword').value = acc.password;
}