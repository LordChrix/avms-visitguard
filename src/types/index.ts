export type Portal = 'admin' | 'hotel' | 'insurer' | 'ntdc' | 'law'

export type UserRole = 'ADMIN' | 'HOTEL_MANAGER' | 'INSURANCE_AGENT' | 'NTDC_INSPECTOR' | 'LAW_ENFORCEMENT'

export type ComplianceStatus = 'compliant' | 'partial' | 'non-compliant'
export type InsuranceStatus = 'insured' | 'pending' | 'uninsured'
export type CoverageType = 'comprehensive' | 'terrorism_medical' | 'terrorism_only'
export type PaymentMethod = 'bank_transfer' | 'card' | 'ussd' | 'direct_debit'
export type Priority = 'high' | 'medium' | 'low'
export type AlertType = 'watchlist_match' | 'missing_person' | 'non_compliance' | 'interpol' | 'suspicious'
export type AlertStatus = 'active' | 'resolved' | 'escalated'

export interface NavItem {
  id: string
  label: string
  icon: string
  badge?: number
  section?: string
}

export const PORTAL_CONFIG: Record<Portal, { label: string; icon: string; color: string; description: string }> = {
  admin: { label: 'Admin Portal', icon: '👑', color: 'bg-primary', description: 'System Administration & Revenue' },
  hotel: { label: 'Hotel Portal', icon: '🏨', color: 'bg-blue', description: 'Reservations & Insurance' },
  insurer: { label: 'Insurance Portal', icon: '📋', color: 'bg-primary-medium', description: 'Policies & Revenue Wallet' },
  ntdc: { label: 'NTDC Portal', icon: '⚖️', color: 'bg-gold', description: 'Compliance & Monitoring' },
  law: { label: 'Law Enforcement', icon: '🛡️', color: 'bg-danger', description: 'Intelligence & Security' },
}

export const NAV_ITEMS: Record<Portal, NavItem[]> = {
  admin: [
    { id: 'dashboard', label: 'Dashboard', icon: '📊', section: 'Overview' },
    { id: 'users', label: 'User Management', icon: '👥', section: 'Management' },
    { id: 'hotels', label: 'Hotels', icon: '🏨', section: 'Management' },
    { id: 'insurers', label: 'Insurance Companies', icon: '📋', section: 'Management' },
    { id: 'revenue', label: 'Revenue Config', icon: '💰', section: 'Settings' },
  ],
  hotel: [
    { id: 'dashboard', label: 'Dashboard', icon: '📊', section: 'Overview' },
    { id: 'reservations', label: 'Reservations', icon: '📅', section: 'Guests' },
    { id: 'new-reservation', label: 'New Reservation', icon: '➕', section: 'Guests' },
    { id: 'insurance-records', label: 'Insurance Records', icon: '🛡️', section: 'Insurance' },
    { id: 'new-insurance', label: 'New Insurance Record', icon: '📝', section: 'Insurance' },
    { id: 'payments', label: 'Make Payment', icon: '💳', section: 'Payments' },
    { id: 'transactions', label: 'Transactions', icon: '📜', section: 'Payments' },
    { id: 'profile', label: 'Hotel Profile', icon: '⚙️', section: 'Settings' },
  ],
  insurer: [
    { id: 'dashboard', label: 'Dashboard', icon: '📊', section: 'Overview' },
    { id: 'records', label: 'Guest Records', icon: '📂', section: 'Policies' },
    { id: 'hotels', label: 'Signed Hotels', icon: '🏨', section: 'Policies' },
    { id: 'wallet', label: 'Revenue Wallet', icon: '💰', section: 'Finance' },
    { id: 'reports', label: 'Reports', icon: '📈', section: 'Finance' },
  ],
  ntdc: [
    { id: 'dashboard', label: 'Compliance Dashboard', icon: '📊', section: 'Overview' },
    { id: 'compliance', label: 'Hotel Compliance', icon: '🏨', section: 'Monitoring' },
    { id: 'all-records', label: 'All Insurance Records', icon: '📂', section: 'Monitoring' },
    { id: 'all-reservations', label: 'All Reservations', icon: '📅', section: 'Monitoring' },
    { id: 'alerts', label: 'Alerts', icon: '🔔', section: 'Actions' },
    { id: 'reports', label: 'Download Reports', icon: '📈', section: 'Actions' },
  ],
  law: [
    { id: 'dashboard', label: 'Intelligence Dashboard', icon: '📊', section: 'Overview' },
    { id: 'watchlist', label: 'Persons of Interest', icon: '⚠️', section: 'Intelligence' },
    { id: 'missing', label: 'Missing Persons', icon: '🔍', section: 'Intelligence' },
    { id: 'search', label: 'Guest Search', icon: '🔎', section: 'Intelligence' },
    { id: 'intel-reservations', label: 'Hotel Reservations', icon: '📅', section: 'Operations' },
    { id: 'security-alerts', label: 'Security Alerts', icon: '🚨', section: 'Operations' },
    { id: 'org', label: 'Org Management', icon: '⚙️', section: 'Settings' },
  ],
}

export function formatNaira(amount: number): string {
  return '₦' + amount.toLocaleString('en-NG', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function formatDateTime(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}
