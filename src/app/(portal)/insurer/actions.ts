'use server'

import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

async function verifyInsuranceAgent(): Promise<{ insurerId: number }> {
  const session = await auth()
  if (!session?.user) throw new Error('Not authenticated')
  if (session.user.role !== 'INSURANCE_AGENT') throw new Error('Unauthorized: not an insurance agent')
  if (!session.user.insurerId) throw new Error('No insurer assigned')
  return { insurerId: session.user.insurerId }
}

export async function getInsurerDashboard(insurerId: number) {
  const { insurerId: verifiedId } = await verifyInsuranceAgent()
  if (verifiedId !== insurerId) throw new Error('Unauthorized: insurer mismatch')

  const insurer = await prisma.insurer.findUnique({ where: { id: insurerId } })
  if (!insurer) throw new Error('Insurer not found')

  const activePolicies = await prisma.insuranceRecord.count({
    where: { insurerId, status: 'active' },
  })

  const totalPolicies = await prisma.insuranceRecord.count({
    where: { insurerId },
  })

  const signedHotels = await prisma.hotel.count({
    where: { insurerId },
  })

  const totalEarnings = await prisma.transaction.aggregate({
    where: { insurerId, status: 'settled' },
    _sum: { insurerShare: true },
  })

  // Monthly trend - last 6 months
  const sixMonthsAgo = new Date()
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)

  const recentTransactions = await prisma.transaction.findMany({
    where: {
      insurerId,
      status: 'settled',
      createdAt: { gte: sixMonthsAgo },
    },
    orderBy: { createdAt: 'asc' },
  })

  const monthlyTrend: { month: string; amount: number }[] = []
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

  for (let i = 5; i >= 0; i--) {
    const d = new Date()
    d.setMonth(d.getMonth() - i)
    const monthKey = `${d.getFullYear()}-${d.getMonth()}`
    const monthLabel = `${monthNames[d.getMonth()]} ${d.getFullYear()}`
    const monthTotal = recentTransactions
      .filter((t) => {
        const td = new Date(t.createdAt)
        return `${td.getFullYear()}-${td.getMonth()}` === monthKey
      })
      .reduce((sum, t) => sum + t.insurerShare, 0)
    monthlyTrend.push({ month: monthLabel, amount: monthTotal })
  }

  // Recent policies
  const recentPolicies = await prisma.insuranceRecord.findMany({
    where: { insurerId },
    include: {
      guest: { select: { firstName: true, lastName: true } },
      hotel: { select: { name: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 5,
  })

  // Coverage breakdown
  const comprehensive = await prisma.insuranceRecord.count({
    where: { insurerId, coverageType: 'comprehensive' },
  })
  const terrorismMedical = await prisma.insuranceRecord.count({
    where: { insurerId, coverageType: 'terrorism_medical' },
  })
  const terrorismOnly = await prisma.insuranceRecord.count({
    where: { insurerId, coverageType: 'terrorism_only' },
  })

  return {
    insurer: { name: insurer.name },
    activePolicies,
    totalPolicies,
    walletBalance: insurer.walletBalance,
    signedHotels,
    totalEarnings: totalEarnings._sum.insurerShare || 0,
    monthlyTrend,
    recentPolicies: recentPolicies.map((p) => ({
      id: p.id,
      policyNumber: p.policyNumber,
      guestName: `${p.guest.firstName} ${p.guest.lastName}`,
      hotelName: p.hotel.name,
      coverageType: p.coverageType,
      premiumAmount: p.premiumAmount,
      issueDate: p.issueDate.toISOString(),
      expiryDate: p.expiryDate.toISOString(),
      status: p.status,
      paid: p.paid,
    })),
    coverageBreakdown: { comprehensive, terrorismMedical, terrorismOnly },
  }
}

export async function getGuestRecords(insurerId: number) {
  const { insurerId: verifiedId } = await verifyInsuranceAgent()
  if (verifiedId !== insurerId) throw new Error('Unauthorized: insurer mismatch')

  const records = await prisma.insuranceRecord.findMany({
    where: { insurerId },
    include: {
      guest: true,
      hotel: { select: { id: true, name: true, state: true, address: true, email: true, phone: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return records.map((r) => ({
    id: r.id,
    policyNumber: r.policyNumber,
    guestName: `${r.guest.firstName} ${r.guest.lastName}`,
    guestFirstName: r.guest.firstName,
    guestLastName: r.guest.lastName,
    guestNationality: r.guest.nationality,
    guestPhone: r.guest.phone,
    guestEmail: r.guest.email,
    guestPassport: r.guest.passportNumber,
    guestNin: r.guest.nin,
    guestCheckIn: r.guest.checkIn.toISOString(),
    guestCheckOut: r.guest.checkOut.toISOString(),
    guestRoomNumber: r.guest.roomNumber,
    hotelId: r.hotel.id,
    hotelName: r.hotel.name,
    hotelState: r.hotel.state,
    hotelAddress: r.hotel.address,
    hotelEmail: r.hotel.email,
    hotelPhone: r.hotel.phone,
    coverageType: r.coverageType,
    premiumAmount: r.premiumAmount,
    issueDate: r.issueDate.toISOString(),
    expiryDate: r.expiryDate.toISOString(),
    status: r.status,
    paid: r.paid,
    paymentDate: r.paymentDate?.toISOString() || null,
    createdAt: r.createdAt.toISOString(),
  }))
}

export async function getSignedHotels(insurerId: number) {
  const { insurerId: verifiedId } = await verifyInsuranceAgent()
  if (verifiedId !== insurerId) throw new Error('Unauthorized: insurer mismatch')

  const hotels = await prisma.hotel.findMany({
    where: { insurerId },
    include: {
      _count: {
        select: { guests: true, insuranceRecords: true },
      },
    },
    orderBy: { name: 'asc' },
  })

  // Get paid/unpaid counts and premium sums per hotel
  const hotelStats = await Promise.all(
    hotels.map(async (hotel) => {
      const paidCount = await prisma.insuranceRecord.count({
        where: { hotelId: hotel.id, insurerId, paid: true },
      })
      const unpaidCount = await prisma.insuranceRecord.count({
        where: { hotelId: hotel.id, insurerId, paid: false },
      })
      const paidPremiums = await prisma.insuranceRecord.aggregate({
        where: { hotelId: hotel.id, insurerId, paid: true },
        _sum: { premiumAmount: true },
      })

      return {
        id: hotel.id,
        name: hotel.name,
        state: hotel.state,
        address: hotel.address,
        email: hotel.email,
        phone: hotel.phone,
        starRating: hotel.starRating,
        complianceStatus: hotel.complianceStatus,
        totalGuests: hotel._count.guests,
        totalRecords: hotel._count.insuranceRecords,
        paidCount,
        unpaidCount,
        paidPremiums: paidPremiums._sum.premiumAmount || 0,
      }
    })
  )

  const totalPaidPremiums = hotelStats.reduce((sum, h) => sum + h.paidPremiums, 0)
  const totalRecords = hotelStats.reduce((sum, h) => sum + h.totalRecords, 0)
  const totalPaid = hotelStats.reduce((sum, h) => sum + h.paidCount, 0)
  const totalPending = hotelStats.reduce((sum, h) => sum + h.unpaidCount, 0)

  return {
    hotels: hotelStats,
    summary: {
      totalHotels: hotels.length,
      totalPaidPremiums,
      totalRecords,
      totalPaid,
      totalPending,
    },
  }
}

export async function getWalletData(insurerId: number) {
  const { insurerId: verifiedId } = await verifyInsuranceAgent()
  if (verifiedId !== insurerId) throw new Error('Unauthorized: insurer mismatch')

  const insurer = await prisma.insurer.findUnique({ where: { id: insurerId } })
  if (!insurer) throw new Error('Insurer not found')

  const transactions = await prisma.transaction.findMany({
    where: { insurerId },
    include: {
      insuranceRecord: { select: { policyNumber: true } },
    },
    orderBy: { createdAt: 'desc' },
  })

  return {
    balance: insurer.walletBalance,
    bankName: insurer.bankName,
    accountNumber: insurer.accountNumber,
    transactions: transactions.map((t) => ({
      id: t.id,
      reference: t.reference,
      policyNumber: t.insuranceRecord.policyNumber,
      amountReceived: t.insurerShare,
      status: t.status,
      createdAt: t.createdAt.toISOString(),
    })),
  }
}

export async function requestWithdrawal(formData: FormData) {
  const { insurerId } = await verifyInsuranceAgent()

  const amount = parseFloat(formData.get('amount') as string)
  const pin = formData.get('pin') as string

  if (!amount || amount <= 0) {
    return { success: false, error: 'Invalid withdrawal amount' }
  }

  if (!pin || pin.length !== 4) {
    return { success: false, error: 'Please enter a valid 4-digit authorization PIN' }
  }

  const insurer = await prisma.insurer.findUnique({ where: { id: insurerId } })
  if (!insurer) {
    return { success: false, error: 'Insurer not found' }
  }

  if (amount > insurer.walletBalance) {
    return { success: false, error: 'Insufficient wallet balance' }
  }

  // In production, this would verify PIN, create withdrawal record, trigger bank transfer, etc.
  // For now, we deduct from wallet balance
  await prisma.insurer.update({
    where: { id: insurerId },
    data: { walletBalance: { decrement: amount } },
  })

  return {
    success: true,
    message: `Withdrawal of ₦${amount.toLocaleString()} has been requested. Funds will be transferred to ${insurer.bankName} (${insurer.accountNumber}).`,
  }
}

export async function getReportsData(insurerId: number) {
  const { insurerId: verifiedId } = await verifyInsuranceAgent()
  if (verifiedId !== insurerId) throw new Error('Unauthorized: insurer mismatch')

  // Coverage breakdown with totals
  const coverageTypes = ['comprehensive', 'terrorism_medical', 'terrorism_only'] as const
  const coverageBreakdown = await Promise.all(
    coverageTypes.map(async (type) => {
      const count = await prisma.insuranceRecord.count({
        where: { insurerId, coverageType: type },
      })
      const totalPremium = await prisma.insuranceRecord.aggregate({
        where: { insurerId, coverageType: type },
        _sum: { premiumAmount: true },
      })
      const paidCount = await prisma.insuranceRecord.count({
        where: { insurerId, coverageType: type, paid: true },
      })
      return {
        type,
        count,
        paidCount,
        totalPremium: totalPremium._sum.premiumAmount || 0,
      }
    })
  )

  // Monthly stats - last 12 months
  const twelveMonthsAgo = new Date()
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12)

  const records = await prisma.insuranceRecord.findMany({
    where: {
      insurerId,
      createdAt: { gte: twelveMonthsAgo },
    },
    orderBy: { createdAt: 'asc' },
  })

  const transactions = await prisma.transaction.findMany({
    where: {
      insurerId,
      status: 'settled',
      createdAt: { gte: twelveMonthsAgo },
    },
    orderBy: { createdAt: 'asc' },
  })

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
  const monthlyStats: { month: string; policies: number; earnings: number }[] = []

  for (let i = 11; i >= 0; i--) {
    const d = new Date()
    d.setMonth(d.getMonth() - i)
    const monthKey = `${d.getFullYear()}-${d.getMonth()}`
    const monthLabel = `${monthNames[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`

    const policies = records.filter((r) => {
      const rd = new Date(r.createdAt)
      return `${rd.getFullYear()}-${rd.getMonth()}` === monthKey
    }).length

    const earnings = transactions
      .filter((t) => {
        const td = new Date(t.createdAt)
        return `${td.getFullYear()}-${td.getMonth()}` === monthKey
      })
      .reduce((sum, t) => sum + t.insurerShare, 0)

    monthlyStats.push({ month: monthLabel, policies, earnings })
  }

  // Summary statistics
  const totalPolicies = await prisma.insuranceRecord.count({ where: { insurerId } })
  const activePolicies = await prisma.insuranceRecord.count({ where: { insurerId, status: 'active' } })
  const expiredPolicies = await prisma.insuranceRecord.count({ where: { insurerId, status: 'expired' } })
  const totalPremiums = await prisma.insuranceRecord.aggregate({
    where: { insurerId },
    _sum: { premiumAmount: true },
  })
  const paidPolicies = await prisma.insuranceRecord.count({ where: { insurerId, paid: true } })
  const totalEarnings = await prisma.transaction.aggregate({
    where: { insurerId, status: 'settled' },
    _sum: { insurerShare: true },
  })

  return {
    coverageBreakdown,
    monthlyStats,
    summary: {
      totalPolicies,
      activePolicies,
      expiredPolicies,
      totalPremiums: totalPremiums._sum.premiumAmount || 0,
      paidPolicies,
      unpaidPolicies: totalPolicies - paidPolicies,
      totalEarnings: totalEarnings._sum.insurerShare || 0,
    },
  }
}
