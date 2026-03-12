require("dotenv").config({ path: require("path").resolve(__dirname, ".env") });
const mongoose = require("mongoose");
const User = require("./models/user.model");
const Restaurant = require("./models/restaurant.model");

// Seed data for users
const users = [
{
name: "Nick Fury",
email: "nickfury@shield.com",
password: "password123",
role: "ADMIN",
country: "America",
},
{
name: "Captain Marvel",
email: "captainmarvel@marvel.com",
password: "password123",
role: "MANAGER",
country: "India",
},
{
name: "Captain America",
email: "captainamerica@marvel.com",
password: "password123",
role: "MANAGER",
country: "America",
},
{
name: "Thor",
email: "thor@asgard.com",
password: "password123",
role: "MEMBER",
country: "India",
},
{
name: "Thanos",
email: "thanos@marvel.com",
password: "password123",
role: "MEMBER",
country: "India",
},
{
name: "Travis",
email: "travis@example.com",
password: "password123",
role: "MEMBER",
country: "America",
},
];

// Seed data for restaurants
const restaurants = [
{
name: "Spice Garden",
description: "Authentic Indian cuisine with a modern twist",
country: "India",
address: "123 Mumbai, India",
cuisine: "Indian",
rating: 4.5,
menu: [
{ name: "Butter Chicken", description: "Creamy tomato-based curry with tender chicken", price: 350, category: "main_course", available: true },
{ name: "Palak Paneer", description: "Spinach curry with cottage cheese", price: 280, category: "main_course", available: true },
{ name: "Garlic Naan", description: "Freshly baked bread with garlic", price: 60, category: "appetizer", available: true },
{ name: "Mango Lassi", description: "Sweet yogurt drink with mango", price: 80, category: "beverage", available: true },
{ name: "Gulab Jamun", description: "Sweet milk dumplings in sugar syrup", price: 100, category: "dessert", available: true }
],
},
{
name: "Curry House",
description: "Traditional North Indian recipes",
country: "India",
address: "456 Delhi, India",
cuisine: "Indian",
rating: 4.3,
menu: [
{ name: "Biryani", description: "Fragrant rice with spices and meat", price: 400, category: "main_course", available: true },
{ name: "Dal Makhani", description: "Creamy lentil curry", price: 250, category: "main_course", available: true },
{ name: "Samosa", description: "Crispy pastry with spiced potatoes", price: 50, category: "appetizer", available: true },
{ name: "Masala Chai", description: "Spiced Indian tea", price: 30, category: "beverage", available: true }
],
},
{
name: "Burger Palace",
description: "Premium burgers and American classics",
country: "America",
address: "789 New York, USA",
cuisine: "American",
rating: 4.7,
menu: [
{ name: "Classic Cheeseburger", description: "Beef patty with cheese, lettuce, tomato", price: 15, category: "main_course", available: true },
{ name: "Crispy Chicken Sandwich", description: "Fried chicken with pickles and mayo", price: 14, category: "main_course", available: true },
{ name: "French Fries", description: "Crispy golden fries", price: 5, category: "appetizer", available: true },
{ name: "Milkshake", description: "Creamy vanilla milkshake", price: 7, category: "beverage", available: true },
{ name: "Apple Pie", description: "Warm apple pie with cinnamon", price: 8, category: "dessert", available: true }
],
},
{
name: "Pizza Heaven",
description: "Authentic Italian pizzas",
country: "America",
address: "321 Los Angeles, USA",
cuisine: "Italian",
rating: 4.4,
menu: [
{ name: "Margherita Pizza", description: "Tomato, mozzarella, fresh basil", price: 18, category: "main_course", available: true },
{ name: "Pepperoni Pizza", description: "Classic pepperoni pizza", price: 20, category: "main_course", available: true },
{ name: "Caesar Salad", description: "Romaine lettuce with caesar dressing", price: 10, category: "appetizer", available: true },
{ name: "Tiramisu", description: "Italian coffee-flavored dessert", price: 12, category: "dessert", available: true }
],
},
];

const seedDatabase = async () => {
try {
await mongoose.connect(process.env.MONGO_URI);
console.log("✅ Connected to MongoDB");

  await User.deleteMany({});
await Restaurant.deleteMany({});
console.log("🗑️ Cleared existing data");

const createdUsers = [];

for (const userData of users) {
  const user = new User(userData);
  await user.save(); // triggers password hashing middleware
  createdUsers.push(user);
}

console.log(`✅ Created ${createdUsers.length} users`);

console.log("\n📋 Seed Users:");
createdUsers.forEach((user) => {
  console.log(`  - ${user.name} (${user.role}) - ${user.country}`);
});

const createdRestaurants = await Restaurant.insertMany(restaurants);

console.log(`\n✅ Created ${createdRestaurants.length} restaurants`);

console.log("\n🏪 Seed Restaurants:");
createdRestaurants.forEach((restaurant) => {
  console.log(`  - ${restaurant.name} (${restaurant.country})`);
});

console.log("\n🎉 Database seeded successfully!");
console.log("\n📝 Login credentials (password: password123):");

createdUsers.forEach((user) => {
  console.log(`  ${user.email} - ${user.role} (${user.country})`);
});

process.exit(0);

} catch (error) {
console.error("❌ Error seeding database:", error);
process.exit(1);
}
};

seedDatabase();
