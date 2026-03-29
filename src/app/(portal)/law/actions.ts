'use server'

import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import bcrypt from 'bcryptjs'

/* ───────── helpers ───────── */

async function requireLaw() {
  const session = await auth()
  if (!session?.user || (session.user as any).role !== 'LAW_ENFORCEMENT') {
    throw new Error('Unauthorized: law enforcement access required')
  }
  return session.user as any
}

/* ───────── DASHBOARD ───────── */

export async function getLawDashboard() {
  await requireLaw()

  const [
    activeAlerts,
    poiCount,
    trackedGuests,
    activeMissing,
    recentAlerts,
    topPOI,
  ] = await Promise.all([
    prisma.alert.count({ where: { status: 'active' } }),
    prisma.personOfInterest.count({ where: { status: 'active' } }),
    prisma.guest.count(),
    prisma.missingPerson.count({ where: { status: 'active' } }),
    prisma.alert.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: { relatedHotel: true },
    }),
    prisma.personOfInterest.findMany({
      take: 3,
      where: { status: 'active' },
      orderBy: { priority: 'asc' },
    }),
  ])

  return {
    activeAlerts,
    poiCount,
    trackedGuests,
    activeMissing,
    recentAlerts: recentAlerts.map((a) => ({
      id: a.id,
      type: a.type,
      message: a.message,
      priority: a.priority,
      status: a.status,
      hotelName: a.relatedHotel?.name ?? null,
      createdAt: a.createdAt.toISOString(),
    })),
    topPOI: topPOI.map((p) => ({
      id: p.id,
      firstName: p.firstName,
      lastName: p.lastName,
      nationality: p.nationality,
      priority: p.priority,
      reason: p.reason,
    })),
  }
}

/* ───────── WATCHLIST (Persons of Interest) ───────── */

export async function getWatchlist() {
  await requireLaw()

  const list = await prisma.personOfInterest.findMany({
    orderBy: { createdAt: 'desc' },
  })

  return list.map((p) => ({
    id: p.id,
    firstName: p.firstName,
    lastName: p.lastName,
    passportNumber: p.passportNumber,
    nin: p.nin,
    nationality: p.nationality,
    priority: p.priority,
    reason: p.reason,
    status: p.status,
    addedBy: p.addedBy,
    createdAt: p.createdAt.toISOString(),
  }))
}

export async function addPOI(formData: FormData) {
  const user = await requireLaw()

  const firstName = formData.get('firstName') as string
  const lastName = formData.get('lastName') as string
  const passportNumber = formData.get('passportNumber') as string
  const nin = formData.get('nin') as string
  const nationality = formData.get('nationality') as string
  const priority = formData.get('priority') as string
  const reason = formData.get('reason') as string

  if (!firstName || !lastName || !nationality || !reason) {
    return { error: 'First name, last name, nationality and reason are required' }
  }

  await prisma.personOfInterest.create({
    data: {
      firstName,
      lastName,
      passportNumber: passportNumber || null,
      nin: nin || null,
      nationality,
      priority: priority || 'medium',
      reason,
      addedBy: user.name ?? user.email,
    },
  })

  return { success: true }
}

export async function removePOI(poiId: number) {
  await requireLaw()

  const poi = await prisma.personOfInterest.findUnique({ where: { id: poiId } })
  if (!poi) return { error: 'Person of interest not found' }

  await prisma.personOfInterest.update({
    where: { id: poiId },
    data: { status: 'cleared' },
  })

  return { success: true }
}

export async function triangulatePOI(poiId: number) {
  await requireLaw()

  const poi = await prisma.personOfInterest.findUnique({ where: { id: poiId } })
  if (!poi) return { error: 'Person of interest not found', matches: [] }

  const conditions: any[] = []
  if (poi.passportNumber) {
    conditions.push({ passportNumber: poi.passportNumber })
  }
  if (poi.nin) {
    conditions.push({ nin: poi.nin })
  }
  // Also search by name
  conditions.push({
    firstName: { contains: poi.firstName },
    lastName: { contains: poi.lastName },
  })

  if (conditions.length === 0) {
    return { matches: [], poiName: `${poi.firstName} ${poi.lastName}` }
  }

  const guests = await prisma.guest.findMany({
    where: { OR: conditions },
    include: { hotel: true },
    orderBy: { checkIn: 'desc' },
  })

  return {
    poiName: `${poi.firstName} ${poi.lastName}`,
    matches: guests.map((g) => ({
      id: g.id,
      guestName: `${g.firstName} ${g.lastName}`,
      hotelName: g.hotel.name,
      hotelState: g.hotel.state,
      roomNumber: g.roomNumber,
      checkIn: g.checkIn.toISOString(),
      checkOut: g.checkOut.toISOString(),
      passportNumber: g.passportNumber,
      nin: g.nin,
      nationality: g.nationality,
    })),
  }
}

/* ───────── MISSING PERSONS ───────── */

export async function getMissingPersons() {
  await requireLaw()

  const list = await prisma.missingPerson.findMany({
    orderBy: { createdAt: 'desc' },
  })

  return list.map((m) => ({
    id: m.id,
    firstName: m.firstName,
    lastName: m.lastName,
    dob: m.dob?.toISOString() ?? null,
    nin: m.nin,
    lastKnownLocation: m.lastKnownLocation,
    reportedBy: m.reportedBy,
    status: m.status,
    createdAt: m.createdAt.toISOString(),
  }))
}

export async function addMissingPerson(formData: FormData) {
  await requireLaw()

  const firstName = formData.get('firstName') as string
  const lastName = formData.get('lastName') as string
  const dob = formData.get('dob') as string
  const nin = formData.get('nin') as string
  const lastKnownLocation = formData.get('lastKnownLocation') as string
  const reportedBy = formData.get('reportedBy') as string

  if (!firstName || !lastName || !lastKnownLocation || !reportedBy) {
    return { error: 'First name, last name, last known location and reported by are required' }
  }

  await prisma.missingPerson.create({
    data: {
      firstName,
      lastName,
      dob: dob ? new Date(dob) : null,
      nin: nin || null,
      lastKnownLocation,
      reportedBy,
    },
  })

  return { success: true }
}

export async function closeMissingCase(missingId: number) {
  await requireLaw()

  await prisma.missingPerson.update({
    where: { id: missingId },
    data: { status: 'closed' },
  })

  return { success: true }
}

export async function alertHotelsForMissing(missingId: number) {
  const user = await requireLaw()

  const missing = await prisma.missingPerson.findUnique({ where: { id: missingId } })
  if (!missing) return { error: 'Missing person not found' }

  const hotels = await prisma.hotel.findMany({ select: { id: true, name: true } })

  // Create alerts for all hotels
  const alertData = hotels.map((hotel) => ({
    type: 'missing_person' as const,
    message: `MISSING PERSON ALERT: ${missing.firstName} ${missing.lastName}${missing.nin ? ` — NIN: ${missing.nin}` : ''}. Last seen: ${missing.lastKnownLocation}. Report any sightings immediately.`,
    priority: 'high' as const,
    status: 'active' as const,
    relatedHotelId: hotel.id,
    createdBy: user.name ?? user.email,
  }))

  await prisma.alert.createMany({ data: alertData })

  return { success: true, hotelsNotified: hotels.length }
}

/* ───────── GUEST SEARCH / TRIANGULATION ───────── */

export async function searchGuests(params: {
  firstName?: string
  lastName?: string
  passportNumber?: string
  nin?: string
  nationality?: string
  hotelId?: number
}) {
  await requireLaw()

  const conditions: any[] = []

  if (params.firstName) {
    conditions.push({ firstName: { contains: params.firstName } })
  }
  if (params.lastName) {
    conditions.push({ lastName: { contains: params.lastName } })
  }
  if (params.passportNumber) {
    conditions.push({ passportNumber: { contains: params.passportNumber } })
  }
  if (params.nin) {
    conditions.push({ nin: { contains: params.nin } })
  }
  if (params.nationality) {
    conditions.push({ nationality: params.nationality })
  }

  if (conditions.length === 0 && !params.hotelId) {
    return { error: 'At least one search parameter is required', results: [] }
  }

  const where: any = {}
  if (conditions.length > 0) {
    where.AND = conditions
  }
  if (params.hotelId) {
    where.hotelId = params.hotelId
  }

  const guests = await prisma.guest.findMany({
    where,
    include: { hotel: true },
    orderBy: { checkIn: 'desc' },
    take: 200,
  })

  // Check if any results match a POI
  const pois = await prisma.personOfInterest.findMany({
    where: { status: 'active' },
    select: { passportNumber: true, nin: true, firstName: true, lastName: true },
  })

  const poiPassports = new Set(pois.map((p) => p.passportNumber).filter(Boolean))
  const poiNins = new Set(pois.map((p) => p.nin).filter(Boolean))

  return {
    results: guests.map((g) => {
      const isFlagged =
        (g.passportNumber && poiPassports.has(g.passportNumber)) ||
        (g.nin && poiNins.has(g.nin))

      return {
        id: g.id,
        firstName: g.firstName,
        lastName: g.lastName,
        nationality: g.nationality,
        passportNumber: g.passportNumber,
        nin: g.nin,
        hotelName: g.hotel.name,
        hotelState: g.hotel.state,
        roomNumber: g.roomNumber,
        checkIn: g.checkIn.toISOString(),
        checkOut: g.checkOut.toISOString(),
        insuranceStatus: g.insuranceStatus,
        isFlagged: !!isFlagged,
      }
    }),
  }
}

/* ───────── INTEL RESERVATIONS ───────── */

export async function getIntelReservations() {
  await requireLaw()

  const guests = await prisma.guest.findMany({
    orderBy: { checkIn: 'desc' },
    include: { hotel: true },
    take: 500,
  })

  // Check POI flags
  const pois = await prisma.personOfInterest.findMany({
    where: { status: 'active' },
    select: { passportNumber: true, nin: true },
  })

  const poiPassports = new Set(pois.map((p) => p.passportNumber).filter(Boolean))
  const poiNins = new Set(pois.map((p) => p.nin).filter(Boolean))

  return guests.map((g) => {
    const isFlagged =
      (g.passportNumber && poiPassports.has(g.passportNumber)) ||
      (g.nin && poiNins.has(g.nin))

    return {
      id: g.id,
      firstName: g.firstName,
      lastName: g.lastName,
      nationality: g.nationality,
      passportNumber: g.passportNumber,
      nin: g.nin,
      hotelId: g.hotelId,
      hotelName: g.hotel.name,
      hotelState: g.hotel.state,
      roomNumber: g.roomNumber,
      checkIn: g.checkIn.toISOString(),
      checkOut: g.checkOut.toISOString(),
      insuranceStatus: g.insuranceStatus,
      isFlagged: !!isFlagged,
    }
  })
}

/* ───────── SECURITY ALERTS ───────── */

export async function getSecurityAlerts() {
  await requireLaw()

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
    relatedHotelId: a.relatedHotelId,
    createdBy: a.createdBy,
    createdAt: a.createdAt.toISOString(),
  }))
}

export async function createSecurityAlert(formData: FormData) {
  const user = await requireLaw()

  const type = formData.get('type') as string
  const priority = formData.get('priority') as string
  const message = formData.get('message') as string
  const relatedHotelId = formData.get('relatedHotelId') as string

  if (!type || !message) {
    return { error: 'Type and message are required' }
  }

  await prisma.alert.create({
    data: {
      type,
      message,
      priority: priority || 'medium',
      relatedHotelId: relatedHotelId ? parseInt(relatedHotelId) : null,
      createdBy: user.name ?? user.email,
    },
  })

  return { success: true }
}

export async function resolveAlert(alertId: number) {
  await requireLaw()

  const alert = await prisma.alert.findUnique({ where: { id: alertId } })
  if (!alert) return { error: 'Alert not found' }

  await prisma.alert.update({
    where: { id: alertId },
    data: { status: 'resolved' },
  })

  return { success: true }
}

export async function escalateAlert(alertId: number) {
  await requireLaw()

  const alert = await prisma.alert.findUnique({ where: { id: alertId } })
  if (!alert) return { error: 'Alert not found' }

  await prisma.alert.update({
    where: { id: alertId },
    data: { status: 'escalated', priority: 'high' },
  })

  return { success: true }
}

/* ───────── ORG MANAGEMENT ───────── */

export async function getLawUsers() {
  await requireLaw()

  const users = await prisma.user.findMany({
    where: { portal: 'law' },
    orderBy: { createdAt: 'desc' },
  })

  return users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    status: u.status,
    lastLogin: u.lastLogin?.toISOString() ?? null,
    createdAt: u.createdAt.toISOString(),
  }))
}

export async function addLawUser(formData: FormData) {
  await requireLaw()

  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const agency = formData.get('agency') as string
  const role = formData.get('role') as string
  const password = formData.get('password') as string

  if (!name || !email || !role) {
    return { error: 'Name, email, and role are required' }
  }

  const existing = await prisma.user.findUnique({ where: { email } })
  if (existing) {
    return { error: 'A user with this email already exists' }
  }

  const hashed = await bcrypt.hash(password || 'Temp1234!', 12)

  await prisma.user.create({
    data: {
      name: agency ? `${name} (${agency})` : name,
      email,
      password: hashed,
      role: 'LAW_ENFORCEMENT',
      portal: 'law',
      phone: null,
    },
  })

  return { success: true }
}

/* ───────── ENTITY LISTS (for dropdowns) ───────── */

export async function getHotelsList() {
  await requireLaw()
  const hotels = await prisma.hotel.findMany({ select: { id: true, name: true }, orderBy: { name: 'asc' } })
  return hotels
}
