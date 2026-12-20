export type User = {
  id: string
  email: string
  fullName: string
  phone?: string | null
  roles: string[]
  twoFactorEnabled?: boolean
}

export type AuthResponse = {
  accessToken: string
  refreshToken: string
  accessTokenExpiresAt: string
  user: User
}

export type LoginResult = {
  requiresTwoFactor: boolean
  pendingUserId?: string | null
  twoFactorToken?: string | null
  auth?: AuthResponse | null
}

export type ProductListItem = {
  id: string
  slug: string
  nameSv: string
  shortDescriptionSv: string
  baseImageUrl?: string | null
  dietaryTags: string[]
  fromPriceSekInclVat: number
  inStock: boolean
}

export type ProductVariant = {
  id: string
  flavorNameSv: string
  size: string
  format: string
  sku: string
  priceSekInclVat: number
  vatRate: number
  stockQty: number
  allergens: string[]
  ingredientsSv: string
  imageUrl?: string | null
  isActive: boolean
}

export type ProductDetail = {
  id: string
  slug: string
  nameSv: string
  descriptionSv: string
  shortDescriptionSv: string
  baseImageUrl?: string | null
  dietaryTags: string[]
  variants: ProductVariant[]
}

export type PagedResult<T> = {
  items: T[]
  totalCount: number
  page: number
  pageSize: number
}

export type OrderItem = {
  productVariantId?: string
  productName: string
  variantLabel: string
  quantity: number
  unitPriceInclVat: number
  lineTotalInclVat: number
}

export type OrderDto = {
  id: string
  orderNumber: string
  status: string
  customerName: string
  email: string
  totalInclVat: number
  vatAmount: number
  subtotalExclVat: number
  currency: string
  createdAt: string
  items: OrderItem[]
}

export type AdminOrderListItem = {
  id: string
  orderNumber: string
  status: string
  totalInclVat: number
  customerName: string
}

export type CreateOrderResponse = {
  orderId: string
  orderNumber: string
  totalInclVat: number
  currency: string
  clientSecret?: string | null
  publishableKey?: string | null
  devMockPayment: boolean
  accessToken: string
}

export type AccountingDashboard = {
  revenueToday: number
  revenueThisMonth: number
  expensesThisMonth: number
  netThisMonth: number
  vatToReportThisMonth: number
  openOrders: number
  lowStockVariants: number
  totalProducts: number
}

export type AccountingTransaction = {
  id: string
  type: string
  category: string
  amountInclVat: number
  vatAmount: number
  vatRate: number
  transactionDate: string
  linkedOrderId?: string | null
  description: string
}

export type AccountingSummary = {
  from: string
  to: string
  totalIncomeInclVat: number
  totalExpenseInclVat: number
  netResultInclVat: number
  incomeVat: number
  expenseVat: number
  vatToReport: number
  transactionCount: number
  incomeByCategory: { category: string; amountInclVat: number; count: number }[]
  expenseByCategory: { category: string; amountInclVat: number; count: number }[]
}

export type ChatRole = 'user' | 'assistant'

export type ChatMessage = {
  role: ChatRole
  content: string
}

export type AgentRecommendation = {
  productId: string
  slug: string
  nameSv: string
  shortDescriptionSv: string
  reasonSv: string
  fromPriceSekInclVat: number
  dietaryTags: string[]
  suggestedVariantId?: string | null
  suggestedVariantLabel?: string | null
}

export type AgentResponse = {
  replyText: string
  recommendations: AgentRecommendation[]
  speechAvailable: boolean
  speechAudioBase64?: string | null
  speechContentType?: string | null
  personaName: string
}

export type AgentStatus = {
  speechConfigured: boolean
  ready: boolean
}

export type TwoFactorStatus = {
  enabled: boolean
  isAdmin: boolean
  recommended: boolean
}

export type TwoFactorSetup = {
  sharedKey: string
  authenticatorUri: string
  manualEntryKey: string
}
