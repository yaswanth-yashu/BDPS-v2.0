const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env.local') });

const data = {
  branding: {
    title: "BDPS Computer Education",
    shortName: "BDPS",
    tagline: "Empowering Kakinada with professional computer applications and programming literacy since 2006.",
    establishedYear: 2006,
    email: "bdpsdocs@gmail.com",
    phone: "+91 83099 74799",
    whatsapp: "918309974799",
    logoText: "BDPS"
  },
  hero_slides: [
    {
      title: "Post Graduate Diploma in Computer Applications",
      subtitle: "Professional PGDCA Certification",
      desc: "Comprehensive 1-year graduate diploma program covering office software, database systems, and foundational IT concepts.",
      bg: "linear-gradient(135deg, #0F766E 0%, #0D5C56 100%)",
      image: "https://picsum.photos/seed/course-pgdca/800/600"
    },
    {
      title: "Core Java & Software Programming",
      subtitle: "Object-Oriented Development",
      desc: "Master object-oriented coding, collections framework, multi-threading, JDBC, and SQL databases with hands-on practice.",
      bg: "linear-gradient(135deg, #B45309 0%, #92400E 100%)",
      image: "https://picsum.photos/seed/course-java/800/600"
    },
    {
      title: "Tally Prime & Financial Accounting",
      subtitle: "GST & Commercial Bookkeeping",
      desc: "Master commercial accounting, taxation (GST, TDS), payroll management, and generate professional balance sheets.",
      bg: "linear-gradient(135deg, #2D3748 0%, #1A202C 100%)",
      image: "https://picsum.photos/seed/course-tally/800/600"
    }
  ],
  stats: [
    { label: "Graduates Trained", value: "12,000", suffix: "+", description: "Students educated since 2006" },
    { label: "Lab Practice Hours", value: "1,500", suffix: "+", description: "Hours of hands-on desktop runtime" },
    { label: "Domain Courses", value: "6", suffix: "+", description: "PGDCA, Java, Tally, and networking tracks" },
    { label: "Verified Reviews", value: "80", suffix: "+", description: "Highly recommended by local student alumni" }
  ],
  services: [
    {
      title: "Classroom Training",
      desc: "Traditional, interactive lecture and lab environment led by certified technical coaches at our physical campus.",
      image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=400&auto=format&fit=crop&q=60"
    },
    {
      title: "Online Digital Campus",
      desc: "Participate in fully synchronous & asynchronous live learning programs on our custom LMS workspace.",
      image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&auto=format&fit=crop&q=60"
    },
    {
      title: "Weekend Bootcamps",
      desc: "Intense coding and technology workshops on weekends tailored for professionals and university students.",
      image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&auto=format&fit=crop&q=60"
    },
    {
      title: "Academic Projects Lab",
      desc: "Rigorous IEEE capstone project coaching and documentation guidance for B.Tech/M.Tech final reviews.",
      image: "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=400&auto=format&fit=crop&q=60"
    }
  ],
  why_choose_us: [
    {
      title: "Dedicated Instructor Support",
      description: "Receive classroom evaluations, interactive reviews, and coding support directly from experienced instructors and lab assistants."
    },
    {
      title: "Practical Desktop Labs",
      description: "Work on hands-on software platforms, build accounting ledgers in Tally, and deploy network wiring diagrams in actual labs."
    },
    {
      title: "Career Guidance & Referrals",
      description: "Our training support helps graduates find employment openings, preps them for technical testing, and coordinates local referrers."
    },
    {
      title: "Flexible Fee Installments",
      description: "Pay tuition in easy-to-manage installment layouts with transparent cash and digital receipts."
    }
  ],
  testimonials: [
    {
      name: "Amit Patel",
      courseName: "Core Java & Software Programming",
      quote: "The structural focus on writing clean programs and solving coding problems prepared me for actual interviews. The instructors guided me through every lab assignment. I successfully secured an IT career.",
      rating: 5,
      photo: "https://picsum.photos/seed/student-amit/200/200",
      company: "Local Tech Services",
      role: "Junior Java Developer"
    },
    {
      name: "Neha Kulkarni",
      courseName: "PGDCA Diploma",
      quote: "The PGDCA program is extremely thorough. It covers office automation, spreadsheets, and databases. I gained confidence and transitioned into administrative and systems operations.",
      rating: 5,
      photo: "https://picsum.photos/seed/student-neha/200/200",
      company: "Business Enterprise",
      role: "Systems Operator"
    },
    {
      name: "Vikram Sen",
      courseName: "Tally Prime & Financial Accounting",
      quote: "BDPS teaches Tally with real financial books and GST calculations. The lab assistants helped me clear all my accounting doubts immediately. I landed an accounting job locally.",
      rating: 5,
      photo: "https://picsum.photos/seed/student-vikram/200/200",
      company: "Finance Consulting Co.",
      role: "Junior Accountant"
    }
  ],
  partners: ["TCS", "Infosys", "Wipro", "Cognizant", "Accenture", "Tech Mahindra", "HCL Tech", "Local IT Solutions", "Business Accounts Firms"],
  branches: [
    {
      name: "Kakinada Campus (Corporate HQ)",
      address: "Flat No. 1, Sai Prameela Apartment, B-Block, Backside Ulavacharu Restaurant, Nagamallithota Junction, Pithapuram Road, Kakinada - 533003",
      phone: "+91 83099 74799",
      email: "bdpsdocs@gmail.com",
      mapEmbedUrl: "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3815.7196022838426!2d82.25141071112674!3d16.988220084364417!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3a3828414ca0cd97%3A0x88981e6992d9f2d1!2sNagamallithota%20Junction%2C%20Kakinada%2C%20Andhra%20Pradesh%20533003!5e0!3m2!1sen!2sin!4v1720000000000!5m2!1sen!2sin"
    },
    {
      name: "Online Digital Campus",
      address: "Fully Synchronous & Asynchronous Live Learning Management System",
      phone: "+91 83099 74799",
      email: "bdpsdocs@gmail.com",
      mapEmbedUrl: ""
    }
  ]
};

async function main() {
  console.log("Connecting to database to establish CMS table...");
  const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: parseInt(process.env.DB_PORT || '4000'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '123',
    database: process.env.DB_RESOURCES_NAME || process.env.DB_NAME || 'pdf_resources_db',
  });

  try {
    console.log("Creating table visitor_cms_config...");
    await pool.query(`
      CREATE TABLE IF NOT EXISTS visitor_cms_config (
        cms_key VARCHAR(255) PRIMARY KEY,
        cms_value JSON NOT NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    console.log("Table successfully created/verified.");

    console.log("Seeding default BDPS configuration keys...");
    for (const [key, value] of Object.entries(data)) {
      await pool.query(`
        INSERT INTO visitor_cms_config (cms_key, cms_value)
        VALUES (?, ?)
        ON DUPLICATE KEY UPDATE cms_value = VALUES(cms_value)
      `, [key, JSON.stringify(value)]);
      console.log(`- Seeded key: ${key}`);
    }

    console.log("CMS database seeding completed successfully!");
  } catch (error) {
    console.error("Database operation failed:", error);
  } finally {
    await pool.end();
  }
}

main();
