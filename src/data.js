export const initialProperties = [
  { id: '1', name: 'The Urban Nest PG', area: 'Koramangala', city: 'Bengaluru', college: 'Christ University', price: 8500, deposit: 17000, distance: 1.2, rating: 4.8, reviews: 124, type: 'PG', sharing: 'Double', furnished: true, amenities: ['Wi-Fi', 'Meals', 'Laundry', 'AC'], image: '/images/room-1.jpg', owner: 'Aarav Mehta', verified: true },
  { id: '2', name: 'Maple House Residences', area: 'Indiranagar', city: 'Bengaluru', college: 'MIT Bengaluru', price: 12000, deposit: 24000, distance: 2.1, rating: 4.7, reviews: 86, type: 'Flat', sharing: 'Single', furnished: true, amenities: ['Wi-Fi', 'Kitchen', 'Parking', 'AC'], image: '/images/room-2.jpg', owner: 'Neha Rao', verified: true },
  { id: '3', name: 'Campus Corner Hostel', area: 'HSR Layout', city: 'Bengaluru', college: 'NIFT Bengaluru', price: 6500, deposit: 10000, distance: 0.8, rating: 4.6, reviews: 98, type: 'Hostel', sharing: 'Triple', furnished: true, amenities: ['Wi-Fi', 'Meals', 'Laundry'], image: '/images/room-3.jpg', owner: 'Riya Shah', verified: true },
  { id: '4', name: 'The Ivy Student House', area: 'Kothrud', city: 'Pune', college: 'MIT World Peace University', price: 9500, deposit: 19000, distance: 1.5, rating: 4.9, reviews: 63, type: 'PG', sharing: 'Double', furnished: true, amenities: ['Wi-Fi', 'Meals', 'AC'], image: '/images/room-4.jpg', owner: 'Dev Patil', verified: true },
  { id: '5', name: 'Northside Shared Living', area: 'Vijay Nagar', city: 'Indore', college: 'IPS Academy', price: 7500, deposit: 12000, distance: 2.4, rating: 4.5, reviews: 42, type: 'Flat', sharing: 'Double', furnished: false, amenities: ['Wi-Fi', 'Kitchen', 'Parking'], image: '/images/room-5.jpg', owner: 'Kabir Jain', verified: true },
  { id: '6', name: 'Garden View Rooms', area: 'Hauz Khas', city: 'New Delhi', college: 'IIT Delhi', price: 10500, deposit: 21000, distance: 1.8, rating: 4.7, reviews: 57, type: 'PG', sharing: 'Single', furnished: true, amenities: ['Wi-Fi', 'Meals', 'Laundry', 'AC'], image: '/images/room-6.jpg', owner: 'Ananya Sen', verified: true }
];
export const cities = [
  { name: 'Bengaluru', areas: 'Koramangala, HSR Layout', image: '/images/room-1.jpg' },
  { name: 'Pune', areas: 'Kothrud, Viman Nagar', image: '/images/room-4.jpg' },
  { name: 'New Delhi', areas: 'Hauz Khas, North Campus', image: '/images/room-6.jpg' },
  { name: 'Indore', areas: 'Vijay Nagar, Bhawarkua', image: '/images/room-5.jpg' }
];
export const roommates = [
  { name: 'Ananya Sharma', initials: 'AS', college: 'Christ University', location: 'Koramangala', budget: '₹8,000 – ₹12,000', sharing: 'Double', score: 96, color: 'lavender' },
  { name: 'Rahul Verma', initials: 'RV', college: 'NIFT Bengaluru', location: 'HSR Layout', budget: '₹6,000 – ₹9,000', sharing: 'Triple', score: 89, color: 'peach' },
  { name: 'Meera Kulkarni', initials: 'MK', college: 'MIT World Peace University', location: 'Kothrud', budget: '₹8,000 – ₹11,000', sharing: 'Double', score: 85, color: 'mint' }
];
export const money = n => '₹' + Number(n || 0).toLocaleString('en-IN');
