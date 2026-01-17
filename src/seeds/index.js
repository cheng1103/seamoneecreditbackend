import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/database.js';
import {
  Product,
  FAQ,
  Testimonial,
  Admin,
  SiteSettings,
  PageContent,
} from '../models/index.js';

const seedProducts = [
  {
    name: {
      en: 'Personal Loan',
      ms: 'Pinjaman Peribadi',
    },
    slug: 'personal-loan',
    description: {
      en: 'Get instant cash for your personal needs with our flexible personal loan. Whether it\'s for home renovation, medical expenses, education, or debt consolidation, we\'ve got you covered with competitive interest rates starting from 4.88% p.a.',
      ms: 'Dapatkan tunai segera untuk keperluan peribadi anda dengan pinjaman peribadi fleksibel kami. Sama ada untuk pengubahsuaian rumah, perbelanjaan perubatan, pendidikan, atau penyatuan hutang, kami menawarkan kadar faedah kompetitif bermula dari 4.88% p.a.',
    },
    shortDescription: {
      en: 'Flexible personal loan with rates from 4.88% p.a.',
      ms: 'Pinjaman peribadi fleksibel dengan kadar dari 4.88% p.a.',
    },
    features: [
      { en: 'Low interest rates from 4.88% p.a.', ms: 'Kadar faedah rendah dari 4.88% p.a.' },
      { en: 'Loan amount up to RM200,000', ms: 'Jumlah pinjaman sehingga RM200,000' },
      { en: 'Flexible tenure up to 10 years', ms: 'Tempoh fleksibel sehingga 10 tahun' },
      { en: 'Fast approval within 24 hours', ms: 'Kelulusan pantas dalam 24 jam' },
      { en: 'No collateral required', ms: 'Tiada cagaran diperlukan' },
      { en: 'Simple documentation', ms: 'Dokumentasi mudah' },
    ],
    loanAmount: { min: 5000, max: 200000 },
    interestRate: { min: 4.88, max: 18, type: 'flat' },
    tenure: { min: 12, max: 120 },
    processingFee: { type: 'percentage', value: 3 },
    requirements: [
      { en: 'Malaysian citizen or PR', ms: 'Warganegara Malaysia atau PR' },
      { en: 'Age between 21-60 years old', ms: 'Umur antara 21-60 tahun' },
      { en: 'Minimum monthly income RM2,000', ms: 'Pendapatan bulanan minimum RM2,000' },
      { en: 'Employment for at least 6 months', ms: 'Bekerja sekurang-kurangnya 6 bulan' },
    ],
    documents: [
      { en: 'Copy of MyKad (front & back)', ms: 'Salinan MyKad (depan & belakang)' },
      { en: 'Latest 3 months payslip', ms: '3 bulan slip gaji terkini' },
      { en: 'Latest 3 months bank statement', ms: '3 bulan penyata bank terkini' },
      { en: 'Employment confirmation letter', ms: 'Surat pengesahan majikan' },
    ],
    eligibility: {
      minAge: 21,
      maxAge: 60,
      minSalary: 2000,
      employmentTypes: ['employed', 'government', 'self-employed'],
      nationality: ['Malaysian', 'PR'],
    },
    ctosRequired: true,
    ctosFee: 30,
    order: 1,
    isActive: true,
    isFeatured: true,
    seo: {
      title: {
        en: 'Personal Loan Malaysia | Low Interest from 4.88% | SeaMoneeCredit',
        ms: 'Pinjaman Peribadi Malaysia | Faedah Rendah dari 4.88% | SeaMoneeCredit',
      },
      description: {
        en: 'Apply for personal loan in Malaysia with interest rates from 4.88% p.a. Fast approval, loan up to RM200,000, flexible tenure. Apply online now!',
        ms: 'Mohon pinjaman peribadi di Malaysia dengan kadar faedah dari 4.88% p.a. Kelulusan cepat, pinjaman sehingga RM200,000, tempoh fleksibel. Mohon sekarang!',
      },
      keywords: ['personal loan malaysia', 'pinjaman peribadi', 'low interest loan'],
    },
  },
  {
    name: {
      en: 'Business Loan',
      ms: 'Pinjaman Perniagaan',
    },
    slug: 'business-loan',
    description: {
      en: 'Grow your business with our SME financing solutions. Whether you need working capital, equipment financing, or business expansion funds, our business loan offers competitive rates and flexible terms to help your business thrive.',
      ms: 'Kembangkan perniagaan anda dengan penyelesaian pembiayaan PKS kami. Sama ada anda memerlukan modal kerja, pembiayaan peralatan, atau dana pengembangan perniagaan, pinjaman perniagaan kami menawarkan kadar kompetitif dan terma fleksibel.',
    },
    shortDescription: {
      en: 'SME financing for business growth',
      ms: 'Pembiayaan PKS untuk pertumbuhan perniagaan',
    },
    features: [
      { en: 'Loan amount up to RM500,000', ms: 'Jumlah pinjaman sehingga RM500,000' },
      { en: 'Competitive interest rates', ms: 'Kadar faedah kompetitif' },
      { en: 'Flexible repayment terms', ms: 'Terma pembayaran balik fleksibel' },
      { en: 'Quick processing', ms: 'Pemprosesan pantas' },
      { en: 'Minimal documentation', ms: 'Dokumentasi minimum' },
    ],
    loanAmount: { min: 10000, max: 500000 },
    interestRate: { min: 6, max: 18, type: 'flat' },
    tenure: { min: 12, max: 84 },
    processingFee: { type: 'percentage', value: 2 },
    requirements: [
      { en: 'Business registered with SSM', ms: 'Perniagaan berdaftar dengan SSM' },
      { en: 'Business operating for at least 2 years', ms: 'Perniagaan beroperasi sekurang-kurangnya 2 tahun' },
      { en: 'Minimum annual revenue RM100,000', ms: 'Pendapatan tahunan minimum RM100,000' },
    ],
    documents: [
      { en: 'SSM registration documents', ms: 'Dokumen pendaftaran SSM' },
      { en: 'Business bank statements (6 months)', ms: 'Penyata bank perniagaan (6 bulan)' },
      { en: 'Company profile', ms: 'Profil syarikat' },
      { en: 'Financial statements', ms: 'Penyata kewangan' },
    ],
    eligibility: {
      minAge: 21,
      maxAge: 65,
      minSalary: 0,
      employmentTypes: ['self-employed'],
      nationality: ['Malaysian'],
    },
    ctosRequired: true,
    ctosFee: 30,
    order: 2,
    isActive: true,
    isFeatured: true,
    seo: {
      title: {
        en: 'Business Loan Malaysia | SME Financing | SeaMoneeCredit',
        ms: 'Pinjaman Perniagaan Malaysia | Pembiayaan PKS | SeaMoneeCredit',
      },
      description: {
        en: 'Get business loan for your SME with competitive rates. Working capital, equipment financing, business expansion. Quick approval process.',
        ms: 'Dapatkan pinjaman perniagaan untuk PKS anda dengan kadar kompetitif. Modal kerja, pembiayaan peralatan, pengembangan perniagaan.',
      },
      keywords: ['business loan malaysia', 'sme financing', 'pinjaman perniagaan'],
    },
  },
  {
    name: {
      en: 'Car Loan',
      ms: 'Pinjaman Kereta',
    },
    slug: 'car-loan',
    description: {
      en: 'Drive your dream car with our affordable car financing. We offer competitive rates for both new and used vehicles with flexible tenure options.',
      ms: 'Pandu kereta impian anda dengan pembiayaan kereta mampu milik kami. Kami menawarkan kadar kompetitif untuk kenderaan baru dan terpakai dengan pilihan tempoh fleksibel.',
    },
    shortDescription: {
      en: 'Affordable car financing for new & used vehicles',
      ms: 'Pembiayaan kereta mampu milik untuk kenderaan baru & terpakai',
    },
    features: [
      { en: 'Financing up to 90% of car value', ms: 'Pembiayaan sehingga 90% nilai kereta' },
      { en: 'Tenure up to 9 years', ms: 'Tempoh sehingga 9 tahun' },
      { en: 'Competitive interest rates', ms: 'Kadar faedah kompetitif' },
      { en: 'Fast approval process', ms: 'Proses kelulusan pantas' },
    ],
    loanAmount: { min: 20000, max: 300000 },
    interestRate: { min: 3.5, max: 8, type: 'flat' },
    tenure: { min: 12, max: 108 },
    processingFee: { type: 'fixed', value: 500 },
    requirements: [
      { en: 'Malaysian citizen', ms: 'Warganegara Malaysia' },
      { en: 'Age between 21-65 years old', ms: 'Umur antara 21-65 tahun' },
      { en: 'Minimum monthly income RM2,500', ms: 'Pendapatan bulanan minimum RM2,500' },
    ],
    documents: [
      { en: 'Copy of MyKad', ms: 'Salinan MyKad' },
      { en: 'Latest 3 months payslip', ms: '3 bulan slip gaji terkini' },
      { en: 'Vehicle purchase agreement', ms: 'Perjanjian pembelian kenderaan' },
    ],
    eligibility: {
      minAge: 21,
      maxAge: 65,
      minSalary: 2500,
      employmentTypes: ['employed', 'government', 'self-employed'],
      nationality: ['Malaysian'],
    },
    ctosRequired: true,
    ctosFee: 30,
    order: 3,
    isActive: true,
    isFeatured: false,
  },
  {
    name: {
      en: 'Education Loan',
      ms: 'Pinjaman Pendidikan',
    },
    slug: 'education-loan',
    description: {
      en: 'Invest in your future with our education financing. Cover tuition fees, living expenses, and study materials with our flexible education loan.',
      ms: 'Laburkan masa depan anda dengan pembiayaan pendidikan kami. Tampung yuran pengajian, perbelanjaan sara hidup, dan bahan pengajian dengan pinjaman pendidikan fleksibel kami.',
    },
    shortDescription: {
      en: 'Education financing for a brighter future',
      ms: 'Pembiayaan pendidikan untuk masa depan cerah',
    },
    features: [
      { en: 'Cover tuition and living expenses', ms: 'Tampung yuran dan perbelanjaan sara hidup' },
      { en: 'Flexible repayment after graduation', ms: 'Pembayaran balik fleksibel selepas graduasi' },
      { en: 'Competitive interest rates', ms: 'Kadar faedah kompetitif' },
    ],
    loanAmount: { min: 5000, max: 150000 },
    interestRate: { min: 5, max: 12, type: 'flat' },
    tenure: { min: 12, max: 84 },
    processingFee: { type: 'percentage', value: 2 },
    requirements: [
      { en: 'Accepted into recognized institution', ms: 'Diterima ke institusi yang diiktiraf' },
      { en: 'Malaysian citizen', ms: 'Warganegara Malaysia' },
      { en: 'Guarantor required', ms: 'Penjamin diperlukan' },
    ],
    documents: [
      { en: 'Offer letter from institution', ms: 'Surat tawaran dari institusi' },
      { en: 'Copy of MyKad', ms: 'Salinan MyKad' },
      { en: 'Guarantor documents', ms: 'Dokumen penjamin' },
    ],
    eligibility: {
      minAge: 18,
      maxAge: 45,
      minSalary: 0,
      employmentTypes: ['employed', 'government', 'self-employed'],
      nationality: ['Malaysian'],
    },
    ctosRequired: true,
    ctosFee: 30,
    order: 4,
    isActive: true,
    isFeatured: false,
  },
];

const seedFAQs = [
  {
    question: {
      en: 'What are the requirements to apply for a loan?',
      ms: 'Apakah syarat-syarat untuk memohon pinjaman?',
    },
    answer: {
      en: 'To apply for a loan, you need to be a Malaysian citizen or PR, aged 21-60 years old, with a minimum monthly income of RM2,000. You\'ll also need to provide your MyKad, latest payslips, and bank statements.',
      ms: 'Untuk memohon pinjaman, anda perlu warganegara Malaysia atau PR, berumur 21-60 tahun, dengan pendapatan bulanan minimum RM2,000. Anda juga perlu menyediakan MyKad, slip gaji terkini, dan penyata bank.',
    },
    category: 'requirements',
    order: 1,
    isActive: true,
  },
  {
    question: {
      en: 'How long does the approval process take?',
      ms: 'Berapa lama proses kelulusan mengambil masa?',
    },
    answer: {
      en: 'Our approval process typically takes 24-48 hours after receiving complete documentation. In some cases, same-day approval is possible for straightforward applications.',
      ms: 'Proses kelulusan kami biasanya mengambil masa 24-48 jam selepas menerima dokumentasi lengkap. Dalam sesetengah kes, kelulusan pada hari yang sama boleh dilakukan untuk permohonan yang mudah.',
    },
    category: 'application',
    order: 2,
    isActive: true,
  },
  {
    question: {
      en: 'What is the interest rate?',
      ms: 'Berapakah kadar faedah?',
    },
    answer: {
      en: 'Our interest rates start from 4.88% p.a. for personal loans. The actual rate depends on your credit profile, loan amount, and tenure. Our team will provide you with the exact rate upon application review.',
      ms: 'Kadar faedah kami bermula dari 4.88% p.a. untuk pinjaman peribadi. Kadar sebenar bergantung pada profil kredit, jumlah pinjaman, dan tempoh anda. Pasukan kami akan memberikan kadar tepat selepas semakan permohonan.',
    },
    category: 'fees',
    order: 3,
    isActive: true,
  },
  {
    question: {
      en: 'What is CTOS and why do I need to pay RM30?',
      ms: 'Apakah CTOS dan mengapa saya perlu membayar RM30?',
    },
    answer: {
      en: 'CTOS is a credit reporting agency in Malaysia. The RM30 fee covers the cost of running a credit check on your profile, which helps us assess your loan eligibility and offer you the best possible rate.',
      ms: 'CTOS adalah agensi pelaporan kredit di Malaysia. Bayaran RM30 merangkumi kos pemeriksaan kredit pada profil anda, yang membantu kami menilai kelayakan pinjaman dan menawarkan kadar terbaik.',
    },
    category: 'fees',
    order: 4,
    isActive: true,
  },
  {
    question: {
      en: 'Can I apply if I have a bad credit score?',
      ms: 'Bolehkah saya memohon jika saya mempunyai skor kredit yang buruk?',
    },
    answer: {
      en: 'Yes, you can still apply. While credit score is one factor we consider, we take a holistic approach to loan assessment. Contact us to discuss your situation, and we\'ll do our best to find a solution.',
      ms: 'Ya, anda masih boleh memohon. Walaupun skor kredit adalah satu faktor yang kami pertimbangkan, kami mengambil pendekatan holistik dalam penilaian pinjaman. Hubungi kami untuk berbincang tentang situasi anda.',
    },
    category: 'application',
    order: 5,
    isActive: true,
  },
  {
    question: {
      en: 'What documents do I need to provide?',
      ms: 'Apakah dokumen yang perlu saya sediakan?',
    },
    answer: {
      en: 'For personal loans, you\'ll need: MyKad (front & back), latest 3 months payslip, latest 3 months bank statement, and employment confirmation letter. Self-employed applicants need additional business documents.',
      ms: 'Untuk pinjaman peribadi, anda perlu: MyKad (depan & belakang), 3 bulan slip gaji terkini, 3 bulan penyata bank terkini, dan surat pengesahan majikan. Pemohon bekerja sendiri memerlukan dokumen perniagaan tambahan.',
    },
    category: 'requirements',
    order: 6,
    isActive: true,
  },
  {
    question: {
      en: 'How can I make loan repayments?',
      ms: 'Bagaimana saya boleh membuat pembayaran balik pinjaman?',
    },
    answer: {
      en: 'You can make repayments via bank transfer, online banking, or standing instruction from your bank account. We\'ll provide you with all payment details upon loan disbursement.',
      ms: 'Anda boleh membuat pembayaran balik melalui pemindahan bank, perbankan dalam talian, atau arahan tetap dari akaun bank anda. Kami akan memberikan semua butiran pembayaran selepas pengeluaran pinjaman.',
    },
    category: 'payment',
    order: 7,
    isActive: true,
  },
  {
    question: {
      en: 'Is there a penalty for early repayment?',
      ms: 'Adakah penalti untuk pembayaran awal?',
    },
    answer: {
      en: 'Early repayment terms vary depending on your loan agreement. Generally, we offer flexible early settlement options. Please contact us or refer to your loan agreement for specific terms.',
      ms: 'Terma pembayaran awal berbeza bergantung pada perjanjian pinjaman anda. Secara umumnya, kami menawarkan pilihan penyelesaian awal yang fleksibel. Sila hubungi kami atau rujuk perjanjian pinjaman anda.',
    },
    category: 'payment',
    order: 8,
    isActive: true,
  },
];

const seedTestimonials = [
  {
    name: 'Ahmad bin Hassan',
    location: 'Kuala Lumpur',
    rating: 5,
    content: {
      en: 'Excellent service! I got my personal loan approved within 24 hours. The process was smooth and the staff was very helpful. Highly recommend SeaMoneeCredit!',
      ms: 'Perkhidmatan cemerlang! Pinjaman peribadi saya diluluskan dalam 24 jam. Proses lancar dan kakitangan sangat membantu. Sangat mengesyorkan SeaMoneeCredit!',
    },
    loanType: 'Personal Loan',
    occupation: 'Engineer',
    isActive: true,
    isFeatured: true,
    order: 1,
  },
  {
    name: 'Siti Aminah',
    location: 'Selangor',
    rating: 5,
    content: {
      en: 'I was worried about my credit score, but SeaMoneeCredit still helped me get a loan. Very professional and understanding team.',
      ms: 'Saya risau tentang skor kredit saya, tetapi SeaMoneeCredit masih membantu saya mendapat pinjaman. Pasukan yang sangat profesional dan memahami.',
    },
    loanType: 'Personal Loan',
    occupation: 'Teacher',
    isActive: true,
    isFeatured: true,
    order: 2,
  },
  {
    name: 'Raj Kumar',
    location: 'Penang',
    rating: 5,
    content: {
      en: 'Got my business loan quickly with minimal paperwork. The interest rate is very competitive compared to banks. Thank you SeaMoneeCredit!',
      ms: 'Dapat pinjaman perniagaan dengan cepat dan kertas kerja minimum. Kadar faedah sangat kompetitif berbanding bank. Terima kasih SeaMoneeCredit!',
    },
    loanType: 'Business Loan',
    occupation: 'Business Owner',
    isActive: true,
    isFeatured: true,
    order: 3,
  },
  {
    name: 'Lee Wei Ming',
    location: 'Johor Bahru',
    rating: 4,
    content: {
      en: 'Fast approval and friendly staff. The online application process was very convenient. Would definitely use their service again.',
      ms: 'Kelulusan pantas dan kakitangan mesra. Proses permohonan dalam talian sangat mudah. Pasti akan guna perkhidmatan mereka lagi.',
    },
    loanType: 'Personal Loan',
    occupation: 'Sales Executive',
    isActive: true,
    isFeatured: false,
    order: 4,
  },
];

const seedAdmin = {
  username: 'admin',
  email: 'admin@seamoneecredit.com',
  password: 'Admin@123456',
  name: 'System Administrator',
  role: 'super-admin',
  isActive: true,
};

const seedSiteSettings = {
  siteName: 'SeaMoneeCredit',
  tagline: {
    en: 'Your Trusted Financial Partner',
    ms: 'Rakan Kewangan Anda Yang Dipercayai',
  },
  contact: {
    phone: '+60-3-XXXX-XXXX',
    whatsapp: '+60-12-XXX-XXXX',
    email: 'info@seamoneecredit.com',
    address: {
      en: 'Level XX, Tower X, Jalan XXXX, 50000 Kuala Lumpur, Malaysia',
      ms: 'Aras XX, Menara X, Jalan XXXX, 50000 Kuala Lumpur, Malaysia',
    },
    googleMapsUrl:
      'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3984.0233374090897!2d101.69236347609481!3d3.152481153251457!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31cc36260c358221%3A0x8bb2745078e1bc6e!2sKuala%20Lumpur%20City%20Centre!5e0!3m2!1sen!2smy!4v1710000000000!5m2!1sen!2smy',
    geo: {
      lat: 3.15248,
      lng: 101.7033,
    },
  },
  businessHours: {
    en: 'Monday - Friday: 9:00 AM - 6:00 PM | Saturday: 9:00 AM - 1:00 PM',
    ms: 'Isnin - Jumaat: 9:00 PG - 6:00 PTG | Sabtu: 9:00 PG - 1:00 PTG',
  },
  social: {
    facebook: 'https://facebook.com/seamoneecredit',
    instagram: 'https://instagram.com/seamoneecredit',
  },
  features: {
    showWhatsappButton: true,
    showLoanCalculator: true,
    enableBlog: true,
    enableTestimonials: true,
  },
  legal: {
    companyName: 'SeaMonee Credit Sdn Bhd',
    registrationNumber: 'XXXXXXXXX-X',
    licenseNumber: 'XXXXX/XX/XX/XXXX',
  },
  locations: [
    {
      slug: 'kuala-lumpur',
      name: {
        en: 'Kuala Lumpur HQ',
        ms: 'HQ Kuala Lumpur',
      },
      summary: {
        en: 'Central office for Klang Valley customers, offering walk-in consultations and same-day approvals.',
        ms: 'Pejabat utama untuk pelanggan Lembah Klang, menyediakan konsultasi walk-in dan kelulusan hari yang sama.',
      },
      address: {
        en: 'Level 35, Menara City, Jalan Ampang, 50450 Kuala Lumpur',
        ms: 'Tingkat 35, Menara City, Jalan Ampang, 50450 Kuala Lumpur',
      },
      phone: '+60 3-2710 8888',
      whatsapp: '+60 11-1234 8888',
      hours: {
        en: 'Monday-Friday: 9:00 AM – 6:00 PM',
        ms: 'Isnin-Jumaat: 9:00 AM – 6:00 PM',
      },
      mapEmbedUrl:
        'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3984.0233374090897!2d101.69236347609481!3d3.152481153251457!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31cc36260c358221%3A0x8bb2745078e1bc6e!2sKuala%20Lumpur%20City%20Centre!5e0!3m2!1sen!2smy!4v1710000000000!5m2!1sen!2smy',
      geo: { lat: 3.15248, lng: 101.7033 },
      services: [
        {
          en: 'Same-day loan approvals for salaried & business owners',
          ms: 'Kelulusan pinjaman hari sama untuk pekerja & usahawan',
        },
        {
          en: 'CTOS / CCRIS health check with mitigation tips',
          ms: 'Semakan CTOS / CCRIS bersama panduan pemulihan',
        },
        {
          en: 'SME working capital bridging and refinancing',
          ms: 'Jambatan modal kerja PKS dan pembiayaan semula',
        },
      ],
      areasServed: [
        { en: 'Bukit Bintang & KLCC', ms: 'Bukit Bintang & KLCC' },
        { en: 'Petaling Jaya & Damansara', ms: 'Petaling Jaya & Damansara' },
        { en: 'Cheras & Ampang', ms: 'Cheras & Ampang' },
        { en: 'Shah Alam & Subang', ms: 'Shah Alam & Subang' },
      ],
      faqs: [
        {
          question: {
            en: 'Do I need an appointment to visit the Kuala Lumpur HQ?',
            ms: 'Perlukah saya membuat janji temu sebelum ke HQ Kuala Lumpur?',
          },
          answer: {
            en: 'Walk-ins are welcomed during business hours, but we recommend booking a slot via WhatsApp so a lending specialist can prepare your documents in advance.',
            ms: 'Walk-in dialu-alukan pada waktu pejabat, namun kami syorkan tempah slot melalui WhatsApp supaya pegawai pinjaman kami boleh menyediakan dokumen lebih awal.',
          },
        },
        {
          question: {
            en: 'Can foreign workers or expatriates apply at this branch?',
            ms: 'Bolehkah pekerja asing atau ekspatriat memohon di cawangan ini?',
          },
          answer: {
            en: 'Yes, the HQ regularly handles expatriate cases. Bring your passport, employment contract, and local guarantor details for faster review.',
            ms: 'Ya, HQ kerap mengurus permohonan ekspatriat. Bawa pasport, kontrak pekerjaan dan maklumat penjamin tempatan untuk semakan lebih pantas.',
          },
        },
      ],
      ratingSummary: { score: 4.9, count: 220 },
    },
    {
      slug: 'penang',
      name: {
        en: 'Penang Service Hub',
        ms: 'Hab Perkhidmatan Pulau Pinang',
      },
      summary: {
        en: 'Northern region branch serving Penang and Kedah customers with bilingual consultants.',
        ms: 'Cawangan wilayah utara untuk pelanggan Pulau Pinang dan Kedah dengan perunding dwibahasa.',
      },
      address: {
        en: '7th Floor, Bayfront Tower, Lebuh Pantai, 10300 George Town, Penang',
        ms: 'Tingkat 7, Bayfront Tower, Lebuh Pantai, 10300 George Town, Pulau Pinang',
      },
      phone: '+60 4-220 6688',
      whatsapp: '+60 12-556 6688',
      hours: {
        en: 'Monday-Friday: 9:30 AM – 5:30 PM',
        ms: 'Isnin-Jumaat: 9:30 AM – 5:30 PM',
      },
      mapEmbedUrl:
        'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3971.9923581960545!2d100.3327569750035!3d5.416384735439908!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x304ac394a9a77593%3A0xa8b5ef17ada1104c!2sGeorge%20Town%2C%20Penang!5e0!3m2!1sen!2smy!4v1710000000001!5m2!1sen!2smy',
      geo: { lat: 5.41638, lng: 100.3328 },
      services: [
        {
          en: 'Bilingual consultations (English / Bahasa / Mandarin)',
          ms: 'Konsultasi dwibahasa (Inggeris / Bahasa / Mandarin)',
        },
        {
          en: 'SME export financing & invoice factoring guidance',
          ms: 'Panduan pembiayaan eksport PKS & faktoring invois',
        },
        {
          en: 'Personal loan restructuring for mainland homeowners',
          ms: 'Penyusunan semula pinjaman peribadi untuk pemilik rumah tanah besar',
        },
      ],
      areasServed: [
        { en: 'George Town & Tanjung Tokong', ms: 'George Town & Tanjung Tokong' },
        { en: 'Bayan Lepas & Batu Maung', ms: 'Bayan Lepas & Batu Maung' },
        { en: 'Butterworth & Bukit Mertajam', ms: 'Butterworth & Bukit Mertajam' },
        { en: 'Kulim & Sungai Petani', ms: 'Kulim & Sungai Petani' },
      ],
      faqs: [
        {
          question: {
            en: 'Can Kedah applicants use the Penang service hub?',
            ms: 'Adakah pemohon dari Kedah boleh menggunakan hab Pulau Pinang?',
          },
          answer: {
            en: 'Yes. We frequently host hybrid video calls for Kedah customers and arrange document drop-offs at partner co-working spaces.',
            ms: 'Boleh. Kami sering mengadakan panggilan video hibrid untuk pelanggan Kedah dan mengatur penyerahan dokumen di ruang kerja rakan kongsi.',
          },
        },
        {
          question: {
            en: 'Do you offer Islamic financing alternatives here?',
            ms: 'Adakah pembiayaan patuh Syariah ditawarkan di sini?',
          },
          answer: {
            en: 'We provide Shariah-compliant referral partners in Penang. Inform our consultant during your visit so we can match you to the correct panel.',
            ms: 'Kami menyediakan rakan rujukan patuh Syariah di Pulau Pinang. Maklumkan kepada perunding ketika lawatan agar kami boleh padankan anda dengan panel yang sesuai.',
          },
        },
      ],
      ratingSummary: { score: 4.8, count: 140 },
    },
    {
      slug: 'johor-bahru',
      name: {
        en: 'Johor Bahru Service Centre',
        ms: 'Pusat Perkhidmatan Johor Bahru',
      },
      summary: {
        en: 'Southern hub that supports Johor SMEs, cross-border earners, and Singapore commuters.',
        ms: 'Hab selatan yang menyokong PKS Johor, pendapatan rentas sempadan, dan komuter Singapura.',
      },
      address: {
        en: 'Suite 18-05, Zenith Mall, Jalan Trus, 80000 Johor Bahru, Johor',
        ms: 'Suite 18-05, Zenith Mall, Jalan Trus, 80000 Johor Bahru, Johor',
      },
      phone: '+60 7-222 3388',
      whatsapp: '+60 17-722 3388',
      hours: {
        en: 'Monday-Friday: 9:00 AM – 6:00 PM',
        ms: 'Isnin-Jumaat: 9:00 AM – 6:00 PM',
      },
      mapEmbedUrl:
        'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3988.409730774232!2d103.75752347599661!3d1.4581647989514713!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31da12f30902d9a9%3A0x321683a81c146c7f!2sJohor%20Bahru!5e0!3m2!1sen!2smy!4v1710000000002!5m2!1sen!2smy',
      geo: { lat: 1.45816, lng: 103.7632 },
      services: [
        {
          en: 'Cross-border income assessment (SGD & MYR payslips)',
          ms: 'Penilaian pendapatan rentas sempadan (slip gaji SGD & MYR)',
        },
        {
          en: 'SME equipment financing for Iskandar & Pasir Gudang',
          ms: 'Pembiayaan peralatan PKS untuk Iskandar & Pasir Gudang',
        },
        {
          en: 'Weekend WhatsApp concierge for commuters',
          ms: 'Konsierge WhatsApp hujung minggu untuk komuter',
        },
      ],
      areasServed: [
        { en: 'Johor Bahru City & Stulang', ms: 'Bandaraya Johor Bahru & Stulang' },
        { en: 'Skudai & Bukit Indah', ms: 'Skudai & Bukit Indah' },
        { en: 'Iskandar Puteri & Gelang Patah', ms: 'Iskandar Puteri & Gelang Patah' },
        { en: 'Pasir Gudang & Masai', ms: 'Pasir Gudang & Masai' },
      ],
      faqs: [
        {
          question: {
            en: 'Can I apply using Singapore payslips at the Johor Bahru branch?',
            ms: 'Bolehkah saya memohon menggunakan slip gaji Singapura di cawangan Johor Bahru?',
          },
          answer: {
            en: 'Yes. Bring six months of SGD payslips and bank statements; our consultants will convert them to MYR for affordability calculations.',
            ms: 'Boleh. Bawa slip gaji dan penyata bank SGD enam bulan; perunding kami akan menukarnya ke MYR untuk pengiraan kemampuan.',
          },
        },
        {
          question: {
            en: 'Is Saturday consultation available in Johor Bahru?',
            ms: 'Adakah konsultasi hari Sabtu tersedia di Johor Bahru?',
          },
          answer: {
            en: 'We open selected Saturdays by appointment. Message our WhatsApp concierge to secure your slot two days in advance.',
            ms: 'Kami dibuka pada Sabtu terpilih melalui janji temu. Hubungi konsierge WhatsApp kami untuk menempah slot sekurang-kurangnya dua hari lebih awal.',
          },
        },
      ],
      ratingSummary: { score: 4.85, count: 160 },
    },
    {
      slug: 'kota-kinabalu',
      name: {
        en: 'Kota Kinabalu Advisory Suite',
        ms: 'Suite Perunding Kota Kinabalu',
      },
      summary: {
        en: 'East Malaysia specialists handling Sabah/Sarawak applicants with hybrid video appointments.',
        ms: 'Pakar Malaysia Timur yang mengurus pemohon Sabah/Sarawak dengan temu janji video hibrid.',
      },
      address: {
        en: 'Unit 12-01, Bayview Tower, Jalan Gaya, 88000 Kota Kinabalu, Sabah',
        ms: 'Unit 12-01, Bayview Tower, Jalan Gaya, 88000 Kota Kinabalu, Sabah',
      },
      phone: '+60 88-488 660',
      whatsapp: '+60 13-880 6600',
      hours: {
        en: 'Monday-Friday: 9:30 AM – 5:30 PM',
        ms: 'Isnin-Jumaat: 9:30 AM – 5:30 PM',
      },
      mapEmbedUrl:
        'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d996.4375420818984!2d116.07345687517761!3d5.982600792056922!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x323b69c2b1c67b4b%3A0xe4df1fb1df2b15f8!2sKota%20Kinabalu!5e0!3m2!1sen!2smy!4v1710000000003!5m2!1sen!2smy',
      geo: { lat: 5.983, lng: 116.0735 },
      services: [
        {
          en: 'Hybrid video consultations for Sabah & Sarawak clients',
          ms: 'Konsultasi video hibrid untuk pelanggan Sabah & Sarawak',
        },
        {
          en: 'Business financing for tourism and logistics operators',
          ms: 'Pembiayaan perniagaan untuk pengendali pelancongan dan logistik',
        },
        {
          en: 'Document courier coordination to West Malaysia partners',
          ms: 'Penyelarasan kurier dokumen ke rakan kongsi Semenanjung',
        },
      ],
      areasServed: [
        { en: 'Kota Kinabalu & Penampang', ms: 'Kota Kinabalu & Penampang' },
        { en: 'Tuaran & Kota Belud', ms: 'Tuaran & Kota Belud' },
        { en: 'Sandakan (remote via video)', ms: 'Sandakan (jauh melalui video)' },
        { en: 'Kuching / Miri applicants', ms: 'Pemohon Kuching / Miri' },
      ],
      faqs: [
        {
          question: {
            en: 'How do remote applicants sign loan documents?',
            ms: 'Bagaimana pemohon jarak jauh menandatangani dokumen pinjaman?',
          },
          answer: {
            en: 'We arrange e-signature with courier verification. Physical originals can be shipped via trusted partners within 48 hours.',
            ms: 'Kami mengatur tandatangan elektronik dengan pengesahan kurier. Salinan asal fizikal boleh dihantar melalui rakan kurier dipercayai dalam 48 jam.',
          },
        },
        {
          question: {
            en: 'Can Sabah borrowers get disbursement in West Malaysia bank accounts?',
            ms: 'Bolehkah peminjam Sabah menerima pelepasan ke akaun bank Semenanjung?',
          },
          answer: {
            en: 'Yes, as long as you maintain a Malaysian bank account. Provide the account confirmation letter during verification.',
            ms: 'Boleh, asalkan anda mempunyai akaun bank Malaysia. Sertakan surat pengesahan akaun ketika proses verifikasi.',
          },
        },
      ],
      ratingSummary: { score: 4.72, count: 110 },
    },
    {
      slug: 'ipoh',
      name: {
        en: 'Ipoh Satellite Office',
        ms: 'Pejabat Satelit Ipoh',
      },
      summary: {
        en: 'Central Perak support centre assisting agriculture and manufacturing borrowers.',
        ms: 'Pusat sokongan Perak tengah yang membantu peminjam sektor pertanian dan pembuatan.',
      },
      address: {
        en: 'Level 9, Greentown Business Park, Jalan Dato Seri Ahmad Said, 30450 Ipoh, Perak',
        ms: 'Tingkat 9, Greentown Business Park, Jalan Dato Seri Ahmad Said, 30450 Ipoh, Perak',
      },
      phone: '+60 5-255 7700',
      whatsapp: '+60 18-255 7700',
      hours: {
        en: 'Monday-Friday: 9:00 AM – 5:30 PM',
        ms: 'Isnin-Jumaat: 9:00 AM – 5:30 PM',
      },
      mapEmbedUrl:
        'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3976.36763745802!2d101.09134977500679!3d4.597479642537666!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31caec57a93d8fab%3A0xf0f3f271e96a1d69!2sIpoh%2C%20Perak!5e0!3m2!1sen!2smy!4v1710000000004!5m2!1sen!2smy',
      geo: { lat: 4.59748, lng: 101.0909 },
      services: [
        {
          en: 'Agriculture equipment financing advisory',
          ms: 'Nasihat pembiayaan peralatan pertanian',
        },
        {
          en: 'Personal consolidation plans for educators & civil servants',
          ms: 'Pelan penyatuan peribadi untuk pendidik & penjawat awam',
        },
        {
          en: 'Manufacturing working capital facilities',
          ms: 'Kemudahan modal kerja perkilangan',
        },
      ],
      areasServed: [
        { en: 'Ipoh & Greentown', ms: 'Ipoh & Greentown' },
        { en: 'Chemor & Tanjong Rambutan', ms: 'Chemor & Tanjong Rambutan' },
        { en: 'Gopeng & Kampar', ms: 'Gopeng & Kampar' },
        { en: 'Tapah & Slim River', ms: 'Tapah & Slim River' },
      ],
      faqs: [
        {
          question: {
            en: 'Do you accept agricultural land grants as supporting documents?',
            ms: 'Adakah geran tanah pertanian boleh digunakan sebagai dokumen sokongan?',
          },
          answer: {
            en: 'Yes, land grants help us verify ownership when structuring larger-ticket financing for farmers.',
            ms: 'Ya, geran tanah membantu kami mengesahkan pemilikan apabila menstruktur pembiayaan nilai tinggi untuk petani.',
          },
        },
        {
          question: {
            en: 'Can I switch disbursement to an Ipoh co-operative bank?',
            ms: 'Bolehkah saya menukar pelepasan ke bank koperasi di Ipoh?',
          },
          answer: {
            en: 'We can disburse to most Malaysian banks. Provide the branch SWIFT/BIC details during the agreement signing.',
            ms: 'Kami boleh melepaskan dana ke kebanyakan bank Malaysia. Berikan butiran SWIFT/BIC cawangan semasa menandatangani perjanjian.',
          },
        },
      ],
      ratingSummary: { score: 4.75, count: 95 },
    },
  ],
};

const seedHomePageContent = {
  page: 'home',
  sections: {
    hero: {
      title: {
        en: 'Fast & Easy Personal Loans',
        ms: 'Pinjaman Peribadi Pantas & Mudah',
      },
      subtitle: {
        en: 'Get approved in 24 hours with interest rates from 4.88% p.a.',
        ms: 'Dapatkan kelulusan dalam 24 jam dengan kadar faedah dari 4.88% p.a.',
      },
      cta: {
        text: { en: 'Apply Now', ms: 'Mohon Sekarang' },
        url: '/apply',
      },
    },
    whyChooseUs: {
      title: {
        en: 'Why Choose SeaMoneeCredit?',
        ms: 'Mengapa Pilih SeaMoneeCredit?',
      },
      items: [
        {
          title: { en: 'Fast Approval', ms: 'Kelulusan Pantas' },
          description: {
            en: 'Get your loan approved within 24 hours',
            ms: 'Dapatkan kelulusan pinjaman dalam 24 jam',
          },
          icon: 'clock',
        },
        {
          title: { en: 'Low Interest Rates', ms: 'Kadar Faedah Rendah' },
          description: {
            en: 'Competitive rates starting from 4.88% p.a.',
            ms: 'Kadar kompetitif bermula dari 4.88% p.a.',
          },
          icon: 'percent',
        },
        {
          title: { en: 'Flexible Terms', ms: 'Terma Fleksibel' },
          description: {
            en: 'Choose tenure up to 10 years',
            ms: 'Pilih tempoh sehingga 10 tahun',
          },
          icon: 'calendar',
        },
        {
          title: { en: 'Easy Process', ms: 'Proses Mudah' },
          description: {
            en: 'Simple documentation and online application',
            ms: 'Dokumentasi mudah dan permohonan dalam talian',
          },
          icon: 'file-text',
        },
      ],
    },
    howItWorks: {
      title: {
        en: 'How It Works',
        ms: 'Cara Ia Berfungsi',
      },
      items: [
        {
          title: { en: 'Apply Online', ms: 'Mohon Dalam Talian' },
          description: {
            en: 'Fill out our simple online application form',
            ms: 'Isi borang permohonan dalam talian yang mudah',
          },
        },
        {
          title: { en: 'Submit Documents', ms: 'Hantar Dokumen' },
          description: {
            en: 'Upload your required documents',
            ms: 'Muat naik dokumen yang diperlukan',
          },
        },
        {
          title: { en: 'Get Approved', ms: 'Dapatkan Kelulusan' },
          description: {
            en: 'Receive approval within 24 hours',
            ms: 'Terima kelulusan dalam 24 jam',
          },
        },
        {
          title: { en: 'Receive Funds', ms: 'Terima Dana' },
          description: {
            en: 'Get your money directly in your account',
            ms: 'Dapatkan wang terus ke akaun anda',
          },
        },
      ],
    },
  },
  seo: {
    title: {
      en: 'Personal Loan Malaysia | Fast Approval from 4.88% | SeaMoneeCredit',
      ms: 'Pinjaman Peribadi Malaysia | Kelulusan Pantas dari 4.88% | SeaMoneeCredit',
    },
    description: {
      en: 'Apply for personal loan in Malaysia with interest rates from 4.88% p.a. Fast 24-hour approval, loan up to RM200,000. Apply online now!',
      ms: 'Mohon pinjaman peribadi di Malaysia dengan kadar faedah dari 4.88% p.a. Kelulusan 24 jam, pinjaman sehingga RM200,000. Mohon sekarang!',
    },
  },
  isActive: true,
};

const runSeed = async () => {
  try {
    await connectDB();
    console.log('Connected to MongoDB');

    // Clear existing data
    console.log('Clearing existing data...');
    await Promise.all([
      Product.deleteMany({}),
      FAQ.deleteMany({}),
      Testimonial.deleteMany({}),
      Admin.deleteMany({}),
      SiteSettings.deleteMany({}),
      PageContent.deleteMany({}),
    ]);

    // Seed data
    console.log('Seeding products...');
    await Product.insertMany(seedProducts);

    console.log('Seeding FAQs...');
    await FAQ.insertMany(seedFAQs);

    console.log('Seeding testimonials...');
    await Testimonial.insertMany(seedTestimonials);

    console.log('Seeding admin...');
    await Admin.create(seedAdmin);

    console.log('Seeding site settings...');
    await SiteSettings.create(seedSiteSettings);

    console.log('Seeding page content...');
    await PageContent.create(seedHomePageContent);

    console.log('');
    console.log('✅ Database seeded successfully!');
    console.log('');
    console.log('Default Admin Credentials:');
    console.log('  Username: admin');
    console.log('  Password: Admin@123456');
    console.log('');
    console.log('⚠️  Please change the admin password after first login!');
    console.log('');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

runSeed();
