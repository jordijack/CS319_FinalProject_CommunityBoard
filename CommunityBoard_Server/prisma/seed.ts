import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client.js";
import type { PostCategory, PostStatus } from "../generated/prisma/enums.js";
import { hashPassword } from "../src/lib/password.js";

const connectionString = process.env["DIRECT_URL"] ?? process.env["DATABASE_URL"];
if (!connectionString) throw new Error("DATABASE_URL (or DIRECT_URL) must be set to run the seed");

const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });

interface SeedPost {
  title: string;
  content: string;
  authorName: string;
  category: PostCategory;
  status: PostStatus;
  likes: number;
}

const posts: SeedPost[] = [
  // ANNOUNCEMENT
  { title: "ประกาศปิดปรับปรุงลิฟต์อาคาร A", content: "ลิฟต์ตัวที่ 2 ของอาคาร A จะปิดปรับปรุงวันที่ 3-5 ธันวาคม ขออภัยในความไม่สะดวก กรุณาใช้ลิฟต์ตัวที่ 1 หรือบันไดหนีไฟแทน", authorName: "นิติบุคคล", category: "ANNOUNCEMENT", status: "PUBLISHED", likes: 34 },
  { title: "ตารางเก็บขยะใหม่ประจำเดือนธันวาคม", content: "รถเก็บขยะจะเข้ามาทุกวันจันทร์ พุธ และศุกร์ เวลา 07:00 น. กรุณานำถุงขยะไปวางที่จุดพักขยะก่อนเวลาดังกล่าว", authorName: "นิติบุคคล", category: "ANNOUNCEMENT", status: "PUBLISHED", likes: 21 },
  { title: "แจ้งตัดน้ำประปาชั่วคราว", content: "การประปาจะทำการซ่อมท่อเมนหน้าโครงการ น้ำจะไม่ไหลตั้งแต่ 09:00 ถึง 15:00 น. ในวันเสาร์นี้ กรุณาสำรองน้ำไว้ใช้", authorName: "นิติบุคคล", category: "ANNOUNCEMENT", status: "PUBLISHED", likes: 45 },
  { title: "New parking sticker policy", content: "Starting January, every car parked in the basement must display the 2027 sticker. Please collect yours at the juristic office with your registration book.", authorName: "Juristic Office", category: "ANNOUNCEMENT", status: "PUBLISHED", likes: 18 },
  { title: "Pool maintenance schedule", content: "The swimming pool will be closed every Monday morning for cleaning and chemical balancing. Thank you for your understanding.", authorName: "Juristic Office", category: "ANNOUNCEMENT", status: "PUBLISHED", likes: 9 },
  { title: "ร่างระเบียบการเลี้ยงสัตว์เลี้ยง", content: "ร่างระเบียบใหม่เกี่ยวกับการเลี้ยงสัตว์เลี้ยงในพื้นที่ส่วนกลาง อยู่ระหว่างการพิจารณาของคณะกรรมการ จะเผยแพร่เร็วๆ นี้", authorName: "คณะกรรมการ", category: "ANNOUNCEMENT", status: "DRAFT", likes: 0 },
  { title: "ประกาศผลการเลือกตั้งคณะกรรมการ 2025", content: "ขอแสดงความยินดีกับคณะกรรมการชุดใหม่ทั้ง 7 ท่าน ขอบคุณลูกบ้านทุกท่านที่มาใช้สิทธิ์ลงคะแนน", authorName: "คณะกรรมการ", category: "ANNOUNCEMENT", status: "ARCHIVED", likes: 52 },
  { title: "Fire drill next Thursday", content: "A building-wide fire drill will take place next Thursday at 10:00. The alarm will sound for about five minutes. Please follow staff to the assembly point.", authorName: "Security Team", category: "ANNOUNCEMENT", status: "PUBLISHED", likes: 14 },
  { title: "อัปเดตระบบคีย์การ์ดใหม่", content: "ระบบคีย์การ์ดจะเปลี่ยนเป็นแบบ NFC ลูกบ้านสามารถติดต่อรับบัตรใหม่ได้ที่สำนักงานนิติบุคคลในเวลาทำการ", authorName: "นิติบุคคล", category: "ANNOUNCEMENT", status: "DRAFT", likes: 0 },

  // EVENT
  { title: "งานลอยกระทงริมสระน้ำ", content: "ขอเชิญลูกบ้านร่วมงานลอยกระทงที่สระน้ำส่วนกลาง มีกิจกรรมประกวดกระทง อาหารและดนตรีสด เริ่ม 18:00 น.", authorName: "ชมรมลูกบ้าน", category: "EVENT", status: "ARCHIVED", likes: 88 },
  { title: "Morning yoga in the garden", content: "Free yoga class every Sunday at 7 AM in the central garden. Bring your own mat and water. All levels are welcome!", authorName: "Mint", category: "EVENT", status: "PUBLISHED", likes: 41 },
  { title: "ตลาดนัดของมือสองประจำเดือน", content: "ตลาดนัดของมือสองจะจัดขึ้นวันอาทิตย์สุดท้ายของเดือนที่ลานจอดรถชั้น 1 ลูกบ้านที่ต้องการเปิดโต๊ะ ลงชื่อได้ที่นิติบุคคล", authorName: "ชมรมลูกบ้าน", category: "EVENT", status: "PUBLISHED", likes: 37 },
  { title: "New Year countdown party", content: "Join us on the rooftop for the New Year countdown! Snacks and drinks provided. Please register by 25 December for headcount.", authorName: "Resident Club", category: "EVENT", status: "PUBLISHED", likes: 76 },
  { title: "Kids drawing contest", content: "A drawing contest for children aged 5-12 with the theme 'My Happy Home'. Prizes for the top three in each age group.", authorName: "Resident Club", category: "EVENT", status: "DRAFT", likes: 0 },
  { title: "กิจกรรมปลูกต้นไม้วันพ่อ", content: "ร่วมปลูกต้นไม้รอบโครงการเนื่องในวันพ่อแห่งชาติ มีเสื้อและอาหารว่างแจกผู้เข้าร่วม", authorName: "คณะกรรมการ", category: "EVENT", status: "PUBLISHED", likes: 29 },
  { title: "Board game night", content: "Every Friday at 8 PM in the clubhouse. We have Catan, Ticket to Ride and more. Feel free to bring your own games too.", authorName: "Ken", category: "EVENT", status: "PUBLISHED", likes: 23 },
  { title: "สัมมนาการลงทุนเบื้องต้นสำหรับลูกบ้าน", content: "เชิญวิทยากรมาบรรยายเรื่องการวางแผนการเงินและการออมเบื้องต้น ฟรีสำหรับลูกบ้าน จำกัด 40 ที่นั่ง", authorName: "คณะกรรมการ", category: "EVENT", status: "DRAFT", likes: 0 },
  { title: "Songkran water festival 2025", content: "Thank you to everyone who joined our Songkran celebration. See the photos in the clubhouse gallery!", authorName: "Resident Club", category: "EVENT", status: "ARCHIVED", likes: 64 },
  { title: "วิ่งการกุศลรอบโครงการ", content: "กิจกรรมวิ่งการกุศลระยะทาง 3 กิโลเมตร รายได้ทั้งหมดมอบให้มูลนิธิเด็ก สมัครได้ที่นิติบุคคล ค่าสมัคร 200 บาท", authorName: "ชมรมวิ่ง", category: "EVENT", status: "PUBLISHED", likes: 47 },

  // QUESTION
  { title: "มีใครรู้จักช่างแอร์ดีๆ บ้างไหม", content: "แอร์ห้องนอนมีน้ำหยด อยากได้ช่างที่ไว้ใจได้ ราคาไม่แพง ใครมีเบอร์แนะนำบ้างครับ", authorName: "Bank", category: "QUESTION", status: "PUBLISHED", likes: 12 },
  { title: "Is the gym open on public holidays?", content: "I could not find the holiday opening hours anywhere. Does anyone know if the gym is open during New Year?", authorName: "Sarah", category: "QUESTION", status: "PUBLISHED", likes: 6 },
  { title: "ส่งพัสดุให้ รปภ. รับแทนได้ไหม", content: "ช่วงนี้ไม่ค่อยอยู่ห้อง อยากทราบว่าให้ รปภ. รับพัสดุแทนได้หรือเปล่า ต้องกรอกเอกสารอะไรไหมคะ", authorName: "Fah", category: "QUESTION", status: "PUBLISHED", likes: 8 },
  { title: "Best internet provider here?", content: "Moving in next month. Which fiber provider has the most stable connection in this building? Any recommendations?", authorName: "Tom", category: "QUESTION", status: "PUBLISHED", likes: 15 },
  { title: "ติดตั้งมุ้งลวดต้องขออนุญาตไหม", content: "อยากติดมุ้งลวดที่ระเบียง ต้องแจ้งนิติบุคคลก่อนหรือเปล่า มีข้อกำหนดเรื่องสีไหมครับ", authorName: "Golf", category: "QUESTION", status: "PUBLISHED", likes: 4 },
  { title: "Can I book the BBQ area for a birthday?", content: "Planning a small birthday party for my son. How far in advance do I need to book the BBQ area and is there a fee?", authorName: "Anna", category: "QUESTION", status: "PUBLISHED", likes: 3 },
  { title: "เครื่องซักผ้าหยอดเหรียญชั้น 3 เสีย", content: "เครื่องซักผ้าตัวที่ 2 ชั้น 3 กินเหรียญไม่ทำงาน แจ้งใครได้บ้างคะ", authorName: "Ploy", category: "QUESTION", status: "ARCHIVED", likes: 2 },
  { title: "Where to recycle old batteries?", content: "Does the building have a collection point for used batteries and electronics? I do not want to throw them in normal trash.", authorName: "Mike", category: "QUESTION", status: "DRAFT", likes: 0 },
  { title: "รถตู้ไปรถไฟฟ้ามีรอบกี่โมงบ้าง", content: "อยากทราบตารางรถตู้รับส่งไปสถานีรถไฟฟ้าช่วงเช้า มีรอบก่อน 7 โมงไหมครับ", authorName: "Nont", category: "QUESTION", status: "PUBLISHED", likes: 19 },

  // MARKETPLACE
  { title: "ขายโต๊ะทำงานไม้สัก สภาพดี", content: "โต๊ะทำงานไม้สักขนาด 120x60 ซม. ใช้งานมา 1 ปี ไม่มีรอย ขาย 3,500 บาท นัดดูได้ที่ห้อง 1205", authorName: "Bank", category: "MARKETPLACE", status: "PUBLISHED", likes: 11 },
  { title: "Selling a road bike - Giant TCR", content: "Size M, well maintained, recently serviced. Asking 18,000 THB. Can test ride in the parking lot.", authorName: "Ken", category: "MARKETPLACE", status: "PUBLISHED", likes: 17 },
  { title: "แจกฟรีกล่องลังย้ายบ้าน", content: "เพิ่งย้ายเข้า มีกล่องลังสภาพดีประมาณ 20 ใบ ใครต้องการมารับได้ที่ห้อง 803 ฟรีค่ะ", authorName: "Fah", category: "MARKETPLACE", status: "PUBLISHED", likes: 26 },
  { title: "Baby stroller for sale", content: "Lightweight foldable stroller, used for one year, all parts work perfectly. 2,000 THB or best offer.", authorName: "Anna", category: "MARKETPLACE", status: "ARCHIVED", likes: 5 },
  { title: "รับฝากเลี้ยงแมวช่วงปีใหม่", content: "รับฝากเลี้ยงแมวช่วงวันหยุดยาว มีประสบการณ์เลี้ยงแมว 5 ปี ส่งรูปอัปเดตทุกวัน วันละ 300 บาท", authorName: "Ploy", category: "MARKETPLACE", status: "PUBLISHED", likes: 31 },
  { title: "Homemade sourdough bread - preorder", content: "Baking fresh sourdough every Saturday. Preorder by Thursday night. 150 THB per loaf, pickup at the lobby.", authorName: "Sarah", category: "MARKETPLACE", status: "PUBLISHED", likes: 58 },
  { title: "ขายไมโครเวฟ Sharp 20 ลิตร", content: "ไมโครเวฟใช้งานปกติ ขายเพราะย้ายห้อง 1,200 บาท รับเองที่ตึก B", authorName: "Golf", category: "MARKETPLACE", status: "DRAFT", likes: 0 },
  { title: "Math tutor for high school students", content: "University student offering math and physics tutoring for grades 10-12. 400 THB per hour at the co-working space.", authorName: "Nont", category: "MARKETPLACE", status: "PUBLISHED", likes: 13 },

  // LOST_AND_FOUND
  { title: "เจอกุญแจรถที่ลานจอดชั้น B1", content: "เก็บกุญแจรถ Honda ได้บริเวณช่องจอด B1-23 ฝากไว้ที่ป้อม รปภ. แล้วนะครับ", authorName: "Tom", category: "LOST_AND_FOUND", status: "PUBLISHED", likes: 22 },
  { title: "Lost: grey cat named Mochi", content: "Our grey British Shorthair escaped from unit 1507 last night. She is shy and wearing a blue collar. Please call if you see her!", authorName: "Mint", category: "LOST_AND_FOUND", status: "PUBLISHED", likes: 67 },
  { title: "ทำกระเป๋าสตางค์หายแถวฟิตเนส", content: "กระเป๋าสตางค์สีน้ำตาลหายแถวห้องฟิตเนส ข้างในมีบัตรประชาชน ใครเจอรบกวนแจ้งห้อง 902 ขอบคุณมากครับ", authorName: "Mike", category: "LOST_AND_FOUND", status: "ARCHIVED", likes: 10 },
  { title: "Found: kid's water bottle at the pool", content: "A pink water bottle with a unicorn sticker was left at the pool. It is now at the juristic office.", authorName: "Security Team", category: "LOST_AND_FOUND", status: "PUBLISHED", likes: 4 },
  { title: "เจอแว่นตาในลิฟต์ตัวที่ 1", content: "เจอแว่นตากรอบดำในลิฟต์ตัวที่ 1 ช่วงเช้า นำไปฝากไว้ที่นิติบุคคลแล้วค่ะ", authorName: "Fah", category: "LOST_AND_FOUND", status: "PUBLISHED", likes: 7 },
  { title: "Lost AirPods case near the lobby", content: "White AirPods Pro case lost somewhere between the lobby and the mailroom. Reward offered. Contact unit 1102.", authorName: "Ken", category: "LOST_AND_FOUND", status: "DRAFT", likes: 0 },
];

const DAY_MS = 24 * 60 * 60 * 1000;

// ---------------------------------------------------------------- Demo accounts
// A general demo account plus one account per seed author, so every sample post has a real owner.
// There are no roles: every logged-in account can create, edit and delete any post.
// Passwords are documented in README.md (demo/test values only).

const ADMIN_PASSWORD = "admin1234";
const MEMBER_PASSWORD = "password123";

interface SeedUser {
  email: string;
  displayName: string;
}

const users: SeedUser[] = [
  { email: "admin@example.com", displayName: "ผู้ดูแลระบบ" },
  { email: "juristic@example.com", displayName: "นิติบุคคล" },
  { email: "juristic_office@example.com", displayName: "Juristic Office" },
  { email: "committee@example.com", displayName: "คณะกรรมการ" },
  { email: "security@example.com", displayName: "Security Team" },
  { email: "residents_th@example.com", displayName: "ชมรมลูกบ้าน" },
  { email: "resident_club@example.com", displayName: "Resident Club" },
  { email: "running_club@example.com", displayName: "ชมรมวิ่ง" },
  { email: "mint@example.com", displayName: "Mint" },
  { email: "ken@example.com", displayName: "Ken" },
  { email: "bank@example.com", displayName: "Bank" },
  { email: "sarah@example.com", displayName: "Sarah" },
  { email: "fah@example.com", displayName: "Fah" },
  { email: "tom@example.com", displayName: "Tom" },
  { email: "golf@example.com", displayName: "Golf" },
  { email: "anna@example.com", displayName: "Anna" },
  { email: "ploy@example.com", displayName: "Ploy" },
  { email: "mike@example.com", displayName: "Mike" },
  { email: "nont@example.com", displayName: "Nont" },
];

/** Creates accounts that don't exist yet; never overwrites an existing account's password. */
async function seedUsers(): Promise<Map<string, number>> {
  const idByDisplayName = new Map<string, number>();
  for (const u of users) {
    const passwordHash = await hashPassword(u.email === "admin@example.com" ? ADMIN_PASSWORD : MEMBER_PASSWORD);
    const user = await prisma.user.upsert({
      where: { email: u.email },
      create: { ...u, passwordHash },
      update: {},
      select: { id: true },
    });
    idByDisplayName.set(u.displayName, user.id);
  }
  console.log(`Ensured ${users.length} demo accounts.`);
  return idByDisplayName;
}

// ---------------------------------------------------------------- Main
// `npx prisma db seed`            -> non-destructive: accounts are upserted, posts are only created when
//                                    the table is empty, existing posts get linked to their author's account.
// `npx prisma db seed -- --reset` -> deletes all posts (and likes) and recreates the 42 sample posts.

async function main(): Promise<void> {
  const reset = process.argv.includes("--reset");
  const authorIds = await seedUsers();

  if (reset) {
    console.log("--reset: clearing existing posts and likes...");
    await prisma.post.deleteMany(); // likes cascade
    // Reset the autoincrement so seeded IDs start at 1 (nice for /posts/:id demos).
    await prisma.$executeRawUnsafe(`ALTER SEQUENCE "posts_id_seq" RESTART WITH 1`);
  }

  const existing = await prisma.post.count();
  if (existing === 0) {
    const now = Date.now();
    // Oldest first so ID order matches createdAt order; spread posts across the last ~60 days.
    const data = posts.map((post, index) => {
      const createdAt = new Date(now - (posts.length - index) * 1.4 * DAY_MS);
      return { ...post, authorId: authorIds.get(post.authorName) ?? null, createdAt, updatedAt: createdAt };
    });
    const { count } = await prisma.post.createMany({ data });
    console.log(`Seeded ${count} posts.`);
  } else {
    console.log(`Posts table already has ${existing} rows; keeping them (use -- --reset to recreate).`);
  }

  // Link any ownerless post to the account whose display name matches its author name.
  let linked = 0;
  for (const [displayName, id] of authorIds) {
    const { count } = await prisma.post.updateMany({ where: { authorId: null, authorName: displayName }, data: { authorId: id } });
    linked += count;
  }
  if (linked > 0) console.log(`Linked ${linked} existing posts to their author accounts.`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
