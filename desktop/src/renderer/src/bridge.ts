import type {
  AppState,
  BatchInfo,
  CreateResult,
  CustomerHit,
  DraftInvoice,
  InvoiceView,
  ProductHit,
  ReceiptView,
  SessionUser,
  SyncStatus,
} from '../../core/types'

export interface AccessRequestInput {
  business_name: string
  business_code: string
  owner_name: string
  phone: string
  password: string
  email?: string
  city?: string
  message?: string
}

export interface AccessRequest {
  id: string
  business_name: string
  business_code: string
  admin_username: string
  status: 'pending' | 'approved' | 'rejected'
  decision_note: string | null
  created_at: string | null
  server_url: string
}

export interface OrdexaBridge {
  state(): Promise<AppState>
  activate(input: { serverUrl: string; tenantCode: string; username: string; password: string; deviceName: string }): Promise<AppState>
  requestAccess(input: AccessRequestInput): Promise<AccessRequest>
  accessStatus(id: string): Promise<AccessRequest>
  login(username: string, password: string): Promise<SessionUser>
  logout(): Promise<boolean>
  searchProducts(q: string): Promise<ProductHit[]>
  batches(productId: string): Promise<BatchInfo[]>
  searchCustomers(q: string): Promise<CustomerHit[]>
  createInvoice(draft: DraftInvoice, confirmed: boolean): Promise<CreateResult>
  listInvoices(): Promise<InvoiceView[]>
  syncNow(): Promise<SyncStatus>
  recordReceipt(input: { customerId: string; amount: string; note?: string }): Promise<ReceiptView>
  listReceipts(): Promise<ReceiptView[]>
  printers(): Promise<string[]>
  getPrinter(): Promise<{ name: string | null; auto: boolean }>
  setPrinter(name: string | null, auto: boolean): Promise<boolean>
  printReceipt(): Promise<boolean>
  backupNow(): Promise<string>
  backupInfo(): Promise<{ last: string | null; file: string | null; dir: string }>
  openBackups(): Promise<string>
  request<T = any>(method: 'GET' | 'POST' | 'PUT' | 'DELETE', path: string, body?: unknown): Promise<T>
  dataUrl(path: string): Promise<string>
  openFile(path: string, name: string): Promise<string>
  onState(fn: (s: AppState) => void): () => void
}

declare global {
  interface Window {
    ordexa: OrdexaBridge
  }
}

export const ordexa = (): OrdexaBridge => window.ordexa
