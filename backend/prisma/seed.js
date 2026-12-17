const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const products = [
  {
    title: "Women's Running Shoes",
    description: "Comfortable shoes for daily runs. Good for jogging and casual wear.",
    category: "Footwear",
    price: 2499,
    imageCount: 3,
    reviews: [
      { text: "The shoes are comfortable but the size runs completely wrong. Had to return and reorder.", rating: 3 },
      { text: "Terrible sizing, ordered my usual size and it was way too small.", rating: 2 },
      { text: "Great quality material, very durable after 3 months of daily use.", rating: 5 },
      { text: "Delivery took forever, almost 2 weeks. Product itself is fine.", rating: 3 },
      { text: "Sizing chart is misleading, went up a full size and still tight.", rating: 2 },
    ]
  },
  {
    title: "Men's Leather Wallet",
    description: "Wallet",
    category: "Accessories",
    price: 899,
    imageCount: 1,
    reviews: [
      { text: "Looks cheap, not real leather as advertised.", rating: 2 },
      { text: "Decent for the price, stitching came loose after a month though.", rating: 3 },
      { text: "Exactly as pictured, happy with this purchase.", rating: 5 },
    ]
  },
  {
    title: "Wireless Bluetooth Earbuds Pro Max",
    description: "Premium wireless earbuds with active noise cancellation, 30-hour battery life, and crystal clear sound quality for music and calls.",
    category: "Electronics",
    price: 3999,
    imageCount: 5,
    reviews: [
      { text: "Sound quality is amazing but battery drains faster than advertised.", rating: 4 },
      { text: "Connection keeps dropping every few minutes, very frustrating.", rating: 2 },
      { text: "Best earbuds I've owned, noise cancellation actually works well.", rating: 5 },
      { text: "Comfortable fit but the case scratches easily.", rating: 4 },
    ]
  },
  {
    title: "Kitchen Knife Set",
    description: "Set of 5 stainless steel kitchen knives with wooden block.",
    category: "Home & Kitchen",
    price: 1599,
    imageCount: 2,
    reviews: [
      { text: "Knives are sharp but the wooden block is flimsy and cracked already.", rating: 3 },
      { text: "Good value set, handles feel sturdy.", rating: 4 },
      { text: "One knife arrived with a chipped blade, had to request replacement.", rating: 2 },
    ]
  },
  {
    title: "Yoga Mat",
    description: "Non slip yoga mat for exercise.",
    category: "Fitness",
    price: 799,
    imageCount: 2,
    reviews: [
      { text: "Mat is too thin, can feel the floor during poses.", rating: 3 },
      { text: "Great grip, doesn't slide even during sweaty sessions.", rating: 5 },
      { text: "Smells strongly of rubber for the first week, otherwise fine.", rating: 4 },
      { text: "Size is smaller than described, uncomfortable for taller users.", rating: 2 },
    ]
  },
  {
    title: "Men's Cotton Casual Shirt - Slim Fit",
    description: "Breathable 100% cotton casual shirt, slim fit design, perfect for office or weekend wear, available in multiple colors.",
    category: "Clothing",
    price: 1299,
    imageCount: 4,
    reviews: [
      { text: "Fits true to size, fabric feels premium for the price.", rating: 5 },
      { text: "Color faded after just two washes, disappointed.", rating: 2 },
      { text: "Slim fit is more like tight fit, order a size up.", rating: 3 },
    ]
  },
  {
    title: "Laptop Stand",
    description: "Adjustable aluminum laptop stand.",
    category: "Electronics",
    price: 1199,
    imageCount: 2,
    reviews: [
      { text: "Sturdy build, doesn't wobble even with heavier laptops.", rating: 5 },
      { text: "Height adjustment mechanism feels cheap and loose.", rating: 3 },
    ]
  },
  {
    title: "Ceramic Coffee Mug Set of 4",
    description: "Mug set",
    category: "Home & Kitchen",
    price: 599,
    imageCount: 1,
    reviews: [
      { text: "One mug arrived broken, packaging was insufficient.", rating: 2 },
      { text: "Cute design, handle is comfortable to hold.", rating: 4 },
      { text: "Smaller than expected based on photos.", rating: 3 },
    ]
  },
  {
    title: "Women's Denim Jacket",
    description: "Classic denim jacket for women, versatile styling for casual outfits, durable stitching, available in light and dark wash.",
    category: "Clothing",
    price: 2199,
    imageCount: 4,
    reviews: [
      { text: "Sizing runs small, ordered medium and it fits like small.", rating: 2 },
      { text: "Great quality denim, exactly like the pictures.", rating: 5 },
      { text: "Buttons feel flimsy, one already loose after a week.", rating: 3 },
      { text: "Delivery was fast, packaging was neat.", rating: 4 },
    ]
  },
  {
    title: "Desk Organizer",
    description: "Organizer for desk items.",
    category: "Home & Kitchen",
    price: 449,
    imageCount: 1,
    reviews: [
      { text: "Does the job but plastic feels cheap.", rating: 3 },
      { text: "Perfect size for my desk, keeps everything tidy now.", rating: 5 },
    ]
  },
  {
    title: "Men's Running Shorts with Zip Pocket",
    description: "Lightweight quick-dry running shorts with secure zip pocket for phone and keys, breathable mesh lining for comfort during workouts.",
    category: "Fitness",
    price: 899,
    imageCount: 3,
    reviews: [
      { text: "Great fit, zip pocket is actually useful unlike most shorts.", rating: 5 },
      { text: "Fabric feels thin, worried about durability after a few washes.", rating: 3 },
      { text: "Sizing is accurate, true to chart measurements.", rating: 4 },
    ]
  },
  {
    title: "Stainless Steel Water Bottle",
    description: "Bottle keeps water cold.",
    category: "Fitness",
    price: 649,
    imageCount: 2,
    reviews: [
      { text: "Keeps water cold for 24 hours like advertised, very happy.", rating: 5 },
      { text: "Lid leaks slightly when bottle is full, annoying.", rating: 3 },
      { text: "Dents easily, dropped once from a small height and it dented.", rating: 2 },
    ]
  },
  {
    title: "Bluetooth Speaker Waterproof Portable",
    description: "Compact waterproof Bluetooth speaker with deep bass, 12-hour playtime, perfect for outdoor use and pool parties.",
    category: "Electronics",
    price: 1799,
    imageCount: 4,
    reviews: [
      { text: "Bass is impressive for the size, very happy with sound quality.", rating: 5 },
      { text: "Waterproofing claim seems exaggerated, got water damage at the pool.", rating: 2 },
      { text: "Battery life matches what was advertised, lasted my whole trip.", rating: 4 },
      { text: "Pairing with phone is inconsistent, sometimes takes several tries.", rating: 3 },
    ]
  },
  {
    title: "Throw Pillow Covers",
    description: "Set of decorative pillow covers.",
    category: "Home & Kitchen",
    price: 399,
    imageCount: 2,
    reviews: [
      { text: "Fabric quality is nice, colors match the listing photos well.", rating: 5 },
      { text: "Zipper on one cover was already broken on arrival.", rating: 2 },
    ]
  },
  {
    title: "Women's High-Waisted Leggings",
    description: "Squat-proof high-waisted leggings with side pockets, four-way stretch fabric, ideal for gym, yoga, or everyday wear.",
    category: "Fitness",
    price: 999,
    imageCount: 4,
    reviews: [
      { text: "Extremely comfortable and true to size, will buy more colors.", rating: 5 },
      { text: "See-through when stretched during squats, not what was promised.", rating: 2 },
      { text: "Pockets are a great addition, fit my phone easily.", rating: 4 },
      { text: "Waistband rolls down during workouts, disappointing.", rating: 3 },
    ]
  },
];

async function main() {
  console.log('Seeding database...');

  for (const p of products) {
    const { reviews, ...productData } = p;
    const product = await prisma.product.create({
      data: {
        ...productData,
        reviews: {
          create: reviews.map(r => ({
            text: r.text,
            rating: r.rating,
          }))
        }
      }
    });
    console.log(`Created product: ${product.title}`);
  }

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });