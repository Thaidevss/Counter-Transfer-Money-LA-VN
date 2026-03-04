// stores/transferReport.store.js
import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import dayjs from 'dayjs'
import { message } from 'ant-design-vue'
import * as XLSX from 'xlsx'
import { transferReportService } from "../services/transferReportService";

export const useTransferReportStore = defineStore('transferReport', () => {
  // ==================== STATE ====================
  const reportData = ref(null)
  const isLoading = ref(false)
  const isExporting = ref(false)
  const error = ref(null)

  const filters = ref({
    branch: 'All',
    branchCode: 'All',
    template: 'Null',
    teller: '',
    dateFrom: dayjs().startOf('year'),
    dateTo: dayjs().endOf('day'),
    channel: undefined,
    authStatus: undefined,
  })

  const selectedFormat = ref('xlsx')
  const previewLoaded = ref(false)
  const modalVisible = ref(false)
  const selectedRecord = ref(null)
  const activeTab = ref('summary')
  const generatedAt = ref('')
  const infoDate = ref('')
  const infoTime = ref('')
  const currentPage = ref(1)
  const pageSize = ref(10)

  // ==================== GETTERS ====================
  // ใน store (transferReport.store.js)
  const filteredData = computed(() => {
    if (!reportData.value?.items) return []

    return reportData.value.items.filter(item => {
      // ✅ กรองตาม branch code ที่เลือก
      if (filters.value.branchCode && filters.value.branchCode !== 'All') {
        // ตรวจสอบทั้ง accBranch และ branchCode ใน item
        const itemBranch = item.accBranch || item.branchCode || ''
        if (itemBranch !== filters.value.branchCode) return false
      }
      
      if (filters.value.channel && item.channel !== filters.value.channel) return false
      if (filters.value.authStatus && item.authorizeStatus !== filters.value.authStatus) return false

      if (filters.value.dateFrom && item.transDate) {
        const itemDate = dayjs(item.transDate)
        if (itemDate.isBefore(dayjs(filters.value.dateFrom).startOf('day'))) return false
      }

      if (filters.value.dateTo && item.transDate) {
        const itemDate = dayjs(item.transDate)
        if (itemDate.isAfter(dayjs(filters.value.dateTo).endOf('day'))) return false
      }

      return true
    })
  })

  const authorizedCount = computed(() =>
    filteredData.value.filter(item => item.authorizeStatus === 'A').length
  )

  const failedCount = computed(() =>
    filteredData.value.filter(item => item.authorizeStatus === 'F').length
  )

  const pendingCount = computed(() =>
    filteredData.value.filter(item => item.authorizeStatus === 'U').length
  )

  const totalAmount = computed(() =>
    filteredData.value.reduce((sum, item) => sum + (item.amount || 0), 0)
  )

  const totalAmountFormatted = computed(() => {
    const total = totalAmount.value
    if (total >= 1e9) return (total / 1e9).toFixed(2) + 'B'
    if (total >= 1e6) return (total / 1e6).toFixed(2) + 'M'
    if (total >= 1e3) return (total / 1e3).toFixed(0) + 'K'
    return total.toLocaleString()
  })

  const currencies = computed(() => {
    if (!reportData.value?.items) return '—'
    const uniqueCurrencies = [...new Set(reportData.value.items.map(item => item.ccy))]
    return uniqueCurrencies.join(' · ') || '—'
  })

  const paginatedData = computed(() => {
    const start = (currentPage.value - 1) * pageSize.value
    const end = start + pageSize.value
    return filteredData.value.slice(start, end)
  })

  const reportHeader = computed(() => reportData.value?.header || null)
  const reportSummary = computed(() => reportData.value?.summary || null)

  // ==================== ACTIONS ====================
  async function fetchReport(fromDate, toDate) {
    isLoading.value = true
    error.value = null

    try {
      const params = {}
      if (fromDate) params.fromDate = dayjs(fromDate).format('YYYY-MM-DD')
      if (toDate) params.toDate = dayjs(toDate).format('YYYY-MM-DD')

      const response = await transferReportService.getTransferReport(params)

      if (response.data.error === '0') {
        reportData.value = response.data.data

        if (reportData.value?.header) {
          infoDate.value = dayjs(reportData.value.header.date).format('DD/MM/YYYY')
          infoTime.value = reportData.value.header.time
        }

        message.success(`Loaded ${reportData.value?.items?.length || 0} transactions`)
      } else {
        error.value = response.data.message
        message.error(response.data.message)
      }
    } catch (err) {
      error.value = err.message
      message.error('Failed to fetch report: ' + err.message)
      console.error('Fetch report error:', err)
    } finally {
      isLoading.value = false
    }
  }

  async function previewReport() {
    previewLoaded.value = false
    isLoading.value = true

    try {
      await fetchReport(filters.value.dateFrom, filters.value.dateTo)

      previewLoaded.value = true
      currentPage.value = 1

      const now = new Date()
      generatedAt.value = dayjs(now).format('DD/MM/YYYY HH:mm')

      message.success(`Preview loaded — ${filteredData.value.length} record(s) found`)

      setTimeout(() => {
        document.querySelector('.preview-section')?.scrollIntoView({ behavior: 'smooth' })
      }, 100)
    } catch (err) {
      console.error('Preview error:', err)
    } finally {
      isLoading.value = false
    }
  }

  // ==================== EXPORT ====================
  async function exportReport(format = 'xlsx') {
    if (!previewLoaded.value) {
      message.warning('Please preview the report first')
      return false
    }

    if (filteredData.value.length === 0) {
      message.warning('No data to export')
      return false
    }

    isExporting.value = true

    try {
      const filename = `transfer_report_${dayjs().format('YYYYMMDD_HHmmss')}`

      if (format === 'xlsx') {
        exportAsXlsx(filename)
      } else if (format === 'csv') {
        exportAsCsv(filename)
      } else if (format === 'pdf') {
        exportAsPdf(filename)
      } else {
        message.error(`Unsupported format: ${format}`)
        return false
      }

      message.success(`Report exported as ${format.toUpperCase()} successfully!`)
      return true

    } catch (err) {
      message.error('Export failed: ' + err.message)
      console.error('Export error:', err)
      return false

    } finally {
      isExporting.value = false
    }
  }

  // ==================== XLSX (ตรงกับ SAMPLE_REPORT format) ====================
  function exportAsXlsx(filename) {
    // SheetJS: สร้าง workbook เปล่า แล้วค่อย inject ข้อมูลผ่าน aoa (array of arrays)
    const wb = XLSX.utils.book_new()

    // ─── build aoa ─────────────────────────────────────────────────────────────
    const dateFrom = dayjs.isDayjs(filters.value.dateFrom)
      ? filters.value.dateFrom.format('DD/MM/YYYY')
      : dayjs(filters.value.dateFrom).format('DD/MM/YYYY')

    const dateTo = dayjs.isDayjs(filters.value.dateTo)
      ? filters.value.dateTo.format('DD/MM/YYYY')
      : dayjs(filters.value.dateTo).format('DD/MM/YYYY')

    const now       = dayjs()
    const timeStr   = now.format('HH:mm:ss')
    const dateStr   = now.format('DD/MM/YYYY')
    const tellerVal = filters.value.teller || 'ALL'
    const branchVal = filters.value.branch || 'All'
    const branchCodeVal = filters.value.branchCode || 'All'
    const templateVal = filters.value.template || 'FT03'

    // Row 1 — Bank name (col B, merged B1:D1)
    // Row 2 — Branch Name | | Time: | value
    // Row 3 — Branch Code | | Date: | value
    // Row 4 — Template    | | User: | value
    // Row 5 — (empty)
    // Row 6 — Title (merged A6:AA6)
    // Row 7 — Date range  (merged A7:AA7)
    // Row 8 — Teller      (merged A8:AA8)
    // Row 9 — Headers
    // Row 10+ — Data

    const aoa = [
      // Row 1: [A1 empty, B1 bank name, ...]
      ['', 'LAO - VIET BANK', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],

      // Row 2
      [`Branch Name: ${branchVal}`, '', `Time:`, timeStr, '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],

      // Row 3
      [`Branch Code:  ${branchCodeVal}`, '', `Date:`, dateStr, '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],

      // Row 4
      [`Template: ${templateVal}`, '', `User :`, tellerVal, '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', '', ''],

      // Row 5: empty
      new Array(27).fill(''),

      // Row 6: Title (merge A6:AA6)
      ['FUNDS TRANSFER MANAGEMENT REPORT', ...new Array(26).fill('')],

      // Row 7: Date range
      [`From  ${dateFrom} To  ${dateTo}`, ...new Array(26).fill('')],

      // Row 8: Teller line
      [`Teller : ${filters.value.teller || ''}`, ...new Array(26).fill('')],

      // Row 9: Column headers
      [
        'No', 'Trans Date', 'Value date', 'Product', 'Channel',
        'Sender / Receiver', 'senderAddr', 'Ordering Institution', 'Contract Reference', 'User Reference', 'MT',
        'Acc Branch', 'Acc Number', 'CIF', 'Acc Name', 'Sender Addr',
        'Amount', 'CCY', 'recipient', 'Recipient Address', 'Bank destination',
        'Charge', 'Charge Details', 'Charge CCY', 'Description', 'Payment Purpose',
        'Maker', 'Authorize Status',
      ],
    ]

    // Row 10+: data rows
    filteredData.value.forEach((item, index) => {
      aoa.push([
        index + 1,
        item.transDate  ? dayjs(item.transDate).format('DD/MM/YYYY')  : '',
        item.transDate
        ? dayjs(item.transDate).format('DD/MM/YYYY')
        : '',
        item.product    || '',
        item.channel    || '',
        item.senderName || item.sender || '',
        item.senderAddr || '',
        item.orderingInstitution || item.bankCode || '',
        item.contractReference  || item.contractRef || '',
        item.contractReference  || item.contractRef || '',
        item.mt         || '',
        item.accBranch  || '',
        item.accNumber  || '',
        item.cif        || '',
        item.accName    || '',
        item.senderAddr || item.recipientAddress || '',
        item.amount     ?? '',
        item.ccy        || '',
        item.receiverName || item.recipient || '',
        item.recipientAddress || item.recipientAddr || '',
        item.bankCode   || item.bankDest || '',
        item.charge     ?? '',
        item.chargeDetails || '',
        item.chargeCcy  || '',
        item.description || item.paymentPurpose || '',
        item.paymentPurpose || '',
        item.maker      || '',
        getAuthStatusLabel(item.authorizeStatus),
      ])
    })

    const ws = XLSX.utils.aoa_to_sheet(aoa)

    // ─── Merge cells (ตรงกับ sample) ────────────────────────────────────────
    ws['!merges'] = [
      { s: { r: 0, c: 1 }, e: { r: 0, c: 3 } },  // B1:D1  Bank name
      { s: { r: 1, c: 0 }, e: { r: 1, c: 1 } },  // A2:B2  Branch Name
      { s: { r: 2, c: 0 }, e: { r: 2, c: 1 } },  // A3:B3  Branch Code
      { s: { r: 3, c: 0 }, e: { r: 3, c: 1 } },  // A4:B4  Template
      { s: { r: 5, c: 0 }, e: { r: 5, c: 26 } }, // A6:AA6 Title
      { s: { r: 6, c: 0 }, e: { r: 6, c: 26 } }, // A7:AA7 Date range
      { s: { r: 7, c: 0 }, e: { r: 7, c: 26 } }, // A8:AA8 Teller
    ]

    // ─── Column widths (ตรงกับ sample + เพิ่ม col ที่ไม่มีใน sample) ────────
    ws['!cols'] = [
      { wch: 8.86  }, // A  No
      { wch: 13.43 }, // B  Trans Date
      { wch: 13    }, // C  Value date
      { wch: 10    }, // D  Product
      { wch: 10    }, // E  Channel
      { wch: 22    }, // F  Sender/Receiver
      { wch: 22    }, // G  Sender Address
      { wch: 22    }, // H  Ordering Institution
      { wch: 26    }, // I  Contract Reference
      { wch: 26    }, // J  User Reference
      { wch: 8     }, // K  MT
      { wch: 10    }, // L  Acc Branch
      { wch: 18    }, // M  Acc Number
      { wch: 12    }, // N  CIF
      { wch: 34.57 }, // O  Acc Name
      { wch: 30.14 }, // P  Sender Addr
      { wch: 14    }, // Q  Amount
      { wch: 7     }, // R  CCY
      { wch: 22    }, // S  recipient
      { wch: 36.29 }, // T  Recipient Address
      { wch: 16    }, // U  Bank destination
      { wch: 10    }, // V  Charge
      { wch: 13    }, // W  Charge Details
      { wch: 10    }, // X  Charge CCY
      { wch: 50    }, // Y  Description
      { wch: 20    }, // Z  Payment Purpose
      { wch: 10    }, // AA Maker
      { wch: 14    }, // AB Authorize Status
    ]

    // ─── Row heights ─────────────────────────────────────────────────────────
    ws['!rows'] = [
      { hpt: 69   }, // Row 1
      { hpt: 12.75},  // Row 2
      { hpt: 13.35},  // Row 3
      { hpt: 13.35},  // Row 4
      { hpt: 10   },  // Row 5
      { hpt: 15.75},  // Row 6
      { hpt: 13.35},  // Row 7
      { hpt: 13.35},  // Row 8
      { hpt: 35.25},  // Row 9 headers
    ]

    // ─── Cell styles via SheetJS (ต้องใช้ xlsx-style หรือ patch) ────────────
    // SheetJS Community Edition ไม่รองรับ styles โดยตรง
    // วิธีที่ใช้ได้จริงใน browser: inject !style ผ่าน XLSX.utils.sheet_add_aoa
    // แต่ถ้าต้องการ full styling ต้อง patch ด้วย writeFile options หรือใช้ ExcelJS
    // ─── ใช้ ExcelJS แทน SheetJS สำหรับ full styling ───────────────────────
    // NOTE: เนื่องจาก SheetJS community ไม่รองรับ cell styles
    // ให้ดูที่ function exportAsXlsxFull() ด้านล่างที่ใช้ ExcelJS

    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')

    const buf  = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    const blob = new Blob([buf], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })

    triggerDownload(blob, `${filename}.xlsx`)
  }

  // ==================== XLSX with ExcelJS (Full Styling) ====================
  // ใช้ ExcelJS เพื่อ support cell styles เหมือน SAMPLE_REPORT
  // ต้อง import ExcelJS: npm install exceljs
  // แต่เนื่องจาก ExcelJS ใช้ใน browser ผ่าน CDN หรือ bundle ได้
  // จึงใช้วิธี dynamic import เพื่อไม่ให้กระทบ bundle size

  async function exportAsXlsxStyled(filename) {
    // Dynamic import ExcelJS (ต้องติดตั้ง: npm install exceljs)
    const ExcelJS = (await import('exceljs')).default

    const wb = new ExcelJS.Workbook()
    const ws = wb.addWorksheet('Sheet1')

    // ─── Helper styles (Times New Roman ทั้งหมด) ────────────────────────────
    const LIGHT_BLUE_BG = 'E7F3FD'
    const FONT = 'Times New Roman'

    const boldFont   = (size = 11) => ({ name: FONT, size, bold: true })
    const normalFont = (size = 8)  => ({ name: FONT, size })
    const thinBorder = () => ({ style: 'thin', color: { argb: 'FF000000' } })
    const allBorders = () => ({
      top: thinBorder(), bottom: thinBorder(),
      left: thinBorder(), right: thinBorder(),
    })

    // ─── date helpers ────────────────────────────────────────────────────────
    const dateFrom = dayjs.isDayjs(filters.value.dateFrom)
      ? filters.value.dateFrom.format('DD/MM/YYYY')
      : dayjs(filters.value.dateFrom).format('DD/MM/YYYY')
    const dateTo = dayjs.isDayjs(filters.value.dateTo)
      ? filters.value.dateTo.format('DD/MM/YYYY')
      : dayjs(filters.value.dateTo).format('DD/MM/YYYY')

    // ─── Row 1: Bank name ────────────────────────────────────────────────────
    ws.getRow(1).height = 69
    ws.getCell('B1').value = 'LAO - VIET BANK'
    ws.getCell('B1').font  = boldFont(12)
    ws.mergeCells('B1:D1')

    // ─── Row 2: Branch Name | Time ───────────────────────────────────────────
    ws.getRow(2).height = 12.75
    ws.getCell('A2').value = `Branch Name: ${filters.value.branch || 'All'}`
    ws.getCell('A2').font  = boldFont(11)
    ws.mergeCells('A2:B2')
    ws.getCell('C2').value = 'Time:'
    ws.getCell('C2').font  = boldFont(11)
    ws.getCell('D2').value = dayjs().format('HH:mm:ss')
    ws.getCell('D2').font  = boldFont(11)

    // ─── Row 3: Branch Code | Date ───────────────────────────────────────────
    ws.getRow(3).height = 13.35
    ws.getCell('A3').value = `Branch Code:   ${filters.value.branchCode || 'All'}`
    ws.getCell('A3').font  = boldFont(11)
    ws.mergeCells('A3:B3')
    ws.getCell('C3').value = 'Date:'
    ws.getCell('C3').font  = boldFont(11)
    ws.getCell('D3').value = dayjs().format('DD/MM/YYYY')
    ws.getCell('D3').font  = boldFont(11)

    // ─── Row 4: Template | User ──────────────────────────────────────────────
    ws.getRow(4).height = 13.35
    ws.getCell('A4').value = `Template: ${filters.value.template || 'FT03'}`
    ws.getCell('A4').font  = boldFont(11)
    ws.mergeCells('A4:B4')
    ws.getCell('C4').value = 'User :'
    ws.getCell('C4').font  = boldFont(11)
    ws.getCell('D4').value = filters.value.teller || 'ALL'
    ws.getCell('D4').font  = boldFont(11)

    // ─── Row 5: empty ────────────────────────────────────────────────────────
    ws.getRow(5).height = 10

    // ─── Row 6: Title ────────────────────────────────────────────────────────
    ws.getRow(6).height = 15.75
    ws.getCell('A6').value     = 'FUNDS TRANSFER MANAGEMENT REPORT'
    ws.getCell('A6').font      = boldFont(14)
    ws.getCell('A6').alignment = { horizontal: 'center', vertical: 'middle' }
    ws.mergeCells('A6:AA6')

    // ─── Row 7: Date range ───────────────────────────────────────────────────
    ws.getRow(7).height = 13.35
    ws.getCell('A7').value = `From  ${dateFrom} To  ${dateTo}`
    ws.getCell('A7').font  = boldFont(11)
    ws.mergeCells('A7:AA7')

    // ─── Row 8: Teller ───────────────────────────────────────────────────────
    ws.getRow(8).height = 13.35
    ws.getCell('A8').value = `Teller : ${filters.value.teller || ''}`
    ws.getCell('A8').font  = boldFont(11)
    ws.mergeCells('A8:AA8')

    // ─── Row 9: Column headers ───────────────────────────────────────────────
    ws.getRow(9).height = 35.25
    const headers = [
      'No', 'Trans Date', 'Value date', 'Product', 'Channel',
      'Sender / Receiver',  'Sender Address', 'Ordering Institution', 'Contract Reference', 'User Reference', 'MT',
      'Acc Branch', 'Acc Number', 'CIF', 'Acc Name', 'Sender Addr',
      'Amount', 'CCY', 'recipient', 'Recipient Address', 'Bank destination',
      'Charge', 'Charge Details', 'Charge CCY', 'Description', 'Paymnet Purpose',
      'Maker', 'Authorize Status',
    ]
    headers.forEach((h, i) => {
      const cell = ws.getCell(9, i + 1)
      cell.value     = h
      cell.font      = boldFont(8)
      cell.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF' + LIGHT_BLUE_BG } }
      cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }
      cell.border    = { bottom: thinBorder() }
    })

    // ─── Data rows (Row 10+) ─────────────────────────────────────────────────
    filteredData.value.forEach((item, index) => {
      const rowIndex = 10 + index
      const rowData = [
        index + 1,
        item.transDate  ? dayjs(item.transDate).format('DD/MM/YYYY')  : '',
        (item.valueDate || item.transDate)
  ? dayjs(item.valueDate || item.transDate).format('DD/MM/YYYY')
  : '',
        item.product    || '',
        item.channel    || '',
        item.senderName || item.sender || '',
        item.senderAddr || '',
        item.orderingInstitution || '',
        item.contractReference || item.contractRef || '',
        item.contractReference  || item.contractRef || '',
        item.mt !== undefined ? item.mt : '',
        item.accBranch  || '',
        item.accNumber  || '',
        item.cif !== undefined ? item.cif : '',
        item.accName    || '',
        item.senderAddr || '',
        item.amount     !== undefined ? item.amount : '',
        item.ccy        || '',
        item.receiverName || item.recipient || '',
        item.recipientAddress || '',
        item.bankCode   || '',
        item.charge     !== undefined ? item.charge : '',
        item.chargeDetails || '',
        item.chargeCcy  || '',
        item.description || '',
        item.paymentPurpose || '',
        item.maker      || '',
        getAuthStatusLabel(item.authorizeStatus),
      ]

      rowData.forEach((val, colIdx) => {
        const cell = ws.getCell(rowIndex, colIdx + 1)
        cell.value     = val
        cell.font      = normalFont(7)
        cell.border    = allBorders()
        cell.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFFFF' } }

        if (colIdx === 15 || colIdx === 20) {
          // Amount / Charge → align right + number format
          cell.alignment = { horizontal: 'right', vertical: 'middle' }
          if (typeof val === 'number') cell.numFmt = '#,##0.00'
        } else if (colIdx === 0) {
          // No. → center
          cell.alignment = { horizontal: 'center', vertical: 'middle' }
        } else {
          cell.alignment = { vertical: 'middle', wrapText: false }
        }
      })

      ws.getRow(rowIndex).height = 21.95
    })

    // ─── Column widths ───────────────────────────────────────────────────────
    const colWidths = [
      8.86, 13.43, 13, 10, 10,
      22, 22, 26, 26, 8,
      10, 18, 12, 34.57, 30.14,
      14, 7, 22, 36.29, 16,
      10, 13, 10, 50, 20,
      10, 14,
    ]
    colWidths.forEach((w, i) => {
      ws.getColumn(i + 1).width = w
    })

    // ─── Write to buffer → Blob → download ──────────────────────────────────
    const buf  = await wb.xlsx.writeBuffer()
    const blob = new Blob([buf], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    })

    triggerDownload(blob, `${filename}.xlsx`)
  }

  // ─── export entry point เลือกใช้ ExcelJS (styled) ────────────────────────
  // override exportReport ให้เรียก exportAsXlsxStyled แทน exportAsXlsx
  async function exportReport(format = 'xlsx') {
    if (!previewLoaded.value) {
      message.warning('Please preview the report first')
      return false
    }

    if (filteredData.value.length === 0) {
      message.warning('No data to export')
      return false
    }

    isExporting.value = true

    try {
      const filename = `transfer_report_${dayjs().format('YYYYMMDD_HHmmss')}`

      if (format === 'xlsx') {
        await exportAsXlsxStyled(filename)       // ✅ ใช้ ExcelJS สำหรับ full styling
      } else if (format === 'csv') {
        exportAsCsv(filename)
      } else if (format === 'pdf') {
        exportAsPdf(filename)
      } else {
        message.error(`Unsupported format: ${format}`)
        return false
      }

      message.success(`Report exported as ${format.toUpperCase()} successfully!`)
      return true

    } catch (err) {
      message.error('Export failed: ' + err.message)
      console.error('Export error:', err)
      return false

    } finally {
      isExporting.value = false
    }
  }

  // ==================== CSV ====================
  function exportAsCsv(filename) {
    const headers = [
      'No', 'Trans Date', 'Value date', 'Product', 'Channel',
      'Sender / Receiver', 'Ordering Institution', 'Contract Reference', 'User Reference', 'MT',
      'Acc Branch', 'Acc Number', 'CIF', 'Acc Name', 'Sender Addr',
      'Amount', 'CCY', 'recipient', 'Recipient Address', 'Bank destination',
      'Charge', 'Charge Details', 'Charge CCY', 'Description', 'Payment Purpose',
      'Maker', 'Authorize Status',
    ]

    const csvLines = [
      headers.join(','),
      ...filteredData.value.map((item, index) => {
        const row = [
          index + 1,
          item.transDate  ? dayjs(item.transDate).format('DD/MM/YYYY')  : '',
          item.valueDate  ? dayjs(item.transDate).format('DD/MM/YYYY')  : '',
          item.product    || '',
          item.channel    || '',
          item.senderName || item.sender || '',
          item.orderingInstitution || '',
          item.contractReference || item.contractRef || '',
          item.contractReference  || item.contractRef || '',
          item.mt ?? '',
          item.accBranch  || '',
          item.accNumber  || '',
          item.cif ?? '',
          item.accName    || '',
          item.senderAddr || '',
          item.amount ?? '',
          item.ccy    || '',
          item.receiverName || '',
          item.recipientAddress || '',
          item.bankCode   || '',
          item.charge ?? '',
          item.chargeDetails || '',
          item.chargeCcy  || '',
          item.description || '',
          item.paymentPurpose || '',
          item.maker      || '',
          getAuthStatusLabel(item.authorizeStatus),
        ]
        return row.map(v => {
          const s = String(v ?? '')
          return s.includes(',') || s.includes('\n') ? `"${s.replace(/"/g, '""')}"` : s
        }).join(',')
      }),
    ]

    const blob = new Blob(['\uFEFF' + csvLines.join('\n')], { type: 'text/csv;charset=utf-8;' })
    triggerDownload(blob, `${filename}.csv`)
  }

  // ==================== PDF ====================
  function exportAsPdf(filename) {
    const headers = [
      'No', 'Trans Date', 'Value date', 'Product', 'Channel',
      'Sender', 'Contract Ref', 'User Ref', 'MT',
      'Acc No', 'Acc Name', 'Amount', 'CCY',
      'Recipient', 'Bank Dest', 'Charge', 'Maker', 'Auth',
    ]

    const tableBody = filteredData.value.map((item, index) => [
      index + 1,
      item.transDate  ? dayjs(item.transDate).format('DD/MM/YYYY')  : '',
      item.valueDate  ? dayjs(item.transDate).format('DD/MM/YYYY')  : '',
      item.product    || '',
      item.channel    || '',
      item.senderName || '',
      item.contractReference || item.contractRef || '',
      item.contractReference  || item.contractRef || '',
      item.mt ?? '',
      item.accNumber  || '',
      item.accName    || '',
      item.amount ?? '',
      item.ccy    || '',
      item.receiverName || '',
      item.bankCode   || '',
      item.charge ?? '',
      item.maker      || '',
      getAuthStatusLabel(item.authorizeStatus),
    ].map(v => `<td>${v}</td>`).join('')).map(r => `<tr>${r}</tr>`).join('')

    const dateFrom = dayjs.isDayjs(filters.value.dateFrom)
      ? filters.value.dateFrom.format('DD/MM/YYYY')
      : dayjs(filters.value.dateFrom).format('DD/MM/YYYY')
    const dateTo = dayjs.isDayjs(filters.value.dateTo)
      ? filters.value.dateTo.format('DD/MM/YYYY')
      : dayjs(filters.value.dateTo).format('DD/MM/YYYY')

    const html = `<!DOCTYPE html>
    <html><head><meta charset="utf-8"><title>${filename}</title>
    <style>
      body  { font-family: Arial, sans-serif; font-size: 8px; margin: 12px; }
      .bank { font-size: 13px; font-weight: bold; margin-bottom: 4px; }
      .meta { font-size: 10px; margin-bottom: 2px; }
      .title{ font-size: 14px; font-weight: bold; text-align: center; margin: 10px 0 2px; }
      .range{ font-size: 11px; text-align: center; margin-bottom: 8px; }
      table { border-collapse: collapse; width: 100%; }
      th,td { border: 1px solid #999; padding: 3px 4px; white-space: nowrap; }
      th    { background: #E7F3FD; font-weight: bold; text-align: center; font-size: 8px; }
    </style></head><body>
    <div class="bank">LAO - VIET BANK</div>
    <div class="meta">Branch Name: ${filters.value.branch || 'All'} &nbsp;&nbsp; Branch Code: ${filters.value.branchCode || 'All'}</div>
    <div class="meta">Template: ${filters.value.template || 'FT03'} &nbsp;&nbsp; User: ${filters.value.teller || 'ALL'}</div>
    <div class="meta">Date: ${dayjs().format('DD/MM/YYYY')} &nbsp;&nbsp; Time: ${dayjs().format('HH:mm:ss')}</div>
    <div class="title">FUNDS TRANSFER MANAGEMENT REPORT</div>
    <div class="range">From ${dateFrom} To ${dateTo}</div>
    <table>
      <thead><tr>${headers.map(h => `<th>${h}</th>`).join('')}</tr></thead>
      <tbody>${tableBody}</tbody>
    </table>
    <script>window.onload=()=>{window.print();window.onafterprint=()=>window.close()}<\/script>
    </body></html>`

    const blob = new Blob([html], { type: 'text/html;charset=utf-8;' })
    const url  = window.URL.createObjectURL(blob)
    window.open(url, '_blank')
    setTimeout(() => window.URL.revokeObjectURL(url), 5000)
  }

  // ==================== EXPORT SINGLE RECORD ====================
  async function exportSingleRecord(record) {
    if (!record) return false

    isExporting.value = true

    try {
      const ExcelJS = (await import('exceljs')).default
      const wb = new ExcelJS.Workbook()
      const ws = wb.addWorksheet('Transaction')

      const FONT = 'Times New Roman'
      const thinBorder = () => ({ style: 'thin', color: { argb: 'FF000000' } })
      const allBorders = () => ({
        top: thinBorder(), bottom: thinBorder(),
        left: thinBorder(), right: thinBorder(),
      })

      // Header row
      const fields = [
        ['Contract Ref',   record.contractReference || record.contractRef],
        ['Trans Date',     record.transDate  ? dayjs(record.transDate).format('DD/MM/YYYY')  : ''],
        ['Value Date',     record.valueDate  ? dayjs(record.valueDate).format('DD/MM/YYYY')  : ''],
        ['Product',        record.product    || ''],
        ['Channel',        record.channel    || ''],
        ['Sender',         record.senderName || ''],
        ['User Ref',       record.contractReference || record.contractRef    || ''],
        ['MT',             record.mt ?? ''],
        ['Acc Branch',     record.accBranch  || ''],
        ['Acc Number',     record.accNumber  || ''],
        ['CIF',            record.cif ?? ''],
        ['Acc Name',       record.accName    || ''],
        ['Amount',         record.amount ?? ''],
        ['CCY',            record.ccy        || ''],
        ['Recipient',      record.receiverName || ''],
        ['Bank Dest',      record.bankCode   || ''],
        ['Charge',         record.charge ?? ''],
        ['Charge Details', record.chargeDetails || ''],
        ['Charge CCY',     record.chargeCcy  || ''],
        ['Maker',          record.maker      || ''],
        ['Auth Status',    getAuthStatusLabel(record.authorizeStatus)],
      ]

      // Title
      ws.mergeCells('A1:B1')
      ws.getCell('A1').value     = 'Transaction Detail'
      ws.getCell('A1').font      = { name: FONT, size: 13, bold: true }
      ws.getCell('A1').alignment = { horizontal: 'center' }
      ws.getRow(1).height = 22

      fields.forEach(([label, value], i) => {
        const row = i + 2
        const labelCell = ws.getCell(row, 1)
        const valueCell = ws.getCell(row, 2)

        labelCell.value     = label
        labelCell.font      = { name: FONT, size: 10, bold: true }
        labelCell.fill      = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE7F3FD' } }
        labelCell.border    = allBorders()
        labelCell.alignment = { vertical: 'middle' }

        valueCell.value     = value
        valueCell.font      = { name: FONT, size: 10 }
        valueCell.border    = allBorders()
        valueCell.alignment = { vertical: 'middle' }

        ws.getRow(row).height = 18
      })

      ws.getColumn(1).width = 18
      ws.getColumn(2).width = 40

      const buf  = await wb.xlsx.writeBuffer()
      const blob = new Blob([buf], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      })

      const refId = record.contractReference || record.contractRef || 'record'
      triggerDownload(blob, `transaction_${refId}_${dayjs().format('YYYYMMDD_HHmmss')}.xlsx`)

      message.success('Record exported successfully')
      return true

    } catch (err) {
      message.error('Export failed: ' + err.message)
      return false
    } finally {
      isExporting.value = false
    }
  }

  // ==================== DOWNLOAD HELPER ====================
  function triggerDownload(blob, filename) {
    const url  = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href  = url
    link.setAttribute('download', filename)
    document.body.appendChild(link)
    link.click()
    setTimeout(() => {
      link.remove()
      window.URL.revokeObjectURL(url)
    }, 200)
  }

  // ==================== OTHER ACTIONS ====================
  function resetFilters() {
    filters.value = {
      branch: 'All',
      branchCode: 'All',
      template: 'FT03',
      teller: '',
      dateFrom: dayjs().startOf('year'),
      dateTo: dayjs().endOf('day'),
      channel: undefined,
      authStatus: undefined,
    }
    previewLoaded.value = false
    reportData.value = null
    currentPage.value = 1
    message.info('Filters have been reset')
  }

  function openDetailModal(record) {
    if (!record) return
    selectedRecord.value = record
    activeTab.value = 'summary'
    modalVisible.value = true
  }

  function closeDetailModal() {
    modalVisible.value = false
    selectedRecord.value = null
  }

  function setPage(page) {
    currentPage.value = page
  }

  function setPageSize(size) {
    pageSize.value = size
    currentPage.value = 1
  }

  function getAuthStatusLabel(status) {
    const map = {
      // 'A': 'Authorized',
      // 'F': 'Failed',
      // 'U': 'Pending',
      // 'R': 'Rejected',
      'A': 'A',
      'F': 'F',
      'U': 'U',
      'R': 'R',
    }
    return map[status] || status || '—'
  }

  function formatDate(date, format = 'DD/MM/YYYY') {
    if (!date) return '—'
    return dayjs(date).format(format)
  }

  function formatNumber(num) {
    if (num === null || num === undefined) return '—'
    return Number(num).toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    })
  }

  return {
    reportData, isLoading, isExporting, error,
    filters, selectedFormat, previewLoaded,
    modalVisible, selectedRecord, activeTab,
    generatedAt, infoDate, infoTime,
    currentPage, pageSize,
    filteredData, authorizedCount, failedCount, pendingCount,
    totalAmount, totalAmountFormatted, currencies,
    paginatedData, reportHeader, reportSummary,
    fetchReport, previewReport, exportReport, exportSingleRecord,
    resetFilters, openDetailModal, closeDetailModal,
    setPage, setPageSize,
    getAuthStatusLabel, formatDate, formatNumber,
  }
})