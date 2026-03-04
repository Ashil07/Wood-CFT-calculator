import { useState, useEffect } from 'react'
import RoundLogCalculator from '../components/RoundLogCalculator'
import CutSizeCalculator from '../components/CutSizeCalculator'
import BillingSection from '../components/BillingSection'
import PDFExport from '../utils/pdfExport'
import { saveRecord, getCurrentRecord } from '../utils/recordStorage'
import OCRModal from '../components/OCRModal'

function HomePage() {
  const [mode, setMode] = useState('roundLog')
  const [woodType, setWoodType] = useState('')
  const [partyName, setPartyName] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [lorryNo, setLorryNo] = useState('')
  const [rows, setRows] = useState([])
  const [ratePerCuft, setRatePerCuft] = useState('')
  const [gstPercent, setGstPercent] = useState('')
  const [showOCR, setShowOCR] = useState(false)

  // Load current record on mount
  useEffect(() => {
    const loadCurrent = async () => {
      const current = await getCurrentRecord()
      if (current) {
        setMode(current.mode || 'roundLog')
        setWoodType(current.woodType || '')
        setPartyName(current.partyName || '')
        setDate(current.date || new Date().toISOString().split('T')[0])
        setLorryNo(current.lorryNo || '')
        setRows(current.rows || [])
        setRatePerCuft(current.ratePerCuft || '')
        setGstPercent(current.gstPercent || '')
      }
    }
    loadCurrent()
  }, [])

  // Auto-save current record
  useEffect(() => {
    const autoSave = async () => {
      const data = {
        mode,
        woodType,
        partyName,
        date,
        lorryNo,
        rows,
        ratePerCuft,
        gstPercent
      }
      await saveRecord('current', data)
    }
    autoSave()
  }, [mode, woodType, partyName, date, lorryNo, rows, ratePerCuft, gstPercent])

  const calculateTotalCuft = () => {
    return rows.reduce((sum, row) => sum + (parseFloat(row.cuft) || 0), 0)
  }

  const calculateTotalNos = () => {
    return rows.reduce((sum, row) => sum + (parseInt(row.quantity) || 0), 0)
  }

  const handleGeneratePDF = () => {
    const totalCuft = calculateTotalCuft()
    const totalNos = calculateTotalNos()
    const rate = parseFloat(ratePerCuft) || 0
    const gst = parseFloat(gstPercent) || 0
    const amount = totalCuft * rate
    const gstAmount = (amount * gst) / 100
    const netAmount = amount + gstAmount

    PDFExport.generatePDF({
      mode,
      woodType,
      partyName,
      date,
      lorryNo,
      rows,
      totalNos,
      totalCuft,
      ratePerCuft: rate,
      gstPercent: gst,
      amount,
      netAmount
    })
  }

  const handleSaveRecord = async () => {
    if (!partyName.trim() || rows.length === 0) {
      alert('Please enter Party Name and add at least one item before saving.')
      return
    }

    const record = {
      id: Date.now(),
      mode,
      woodType,
      partyName,
      date,
      lorryNo,
      rows,
      ratePerCuft,
      gstPercent,
      totalNos: calculateTotalNos(),
      totalCuft: calculateTotalCuft(),
      createdAt: new Date().toISOString()
    }

    try {
      // Save as new record (not 'current')
      await saveRecord('record', record)
      alert('Record saved successfully!')
    } catch (error) {
      console.error('Error saving record:', error)
      alert('Error saving record. Please try again.')
    }
  }

  const handleNewEstimate = () => {
    if (window.confirm('Create a new estimate? Current data will be saved as draft.')) {
      setWoodType('')
      setPartyName('')
      setDate(new Date().toISOString().split('T')[0])
      setLorryNo('')
      setRows([])
      setRatePerCuft('')
      setGstPercent('')
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pb-20">
      {/* Header with Actions */}
      <div className="bg-white shadow-sm sticky top-14 z-20">
        <div className="max-w-md mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-xl font-bold text-gray-900">Wood CFT Calculator</h1>
            <div className="flex gap-2">
              <button
                onClick={handleSaveRecord}
                disabled={rows.length === 0 || !partyName.trim()}
                className="px-3 py-1.5 bg-green-600 text-white text-xs font-medium rounded-lg disabled:bg-gray-300 disabled:cursor-not-allowed active:bg-green-700 transition-colors"
                title="Save Record"
              >
                💾 Save
              </button>
              <button
                onClick={handleNewEstimate}
                className="px-3 py-1.5 bg-gray-200 text-gray-700 text-xs font-medium rounded-lg active:bg-gray-300 transition-colors"
                title="New Estimate"
              >
                ➕ New
              </button>
              <button
                onClick={() => setShowOCR(true)}
                className="px-3 py-1.5 bg-orange-500 text-white text-xs font-medium rounded-lg active:bg-orange-600 transition-colors"
                title="OCR (Image to Text)"
              >
                📝 OCR
              </button>
            </div>
          </div>
          <button
            onClick={handleGeneratePDF}
            disabled={rows.length === 0}
            className="w-full bg-blue-600 text-white py-2.5 px-4 rounded-lg font-semibold text-sm disabled:bg-gray-300 disabled:cursor-not-allowed active:bg-blue-700 transition-colors shadow-sm"
          >
            📄 Generate PDF Invoice
          </button>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-4">
        {/* Mode Toggle */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-4 border border-gray-100">
          <label className="block text-sm font-semibold text-gray-700 mb-3">
            Calculation Mode
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => {
                setMode('roundLog')
                setRows([])
              }}
              className={`py-3 px-4 rounded-lg font-medium transition-all ${
                mode === 'roundLog'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
              }`}
            >
              Round Log
            </button>
            <button
              onClick={() => {
                setMode('cutSize')
                setRows([])
              }}
              className={`py-3 px-4 rounded-lg font-medium transition-all ${
                mode === 'cutSize'
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
              }`}
            >
              Cut Size
            </button>
          </div>
        </div>

        {/* Header Information */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-4 border border-gray-100">
          <h2 className="text-lg font-semibold mb-4 text-gray-900">Estimate Details</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Wood Type
              </label>
              <input
                type="text"
                value={woodType}
                onChange={(e) => setWoodType(e.target.value)}
                placeholder="e.g., Jack wood"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base bg-white"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Party Name
              </label>
              <input
                type="text"
                value={partyName}
                onChange={(e) => setPartyName(e.target.value)}
                placeholder="Enter party name"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base bg-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base bg-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Lorry No
                </label>
                <input
                  type="text"
                  value={lorryNo}
                  onChange={(e) => setLorryNo(e.target.value)}
                  placeholder="Lorry No"
                  className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base bg-white"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Calculator Component */}
        {mode === 'roundLog' ? (
          <RoundLogCalculator rows={rows} setRows={setRows} />
        ) : (
          <CutSizeCalculator rows={rows} setRows={setRows} />
        )}

        {/* Totals */}
        {rows.length > 0 && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl shadow-sm p-4 mb-4 border border-blue-100">
            <div className="flex justify-between items-center mb-3">
              <span className="text-sm font-semibold text-gray-700">Total Nos:</span>
              <span className="text-base font-bold text-gray-900">
                {formatIndianNumber(calculateTotalNos())}
              </span>
            </div>
            <div className="flex justify-between items-center pt-2 border-t border-blue-200">
              <span className="text-base font-semibold text-gray-700">Total Cuft:</span>
              <span className="text-xl font-bold text-blue-600">
                {formatIndianNumber(calculateTotalCuft().toFixed(3))}
              </span>
            </div>
          </div>
        )}

        {/* OCR Modal */}
        <OCRModal
          isOpen={showOCR}
          onClose={() => setShowOCR(false)}
          onInsertPartyName={(t) => { if (t && t.trim()) setPartyName(t.trim()); setShowOCR(false) }}
          onInsertWoodType={(t) => { if (t && t.trim()) setWoodType(t.trim()); setShowOCR(false) }}
        />

        {/* Billing Section */}
        <BillingSection
          totalCuft={calculateTotalCuft()}
          ratePerCuft={ratePerCuft}
          setRatePerCuft={setRatePerCuft}
          gstPercent={gstPercent}
          setGstPercent={setGstPercent}
        />
      </div>
    </div>
  )
}

// Format number in Indian format (with commas)
function formatIndianNumber(num) {
  return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}

export default HomePage
