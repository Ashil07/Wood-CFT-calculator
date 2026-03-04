import jsPDF from 'jspdf'
import 'jspdf-autotable'

const PDFExport = {
  generatePDF(data) {
    const {
      mode,
      woodType,
      partyName,
      date,
      lorryNo,
      rows,
      totalNos,
      totalCuft,
      ratePerCuft,
      gstPercent,
      amount,
      netAmount
    } = data

    const doc = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4'
    })

    // Set font
    doc.setFont('helvetica')

    // HEADER SECTION
    doc.setFontSize(20)
    doc.setFont('helvetica', 'bold')
    doc.text('ESTIMATE', 105, 20, { align: 'center' })

    let yPos = 30

    // Header details
    doc.setFontSize(11)
    doc.setFont('helvetica', 'normal')
    
    if (woodType) {
      doc.text(`Wood Type: ${woodType}`, 20, yPos)
      yPos += 7
    }
    
    if (partyName) {
      doc.text(`Party Name: ${partyName}`, 20, yPos)
      yPos += 7
    }
    
    doc.text(`Date: ${formatDate(date)}`, 20, yPos)
    yPos += 7
    
    doc.text(`Mode: ${mode === 'roundLog' ? 'Round Log' : 'Cut Size'}`, 20, yPos)
    yPos += 7
    
    if (lorryNo) {
      doc.text(`Lorry No: ${lorryNo}`, 20, yPos)
      yPos += 7
    }

    yPos += 3

    // TABLE DATA PREPARATION
    const tableData = rows.map((row, index) => {
      if (mode === 'roundLog') {
        // Round Log: Item Name | Length (ft) | Perimeter (in) | Quantity | Nos | Cuft
        return [
          row.itemName || `Item ${index + 1}`,
          parseFloat(row.length || 0).toFixed(2),
          parseFloat(row.perimeter || 0).toFixed(2),
          parseFloat(row.quantity || 0).toFixed(0),
          parseFloat(row.quantity || 0).toFixed(0),
          parseFloat(row.cuft || 0).toFixed(3)
        ]
      } else {
        // Cut Size: Item Name | Length (ft) | Breadth (in) | Height (in) | Quantity | Nos | Cuft
        return [
          row.itemName || `Item ${index + 1}`,
          parseFloat(row.length || 0).toFixed(2),
          parseFloat(row.breadth || 0).toFixed(2),
          parseFloat(row.height || 0).toFixed(2),
          parseFloat(row.quantity || 0).toFixed(0),
          parseFloat(row.quantity || 0).toFixed(0),
          parseFloat(row.cuft || 0).toFixed(3)
        ]
      }
    })

    // TABLE COLUMNS
    let columns, columnStyles
    if (mode === 'roundLog') {
      columns = ['Item Name', 'Length (ft)', 'Perimeter (in)', 'Quantity', 'Nos', 'Cuft']
      columnStyles = {
        0: { cellWidth: 35 }, // Item Name
        1: { cellWidth: 25 }, // Length
        2: { cellWidth: 28 }, // Perimeter
        3: { cellWidth: 22 }, // Quantity
        4: { cellWidth: 20 }, // Nos
        5: { cellWidth: 28 }  // Cuft
      }
    } else {
      columns = ['Item Name', 'Length (ft)', 'Breadth (in)', 'Height (in)', 'Quantity', 'Nos', 'Cuft']
      columnStyles = {
        0: { cellWidth: 30 }, // Item Name
        1: { cellWidth: 20 }, // Length
        2: { cellWidth: 20 }, // Breadth
        3: { cellWidth: 20 }, // Height
        4: { cellWidth: 18 }, // Quantity
        5: { cellWidth: 18 }, // Nos
        6: { cellWidth: 22 }  // Cuft
      }
    }

    // Generate table
    doc.autoTable({
      startY: yPos,
      head: [columns],
      body: tableData,
      theme: 'grid',
      styles: {
        fontSize: 9,
        cellPadding: 2,
        textColor: [0, 0, 0],
        lineColor: [0, 0, 0],
        lineWidth: 0.1
      },
      headStyles: {
        fillColor: [255, 255, 255],
        textColor: [0, 0, 0],
        fontStyle: 'bold',
        lineWidth: 0.2
      },
      columnStyles: columnStyles,
      margin: { left: 20, right: 20 },
      didDrawPage: function (data) {
        // Footer on each page
        const pageCount = doc.internal.getNumberOfPages()
        doc.setFontSize(8)
        doc.text(
          `Page ${pageCount}`,
          doc.internal.pageSize.getWidth() / 2,
          doc.internal.pageSize.getHeight() - 10,
          { align: 'center' }
        )
      }
    })

    // Get final Y position after table
    const finalY = doc.lastAutoTable.finalY + 5

    // FOOTER SECTION - Totals
    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    
    let footerY = finalY + 5
    
    doc.text(`Total Nos: ${totalNos}`, 20, footerY)
    footerY += 7
    
    doc.setFontSize(14)
    doc.text(`Total Cuft: ${totalCuft.toFixed(3)}`, 20, footerY)
    footerY += 10

    // BILLING SECTION (if rate is provided)
    if (ratePerCuft > 0) {
      doc.setFontSize(11)
      doc.setFont('helvetica', 'normal')
      
      doc.text('Billing Details:', 20, footerY)
      footerY += 7
      
      doc.text(`Rate per Cuft: ₹${ratePerCuft.toFixed(2)}`, 20, footerY)
      footerY += 7
      
      doc.text(`Amount: ₹${amount.toFixed(2)}`, 20, footerY)
      footerY += 7
      
      if (gstPercent > 0) {
        const gstAmount = (amount * gstPercent) / 100
        doc.text(`GST (${gstPercent}%): ₹${gstAmount.toFixed(2)}`, 20, footerY)
        footerY += 7
      }
      
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(13)
      doc.text(`Net Amount: ₹${netAmount.toFixed(2)}`, 20, footerY)
    }

    // Generate filename
    const filename = `Wood_CFT_Estimate_${formatDate(date).replace(/\//g, '_')}.pdf`
    
    // Save PDF
    doc.save(filename)
  }
}

// Format date from YYYY-MM-DD to DD/MM/YYYY
function formatDate(dateString) {
  if (!dateString) return ''
  const date = new Date(dateString)
  const day = String(date.getDate()).padStart(2, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const year = date.getFullYear()
  return `${day}/${month}/${year}`
}

export default PDFExport
