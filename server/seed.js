import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import bcrypt from 'bcryptjs';
import { connectDb, disconnectDb } from './db.js';
import { Admin } from './models/Admin.js';
import { Category } from './models/Category.js';
import { Meme } from './models/Meme.js';
import { Collection } from './models/Collection.js';
import { slugify } from './routes/categories.js';

const CATEGORIES = [
  'Classic Filipino Memes',
  'Funny Pictures',
  'Reaction Memes',
  'Viral Facebook Memes',
  'Filipino Humor',
  'School Memes',
  'Relatable Memes',
  'Random Internet Finds',
];

const uploadsDir = path.resolve(process.cwd(), 'uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

function placeholder(label, sub, bg) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
<rect width="800" height="1000" fill="${bg}"/>
<text x="400" y="460" font-family="Arial Black, Arial, sans-serif" font-size="52" fill="#F4F1E8" text-anchor="middle">${label}</text>
<text x="400" y="530" font-family="Arial, sans-serif" font-size="28" fill="#C8FF3D" text-anchor="middle">${sub}</text>
</svg>`;
}

const PLACEHOLDERS = [
  ['LAMP AT 3:12', 'CLASSIC FILIPINO MEMES', '#171713'],
  ['THE HOUSE THAT BREATHES', 'KILN ROW', '#1C1710'],
  ['LAST FERRY TO MERRIS', 'VIRAL FACEBOOK', '#0F1A20'],
  ['NINE NOTES UNDER THE OVERPASS', 'REACTION MEMES', '#1A1022'],
  ['THE DOOR THAT WAS EXTRA', 'RELATABLE MEMES', '#211A13'],
  ['SHE ANSWERED THE PHONE', 'REACTION MEMES', '#0E2019'],
  ['CLASS PHOTO 2009', 'SCHOOL MEMES', '#1E1E1E'],
  ['THE ROUTER THAT STAYED ONLINE', 'RANDOM FINDS', '#0E1820'],
  ['SARISARI STORE AT 4AM', 'FILIPINO HUMOR', '#221B10'],
  ['JOLLIPHOBIA', 'FUNNY PICTURES', '#201612'],
  ['GROUP PHOTO, MISSING ONE', 'CLASSIC FILIPINO MEMES', '#1B1B1B'],
  ['THE INTERNET SLEEPS HERE', 'RANDOM FINDS', '#0D1620'],
  ['UNTITLED ARCHIVE SCAN', 'DRAFT PREVIEW', '#141414'],
];

const MEMES = [
  {
    title: 'Lamp at 3:12',
    description: 'A street lamp on a quiet corner lights itself at 3:12 a.m. The neighbours insist the lamplighter is still looking for someone who never came home.',
    category: 'Classic Filipino Memes',
    year: 2011,
    views: 48210,
    likes: 3920,
    tags: ['night', 'street', 'lamp'],
    source: 'Local accounts',
    image: 0,
  },
  {
    title: 'The House That Breathes',
    description: 'A brownstone on Kiln Row is said to inhale at midnight. Renters who stayed past dawn describe the sound as a slow, patient breath.',
    category: 'Classic Filipino Memes',
    year: 2014,
    views: 31800,
    likes: 2410,
    tags: ['house', 'midnight'],
    source: 'Renter accounts',
    image: 1,
  },
  {
    title: 'Last Ferry to Meris',
    description: 'The ferry to Meris Point last sailed in 1987. Boarders swear the engine still turns when the fog is thick enough.',
    category: 'Viral Facebook Memes',
    year: 2012,
    views: 52900,
    likes: 4100,
    tags: ['water', 'fog', 'ferry'],
    source: 'Ferry logs',
    image: 2,
  },
  {
    title: 'Nine Notes Under the Overpass',
    description: 'Drone operators pick up a nine-note chord under the Grand Overpass. Acoustic engineers have no explanation.',
    category: 'Reaction Memes',
    year: 2018,
    views: 74200,
    likes: 5300,
    tags: ['sound', 'drone', 'overpass'],
    source: 'Drone footage',
    image: 3,
  },
  {
    title: 'The Door That Was Extra',
    description: 'Every door on his street was counted once. He counted them again the next day, and one was extra.',
    category: 'Relatable Memes',
    year: 2016,
    views: 22400,
    likes: 1870,
    tags: ['mystery', 'doors'],
    source: 'Neighbourhood rumour',
    image: 4,
  },
  {
    title: 'She Answered the Phone',
    description: 'The phone rang in an empty house. She answered anyway, and the voice on the other end said her name.',
    category: 'Reaction Memes',
    year: 2013,
    views: 61500,
    likes: 4800,
    tags: ['phone', 'ghost'],
    source: 'Screencaps',
    image: 5,
  },
  {
    title: 'Class Photo 2009',
    description: 'A class photo from 2009. One student is missing from the roll call, but they are in the picture.',
    category: 'School Memes',
    year: 2009,
    views: 18700,
    likes: 1420,
    tags: ['school', 'photo'],
    source: 'Archived post',
    image: 6,
  },
  {
    title: 'The Router That Stayed Online',
    description: 'A router LED stays green at an address with no connection. The modem logs a login every night at midnight.',
    category: 'Random Internet Finds',
    year: 2017,
    views: 27600,
    likes: 2050,
    tags: ['internet', 'router'],
    source: 'ISP logs',
    image: 7,
  },
  {
    title: 'Sari-Sari Store at 4AM',
    description: 'The sari-sari store by the highway is open at 4AM, and the owner has seen everything. Some customers just want to be witnessed.',
    category: 'Filipino Humor',
    year: 2010,
    views: 89400,
    likes: 6900,
    tags: ['sari-sari', 'humour', 'late night'],
    source: 'Archived post',
    image: 8,
  },
  {
    title: 'Jolliphobia',
    description: 'A countdown to the next Jollibee break, framed like a horror movie poster. The joke is that nobody actually fears the queue.',
    category: 'Funny Pictures',
    year: 2015,
    views: 41000,
    likes: 3200,
    tags: ['jollibee', 'food', 'poster'],
    source: 'Edited screenshot',
    image: 9,
  },
  {
    title: 'Group Photo, Missing One',
    description: 'A group photo from a 2012 reunion. One friend is missing from the roll call, but they are in the picture.',
    category: 'Classic Filipino Memes',
    year: 2012,
    views: 33800,
    likes: 2600,
    tags: ['photo', 'friends', 'reunion'],
    source: 'Archived post',
    image: 10,
  },
  {
    title: 'The Internet Sleeps Here',
    description: 'A router LED stays green at an address with no connection. The modem logs a login every night at midnight.',
    category: 'Random Internet Finds',
    year: 2019,
    views: 15200,
    likes: 1100,
    tags: ['internet', 'router', 'ghost'],
    source: 'ISP logs',
    image: 11,
  },
  {
    title: 'Untitled Archive Scan',
    description: 'A scanned page from an old community forum. The author never returned to claim it.',
    category: 'Random Internet Finds',
    year: 2020,
    views: 4100,
    likes: 260,
    tags: ['archive', 'scan', 'draft'],
    source: 'Community archive',
    image: 12,
    status: 'draft',
  },
];

async function ensurePlaceholders() {
  const urls = [];
  for (const [label, sub, bg] of PLACEHOLDERS) {
    const file = path.join(uploadsDir, `seed-${urls.length + 1}.svg`);
    fs.writeFileSync(file, placeholder(label, sub, bg));
    urls.push(`/uploads/seed-${urls.length + 1}.svg`);
  }
  return urls;
}

async function main() {
  await connectDb(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/urban_legends');

  for (const name of CATEGORIES) {
    const exists = await Category.findOne({ slug: slugify(name) }).lean();
    if (!exists) {
      await Category.create({ name, slug: slugify(name), description: '' });
      console.log(`Created category: ${name}`);
    }
  }

  const email = String(process.env.ADMIN_EMAIL || 'curator@urbanlegends.ph').toLowerCase().trim();
  const existing = await Admin.findOne({ email });
  let password = process.env.ADMIN_PASSWORD;

  if (!existing) {
    if (!password) {
      password = `ul-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36).slice(-4)}`;
    }
    await Admin.create({
      email,
      passwordHash: await bcrypt.hash(password, 12),
    });
    console.log('\nAdmin ready.');
    console.log(`  email: ${email}`);
    console.log(`  password: ${password}`);
    console.log('  Change this after your first login.\n');
  } else {
    console.log(`Admin already exists: ${email} (no changes made).`);
  }

  const imageUrls = await ensurePlaceholders();
  const memeCount = await Meme.countDocuments();

  if (memeCount === 0) {
    const categories = await Category.find().lean();
    const byName = new Map(categories.map((category) => [category.name, category._id]));

    for (const [index, entry] of MEMES.entries()) {
      const categoryId = byName.get(entry.category);
      if (!categoryId) continue;
      await Meme.create({
        title: entry.title,
        description: entry.description,
        category: categoryId,
        imageUrl: imageUrls[entry.image],
        imagePublicId: '',
        year: entry.year,
        views: entry.views,
        likes: entry.likes,
        tags: entry.tags,
        source: entry.source,
        status: entry.status || 'published',
      });
    }
    console.log(`Seeded ${MEMES.length} meme records.`);
  } else {
    console.log(`Memes already seeded (${memeCount}); skipped.`);
  }

  if ((await Collection.countDocuments()) === 0) {
    const published = await Meme.find({ status: 'published' }).select('_id').lean();
    const ids = published.map((meme) => meme._id);
    const collections = [
      {
        title: 'The Golden Age of Filipino Memes',
        description: 'The screenshots, formats and one-liners that carried a generation from the early 2010s into the next.',
        memes: ids.slice(0, 6),
        coverImage: imageUrls[0],
      },
      {
        title: 'Facebook Memes of the 2010s',
        description: 'The share-heavy, comment-section classics that lived on timeline feeds for years.',
        memes: ids.slice(2, 8),
        coverImage: imageUrls[2],
      },
      {
        title: 'Classic Pinoy Reaction Memes',
        description: 'Reactions, captions and faces that became a language of their own.',
        memes: ids.slice(3, 10),
        coverImage: imageUrls[5],
      },
    ];
    await Collection.insertMany(collections);
    console.log(`Seeded ${collections.length} collections.`);
  }

  await disconnectDb();
}

main().catch((error) => {
  console.error('Seed failed:', error.message);
  process.exit(1);
});