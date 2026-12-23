// معرض الأعمال
// روابط الصور
const images = [
    "https://d.top4top.io/p_35102vpmz5.jpg",
    "https://c.top4top.io/p_35101zaq34.jpg",
    "https://a.top4top.io/p_3510o0rby2.jpg",
    "https://b.top4top.io/p_3510vfvbx3.jpg",
    "https://k.top4top.io/p_3510y44480.jpg",
    "https://l.top4top.io/p_351063gw21.jpg"
];

let index = 0;
const imgElement = document.getElementById("galleryImage");

// تغيير الصورة كل 3 ثواني
setInterval(() => {
    index = (index + 1) % images.length;
    imgElement.src = images[index];
}, 3000);

// Sticky header color on scroll
window.addEventListener('scroll', function() {
    document.querySelector('header').classList.toggle('scrolled', window.scrollY > 40);
});
// Mobile Menu Toggle
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const mainNav = document.getElementById('mainNav');
mobileMenuBtn.addEventListener('click', () => {
    mainNav.classList.toggle('active');
    mobileMenuBtn.innerHTML = mainNav.classList.contains('active') ? 
        '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>';
});
// Smooth Scrolling for Anchor Links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        if (this.getAttribute('href') === '#') return;
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            window.scrollTo({
                top: target.offsetTop - 70,
                behavior: 'smooth'
            });
            // Close mobile menu if open
            if (mainNav.classList.contains('active')) {
                mainNav.classList.remove('active');
                mobileMenuBtn.innerHTML = '<i class="fas fa-bars"></i>';
            }
            // Highlight active menu
            document.querySelectorAll('nav ul li').forEach(li => li.classList.remove('active'));
            this.parentElement.classList.add('active');
        }
    });
});
// Toast Notification
function showToast(msg) {
    var toast = document.getElementById('toast');
    toast.innerText = msg;
    toast.style.display = 'block';
    setTimeout(()=>{ toast.style.display = 'none'; }, 3200);
}

// ===== التواريخ المحجوزة (Google Sheet) =====
const SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbz_RS_j5LY6sNPedlmHVf-ga5vdRECloGIRSOUYkv_6kviLgh67vfGCiYf7FBb6djoOpw/exec';
let bookedDates = [];
const dateInput = document.getElementById('date');

// منع اختيار تواريخ قديمة
dateInput.min = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

function checkDate() {
    if (bookedDates.includes(dateInput.value)) {
        dateInput.setCustomValidity('هذا التاريخ محجوز');
        showToast('هذا التاريخ محجوز، اختر تاريخاً آخر.');
    } else {
        dateInput.setCustomValidity('');
    }
}
dateInput.addEventListener('change', checkDate);

if (SCRIPT_URL.startsWith('https://')) {
    fetch(SCRIPT_URL)
        .then(r => r.json())
        .then(d => { bookedDates = d.dates || []; checkDate(); })
        .catch(() => {});
}

// Booking Form Submission
const bookingForm = document.getElementById('bookingForm');
bookingForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const city = document.getElementById('city').value;
    const date = document.getElementById('date').value;
    const event = document.getElementById('event').value;
    const details = document.getElementById('details').value.trim();
    const saveInfo = document.getElementById('saveInfo').checked;
    // Validate phone
    const phoneRegex = /^(05\d{8}|5\d{8})$/;
    if(!phoneRegex.test(phone)) {
        showToast("يرجى إدخال رقم جوال صحيح.");
        return;
    }
    // Block already-booked dates
    if (bookedDates.includes(date)) {
        showToast("هذا التاريخ محجوز، اختر تاريخاً آخر.");
        return;
    }
    // Format date for display
    const formattedDate = new Date(date + 'T00:00:00').toLocaleDateString('ar-SA');
    // Create WhatsApp message
    let message = `السلام عليكم... 
أنا ${name}
أود حجز موعد تصوير في يوم (${formattedDate}) 
نوع المناسبة: (${event}) 
المدينة: (${city}) 
رقم الجوال: ${phone}`;
    if(details) message += `\n\nتفاصيل إضافية: ${details}`;
    // Encode message for WhatsApp URL
    const encodedMessage = encodeURIComponent(message);
    // Open WhatsApp with pre-filled message
    window.open(`https://wa.me/966500850989?text=${encodedMessage}`, '_blank');
    // Save booking request to Google Sheet
    if (SCRIPT_URL.startsWith('https://')) {
        fetch(SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors',
            body: new URLSearchParams({ name, phone, city, date, event, details })
        }).catch(() => {});
    }
    // Save user info if requested
    if (saveInfo) {
        localStorage.setItem('userInfo', JSON.stringify({
            name: name,
            phone: phone,
            city: city
        }));
    }
    // Reset form
    bookingForm.reset();
    showToast('تم إرسال طلب الحجز بنجاح، سنتواصل معك عبر واتساب لتأكيد الحجز.');
});
// Complaint Form Submission
const complaintForm = document.getElementById('complaintForm');
complaintForm.addEventListener('submit', function(e) {
    e.preventDefault();
    const name = document.getElementById('complaintName').value.trim();
    const phone = document.getElementById('complaintPhone').value.trim();
    const message = document.getElementById('complaintMessage').value.trim();
    const phoneRegex = /^(05\d{8}|5\d{8})$/;
    if(!phoneRegex.test(phone)) {
        showToast("يرجى إدخال رقم جوال صحيح.");
        return;
    }
    const complaintMessage = `شكوى/اقتراح من ${name} (${phone}): ${message}`;
    const encodedComplaint = encodeURIComponent(complaintMessage);
    window.open(`https://wa.me/966500850989?text=${encodedComplaint}`, '_blank');
    complaintForm.reset();
    showToast('تم إرسال الشكوى بنجاح، سنتواصل معك عبر واتساب إذا لزم الأمر.');
});
// Load saved user info if available
window.addEventListener('DOMContentLoaded', () => {
    const savedInfo = localStorage.getItem('userInfo');
    if (savedInfo) {
        const userInfo = JSON.parse(savedInfo);
        document.getElementById('name').value = userInfo.name || '';
        document.getElementById('phone').value = userInfo.phone || '';
        document.getElementById('city').value = userInfo.city || '';
        document.getElementById('saveInfo').checked = true;
    }
});
// FAQ Accordion
document.querySelectorAll('.faq-question').forEach(q => {
    q.addEventListener('click', function() {
        const item = this.parentElement;
        document.querySelectorAll('.faq-item').forEach(i => { if(i!==item) i.classList.remove('open'); });
        item.classList.toggle('open');
    });
});
// Language Switcher (Demo only - Not functional)
document.getElementById('langBtn').addEventListener('click', function() {
    showToast("English version coming soon...");
});
