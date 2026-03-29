'use server'

import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

/* ───────── helpers ───────── */

async function requireHotelManager() {
  const session = await auth()
  if (!session?.user || session.user.role !== 'HOTEL_MANAGER') {
    throw new Error('Unauthorized: hotel manager access required')
  }
  if (!session.user.hotelId) {
    throw new Error('No hotel assigned to this user')
  }
  return session.user as typeof session.user & { hotelId: number }
}

function generatePolicyNumber(): string {
  const rand = Math.floor(10000 + Math.random() * 90000)
  return `VGI-2026-${rand}`
}

function generateReference(): string {
  const rand = Math.floor(100000 + Math.random() * 900000)
  return `TXN-${Date.now().toString(36).toUpperCase()}-${rand}`
}

const COVERAGE_PREMIUMS: Record<string, number> = {
  comprehensive: 12500,
  terrorism_medical: 8750,
  terrorism_only: 5000,
}

/* ───────── DASHBOARD ───────── */

export async function getHotelDashboard(hotelId: number) {
  const user = await requireHotelManager()
  if (user.hotelId !== hotelId) throw new Error('Access denied')

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const tomorrow = new Date(today)
  tomorrow.setDate(tomorrow.getDate() + 1)

  const [
    guestsToday,
    activePolicies,
    pendingPayments,
    totalGuests,
    insuredGuests,
    recentGuests,
    recentTransactions,
    hotel,
  ] = await Promise.all([
    prisma.guest.count({
      where: { hotelId, checkIn: { gte: today, lt: tomorrow } },
    }),
    prisma.insuranceRecord.count({
      where: { hotelId, status: 'active' },
    }),
    prisma.insuranceRecord.count({
      where: { hotelId, paid: false },
    }),
    prisma.guest.count({ where: { hotelId } }),
    prisma.guest.count({ where: { hotelId, insuranceStatus: 'insured' } }),
    prisma.guest.findMany({
      where: { hotelId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { insuranceRecords: { take: 1, orderBy: { createdAt: 'desc' } } },
    }),
    prisma.transaction.findMany({
      where: { hotelId },
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { guest: true },
    }),
    prisma.hotel.findUnique({ where: { id: hotelId } }),
  ])

  const complianceScore = hotel?.complianceScore ?? 0
  const complianceStatus = hotel?.complianceStatus ?? 'non-compliant'

  return {
    guestsToday,
    activePolicies,
    pendingPayments,
    complianceScore,
    complianceStatus,
    recentGuests: recentGuests.map((g) => ({
      id: g.id,
      name: `${g.firstName} ${g.lastName}`,
      nationality: g.nationality,
      roomNumber: g.roomNumber,
      checkIn: g.checkIn.toISOString(),
      insuranceStatus: g.insuranceStatus,
    })),
    recentTransactions: recentTransactions.map((tx) => ({
      id: tx.id,
      reference: tx.reference,
      guestName: `${tx.guest.firstName} ${tx.guest.lastName}`,
      amount: tx.amount,
      createdAt: tx.createdAt.toISOString(),
      status: tx.status,
    })),
  }
}

/* ───────── RESERVATIONS ───────── */

export async function getReservations(hotelId: number) {
  const user = await requireHotelManager()
  if (user.hotelId !== hotelId) throw new Error('Access denied')

  const guests = await prisma.guest.findMany({
    where: { hotelId },
    orderBy: { createdAt: 'desc' },
    include: {
      insuranceRecords: {
        take: 1,
        orderBy: { createdAt: 'desc' },
      },
    },
  })

  return guests.map((g) => ({
    id: g.id,
    firstName: g.firstName,
    lastName: g.lastName,
    name: `${g.firstName} ${g.lastName}`,
    nationality: g.nationality,
    dob: g.dob?.toISOString() ?? null,
    passportNumber: g.passportNumber,
    nin: g.nin,
    phone: g.phone,
    email: g.email,
    roomNumber: g.roomNumber,
    checkIn: g.checkIn.toISOString(),
    checkOut: g.checkOut.toISOString(),
    purpose: g.purpose,
    numberOfGuests: g.numberOfGuests,
    insuranceStatus: g.insuranceStatus,
    policyNumber: g.insuranceRecords[0]?.policyNumber ?? null,
    coverageType: g.insuranceRecords[0]?.coverageType ?? null,
    premiumAmount: g.insuranceRecords[0]?.premiumAmount ?? null,
    createdAt: g.createdAt.toISOString(),
  }))
}

/* ───────── CREATE RESERVATION ───────── */

export async function createReservation(formData: FormData) {
  const user = await requireHotelManager()
  const hotelId = user.hotelId

  const firstName = formData.get('firstName') as string
  const lastName = formData.get('lastName') as string
  const nationality = formData.get('nationality') as string
  const dob = formData.get('dob') as string
  const passportNumber = formData.get('passportNumber') as string
  const nin = formData.get('nin') as string
  const phone = formData.get('phone') as string
  const email = formData.get('email') as string
  const roomNumber = formData.get('roomNumber') as string
  const checkIn = formData.get('checkIn') as string
  const checkOut = formData.get('checkOut') as string
  const purpose = formData.get('purpose') as string
  const numberOfGuests = parseInt(formData.get('numberOfGuests') as string) || 1
  const coverageType = formData.get('coverageType') as string

  if (!firstName || !lastName || !nationality || !roomNumber || !checkIn || !checkOut) {
    return { error: 'Please fill in all required fields' }
  }

  const hotel = await prisma.hotel.findUnique({ where: { id: hotelId } })
  if (!hotel) return { error: 'Hotel not found' }

  const guest = await prisma.guest.create({
    data: {
      firstName,
      lastName,
      nationality,
      dob: dob ? new Date(dob) : null,
      passportNumber: passportNumber || null,
      nin: nin || null,
      phone: phone || null,
      email: email || null,
      hotelId,
      roomNumber,
      checkIn: new Date(checkIn),
      checkOut: new Date(checkOut),
      purpose: purpose || null,
      numberOfGuests,
      insuranceStatus: coverageType ? 'insured' : 'pending',
    },
  })

  let policyNumber: string | null = null
  let premiumAmount: number | null = null

  if (coverageType && COVERAGE_PREMIUMS[coverageType]) {
    policyNumber = generatePolicyNumber()
    premiumAmount = COVERAGE_PREMIUMS[coverageType]

    await prisma.insuranceRecord.create({
      data: {
        policyNumber,
        guestId: guest.id,
        hotelId,
        insurerId: hotel.insurerId,
        coverageType,
        premiumAmount,
        issueDate: new Date(),
        expiryDate: new Date(checkOut),
        paid: false,
        status: 'active',
      },
    })
  }

  await prisma.hotel.update({
    where: { id: hotelId },
    data: { totalGuests: { increment: 1 } },
  })

  return {
    success: true,
    guestId: guest.id,
    guestName: `${firstName} ${lastName}`,
    policyNumber,
    premiumAmount,
    coverageType,
  }
}

/* ───────── INSURANCE RECORDS ───────── */

export async function getInsuranceRecords(hotelId: number) {
  const user = await requireHotelManager()
  if (user.hotelId !== hotelId) throw new Error('Access denied')

  const records = await prisma.insuranceRecord.findMany({
    where: { hotelId },
    orderBy: { createdAt: 'desc' },
    include: { guest: true, insurer: true, hotel: true },
  })

  return records.map((r) => ({
    id: r.id,
    policyNumber: r.policyNumber,
    guestId: r.guestId,
    guestName: `${r.guest.firstName} ${r.guest.lastName}`,
    guestNationality: r.guest.nationality,
    guestPassport: r.guest.passportNumber,
    guestNin: r.guest.nin,
    guestPhone: r.guest.phone,
    guestEmail: r.guest.email,
    roomNumber: r.guest.roomNumber,
    checkIn: r.guest.checkIn.toISOString(),
    checkOut: r.guest.checkOut.toISOString(),
    insurerName: r.insurer.name,
    hotelName: r.hotel.name,
    hotelAddress: `${r.hotel.address}, ${r.hotel.state}`,
    coverageType: r.coverageType,
    premiumAmount: r.premiumAmount,
    issueDate: r.issueDate.toISOString(),
    expiryDate: r.expiryDate.toISOString(),
    paid: r.paid,
    paymentDate: r.paymentDate?.toISOString() ?? null,
    status: r.status,
    createdAt: r.createdAt.toISOString(),
  }))
}

/* ───────── CREATE INSURANCE RECORD ───────── */

export async function createInsuranceRecord(formData: FormData) {
  const user = await requireHotelManager()
  const hotelId = user.hotelId

  const guestId = parseInt(formData.get('guestId') as string)
  const coverageType = formData.get('coverageType') as string
  const issueDate = formData.get('issueDate') as string
  const expiryDate = formData.get('expiryDate') as string

  if (!guestId || !coverageType || !issueDate || !expiryDate) {
    return { error: 'Please fill in all required fields' }
  }

  const premiumAmount = COVERAGE_PREMIUMS[coverageType]
  if (!premiumAmount) return { error: 'Invalid coverage type' }

  const guest = await prisma.guest.findUnique({ where: { id: guestId } })
  if (!guest || guest.hotelId !== hotelId) return { error: 'Guest not found or does not belong to this hotel' }

  const hotel = await prisma.hotel.findUnique({ where: { id: hotelId } })
  if (!hotel) return { error: 'Hotel not found' }

  const existingRecord = await prisma.insuranceRecord.findFirst({
    where: { guestId, status: 'active' },
  })
  if (existingRecord) return { error: 'Guest already has an active insurance record' }

  const policyNumber = generatePolicyNumber()

  await prisma.insuranceRecord.create({
    data: {
      policyNumber,
      guestId,
      hotelId,
      insurerId: hotel.insurerId,
      coverageType,
      premiumAmount,
      issueDate: new Date(issueDate),
      expiryDate: new Date(expiryDate),
      paid: false,
      status: 'active',
    },
  })

  await prisma.guest.update({
    where: { id: guestId },
    data: { insuranceStatus: 'insured' },
  })

  return {
    success: true,
    policyNumber,
    premiumAmount,
    guestName: `${guest.firstName} ${guest.lastName}`,
  }
}

/* ───────── PROCESS PAYMENT ───────── */

export async function processPayment(formData: FormData) {
  const user = await requireHotelManager()
  const hotelId = user.hotelId

  const recordIds = JSON.parse(formData.get('recordIds') as string) as number[]
  const paymentMethod = formData.get('paymentMethod') as string

  if (!recordIds || recordIds.length === 0) return { error: 'No records selected' }
  if (!paymentMethod) return { error: 'Please select a payment method' }

  const records = await prisma.insuranceRecord.findMany({
    where: { id: { in: recordIds }, hotelId, paid: false },
    include: { guest: true },
  })

  if (records.length === 0) return { error: 'No unpaid records found' }

  const hotel = await prisma.hotel.findUnique({ where: { id: hotelId } })
  if (!hotel) return { error: 'Hotel not found' }

  const config = await prisma.revenueConfig.findFirst({ orderBy: { updatedAt: 'desc' } })
  const insurerPercent = config?.insurerPercent ?? 55
  const ntdaPercent = config?.ntdaPercent ?? 20
  const statePercent = config?.statePercent ?? 15
  const techPercent = config?.techPercent ?? 10

  let totalPaid = 0

  for (const record of records) {
    const amount = record.premiumAmount
    const reference = generateReference()

    await prisma.transaction.create({
      data: {
        reference,
        insuranceRecordId: record.id,
        guestId: record.guestId,
        hotelId,
        insurerId: hotel.insurerId,
        amount,
        insurerShare: (amount * insurerPercent) / 100,
        ntdaShare: (amount * ntdaPercent) / 100,
        stateShare: (amount * statePercent) / 100,
        techShare: (amount * techPercent) / 100,
        paymentMethod,
        status: 'settled',
      },
    })

    await prisma.insuranceRecord.update({
      where: { id: record.id },
      data: { paid: true, paymentDate: new Date() },
    })

    totalPaid += amount
  }

  await prisma.hotel.update({
    where: { id: hotelId },
    data: {
      pendingPayments: { decrement: records.length },
      lastPayment: new Date(),
    },
  })

  return {
    success: true,
    count: records.length,
    totalPaid,
  }
}

/* ───────── PAY ALL PENDING ───────── */

export async function payAllPending(hotelId: number) {
  const user = await requireHotelManager()
  if (user.hotelId !== hotelId) throw new Error('Access denied')

  const unpaid = await prisma.insuranceRecord.findMany({
    where: { hotelId, paid: false },
  })

  if (unpaid.length === 0) return { error: 'No pending payments found' }

  const fd = new FormData()
  fd.set('recordIds', JSON.stringify(unpaid.map((r) => r.id)))
  fd.set('paymentMethod', 'bank_transfer')

  return processPayment(fd)
}

/* ───────── TRANSACTIONS ───────── */

export async function getTransactions(hotelId: number) {
  const user = await requireHotelManager()
  if (user.hotelId !== hotelId) throw new Error('Access denied')

  const transactions = await prisma.transaction.findMany({
    where: { hotelId },
    orderBy: { createdAt: 'desc' },
    include: { guest: true },
  })

  return transactions.map((tx) => ({
    id: tx.id,
    reference: tx.reference,
    guestName: `${tx.guest.firstName} ${tx.guest.lastName}`,
    amount: tx.amount,
    paymentMethod: tx.paymentMethod,
    status: tx.status,
    createdAt: tx.createdAt.toISOString(),
  }))
}

/* ───────── HOTEL PROFILE ───────── */

export async function getHotelProfile(hotelId: number) {
  const user = await requireHotelManager()
  if (user.hotelId !== hotelId) throw new Error('Access denied')

  const hotel = await prisma.hotel.findUnique({
    where: { id: hotelId },
    include: { insurer: true },
  })

  if (!hotel) throw new Error('Hotel not found')

  return {
    id: hotel.id,
    name: hotel.name,
    starRating: hotel.starRating,
    address: hotel.address,
    state: hotel.state,
    phone: hotel.phone,
    email: hotel.email,
    insurerName: hotel.insurer.name,
    complianceStatus: hotel.complianceStatus,
    complianceScore: hotel.complianceScore,
    totalGuests: hotel.totalGuests,
    lastPayment: hotel.lastPayment?.toISOString() ?? null,
  }
}

export async function updateHotelProfile(formData: FormData) {
  const user = await requireHotelManager()
  const hotelId = user.hotelId

  const name = formData.get('name') as string
  const starRating = parseInt(formData.get('starRating') as string)
  const address = formData.get('address') as string
  const email = formData.get('email') as string
  const phone = formData.get('phone') as string

  if (!name || !address || !email || !phone) {
    return { error: 'Please fill in all required fields' }
  }

  await prisma.hotel.update({
    where: { id: hotelId },
    data: {
      name,
      starRating: starRating || 3,
      address,
      email,
      phone,
    },
  })

  return { success: true }
}

/* ───────── UNPAID RECORDS ───────── */

export async function getUnpaidRecords(hotelId: number) {
  const user = await requireHotelManager()
  if (user.hotelId !== hotelId) throw new Error('Access denied')

  const records = await prisma.insuranceRecord.findMany({
    where: { hotelId, paid: false },
    orderBy: { createdAt: 'desc' },
    include: { guest: true },
  })

  return records.map((r) => ({
    id: r.id,
    policyNumber: r.policyNumber,
    guestName: `${r.guest.firstName} ${r.guest.lastName}`,
    coverageType: r.coverageType,
    premiumAmount: r.premiumAmount,
    issueDate: r.issueDate.toISOString(),
    expiryDate: r.expiryDate.toISOString(),
    status: r.status,
  }))
}

/* ───────── UNINSURED GUESTS ───────── */

export async function getUninsuredGuests(hotelId: number) {
  const user = await requireHotelManager()
  if (user.hotelId !== hotelId) throw new Error('Access denied')

  const guests = await prisma.guest.findMany({
    where: {
      hotelId,
      insuranceStatus: { in: ['pending', 'uninsured'] },
    },
    orderBy: { createdAt: 'desc' },
  })

  return guests.map((g) => ({
    id: g.id,
    name: `${g.firstName} ${g.lastName}`,
    nationality: g.nationality,
    roomNumber: g.roomNumber,
    checkIn: g.checkIn.toISOString(),
    checkOut: g.checkOut.toISOString(),
  }))
}
