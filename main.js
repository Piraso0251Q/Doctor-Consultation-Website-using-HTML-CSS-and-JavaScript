
// Niramoi Clinic Website JavaScript

// DOM Elements
document.addEventListener('DOMContentLoaded', function() {
    // Mobile menu toggle
    const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
    const navMenu = document.querySelector('.nav-menu');
    
    if (mobileMenuBtn && navMenu) {
        mobileMenuBtn.addEventListener('click', function() {
            navMenu.classList.toggle('active');
            mobileMenuBtn.classList.toggle('active');
        });
    }
    
    // Appointment System
    initAppointmentSystem();
    
    // Form Validation
    initFormValidation();
});

// Appointment System
function initAppointmentSystem() {
    // DOM Elements
    const calendarDays = document.querySelectorAll('.calendar-day');
    const timeSlots = document.querySelectorAll('.time-slot');
    const appointmentForm = document.getElementById('appointment-form');
    const appointmentsList = document.getElementById('appointments-list');
    const manageAppointmentsBtn = document.getElementById('manage-appointments-btn');
    const appointmentsSection = document.getElementById('appointments-section');
    const bookingSection = document.getElementById('booking-section');
    const backToBookingBtn = document.getElementById('back-to-booking-btn');
    
    // Local Storage Keys
    const APPOINTMENTS_KEY = 'niramoi_appointments';
    const AVAILABLE_SLOTS_KEY = 'niramoi_available_slots';
    
    // Initialize available slots if not exists
    if (!localStorage.getItem(AVAILABLE_SLOTS_KEY)) {
        initializeAvailableSlots();
    }
    
    // Event Listeners
    if (calendarDays) {
        calendarDays.forEach(day => {
            day.addEventListener('click', function() {
                if (!this.classList.contains('disabled')) {
                    // Remove active class from all days
                    calendarDays.forEach(d => d.classList.remove('active'));
                    // Add active class to clicked day
                    this.classList.add('active');
                    // Update available time slots
                    updateTimeSlots(this.dataset.date);
                }
            });
        });
    }
    
    if (timeSlots) {
        timeSlots.forEach(slot => {
            slot.addEventListener('click', function() {
                if (!this.classList.contains('booked')) {
                    // Remove active class from all slots
                    timeSlots.forEach(s => s.classList.remove('active'));
                    // Add active class to clicked slot
                    this.classList.add('active');
                    // Update form with selected date and time
                    document.getElementById('appointment-date').value = document.querySelector('.calendar-day.active').dataset.date;
                    document.getElementById('appointment-time').value = this.dataset.time;
                }
            });
        });
    }
    
    if (appointmentForm) {
        appointmentForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form data
            const name = document.getElementById('name').value;
            const email = document.getElementById('email').value;
            const phone = document.getElementById('phone').value;
            const date = document.getElementById('appointment-date').value;
            const time = document.getElementById('appointment-time').value;
            const service = document.getElementById('service').value;
            const notes = document.getElementById('notes').value;
            
            // Validate form
            if (!name || !email || !phone || !date || !time || !service) {
                showMessage('Please fill in all required fields', 'error');
                return;
            }
            
            // Create appointment object
            const appointment = {
                id: generateId(),
                name,
                email,
                phone,
                date,
                time,
                service,
                notes,
                createdAt: new Date().toISOString()
            };
            
            // Save appointment
            saveAppointment(appointment);
            
            // Update available slots
            markSlotAsBooked(date, time);
            
            // Reset form
            appointmentForm.reset();
            
            // Show success message
            showMessage('Appointment booked successfully!', 'success');
            
            // Update UI
            updateAppointmentsList();
        });
    }
    
    if (manageAppointmentsBtn) {
        manageAppointmentsBtn.addEventListener('click', function() {
            bookingSection.classList.add('d-none');
            appointmentsSection.classList.remove('d-none');
            updateAppointmentsList();
        });
    }
    
    if (backToBookingBtn) {
        backToBookingBtn.addEventListener('click', function() {
            appointmentsSection.classList.add('d-none');
            bookingSection.classList.remove('d-none');
        });
    }
    
    // Initialize calendar
    initCalendar();
    
    // Functions
    function initCalendar() {
        const calendarContainer = document.querySelector('.calendar-days');
        if (!calendarContainer) return;
        
        // Clear calendar
        calendarContainer.innerHTML = '';
        
        // Get current date
        const today = new Date();
        const currentMonth = today.getMonth();
        const currentYear = today.getFullYear();
        
        // Update calendar header
        document.querySelector('.calendar-title').textContent = `${getMonthName(currentMonth)} ${currentYear}`;
        
        // Get first day of month
        const firstDay = new Date(currentYear, currentMonth, 1).getDay();
        
        // Get number of days in month
        const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
        
        // Create calendar days
        for (let i = 0; i < firstDay; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.classList.add('calendar-day', 'disabled');
            calendarContainer.appendChild(emptyDay);
        }
        
        for (let i = 1; i <= daysInMonth; i++) {
            const day = document.createElement('div');
            day.classList.add('calendar-day');
            day.textContent = i;
            
            // Format date as YYYY-MM-DD
            const date = `${currentYear}-${(currentMonth + 1).toString().padStart(2, '0')}-${i.toString().padStart(2, '0')}`;
            day.dataset.date = date;
            
            // Disable past dates
            const currentDate = new Date(currentYear, currentMonth, i);
            if (currentDate < today) {
                day.classList.add('disabled');
            }
            
            // Add event listener
            day.addEventListener('click', function() {
                if (!this.classList.contains('disabled')) {
                    // Remove active class from all days
                    document.querySelectorAll('.calendar-day').forEach(d => d.classList.remove('active'));
                    // Add active class to clicked day
                    this.classList.add('active');
                    // Update available time slots
                    updateTimeSlots(date);
                }
            });
            
            calendarContainer.appendChild(day);
        }
    }
    
    function updateTimeSlots(date) {
        const timeSlotsContainer = document.querySelector('.time-slots');
        if (!timeSlotsContainer) return;
        
        // Clear time slots
        timeSlotsContainer.innerHTML = '';
        
        // Get available slots for the selected date
        const availableSlots = getAvailableSlots();
        const dateSlots = availableSlots[date] || getDefaultTimeSlots();
        
        // Create time slots
        dateSlots.forEach(slot => {
            const timeSlot = document.createElement('div');
            timeSlot.classList.add('time-slot');
            if (slot.booked) {
                timeSlot.classList.add('booked');
            }
            timeSlot.textContent = slot.time;
            timeSlot.dataset.time = slot.time;
            
            // Add event listener
            timeSlot.addEventListener('click', function() {
                if (!this.classList.contains('booked')) {
                    // Remove active class from all slots
                    document.querySelectorAll('.time-slot').forEach(s => s.classList.remove('active'));
                    // Add active class to clicked slot
                    this.classList.add('active');
                    // Update form with selected date and time
                    document.getElementById('appointment-date').value = date;
                    document.getElementById('appointment-time').value = slot.time;
                }
            });
            
            timeSlotsContainer.appendChild(timeSlot);
        });
    }
    
    function getDefaultTimeSlots() {
        // Default time slots (9 AM to 5 PM, hourly)
        return [
            { time: '09:00 AM', booked: false },
            { time: '10:00 AM', booked: false },
            { time: '11:00 AM', booked: false },
            { time: '12:00 PM', booked: false },
            { time: '01:00 PM', booked: false },
            { time: '02:00 PM', booked: false },
            { time: '03:00 PM', booked: false },
            { time: '04:00 PM', booked: false },
            { time: '05:00 PM', booked: false }
        ];
    }
    
    function initializeAvailableSlots() {
        // Initialize available slots for the next 30 days
        const availableSlots = {};
        const today = new Date();
        
        for (let i = 0; i < 30; i++) {
            const date = new Date(today);
            date.setDate(today.getDate() + i);
            
            // Format date as YYYY-MM-DD
            const dateStr = formatDate(date);
            
            // Skip weekends (Saturday and Sunday)
            if (date.getDay() === 0 || date.getDay() === 6) {
                availableSlots[dateStr] = [];
                continue;
            }
            
            availableSlots[dateStr] = getDefaultTimeSlots();
        }
        
        // Save to local storage
        localStorage.setItem(AVAILABLE_SLOTS_KEY, JSON.stringify(availableSlots));
    }
    
    function getAvailableSlots() {
        // Get available slots from local storage
        const slots = localStorage.getItem(AVAILABLE_SLOTS_KEY);
        return slots ? JSON.parse(slots) : {};
    }
    
    function markSlotAsBooked(date, time) {
        // Mark slot as booked
        const availableSlots = getAvailableSlots();
        
        if (availableSlots[date]) {
            availableSlots[date] = availableSlots[date].map(slot => {
                if (slot.time === time) {
                    return { ...slot, booked: true };
                }
                return slot;
            });
            
            // Save to local storage
            localStorage.setItem(AVAILABLE_SLOTS_KEY, JSON.stringify(availableSlots));
        }
    }
    
    function saveAppointment(appointment) {
        // Get existing appointments
        const appointments = getAppointments();
        
        // Add new appointment
        appointments.push(appointment);
        
        // Save to local storage
        localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(appointments));
    }
    
    function getAppointments() {
        // Get appointments from local storage
        const appointments = localStorage.getItem(APPOINTMENTS_KEY);
        return appointments ? JSON.parse(appointments) : [];
    }
    
    function deleteAppointment(id) {
        // Get existing appointments
        let appointments = getAppointments();
        
        // Find appointment to delete
        const appointmentToDelete = appointments.find(app => app.id === id);
        
        if (appointmentToDelete) {
            // Free up the time slot
            freeUpTimeSlot(appointmentToDelete.date, appointmentToDelete.time);
            
            // Remove appointment
            appointments = appointments.filter(app => app.id !== id);
            
            // Save to local storage
            localStorage.setItem(APPOINTMENTS_KEY, JSON.stringify(appointments));
            
            // Update UI
            updateAppointmentsList();
            
            // Show success message
            showMessage('Appointment cancelled successfully!', 'success');
        }
    }
    
    function freeUpTimeSlot(date, time) {
        // Mark slot as available
        const availableSlots = getAvailableSlots();
        
        if (availableSlots[date]) {
            availableSlots[date] = availableSlots[date].map(slot => {
                if (slot.time === time) {
                    return { ...slot, booked: false };
                }
                return slot;
            });
            
            // Save to local storage
            localStorage.setItem(AVAILABLE_SLOTS_KEY, JSON.stringify(availableSlots));
        }
    }
    
    function updateAppointmentsList() {
        if (!appointmentsList) return;
        
        // Clear appointments list
        appointmentsList.innerHTML = '';
        
        // Get appointments
        const appointments = getAppointments();
        
        if (appointments.length === 0) {
            appointmentsList.innerHTML = '<p>No appointments found.</p>';
            return;
        }
        
        // Sort appointments by date and time
        appointments.sort((a, b) => {
            const dateA = new Date(`${a.date} ${a.time}`);
            const dateB = new Date(`${b.date} ${b.time}`);
            return dateA - dateB;
        });
        
        // Create appointment items
        appointments.forEach(appointment => {
            const appointmentItem = document.createElement('div');
            appointmentItem.classList.add('appointment-item');
            
            appointmentItem.innerHTML = `
                <div class="appointment-info">
                    <h5>${appointment.service}</h5>
                    <p><strong>Date:</strong> ${formatDateForDisplay(appointment.date)} at ${appointment.time}</p>
                    <p><strong>Name:</strong> ${appointment.name}</p>
                </div>
                <div class="appointment-actions">
                    <button class="btn btn-sm btn-secondary view-btn" data-id="${appointment.id}">View</button>
                    <button class="btn btn-sm btn-accent cancel-btn" data-id="${appointment.id}">Cancel</button>
                </div>
            `;
            
            // Add event listeners
            const viewBtn = appointmentItem.querySelector('.view-btn');
            const cancelBtn = appointmentItem.querySelector('.cancel-btn');
            
            viewBtn.addEventListener('click', function() {
                const id = this.dataset.id;
                viewAppointment(id);
            });
            
            cancelBtn.addEventListener('click', function() {
                const id = this.dataset.id;
                if (confirm('Are you sure you want to cancel this appointment?')) {
                    deleteAppointment(id);
                }
            });
            
            appointmentsList.appendChild(appointmentItem);
        });
    }
    
    function viewAppointment(id) {
        // Get appointment
        const appointments = getAppointments();
        const appointment = appointments.find(app => app.id === id);
        
        if (appointment) {
            // Create modal
            const modal = document.createElement('div');
            modal.classList.add('modal');
            
            modal.innerHTML = `
                <div class="modal-content">
                    <span class="close">&times;</span>
                    <h3>Appointment Details</h3>
                    <div class="appointment-details">
                        <p><strong>Service:</strong> ${appointment.service}</p>
                        <p><strong>Date:</strong> ${formatDateForDisplay(appointment.date)}</p>
                        <p><strong>Time:</strong> ${appointment.time}</p>
                        <p><strong>Name:</strong> ${appointment.name}</p>
                        <p><strong>Email:</strong> ${appointment.email}</p>
                        <p><strong>Phone:</strong> ${appointment.phone}</p>
                        ${appointment.notes ? `<p><strong>Notes:</strong> ${appointment.notes}</p>` : ''}
                    </div>
                </div>
            `;
            
            // Add modal to body
            document.body.appendChild(modal);
            
            // Show modal
            setTimeout(() => {
                modal.classList.add('show');
            }, 10);
            
            // Close modal
            const close = modal.querySelector('.close');
            close.addEventListener('click', function() {
                modal.classList.remove('show');
                setTimeout(() => {
                    modal.remove();
                }, 300);
            });
        }
    }
    
    // Helper functions
    function generateId() {
        return Math.random().toString(36).substr(2, 9);
    }
    
    function formatDate(date) {
        const year = date.getFullYear();
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
    
    function formatDateForDisplay(dateStr) {
        const [year, month, day] = dateStr.split('-');
        return `${month}/${day}/${year}`;
    }
    
    function getMonthName(month) {
        const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
        return months[month];
    }
}

// Form Validation
function initFormValidation() {
    const forms = document.querySelectorAll('form');
    
    forms.forEach(form => {
        const inputs = form.querySelectorAll('input, textarea, select');
        
        inputs.forEach(input => {
            if (input.hasAttribute('required')) {
                input.addEventListener('blur', function() {
                    validateInput(this);
                });
            }
            
            if (input.type === 'email') {
                input.addEventListener('blur', function() {
                    validateEmail(this);
                });
            }
            
            if (input.id === 'phone') {
                input.addEventListener('blur', function() {
                    validatePhone(this);
                });
            }
        });
        
        form.addEventListener('submit', function(e) {
            let isValid = true;
            
            inputs.forEach(input => {
                if (input.hasAttribute('required')) {
                    if (!validateInput(input)) {
                        isValid = false;
                    }
                }
                
                if (input.type === 'email') {
                    if (!validateEmail(input)) {
                        isValid = false;
                    }
                }
                
                if (input.id === 'phone') {
                    if (!validatePhone(input)) {
                        isValid = false;
                    }
                }
            });
            
            if (!isValid) {
                e.preventDefault();
            }
        });
    });
    
    function validateInput(input) {
        if (input.value.trim() === '') {
            showError(input, 'This field is required');
            return false;
        } else {
            clearError(input);
            return true;
        }
    }
    
    function validateEmail(input) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (!emailRegex.test(input.value)) {
            showError(input, 'Please enter a valid email address');
            return false;
        } else {
            clearError(input);
            return true;
        }
    }
    
    function validatePhone(input) {
        const phoneRegex = /^\d{10}$/;
        
        if (!phoneRegex.test(input.value.replace(/\D/g, ''))) {
            showError(input, 'Please enter a valid 10-digit phone number');
            return false;
        } else {
            clearError(input);
            return true;
        }
    }
    
    function showError(input, message) {
        const formGroup = input.closest('.form-group');
        const errorElement = formGroup.querySelector('.error-message') || document.createElement('div');
        
        input.classList.add('error');
        
        if (!formGroup.querySelector('.error-message')) {
            errorElement.classList.add('error-message');
            errorElement.textContent = message;
            formGroup.appendChild(errorElement);
        } else {
            errorElement.textContent = message;
        }
    }
    
    function clearError(input) {
        const formGroup = input.closest('.form-group');
        const errorElement = formGroup.querySelector('.error-message');
        
        input.classList.remove('error');
        
        if (errorElement) {
            errorElement.remove();
        }
    }
}

// Show Message
function showMessage(message, type = 'info') {
    // Create message element
    const messageElement = document.createElement('div');
    messageElement.classList.add('message', `message-${type}`);
    messageElement.textContent = message;
    
    // Add to body
    document.body.appendChild(messageElement);
    
    // Show message
    setTimeout(() => {
        messageElement.classList.add('show');
    }, 10);
    
    // Hide message after 3 seconds
    setTimeout(() => {
        messageElement.classList.remove('show');
        setTimeout(() => {
            messageElement.remove();
        }, 300);
    }, 3000);
}
