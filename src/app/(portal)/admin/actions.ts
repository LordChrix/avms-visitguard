'use server'

import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import bcrypt from 'bcryptjs'

/* ───────── helpers ───────── */

async function requireAdmin() {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    throw new Error('Unauthorized: admin access required')
  }
  return session.user
}

/* ───────── DASHBOARD ───────── */

export async function getAdminDashboardData() {
  await requireAdmin()

  const [
    hotelCount,
    insurerCount,
    activeGuests,
    userCount,
    revenueAgg,
    compliantCount,
    totalHotelCount,
    recentTx,
    revenueConfig,
  ] = await Promise.all([
    prisma.hotel.count(),
    prisma.insurer.count(),
    prisma.guest.count({ where: { insuranceStatus: { not: 'uninsured' } } }),
    prisma.user.count({ where: { status: 'active' } }),
    prisma.transaction.aggregate({ _sum: { amount: true } }),
    prisma.hotel.count({ where: { complianceStatus: 'compliant' } }),
    prisma.hotel.count(),
    prisma.transaction.findMany({
      take: 15,
      orderBy: { createdAt: 'desc' },
      include: {
        guest: true,
        hotel: true,
        insurer: true,
      },
    }),
    prisma.revenueConfig.findFirst({ orderBy: { updatedAt: 'desc' } }),
  ])

  const totalRevenue = revenueAgg._sum.amount ?? 0
  const compliancePercent = totalHotelCount > 0
    ? Math.round((compliantCount / totalHotelCount) * 100)
    : 100

  return {
    hotelCount,
    insurerCount,
    activeGuests,
    userCount,
    totalRevenue,
    compliancePercent,
    recentTransactions: recentTx.map((tx) => ({
      id: tx.id,
      reference: tx.reference,
      guestName: `${tx.guest.firstName} ${tx.guest.lastName}`,
      hotelName: tx.hotel.name,
      amount: tx.amount,
      insurerShare: tx.insurerShare,
      ntdaShare: tx.ntdaShare,
      stateShare: tx.stateShare,
      techShare: tx.techShare,
      status: tx.status,
      createdAt: tx.createdAt.toISOString(),
    })),
    revenueConfig: revenueConfig
      ? {
          insurerPercent: revenueConfig.insurerPercent,
          ntdaPercent: revenueConfig.ntdaPercent,
          statePercent: revenueConfig.statePercent,
          techPercent: revenueConfig.techPercent,
        }
      : { insurerPercent: 55, ntdaPercent: 20, statePercent: 15, techPercent: 10 },
  }
}

export async function getRecentTransactions() {
  await requireAdmin()

  const transactions = await prisma.transaction.findMany({
    take: 20,
    orderBy: { createdAt: 'desc' },
    include: {
      guest: true,
      hotel: true,
      insurer: true,
    },
  })

  return transactions.map((tx) => ({
    id: tx.id,
    reference: tx.reference,
    guestName: `${tx.guest.firstName} ${tx.guest.lastName}`,
    hotelName: tx.hotel.name,
    insurerName: tx.insurer.name,
    amount: tx.amount,
    insurerShare: tx.insurerShare,
    ntdaShare: tx.ntdaShare,
    stateShare: tx.stateShare,
    techShare: tx.techShare,
    status: tx.status,
    createdAt: tx.createdAt.toISOString(),
  }))
}

/* ───────── USERS ───────── */

export async function getUsers() {
  await requireAdmin()

  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    include: { hotel: true, insurer: true },
  })

  return users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    phone: u.phone,
    role: u.role,
    portal: u.portal,
    status: u.status,
    avatar: u.avatar,
    lastLogin: u.lastLogin?.toISOString() ?? null,
    createdAt: u.createdAt.toISOString(),
    hotelName: u.hotel?.name ?? null,
    insurerName: u.insurer?.name ?? null,
    hotelId: u.hotelId,
    insurerId: u.insurerId,
  }))
}

export async function createUser(formData: FormData) {
  await requireAdmin()

  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const phone = formData.get('phone') as string
  const portal = formData.get('portal') as string
  const role = formData.get('role') as string
  const password = formData.get('password') as string
  const confirmPassword = formData.get('confirmPassword') as string
  const hotelId = formData.get('hotelId') as string | null
  const insurerId = formData.get('insurerId') as string | null

  if (!name || !email || !password || !portal || !role) {
    return { error: 'All required fields must be filled' }
  }
  if (password !== confirmPassword) {
    return { error: 'Passwords do not match' }
  }
  if (password.length < 6) {
    return { error: 'Password must be at least 6 characters' }
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return { error: 'A user with this email already exists' }
  }

  const hashed = await bcrypt.hash(password, 12)

  await prisma.user.create({
    data: {
      name,
      email,
      phone: phone || null,
      portal,
      role,
      password: hashed,
      hotelId: hotelId ? parseInt(hotelId) : null,
      insurerId: insurerId ? parseInt(insurerId) : null,
    },
  })

  return { success: true }
}

export async function toggleUserStatus(userId: number) {
  await requireAdmin()

  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user) return { error: 'User not found' }

  const newStatus = user.status === 'active' ? 'suspended' : 'active'
  await prisma.user.update({
    where: { id: userId },
    data: { status: newStatus },
  })

  return { success: true, newStatus }
}

/* ───────── HOTELS ───────── */

export async function getHotels() {
  await requireAdmin()

  const hotels = await prisma.hotel.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      insurer: true,
      _count: { select: { guests: true, users: true } },
    },
  })

  return hotels.map((h) => ({
    id: h.id,
    name: h.name,
    starRating: h.starRating,
    address: h.address,
    state: h.state,
    phone: h.phone,
    email: h.email,
    insurerName: h.insurer.name,
    insurerId: h.insurerId,
    totalGuests: h.totalGuests,
    guestCount: h._count.guests,
    pendingPayments: h.pendingPayments,
    complianceStatus: h.complianceStatus,
    complianceScore: h.complianceScore,
    lastPayment: h.lastPayment?.toISOString() ?? null,
    createdAt: h.createdAt.toISOString(),
  }))
}

export async function createHotel(formData: FormData) {
  await requireAdmin()

  const name = formData.get('name') as string
  const starRating = parseInt(formData.get('starRating') as string)
  const address = formData.get('address') as string
  const state = formData.get('state') as string
  const phone = formData.get('phone') as string
  const email = formData.get('email') as string
  const insurerId = parseInt(formData.get('insurerId') as string)

  if (!name || !address || !state || !phone || !email || !insurerId) {
    return { error: 'All required fields must be filled' }
  }

  await prisma.hotel.create({
    data: {
      name,
      starRating: starRating || 3,
      address,
      state,
      phone,
      email,
      insurerId,
    },
  })

  return { success: true }
}

/* ───────── INSURERS ───────── */

export async function getInsurers() {
  await requireAdmin()

  const insurers = await prisma.insurer.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { hotels: true, insuranceRecords: true } },
    },
  })

  return insurers.map((ins) => ({
    id: ins.id,
    name: ins.name,
    naicomLicense: ins.naicomLicense,
    rcNumber: ins.rcNumber,
    email: ins.email,
    phone: ins.phone,
    bankName: ins.bankName,
    accountNumber: ins.accountNumber,
    walletBalance: ins.walletBalance,
    totalRecords: ins.totalRecords,
    premiumCollected: ins.premiumCollected,
    status: ins.status,
    hotelCount: ins._count.hotels,
    recordCount: ins._count.insuranceRecords,
    createdAt: ins.createdAt.toISOString(),
  }))
}

export async function createInsurer(formData: FormData) {
  await requireAdmin()

  const name = formData.get('name') as string
  const naicomLicense = formData.get('naicomLicense') as string
  const rcNumber = formData.get('rcNumber') as string
  const email = formData.get('email') as string
  const phone = formData.get('phone') as string
  const bankName = formData.get('bankName') as string
  const accountNumber = formData.get('accountNumber') as string

  if (!name || !naicomLicense || !rcNumber || !email || !phone || !bankName || !accountNumber) {
    return { error: 'All required fields must be filled' }
  }

  const existing = await prisma.insurer.findUnique({ where: { naicomLicense } })
  if (existing) {
    return { error: 'An insurer with this NAICOM license already exists' }
  }

  await prisma.insurer.create({
    data: { name, naicomLicense, rcNumber, email, phone, bankName, accountNumber },
  })

  return { success: true }
}

/* ───────── REVENUE CONFIG ───────── */

export async function getRevenueConfig() {
  await requireAdmin()

  const config = await prisma.revenueConfig.findFirst({ orderBy: { updatedAt: 'desc' } })

  if (!config) {
    return {
      id: 0,
      insurerPercent: 55,
      ntdaPercent: 20,
      statePercent: 15,
      techPercent: 10,
      updatedAt: new Date().toISOString(),
      updatedBy: null as string | null,
    }
  }

  return {
    id: config.id,
    insurerPercent: config.insurerPercent,
    ntdaPercent: config.ntdaPercent,
    statePercent: config.statePercent,
    techPercent: config.techPercent,
    updatedAt: config.updatedAt.toISOString(),
    updatedBy: config.updatedBy,
  }
}

export async function updateRevenueConfig(formData: FormData) {
  const admin = await requireAdmin()

  const insurerPercent = parseFloat(formData.get('insurerPercent') as string)
  const ntdaPercent = parseFloat(formData.get('ntdaPercent') as string)
  const statePercent = parseFloat(formData.get('statePercent') as string)
  const techPercent = parseFloat(formData.get('techPercent') as string)

  if (isNaN(insurerPercent) || isNaN(ntdaPercent) || isNaN(statePercent) || isNaN(techPercent)) {
    return { error: 'All percentages must be valid numbers' }
  }

  const total = insurerPercent + ntdaPercent + statePercent + techPercent
  if (Math.abs(total - 100) > 0.01) {
    return { error: `Percentages must total 100%. Current total: ${total.toFixed(1)}%` }
  }

  if (insurerPercent < 0 || ntdaPercent < 0 || statePercent < 0 || techPercent < 0) {
    return { error: 'Percentages cannot be negative' }
  }

  const existing = await prisma.revenueConfig.findFirst({ orderBy: { updatedAt: 'desc' } })

  if (existing) {
    await prisma.revenueConfig.update({
      where: { id: existing.id },
      data: {
        insurerPercent,
        ntdaPercent,
        statePercent,
        techPercent,
        updatedBy: admin.name ?? admin.email,
      },
    })
  } else {
    await prisma.revenueConfig.create({
      data: {
        insurerPercent,
        ntdaPercent,
        statePercent,
        techPercent,
        updatedBy: admin.name ?? admin.email,
      },
    })
  }

  return { success: true }
}

/* ───────── ENTITY LISTS (for dropdowns) ───────── */

export async function getHotelsList() {
  await requireAdmin()
  const hotels = await prisma.hotel.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } })
  return hotels
}

export async function getInsurersList() {
  await requireAdmin()
  const insurers = await prisma.insurer.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } })
  return insurers
}
