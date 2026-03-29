import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding AVMS VisitGuard Insurance database...')

  // Clean existing data in reverse dependency order
  await prisma.alert.deleteMany()
  await prisma.transaction.deleteMany()
  await prisma.insuranceRecord.deleteMany()
  await prisma.guest.deleteMany()
  await prisma.user.deleteMany()
  await prisma.hotel.deleteMany()
  await prisma.insurer.deleteMany()
  await prisma.personOfInterest.deleteMany()
  await prisma.missingPerson.deleteMany()
  await prisma.revenueConfig.deleteMany()

  console.log('Cleared existing data.')

  // ─── INSURERS ──────────────────────────────────────────────────────────────────

  const aiico = await prisma.insurer.create({
    data: {
      name: 'AIICO Insurance Plc',
      naicomLicense: 'NAICOM-LIC-0042',
      rcNumber: 'RC-28379',
      email: 'aiico@insurance.com',
      phone: '+234-1-270-0494',
      bankName: 'Zenith Bank',
      accountNumber: '2014789321',
      walletBalance: 4250000.0,
      totalRecords: 156,
      premiumCollected: 2847500.0,
      status: 'active',
    },
  })

  const leadway = await prisma.insurer.create({
    data: {
      name: 'Leadway Assurance',
      naicomLicense: 'NAICOM-LIC-0018',
      rcNumber: 'RC-11483',
      email: 'contact@leadway.com',
      phone: '+234-1-271-5640',
      bankName: 'GTBank',
      accountNumber: '0124567890',
      walletBalance: 3180000.0,
      totalRecords: 132,
      premiumCollected: 2156250.0,
      status: 'active',
    },
  })

  const axaMansard = await prisma.insurer.create({
    data: {
      name: 'AXA Mansard',
      naicomLicense: 'NAICOM-LIC-0035',
      rcNumber: 'RC-34621',
      email: 'info@axamansard.com',
      phone: '+234-1-448-5752',
      bankName: 'FirstBank',
      accountNumber: '3078912456',
      walletBalance: 1920000.0,
      totalRecords: 98,
      premiumCollected: 1531250.0,
      status: 'active',
    },
  })

  console.log('Created 3 insurers.')

  // ─── HOTELS ────────────────────────────────────────────────────────────────────

  const hotels = await Promise.all([
    prisma.hotel.create({
      data: {
        name: 'Grand Towers Hotel',
        starRating: 5,
        address: '12 Adeola Odeku Street, Victoria Island',
        state: 'Lagos',
        phone: '+234-1-461-2000',
        email: 'reservations@grandtowers.ng',
        insurerId: aiico.id,
        totalGuests: 347,
        pendingPayments: 12,
        complianceStatus: 'compliant',
        complianceScore: 95,
        lastPayment: new Date('2026-03-25'),
      },
    }),
    prisma.hotel.create({
      data: {
        name: 'Abuja Continental',
        starRating: 4,
        address: '45 Aminu Kano Crescent, Wuse II',
        state: 'Abuja',
        phone: '+234-9-461-5000',
        email: 'info@abujacontinental.com',
        insurerId: leadway.id,
        totalGuests: 213,
        pendingPayments: 5,
        complianceStatus: 'compliant',
        complianceScore: 88,
        lastPayment: new Date('2026-03-22'),
      },
    }),
    prisma.hotel.create({
      data: {
        name: 'Calabar Marriott',
        starRating: 4,
        address: '8 Marian Road, Calabar',
        state: 'Cross River',
        phone: '+234-87-234-1100',
        email: 'info@calabarmarriott.com',
        insurerId: axaMansard.id,
        totalGuests: 124,
        pendingPayments: 3,
        complianceStatus: 'compliant',
        complianceScore: 92,
        lastPayment: new Date('2026-03-20'),
      },
    }),
    prisma.hotel.create({
      data: {
        name: 'Kano Durbar Hotel',
        starRating: 3,
        address: '22 Bompai Road, Nasarawa',
        state: 'Kano',
        phone: '+234-64-312-7800',
        email: 'bookings@kanodurbar.com',
        insurerId: aiico.id,
        totalGuests: 89,
        pendingPayments: 18,
        complianceStatus: 'partial',
        complianceScore: 62,
        lastPayment: new Date('2026-02-15'),
      },
    }),
    prisma.hotel.create({
      data: {
        name: 'Transcorp Hilton',
        starRating: 5,
        address: '1 Aguiyi Ironsi Street, Maitama',
        state: 'Abuja',
        phone: '+234-9-413-4000',
        email: 'reservations@transcorphilton.com',
        insurerId: leadway.id,
        totalGuests: 512,
        pendingPayments: 2,
        complianceStatus: 'compliant',
        complianceScore: 98,
        lastPayment: new Date('2026-03-27'),
      },
    }),
    prisma.hotel.create({
      data: {
        name: 'Eko Hotels & Suites',
        starRating: 5,
        address: '1415 Adetokunbo Ademola Street, Victoria Island',
        state: 'Lagos',
        phone: '+234-1-277-5000',
        email: 'info@ekohotels.com',
        insurerId: aiico.id,
        totalGuests: 428,
        pendingPayments: 8,
        complianceStatus: 'compliant',
        complianceScore: 91,
        lastPayment: new Date('2026-03-24'),
      },
    }),
    prisma.hotel.create({
      data: {
        name: 'Le Meridien Ogeyi',
        starRating: 4,
        address: '45 Tombia Street, GRA Phase II, Port Harcourt',
        state: 'Rivers',
        phone: '+234-84-230-3100',
        email: 'reservations@lemogeyi.com',
        insurerId: axaMansard.id,
        totalGuests: 176,
        pendingPayments: 6,
        complianceStatus: 'partial',
        complianceScore: 74,
        lastPayment: new Date('2026-03-10'),
      },
    }),
    prisma.hotel.create({
      data: {
        name: 'Sheraton Lagos',
        starRating: 5,
        address: '30 Mobolaji Bank Anthony Way, Ikeja',
        state: 'Lagos',
        phone: '+234-1-280-0100',
        email: 'reservations@sheratonlagos.com',
        insurerId: leadway.id,
        totalGuests: 389,
        pendingPayments: 4,
        complianceStatus: 'compliant',
        complianceScore: 96,
        lastPayment: new Date('2026-03-26'),
      },
    }),
  ])

  console.log('Created 8 hotels.')

  // ─── USERS ─────────────────────────────────────────────────────────────────────

  const salt = await bcrypt.genSalt(10)

  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'admin@avms.gov.ng',
        password: await bcrypt.hash('Admin@2026', salt),
        name: 'Dr. Amina Bello',
        phone: '+234-803-456-7890',
        role: 'ADMIN',
        portal: 'admin',
        status: 'active',
        avatar: 'AB',
        lastLogin: new Date('2026-03-28T08:15:00'),
      },
    }),
    prisma.user.create({
      data: {
        email: 'manager@grandhotel.com',
        password: await bcrypt.hash('Hotel@2026', salt),
        name: 'Emeka Okonkwo',
        phone: '+234-806-234-1122',
        role: 'HOTEL_MANAGER',
        portal: 'hotel',
        status: 'active',
        avatar: 'EO',
        hotelId: hotels[0].id, // Grand Towers Hotel
        lastLogin: new Date('2026-03-28T07:45:00'),
      },
    }),
    prisma.user.create({
      data: {
        email: 'agent@aiico.com',
        password: await bcrypt.hash('Insure@2026', salt),
        name: 'Fatima Al-Hassan',
        phone: '+234-812-789-0011',
        role: 'INSURANCE_AGENT',
        portal: 'insurer',
        status: 'active',
        avatar: 'FA',
        insurerId: aiico.id,
        lastLogin: new Date('2026-03-27T16:30:00'),
      },
    }),
    prisma.user.create({
      data: {
        email: 'inspector@ntda.gov.ng',
        password: await bcrypt.hash('NTDC@2026', salt),
        name: 'Barr. Ibrahim Musa',
        phone: '+234-809-345-6677',
        role: 'NTDC_INSPECTOR',
        portal: 'ntdc',
        status: 'active',
        avatar: 'IM',
        lastLogin: new Date('2026-03-26T14:20:00'),
      },
    }),
    prisma.user.create({
      data: {
        email: 'intel@dss.gov.ng',
        password: await bcrypt.hash('DSS@2026', salt),
        name: 'Col. James Okoro',
        phone: '+234-802-111-2233',
        role: 'LAW_ENFORCEMENT',
        portal: 'law',
        status: 'active',
        avatar: 'JO',
        lastLogin: new Date('2026-03-28T06:00:00'),
      },
    }),
  ])

  console.log('Created 5 users.')

  // ─── GUESTS ────────────────────────────────────────────────────────────────────

  const guests = await Promise.all([
    // Hotel 1 - Grand Towers Hotel (Lagos)
    prisma.guest.create({
      data: {
        firstName: 'Oluwaseun',
        lastName: 'Adeyemi',
        nationality: 'Nigerian',
        dob: new Date('1985-06-15'),
        nin: '22345678901',
        phone: '+234-803-555-0101',
        email: 'seun.adeyemi@gmail.com',
        hotelId: hotels[0].id,
        roomNumber: '501',
        checkIn: new Date('2026-03-25'),
        checkOut: new Date('2026-03-30'),
        purpose: 'Business conference',
        numberOfGuests: 1,
        insuranceStatus: 'insured',
      },
    }),
    prisma.guest.create({
      data: {
        firstName: 'James',
        lastName: 'Mitchell',
        nationality: 'British',
        dob: new Date('1978-11-22'),
        passportNumber: 'GB8827156',
        phone: '+44-7700-900123',
        email: 'j.mitchell@outlook.co.uk',
        hotelId: hotels[0].id,
        roomNumber: '312',
        checkIn: new Date('2026-03-26'),
        checkOut: new Date('2026-04-02'),
        purpose: 'Tourism',
        numberOfGuests: 2,
        insuranceStatus: 'insured',
      },
    }),
    prisma.guest.create({
      data: {
        firstName: 'Chidinma',
        lastName: 'Eze',
        nationality: 'Nigerian',
        dob: new Date('1992-03-08'),
        nin: '33456789012',
        phone: '+234-705-332-4455',
        email: 'chidinma.eze@yahoo.com',
        hotelId: hotels[0].id,
        roomNumber: '205',
        checkIn: new Date('2026-03-27'),
        checkOut: new Date('2026-03-29'),
        purpose: 'Wedding ceremony',
        numberOfGuests: 1,
        insuranceStatus: 'pending',
      },
    }),
    // Hotel 2 - Abuja Continental
    prisma.guest.create({
      data: {
        firstName: 'Sarah',
        lastName: 'Johnson',
        nationality: 'American',
        dob: new Date('1990-09-12'),
        passportNumber: 'US5543218',
        phone: '+1-555-0134',
        email: 'sarah.j@gmail.com',
        hotelId: hotels[1].id,
        roomNumber: '418',
        checkIn: new Date('2026-03-24'),
        checkOut: new Date('2026-03-31'),
        purpose: 'Diplomatic visit',
        numberOfGuests: 1,
        insuranceStatus: 'insured',
      },
    }),
    prisma.guest.create({
      data: {
        firstName: 'Abdullahi',
        lastName: 'Suleiman',
        nationality: 'Nigerian',
        dob: new Date('1988-01-20'),
        nin: '44567890123',
        phone: '+234-803-888-9900',
        email: 'abdullahi.s@gmail.com',
        hotelId: hotels[1].id,
        roomNumber: '215',
        checkIn: new Date('2026-03-26'),
        checkOut: new Date('2026-03-28'),
        purpose: 'Government meeting',
        numberOfGuests: 1,
        insuranceStatus: 'insured',
      },
    }),
    // Hotel 3 - Calabar Marriott
    prisma.guest.create({
      data: {
        firstName: 'Liu',
        lastName: 'Wei',
        nationality: 'Chinese',
        dob: new Date('1982-07-30'),
        passportNumber: 'CN1127894',
        phone: '+86-138-0013-8000',
        email: 'liuwei@163.com',
        hotelId: hotels[2].id,
        roomNumber: '302',
        checkIn: new Date('2026-03-23'),
        checkOut: new Date('2026-04-05'),
        purpose: 'Business - infrastructure project',
        numberOfGuests: 1,
        insuranceStatus: 'insured',
      },
    }),
    // Hotel 4 - Kano Durbar Hotel
    prisma.guest.create({
      data: {
        firstName: 'Musa',
        lastName: 'Danladi',
        nationality: 'Nigerian',
        dob: new Date('1975-12-03'),
        nin: '55678901234',
        phone: '+234-064-789-1234',
        hotelId: hotels[3].id,
        roomNumber: '108',
        checkIn: new Date('2026-03-20'),
        checkOut: new Date('2026-03-28'),
        purpose: 'Trade fair',
        numberOfGuests: 2,
        insuranceStatus: 'uninsured',
      },
    }),
    prisma.guest.create({
      data: {
        firstName: 'Amira',
        lastName: 'Hassan',
        nationality: 'Nigerian',
        dob: new Date('1995-04-17'),
        nin: '66789012345',
        phone: '+234-806-543-2109',
        hotelId: hotels[3].id,
        roomNumber: '204',
        checkIn: new Date('2026-03-25'),
        checkOut: new Date('2026-03-30'),
        purpose: 'Family visit',
        numberOfGuests: 3,
        insuranceStatus: 'pending',
      },
    }),
    // Hotel 5 - Transcorp Hilton
    prisma.guest.create({
      data: {
        firstName: 'Thabo',
        lastName: 'Mbeki',
        nationality: 'South African',
        dob: new Date('1980-02-14'),
        passportNumber: 'ZA4452781',
        phone: '+27-82-555-0199',
        email: 'thabo.mbeki@samail.co.za',
        hotelId: hotels[4].id,
        roomNumber: '701',
        checkIn: new Date('2026-03-25'),
        checkOut: new Date('2026-04-01'),
        purpose: 'AU Summit',
        numberOfGuests: 1,
        insuranceStatus: 'insured',
      },
    }),
    prisma.guest.create({
      data: {
        firstName: 'Ngozi',
        lastName: 'Obi-Fernandez',
        nationality: 'Nigerian',
        dob: new Date('1987-08-21'),
        nin: '77890123456',
        phone: '+234-813-922-4567',
        email: 'ngozi.obi@outlook.com',
        hotelId: hotels[4].id,
        roomNumber: '603',
        checkIn: new Date('2026-03-27'),
        checkOut: new Date('2026-03-29'),
        purpose: 'Medical conference',
        numberOfGuests: 1,
        insuranceStatus: 'insured',
      },
    }),
    // Hotel 6 - Eko Hotels & Suites
    prisma.guest.create({
      data: {
        firstName: 'Hans',
        lastName: 'Mueller',
        nationality: 'German',
        dob: new Date('1970-05-09'),
        passportNumber: 'DE7789234',
        phone: '+49-170-555-0188',
        email: 'h.mueller@web.de',
        hotelId: hotels[5].id,
        roomNumber: '812',
        checkIn: new Date('2026-03-22'),
        checkOut: new Date('2026-03-30'),
        purpose: 'Investment tour',
        numberOfGuests: 1,
        insuranceStatus: 'insured',
      },
    }),
    prisma.guest.create({
      data: {
        firstName: 'Folake',
        lastName: 'Balogun',
        nationality: 'Nigerian',
        dob: new Date('1993-10-28'),
        nin: '88901234567',
        phone: '+234-802-667-8899',
        email: 'folake.b@gmail.com',
        hotelId: hotels[5].id,
        roomNumber: '405',
        checkIn: new Date('2026-03-26'),
        checkOut: new Date('2026-03-28'),
        purpose: 'Fashion week',
        numberOfGuests: 1,
        insuranceStatus: 'pending',
      },
    }),
    // Hotel 7 - Le Meridien Ogeyi
    prisma.guest.create({
      data: {
        firstName: 'Emeka',
        lastName: 'Nwosu',
        nationality: 'Nigerian',
        dob: new Date('1983-09-04'),
        nin: '99012345678',
        phone: '+234-803-211-5678',
        hotelId: hotels[6].id,
        roomNumber: '210',
        checkIn: new Date('2026-03-24'),
        checkOut: new Date('2026-03-29'),
        purpose: 'Oil & gas conference',
        numberOfGuests: 1,
        insuranceStatus: 'insured',
      },
    }),
    // Hotel 8 - Sheraton Lagos
    prisma.guest.create({
      data: {
        firstName: 'Priya',
        lastName: 'Sharma',
        nationality: 'Indian',
        dob: new Date('1991-12-15'),
        passportNumber: 'IN9923451',
        phone: '+91-98765-43210',
        email: 'priya.sharma@tcs.com',
        hotelId: hotels[7].id,
        roomNumber: '516',
        checkIn: new Date('2026-03-25'),
        checkOut: new Date('2026-04-03'),
        purpose: 'IT project deployment',
        numberOfGuests: 1,
        insuranceStatus: 'insured',
      },
    }),
    prisma.guest.create({
      data: {
        firstName: 'Babajide',
        lastName: 'Ogunleye',
        nationality: 'Nigerian',
        dob: new Date('1979-03-19'),
        nin: '10123456789',
        phone: '+234-810-432-1098',
        email: 'bjide.ogunleye@gmail.com',
        hotelId: hotels[7].id,
        roomNumber: '324',
        checkIn: new Date('2026-03-27'),
        checkOut: new Date('2026-03-30'),
        purpose: 'Business',
        numberOfGuests: 1,
        insuranceStatus: 'uninsured',
      },
    }),
  ])

  console.log(`Created ${guests.length} guests.`)

  // ─── INSURANCE RECORDS ─────────────────────────────────────────────────────────

  const insuranceRecords = await Promise.all([
    // Guest 0 - Oluwaseun Adeyemi @ Grand Towers (AIICO)
    prisma.insuranceRecord.create({
      data: {
        policyNumber: 'VGI-2026-00001',
        guestId: guests[0].id,
        hotelId: hotels[0].id,
        insurerId: aiico.id,
        coverageType: 'comprehensive',
        premiumAmount: 18750.0,
        issueDate: new Date('2026-03-25'),
        expiryDate: new Date('2026-03-30'),
        paid: true,
        paymentDate: new Date('2026-03-25'),
        status: 'active',
      },
    }),
    // Guest 1 - James Mitchell @ Grand Towers (AIICO)
    prisma.insuranceRecord.create({
      data: {
        policyNumber: 'VGI-2026-00002',
        guestId: guests[1].id,
        hotelId: hotels[0].id,
        insurerId: aiico.id,
        coverageType: 'comprehensive',
        premiumAmount: 18750.0,
        issueDate: new Date('2026-03-26'),
        expiryDate: new Date('2026-04-02'),
        paid: true,
        paymentDate: new Date('2026-03-26'),
        status: 'active',
      },
    }),
    // Guest 3 - Sarah Johnson @ Abuja Continental (Leadway)
    prisma.insuranceRecord.create({
      data: {
        policyNumber: 'VGI-2026-00003',
        guestId: guests[3].id,
        hotelId: hotels[1].id,
        insurerId: leadway.id,
        coverageType: 'terrorism_medical',
        premiumAmount: 12500.0,
        issueDate: new Date('2026-03-24'),
        expiryDate: new Date('2026-03-31'),
        paid: true,
        paymentDate: new Date('2026-03-24'),
        status: 'active',
      },
    }),
    // Guest 4 - Abdullahi Suleiman @ Abuja Continental (Leadway)
    prisma.insuranceRecord.create({
      data: {
        policyNumber: 'VGI-2026-00004',
        guestId: guests[4].id,
        hotelId: hotels[1].id,
        insurerId: leadway.id,
        coverageType: 'terrorism_only',
        premiumAmount: 5000.0,
        issueDate: new Date('2026-03-26'),
        expiryDate: new Date('2026-03-28'),
        paid: true,
        paymentDate: new Date('2026-03-26'),
        status: 'active',
      },
    }),
    // Guest 5 - Liu Wei @ Calabar Marriott (AXA Mansard)
    prisma.insuranceRecord.create({
      data: {
        policyNumber: 'VGI-2026-00005',
        guestId: guests[5].id,
        hotelId: hotels[2].id,
        insurerId: axaMansard.id,
        coverageType: 'comprehensive',
        premiumAmount: 18750.0,
        issueDate: new Date('2026-03-23'),
        expiryDate: new Date('2026-04-05'),
        paid: true,
        paymentDate: new Date('2026-03-23'),
        status: 'active',
      },
    }),
    // Guest 8 - Thabo Mbeki @ Transcorp Hilton (Leadway)
    prisma.insuranceRecord.create({
      data: {
        policyNumber: 'VGI-2026-00006',
        guestId: guests[8].id,
        hotelId: hotels[4].id,
        insurerId: leadway.id,
        coverageType: 'comprehensive',
        premiumAmount: 18750.0,
        issueDate: new Date('2026-03-25'),
        expiryDate: new Date('2026-04-01'),
        paid: true,
        paymentDate: new Date('2026-03-25'),
        status: 'active',
      },
    }),
    // Guest 9 - Ngozi Obi-Fernandez @ Transcorp Hilton (Leadway)
    prisma.insuranceRecord.create({
      data: {
        policyNumber: 'VGI-2026-00007',
        guestId: guests[9].id,
        hotelId: hotels[4].id,
        insurerId: leadway.id,
        coverageType: 'terrorism_medical',
        premiumAmount: 12500.0,
        issueDate: new Date('2026-03-27'),
        expiryDate: new Date('2026-03-29'),
        paid: false,
        status: 'active',
      },
    }),
    // Guest 10 - Hans Mueller @ Eko Hotels (AIICO)
    prisma.insuranceRecord.create({
      data: {
        policyNumber: 'VGI-2026-00008',
        guestId: guests[10].id,
        hotelId: hotels[5].id,
        insurerId: aiico.id,
        coverageType: 'comprehensive',
        premiumAmount: 18750.0,
        issueDate: new Date('2026-03-22'),
        expiryDate: new Date('2026-03-30'),
        paid: true,
        paymentDate: new Date('2026-03-22'),
        status: 'active',
      },
    }),
    // Guest 12 - Emeka Nwosu @ Le Meridien Ogeyi (AXA Mansard)
    prisma.insuranceRecord.create({
      data: {
        policyNumber: 'VGI-2026-00009',
        guestId: guests[12].id,
        hotelId: hotels[6].id,
        insurerId: axaMansard.id,
        coverageType: 'terrorism_only',
        premiumAmount: 5000.0,
        issueDate: new Date('2026-03-24'),
        expiryDate: new Date('2026-03-29'),
        paid: false,
        status: 'active',
      },
    }),
    // Guest 13 - Priya Sharma @ Sheraton Lagos (Leadway)
    prisma.insuranceRecord.create({
      data: {
        policyNumber: 'VGI-2026-00010',
        guestId: guests[13].id,
        hotelId: hotels[7].id,
        insurerId: leadway.id,
        coverageType: 'comprehensive',
        premiumAmount: 18750.0,
        issueDate: new Date('2026-03-25'),
        expiryDate: new Date('2026-04-03'),
        paid: true,
        paymentDate: new Date('2026-03-25'),
        status: 'active',
      },
    }),
    // Additional expired record for variety
    prisma.insuranceRecord.create({
      data: {
        policyNumber: 'VGI-2026-00011',
        guestId: guests[0].id,
        hotelId: hotels[0].id,
        insurerId: aiico.id,
        coverageType: 'terrorism_medical',
        premiumAmount: 12500.0,
        issueDate: new Date('2026-01-10'),
        expiryDate: new Date('2026-01-15'),
        paid: true,
        paymentDate: new Date('2026-01-10'),
        status: 'expired',
      },
    }),
    // Additional cancelled record
    prisma.insuranceRecord.create({
      data: {
        policyNumber: 'VGI-2026-00012',
        guestId: guests[6].id,
        hotelId: hotels[3].id,
        insurerId: aiico.id,
        coverageType: 'terrorism_only',
        premiumAmount: 5000.0,
        issueDate: new Date('2026-03-20'),
        expiryDate: new Date('2026-03-28'),
        paid: false,
        status: 'cancelled',
      },
    }),
  ])

  console.log(`Created ${insuranceRecords.length} insurance records.`)

  // ─── TRANSACTIONS ──────────────────────────────────────────────────────────────
  // Revenue split: Insurer 55%, NTDA 20%, State 15%, Tech 10%

  function calculateSplit(amount: number) {
    return {
      insurerShare: parseFloat((amount * 0.55).toFixed(2)),
      ntdaShare: parseFloat((amount * 0.20).toFixed(2)),
      stateShare: parseFloat((amount * 0.15).toFixed(2)),
      techShare: parseFloat((amount * 0.10).toFixed(2)),
    }
  }

  const transactions = await Promise.all([
    // Transaction for Guest 0 - Oluwaseun (₦18,750 comprehensive)
    prisma.transaction.create({
      data: {
        reference: 'TXN-20260325-00001',
        insuranceRecordId: insuranceRecords[0].id,
        guestId: guests[0].id,
        hotelId: hotels[0].id,
        insurerId: aiico.id,
        amount: 18750.0,
        ...calculateSplit(18750.0),
        paymentMethod: 'bank_transfer',
        status: 'settled',
        createdAt: new Date('2026-03-25T10:30:00'),
      },
    }),
    // Transaction for Guest 1 - James Mitchell (₦18,750 comprehensive)
    prisma.transaction.create({
      data: {
        reference: 'TXN-20260326-00002',
        insuranceRecordId: insuranceRecords[1].id,
        guestId: guests[1].id,
        hotelId: hotels[0].id,
        insurerId: aiico.id,
        amount: 18750.0,
        ...calculateSplit(18750.0),
        paymentMethod: 'card',
        status: 'settled',
        createdAt: new Date('2026-03-26T14:15:00'),
      },
    }),
    // Transaction for Guest 3 - Sarah Johnson (₦12,500 terrorism_medical)
    prisma.transaction.create({
      data: {
        reference: 'TXN-20260324-00003',
        insuranceRecordId: insuranceRecords[2].id,
        guestId: guests[3].id,
        hotelId: hotels[1].id,
        insurerId: leadway.id,
        amount: 12500.0,
        ...calculateSplit(12500.0),
        paymentMethod: 'card',
        status: 'settled',
        createdAt: new Date('2026-03-24T09:45:00'),
      },
    }),
    // Transaction for Guest 4 - Abdullahi (₦5,000 terrorism_only)
    prisma.transaction.create({
      data: {
        reference: 'TXN-20260326-00004',
        insuranceRecordId: insuranceRecords[3].id,
        guestId: guests[4].id,
        hotelId: hotels[1].id,
        insurerId: leadway.id,
        amount: 5000.0,
        ...calculateSplit(5000.0),
        paymentMethod: 'bank_transfer',
        status: 'settled',
        createdAt: new Date('2026-03-26T11:00:00'),
      },
    }),
    // Transaction for Guest 5 - Liu Wei (₦18,750 comprehensive)
    prisma.transaction.create({
      data: {
        reference: 'TXN-20260323-00005',
        insuranceRecordId: insuranceRecords[4].id,
        guestId: guests[5].id,
        hotelId: hotels[2].id,
        insurerId: axaMansard.id,
        amount: 18750.0,
        ...calculateSplit(18750.0),
        paymentMethod: 'card',
        status: 'settled',
        createdAt: new Date('2026-03-23T16:20:00'),
      },
    }),
    // Transaction for Guest 8 - Thabo Mbeki (₦18,750 comprehensive)
    prisma.transaction.create({
      data: {
        reference: 'TXN-20260325-00006',
        insuranceRecordId: insuranceRecords[5].id,
        guestId: guests[8].id,
        hotelId: hotels[4].id,
        insurerId: leadway.id,
        amount: 18750.0,
        ...calculateSplit(18750.0),
        paymentMethod: 'bank_transfer',
        status: 'settled',
        createdAt: new Date('2026-03-25T08:30:00'),
      },
    }),
    // Transaction for Guest 10 - Hans Mueller (₦18,750 comprehensive)
    prisma.transaction.create({
      data: {
        reference: 'TXN-20260322-00007',
        insuranceRecordId: insuranceRecords[7].id,
        guestId: guests[10].id,
        hotelId: hotels[5].id,
        insurerId: aiico.id,
        amount: 18750.0,
        ...calculateSplit(18750.0),
        paymentMethod: 'card',
        status: 'settled',
        createdAt: new Date('2026-03-22T12:45:00'),
      },
    }),
    // Transaction for Guest 13 - Priya Sharma (₦18,750 comprehensive)
    prisma.transaction.create({
      data: {
        reference: 'TXN-20260325-00008',
        insuranceRecordId: insuranceRecords[9].id,
        guestId: guests[13].id,
        hotelId: hotels[7].id,
        insurerId: leadway.id,
        amount: 18750.0,
        ...calculateSplit(18750.0),
        paymentMethod: 'bank_transfer',
        status: 'settled',
        createdAt: new Date('2026-03-25T15:10:00'),
      },
    }),
    // Pending transaction
    prisma.transaction.create({
      data: {
        reference: 'TXN-20260327-00009',
        insuranceRecordId: insuranceRecords[6].id,
        guestId: guests[9].id,
        hotelId: hotels[4].id,
        insurerId: leadway.id,
        amount: 12500.0,
        ...calculateSplit(12500.0),
        paymentMethod: 'bank_transfer',
        status: 'pending',
        createdAt: new Date('2026-03-27T17:00:00'),
      },
    }),
  ])

  console.log(`Created ${transactions.length} transactions.`)

  // ─── PERSONS OF INTEREST ───────────────────────────────────────────────────────

  const pois = await Promise.all([
    prisma.personOfInterest.create({
      data: {
        firstName: 'Viktor',
        lastName: 'Petrov',
        passportNumber: 'RU8827364',
        nationality: 'Russian',
        priority: 'high',
        reason: 'INTERPOL Red Notice - Wanted for international money laundering and suspected terrorism financing. Alert issued by INTERPOL General Secretariat, Lyon. Ref: 2026/INT/RN-44821.',
        status: 'active',
        addedBy: 'INTERPOL Liaison Office',
      },
    }),
    prisma.personOfInterest.create({
      data: {
        firstName: 'Chen',
        lastName: 'Wei',
        nin: '90182736450',
        nationality: 'Chinese',
        priority: 'medium',
        reason: 'Under investigation by EFCC for financial fraud and suspected involvement in cross-border cybercrime syndicate. Case file: EFCC/ABJ/2026/CF-1192.',
        status: 'active',
        addedBy: 'EFCC Intelligence Unit',
      },
    }),
  ])

  console.log(`Created ${pois.length} persons of interest.`)

  // ─── MISSING PERSONS ───────────────────────────────────────────────────────────

  const missingPersons = await Promise.all([
    prisma.missingPerson.create({
      data: {
        firstName: 'Aisha',
        lastName: 'Bello',
        dob: new Date('2001-07-14'),
        nin: '12345678901',
        lastKnownLocation: 'Wuse Zone 4, Abuja - Last seen at Jabi Lake Mall on March 15, 2026',
        reportedBy: 'Mrs. Halima Bello (Mother) via Abuja Metropolitan Police Command',
        status: 'active',
      },
    }),
    prisma.missingPerson.create({
      data: {
        firstName: 'David',
        lastName: 'Okafor',
        dob: new Date('1998-11-30'),
        lastKnownLocation: 'Surulere, Lagos - Last seen leaving workplace at Allen Avenue, Ikeja on March 18, 2026',
        reportedBy: 'Mr. Chukwuma Okafor (Father) via Lagos State Police Command',
        status: 'active',
      },
    }),
  ])

  console.log(`Created ${missingPersons.length} missing persons.`)

  // ─── ALERTS ────────────────────────────────────────────────────────────────────

  const alerts = await Promise.all([
    prisma.alert.create({
      data: {
        type: 'watchlist_match',
        message: 'URGENT: Potential watchlist match detected. A guest matching the description of Viktor Petrov (INTERPOL Red Notice) attempted check-in at Transcorp Hilton, Abuja. Passport number RU8827364 flagged during registration. Security team has been notified.',
        priority: 'high',
        status: 'active',
        relatedHotelId: hotels[4].id,
        createdBy: 'System - Automated Watchlist Scanner',
        createdAt: new Date('2026-03-27T22:15:00'),
      },
    }),
    prisma.alert.create({
      data: {
        type: 'missing_person',
        message: 'Missing person alert: Guest registration at Grand Towers Hotel matches partial profile of Aisha Bello (Missing Person Report #MP-2026-0042). NIN partial match detected. Hotel security has been asked to verify discreetly.',
        priority: 'medium',
        status: 'active',
        relatedHotelId: hotels[0].id,
        createdBy: 'System - Missing Persons Module',
        createdAt: new Date('2026-03-28T06:30:00'),
      },
    }),
    prisma.alert.create({
      data: {
        type: 'non_compliance',
        message: 'Non-compliance warning: Kano Durbar Hotel has 18 pending insurance payments and compliance score has dropped to 62%. Multiple guests registered without valid insurance coverage in the past 14 days. Immediate attention required.',
        priority: 'high',
        status: 'escalated',
        relatedHotelId: hotels[3].id,
        createdBy: 'System - Compliance Monitor',
        createdAt: new Date('2026-03-26T10:00:00'),
      },
    }),
    prisma.alert.create({
      data: {
        type: 'suspicious',
        message: 'Suspicious activity: Le Meridien Ogeyi, Port Harcourt reported multiple cash-only transactions exceeding reporting threshold. 6 pending payments flagged. Compliance score at 74% and declining. Pattern consistent with possible insurance evasion.',
        priority: 'medium',
        status: 'active',
        relatedHotelId: hotels[6].id,
        createdBy: 'System - Financial Intelligence',
        createdAt: new Date('2026-03-27T14:45:00'),
      },
    }),
  ])

  console.log(`Created ${alerts.length} alerts.`)

  // ─── REVENUE CONFIG ────────────────────────────────────────────────────────────

  const revenueConfig = await prisma.revenueConfig.create({
    data: {
      insurerPercent: 55,
      ntdaPercent: 20,
      statePercent: 15,
      techPercent: 10,
      updatedBy: 'System Administrator',
    },
  })

  console.log('Created revenue configuration.')

  // ─── SUMMARY ───────────────────────────────────────────────────────────────────

  console.log('\n========================================')
  console.log('  AVMS VisitGuard Seed Complete!')
  console.log('========================================')
  console.log(`  Insurers:          3`)
  console.log(`  Hotels:            8`)
  console.log(`  Users:             5`)
  console.log(`  Guests:            ${guests.length}`)
  console.log(`  Insurance Records: ${insuranceRecords.length}`)
  console.log(`  Transactions:      ${transactions.length}`)
  console.log(`  Persons of Interest: ${pois.length}`)
  console.log(`  Missing Persons:   ${missingPersons.length}`)
  console.log(`  Alerts:            ${alerts.length}`)
  console.log(`  Revenue Config:    1`)
  console.log('========================================')
  console.log('\nDemo Login Credentials:')
  console.log('  Admin:     admin@avms.gov.ng / Admin@2026')
  console.log('  Hotel Mgr: manager@grandhotel.com / Hotel@2026')
  console.log('  Insurer:   agent@aiico.com / Insure@2026')
  console.log('  NTDC:      inspector@ntda.gov.ng / NTDC@2026')
  console.log('  Law Enf:   intel@dss.gov.ng / DSS@2026')
  console.log('========================================\n')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
