module.exports = {
    ROLES: {
        DRIVER: 'driver',
        TRAVELER: 'traveler'
    },
    RIDE_STATUS: {
        ACTIVE: 'active',
        COMPLETED: 'completed',
        CANCELLED: 'cancelled',
        INACTIVE: 'inactive'
    },
    REQUEST_STATUS: {
        PENDING: 'pending',
        ACCEPTED: 'accepted',
        REJECTED: 'rejected',
        CANCELLED: 'cancelled'
    },
    VEHICLE_TYPES: {
        CAR: 'car',
        BIKE: 'bike'
    },
    AMRAVATI_LOCATIONS: [
        'Amravati Railway Station',
        'Sant Gadge Baba Amravati University',
        'Shivaji Nagar',
        'Rajapeth',
        'Badnera',
        'Bajrang Nagar',
        'Morshi Road',
        'Vidarbha',
        'Dastur Nagar',
        'Rukmini Nagar',
        'Gandhi Nagar',
        'Gurukul Colony',
        'Vikas Nagar',
        'Mahabali Nagar',
        'Mhatobaji Layout',
        'Kholapuri Gate',
        'CBS',
        'Government Polytechnic',
        'Medical College',
        'Law College'
    ],
    LUGGAGE_TYPES: {
        SMALL: 'small',    // Backpack, handbag
        MEDIUM: 'medium',  // Small suitcase
        LARGE: 'large'     // Large suitcase
    },
    RIDE_AMENITIES: {
        AC: 'ac',
        MUSIC: 'music',
        CHARGING: 'charging',
        WIFI: 'wifi',
        LUGGAGE_SPACE: 'luggage_space'
    },
    PAYMENT_METHODS: {
        CASH: 'cash',
        UPI: 'upi',
        BOTH: 'both'
    }
};