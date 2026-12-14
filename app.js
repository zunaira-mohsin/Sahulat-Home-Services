(() => {
    const bookingStorageKey = 'sahulatBookings';
    const bookingStatuses = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
    const categoryLabels = {
        'home-services': 'Home Services',
        health: 'Health',
        'bills-topups': 'Bills & Top-ups',
        education: 'Education'
    };

    async function loadProviders() {
        const response = await fetch('providers.json', {cache: 'no-store'});
        if (!response.ok) {
            throw new Error(`Could not load providers.json (HTTP ${response.status}).`);
        }

        let providers;
        try {
            providers = await response.json();
        } catch {
            throw new Error('providers.json is not valid JSON.');
        }
        if (!Array.isArray(providers)) {
            throw new Error('providers.json must contain a list of providers.');
        }

        const ids = new Set();
        const invalidProvider = providers.find((provider) => {
            if (
                !provider ||
                typeof provider.id !== 'string' ||
                !provider.id.trim() ||
                ids.has(provider.id) ||
                typeof provider.name !== 'string' ||
                typeof provider.service !== 'string' ||
                !Object.prototype.hasOwnProperty.call(categoryLabels, provider.category) ||
                provider.categoryLabel !== categoryLabels[provider.category] ||
                !Array.isArray(provider.areas) ||
                provider.areas.length === 0 ||
                !provider.areas.every((area) => typeof area === 'string' && area.trim()) ||
                !Number.isFinite(provider.rating) ||
                provider.rating < 0 ||
                provider.rating > 5 ||
                !Number.isInteger(provider.reviewCount) ||
                provider.reviewCount < 0 ||
                typeof provider.verified !== 'boolean' ||
                !Number.isFinite(provider.experienceYears) ||
                provider.experienceYears < 0 ||
                !Number.isFinite(provider.priceMinPKR) ||
                !Number.isFinite(provider.priceMaxPKR) ||
                provider.priceMinPKR < 0 ||
                provider.priceMaxPKR < provider.priceMinPKR ||
                typeof provider.acceptingNew !== 'boolean' ||
                !Number.isInteger(provider.completedJobs) ||
                typeof provider.image !== 'string' ||
                typeof provider.description !== 'string'
            ) {
                return true;
            }
            ids.add(provider.id);
            return false;
        });

        if (invalidProvider) {
            throw new Error('A provider record in providers.json is missing required fields or has invalid data.');
        }
        return providers;
    }

    function validateBooking(booking) {
        return Boolean(
            booking &&
            typeof booking.id === 'string' &&
            typeof booking.name === 'string' &&
            typeof booking.phone === 'string' &&
            typeof booking.area === 'string' &&
            typeof booking.date === 'string' &&
            !Number.isNaN(Date.parse(`${booking.date}T00:00:00`)) &&
            typeof booking.timeSlot === 'string' &&
            typeof booking.category === 'string' &&
            Object.prototype.hasOwnProperty.call(categoryLabels, booking.category) &&
            typeof booking.categoryLabel === 'string' &&
            typeof booking.service === 'string' &&
            typeof booking.providerId === 'string' &&
            typeof booking.providerName === 'string' &&
            typeof booking.notes === 'string' &&
            typeof booking.createdAt === 'string' &&
            !Number.isNaN(Date.parse(booking.createdAt)) &&
            bookingStatuses.includes(booking.status)
        );
    }

    function readBookings() {
        const stored = localStorage.getItem(bookingStorageKey);
        if (stored === null) return [];

        let bookings;
        try {
            bookings = JSON.parse(stored);
        } catch {
            throw new Error('Saved booking data is unreadable. Clear the saved booking data to continue.');
        }

        if (!Array.isArray(bookings) || bookings.some((booking) => !validateBooking(booking))) {
            throw new Error('Saved booking data has an invalid format. Clear the saved booking data to continue.');
        }
        return bookings;
    }

    function saveBooking(booking) {
        if (!validateBooking(booking)) {
            throw new Error('The booking details are incomplete or invalid. Please check the form and try again.');
        }
        const bookings = readBookings();
        bookings.unshift(booking);
        localStorage.setItem(bookingStorageKey, JSON.stringify(bookings));
    }

    function updateBookingStatus(id, status) {
        if (!bookingStatuses.includes(status)) {
            throw new Error('That booking status is not supported.');
        }
        const bookings = readBookings();
        const booking = bookings.find((item) => item.id === id);
        if (!booking) {
            throw new Error('That booking could not be found in this browser.');
        }
        if (status === 'Cancelled' && booking.status !== 'Pending') {
            throw new Error('Only pending bookings can be cancelled from this page.');
        }
        booking.status = status;
        localStorage.setItem(bookingStorageKey, JSON.stringify(bookings));
        return bookings;
    }

    function formatPKR(amount) {
        return new Intl.NumberFormat('en-PK', {
            style: 'currency',
            currency: 'PKR',
            maximumFractionDigits: 0
        }).format(amount);
    }

    function setupMobileMenu() {
        document.querySelectorAll('.mobile-menu-panel').forEach((panel) => {
            if (panel.querySelector('.mobile-drawer-brand')) return;

            const brand = document.createElement('a');
            brand.className = 'mobile-drawer-brand logo';
            brand.href = '/';
            brand.setAttribute('aria-label', 'FixerHub home');

            const mark = document.createElement('img');
            mark.className = 'brand-mark';
            mark.src = '/brand-mark.svg';
            mark.alt = '';

            const word = document.createElement('span');
            word.className = 'brand-word';
            word.append('Fixer');
            const hub = document.createElement('span');
            hub.textContent = 'Hub';
            word.append(hub);

            brand.append(mark, word);
            panel.prepend(brand);
        });

        document.querySelectorAll('.mobile-menu').forEach((menu) => {
            const toggle = menu.querySelector('summary');
            if (!toggle) return;

            const updateToggleLabel = () => {
                const isOpen = menu.open;
                toggle.setAttribute('aria-expanded', String(isOpen));
                toggle.setAttribute(
                    'aria-label',
                    isOpen ? 'Close navigation menu' : 'Open navigation menu'
                );
            };

            menu.addEventListener('toggle', updateToggleLabel);
            menu.addEventListener('click', (event) => {
                if (menu.open && event.target === menu) menu.open = false;
            });
            updateToggleLabel();
        });

        document.querySelectorAll('.mobile-menu-panel a').forEach((link) => {
            link.addEventListener('click', () => {
                const menu = link.closest('.mobile-menu');
                if (menu) menu.open = false;
            });
        });
    }

    function updateThemeButtons(theme) {
        document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
            const label = button.querySelector('.theme-toggle-label');
            const icon = button.querySelector('.theme-toggle-icon');
            button.setAttribute('aria-pressed', String(theme === 'dark'));
            button.setAttribute('aria-label', `Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`);
            if (label) label.textContent = theme === 'dark' ? 'Light mode' : 'Dark mode';
            if (icon) icon.textContent = theme === 'dark' ? '☀' : '☾';
        });
    }

    function setTheme(theme, persist) {
        const selectedTheme = theme === 'dark' ? 'dark' : 'light';
        document.documentElement.dataset.theme = selectedTheme;
        updateThemeButtons(selectedTheme);
        const themeColor = document.querySelector('meta[name="theme-color"]');
        if (themeColor) themeColor.content = selectedTheme === 'dark' ? '#10191f' : '#ffffff';
        if (!persist) return;
        try {
            localStorage.setItem('sahulatTheme', selectedTheme);
        } catch (error) {
            console.error('Could not save the selected color theme in this browser.', error);
        }
    }

    function initializePageControls() {
        setupMobileMenu();
        document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
            if (button.dataset.themeHandlerBound === 'true') return;
            button.dataset.themeHandlerBound = 'true';
            button.addEventListener('click', () => {
                const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
                setTheme(nextTheme, true);
            });
        });
        updateThemeButtons(document.documentElement.dataset.theme || 'light');
    }

    let initialTheme = 'light';
    try {
        initialTheme = localStorage.getItem('sahulatTheme') === 'dark' ? 'dark' : 'light';
    } catch (error) {
        console.error('Could not read the saved color theme from this browser.', error);
    }
    setTheme(initialTheme, false);

    window.Sahulat = Object.freeze({
        loadProviders,
        readBookings,
        saveBooking,
        updateBookingStatus,
        formatPKR,
        bookingStatuses,
        categoryLabels,
        setTheme
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializePageControls, {once: true});
    } else {
        initializePageControls();
    }
})();
