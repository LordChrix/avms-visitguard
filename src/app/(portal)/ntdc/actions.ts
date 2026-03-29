'use server'

import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

/* ───────── helpers ───────── */

async function requireNTDC() {
  const session = await auth()
  if (!session?.user || session.user.role !== 'NTDC_INSPECTOR') {
    throw new Error('Unauthorized: NTDC inspector access required')
  }
  return session.user
}

/* ───────── DASHBOARD ───────── */

export async function getNTDCDashboard() {
  await requireNTDC()

  const [
    totalHotels,
    compliantHotels,
    partialHotels,
    pendingReviews,
    activeAlerts,
    totalInsuranceRecords,
    revenueAgg,
    recentAlerts,
  ] = await Promise.all([
    prisma.hotel.count(),
    prisma.hotel.count({ where: { complianceStatus: 'compliant' } }),
    prisma.hotel.count({ where: { complianceStatus: 'partial' } }),
    prisma.hotel.count({ where: { complianceStatus: { not: 'compliant' } } }),
    prisma.alert.count({ where: { status: 'active' } }),
    prisma.insuranceRecord.count(),
    prisma.transaction.aggregate({ _sum: { amount: true }, where: { status: 'settled' } }),
    prisma.alert.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      where: { status: 'active' },
      include: { relatedHotel: true },
    }),
  ])

  const complianceRate = totalHotels > 0
    ? Math.round((compliantHotels / totalHotels) * 100)
    : 100

  const nonCompliantHotels = totalHotels - compliantHotels - partialHotels
  const compliantPercent = totalHotels > 0 ? Math.round((compliantHotels / totalHotels) * 100) : 0
  const partialPercent = totalHotels > 0 ? Math.round((partialHotels / totalHotels) * 100) : 0
  const nonCompliantPercent = totalHotels > 0 ? 100 - compliantPercent - partialPercent : 0

  const totalRevenueCollected = revenueAgg._sum.amount ?? 0

  return {
    totalHotels,
    complianceRate,
    pendingReviews,
    activeAlerts,
    totalInsuranceRecords,
    totalRevenueCollected,
    compliantPercent,
    partialPercent,
    nonCompliantPercent,
    compliantHotels,
    partialHotels,
    nonCompliantHotels,
    recentAlerts: recentAlerts.map((a) => ({
      id: a.id,
      type: a.type,
      message: a.message,
      priority: a.priority,
      status: a.status,
      hotelName: a.relatedHotel?.name ?? null,
      createdAt: a.createdAt.toISOString(),
    })),
  }
}

/* ───────── HOTEL COMPLIANCE ───────── */

export async function getHotelCompliance() {
  await requireNTDC()

  const hotels = await prisma.hotel.findMany({
    orderBy: { complianceScore: 'asc' },
    include: {
      insurer: true,
      _count: { select: { guests: true } },
    },
  })

  return hotels.map((h) => ({
    id: h.id,
    name: h.name,
    state: h.state,
    address: h.address,
    starRating: h.starRating,
    insurerName: h.insurer.name,
    guestCount: h._count.guests,
    pendingPayments: h.pendingPayments,
    complianceStatus: h.complianceStatus,
    complianceScore: h.complianceScore,
    lastPayment: h.lastPayment?.toISOString() ?? null,
  }))
}

/* ───────── SEND COMPLIANCE NOTICE ───────── */

export async function sendComplianceNotice(hotelId: number, message: string) {
  await requireNTDC()

  if (!message || message.trim().length === 0) {
    return { error: 'Message is required' }
  }

  const hotel = await prisma.hotel.findUnique({ where: { id: hotelId } })
  if (!hotel) {
    return { error: 'Hotel not found' }
  }

  await prisma.alert.create({
    data: {
      type: 'non_compliance',
      message: `[Compliance Notice for ${hotel.name}] ${message.trim()}`,
      priority: hotel.complianceStatus === 'non-compliant' ? 'high' : 'medium',
      status: 'active',
      relatedHotelId: hotelId,
      createdBy: 'NTDC Inspector',
    },
  })

  return { success: true }
}

/* ───────── ALL INSURANCE RECORDS ───────── */

export async function getAllInsuranceRecords() {
  await requireNTDC()

  const records = await prisma.insuranceRecord.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      guest: true,
      hotel: true,
      insurer: true,
    },
  })

  return records.map((r) => ({
    id: r.id,
    policyNumber: r.policyNumber,
    guestName: `${r.guest.firstName} ${r.guest.lastName}`,
    guestNationality: r.guest.nationality,
    hotelName: r.hotel.name,
    hotelState: r.hotel.state,
    insurerName: r.insurer.name,
    coverageType: r.coverageType,
    premiumAmount: r.premiumAmount,
    issueDate: r.issueDate.toISOString(),
    expiryDate: r.expiryDate.toISOString(),
    paid: r.paid,
    status: r.status,
  }))
}

/* ───────── ALL RESERVATIONS ───────── */

export async function getAllReservations() {
  await requireNTDC()

  const guests = await prisma.guest.findMany({
    orderBy: { checkIn: 'desc' },
    include: {
      hotel: true,
    },
  })

  return guests.map((g) => ({
    id: g.id,
    firstName: g.firstName,
    lastName: g.lastName,
    guestName: `${g.firstName} ${g.lastName}`,
    nationality: g.nationality,
    phone: g.phone,
    email: g.email,
    hotelName: g.hotel.name,
    hotelState: g.hotel.state,
    roomNumber: g.roomNumber,
    checkIn: g.checkIn.toISOString(),
    checkOut: g.checkOut.toISOString(),
    purpose: g.purpose ?? 'N/A',
    numberOfGuests: g.numberOfGuests,
    insuranceStatus: g.insuranceStatus,
  }))
}

/* ───────── ALERTS ───────── */

export async function getAlerts() {
  await requireNTDC()

  const alerts = await prisma.alert.findMany({
    orderBy: { createdAt: 'desc' },
    include: { relatedHotel: true },
  })

  return alerts.map((a) => ({
    id: a.id,
    type: a.type,
    message: a.message,
    priority: a.priority,
    status: a.status,
    hotelName: a.relatedHotel?.name ?? null,
    createdBy: a.createdBy,
    createdAt: a.createdAt.toISOString(),
  }))
}

/* ───────── RESOLVE ALERT ───────── */

export async function resolveAlert(alertId: number) {
  await requireNTDC()

  const alert = await prisma.alert.findUnique({ where: { id: alertId } })
  if (!alert) {
    return { error: 'Alert not found' }
  }

  await prisma.alert.update({
    where: { id: alertId },
    data: { status: 'resolved' },
  })

  return { success: true }
}

/* ───────── ESCALATE ALERT ───────── */

export async function escalateAlert(alertId: number) {
  await requireNTDC()

  const alert = await prisma.alert.findUnique({ where: { id: alertId } })
  if (!alert) {
    return { error: 'Alert not found' }
  }

  await prisma.alert.update({
    where: { id: alertId },
    data: { status: 'escalated', priority: 'high' },
  })

  return { success: true }
}

/* ───────── REPORTS SUMMARY ───────── */

export async function getReportsSummary() {
  await requireNTDC()

  const [
    totalHotels,
    compliantHotels,
    totalInsuranceRecords,
    paidRecords,
    unpaidRecords,
    totalRevenueAgg,
    totalAlerts,
    activeAlerts,
    totalGuests,
  ] = await Promise.all([
    prisma.hotel.count(),
    prisma.hotel.count({ where: { complianceStatus: 'compliant' } }),
    prisma.insuranceRecord.count(),
    prisma.insuranceRecord.count({ where: { paid: true } }),
    prisma.insuranceRecord.count({ where: { paid: false } }),
    prisma.transaction.aggregate({ _sum: { amount: true }, where: { status: 'settled' } }),
    prisma.alert.count(),
    prisma.alert.count({ where: { status: 'active' } }),
    prisma.guest.count(),
  ])

  return {
    totalHotels,
    compliantHotels,
    complianceRate: totalHotels > 0 ? Math.round((compliantHotels / totalHotels) * 100) : 100,
    totalInsuranceRecords,
    paidRecords,
    unpaidRecords,
    totalRevenueCollected: totalRevenueAgg._sum.amount ?? 0,
    totalAlerts,
    activeAlerts,
    totalGuests,
  }
}
