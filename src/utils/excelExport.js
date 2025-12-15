import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'

export function exportToExcel(data, fileName = 'export', columns = null) {
  try {
    // กรองข้อมูลหากระบุ columns
    let exportData = data
    if (columns && columns.length > 0) {
      exportData = data.map(item => {
        const filteredItem = {}
        columns.forEach(col => {
          if (col.key in item) {
            filteredItem[col.title] = item[col.key]
          }
        })
        return filteredItem
      })
    }

    // สร้าง worksheet
    const ws = XLSX.utils.json_to_sheet(exportData)
    
    // สร้าง workbook
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')
    
    // สร้างไฟล์ Excel
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    const blob = new Blob([excelBuffer], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    })
    
    // บันทึกไฟล์ - แก้ไขบรรทัดนี้
    const exportDate = getExportFileNameDate()
    saveAs(blob, `transfer_export_${exportDate}.xlsx`)
    
    return true
  } catch (error) {
    console.error('Export error:', error)
    return false
  }
}

/**
 * ส่งออกข้อมูล Transfer พร้อมจัดรูปแบบ
 */
export function exportTransfersToExcel(transfers, fileName = 'transfers') {
  try {
    // จัดรูปแบบข้อมูลสำหรับ Excel
    const formattedData = transfers.map((transfer, index) => ({
      'No.': index + 1,
      'Transaction Ref': transfer.TRANSACTION_REF || '-',
      'Sender Name': transfer.SENDER_NAME || '-',
      'Sender ID Type': formatIdTypeForExport(transfer.SENDER_IDENTITY_TYPE),
      'Sender ID Number': transfer.SENDER_IDENTITY_NO || '-',
      'Sender Nationality': transfer.SENDER_NATIONALITY || '-',
      'Beneficiary Name': transfer.ACCOUNT_NAME || '-',
      'Beneficiary Account': transfer.ACCOUNT_NO || '-',
      'Bank': transfer.BANK_CODE || '_',
      'Sending Amount': `${formatAmountForExport(transfer.SENDING_AMOUNT)} ${transfer.SENDING_CURRENCY || ''}`,
      'Payout Amount': `${formatAmountForExport(transfer.PAYOUT_AMOUNT)} ${transfer.PAYOUT_CURRENCY || ''}`,
      'Exchange Rate': transfer.FX_RATE || '-',
      'Status': getStatusTextForExport(transfer.status),
      'Request Origin': transfer.REQ_ORIGIN || '-',
      'Created By': transfer.CREATE_BY || '-',
      'Created Date': formatDateForExport(transfer.CREATED_DATE || transfer.created_at),
      'Last Updated': formatDateForExport(transfer.UPDATED_DATE || transfer.updated_at),
      'Beneficiary Contact': transfer.BENEFICIARY_CONTACT_NUMBER || '-'
    }))

    // สร้าง worksheet พร้อมกำหนดความกว้างคอลัมน์
    const ws = XLSX.utils.json_to_sheet(formattedData)
    
    // กำหนดความกว้างคอลัมน์
    const wscols = [
      { wch: 8 },    // No.
      { wch: 25 },   // Transaction Ref
      { wch: 25 },   // Sender Name
      { wch: 15 },   // Sender ID Type
      { wch: 20 },   // Sender ID Number
      { wch: 15 },   // Sender Nationality
      { wch: 25 },   // Beneficiary Name
      { wch: 20 },   // Beneficiary Account
      { wch: 20 },   // Bank
      { wch: 20 },   // Sending Amount
      { wch: 20 },   // Payout Amount
      { wch: 15 },   // Exchange Rate
      { wch: 15 },   // Status
      { wch: 15 },   // Request Origin
      { wch: 25 },   // Created By
      { wch: 20 },   // Created Date
      { wch: 20 },   // Last Updated
      { wch: 20 },   // Beneficiary Contact
    ]
    ws['!cols'] = wscols
    
    // เพิ่มสไตล์ให้ header
    const range = XLSX.utils.decode_range(ws['!ref'])
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const address = XLSX.utils.encode_cell({ r: 0, c: C })
      if (!ws[address]) continue
      ws[address].s = {
        font: { bold: true, color: { rgb: "FFFFFF" } },
        fill: { fgColor: { rgb: "0A146E" } },
        alignment: { horizontal: "center", vertical: "center" }
      }
    }
    
    // สร้าง workbook
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Transfers')
    
    // สร้างไฟล์ Excel
    const excelBuffer = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    const blob = new Blob([excelBuffer], { 
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
    })
    
    // บันทึกไฟล์ - แก้ไขบรรทัดนี้
    const exportDate = getExportFileNameDate()
    saveAs(blob, `transfer_export_${exportDate}.xlsx`)
    
    return true
  } catch (error) {
    console.error('Export transfers error:', error)
    return false
  }
}

// Helper functions สำหรับจัดรูปแบบข้อมูล
function formatIdTypeForExport(idType) {
  const types = {
    'ID': 'ID Card',
    'PP': 'Passport',
    'DL': 'Driver License'
  }
  return types[idType] || idType || '-'
}

function formatAmountForExport(amount) {
  if (!amount && amount !== 0) return '0'
  const numAmount = parseFloat(amount)
  if (isNaN(numAmount)) return '0'
  
  return numAmount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

function getStatusTextForExport(status) {
  const texts = {
    'pending': 'Pending',
    'authorized_level1': 'Authorized Level 1',
    'authorized_level2': 'Authorized Level 2',
    'processing': 'Processing',
    'success': 'Completed',
    'failed': 'Failed',
    'rejected': 'Rejected',
    'deleted': 'Deleted'
  }
  return texts[status] || status || '-'
}

function formatDateForExport(dateObj) {
  if (!dateObj) return '-'
  try {
    const date = dateObj.$date ? new Date(dateObj.$date) : new Date(dateObj)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  } catch (error) {
    return '-'
  }
}


function getExportFileNameDate() {
  const now = new Date()
  
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  const seconds = String(now.getSeconds()).padStart(2, '0')
  
  return `${year}${month}${day}_${hours}${minutes}${seconds}`
  
}


function getExportFileNameDateThai() {
  const now = new Date()
  
  const day = String(now.getDate()).padStart(2, '0')
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const year = now.getFullYear()
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  
  return `${day}${month}${year}_${hours}${minutes}`
}


function getExportFileNameDateSimple() {
  const now = new Date()
  
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  
  return `${year}-${month}-${day}_${hours}-${minutes}`
}


function getExportFileNameDateNoSeconds() {
  const now = new Date()
  
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hours = String(now.getHours()).padStart(2, '0')
  const minutes = String(now.getMinutes()).padStart(2, '0')
  
  return `${year}${month}${day}_${hours}${minutes}`
}