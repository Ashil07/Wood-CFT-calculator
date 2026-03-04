import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import PDFExport from '../utils/pdfExport'
import { getAllRecords, deleteRecord, loadRecord } from '../utils/recordStorage'

function SavedRecordsPage({ setCurrentPage }) {
  const navigate = useNavigate()
  const [records, setRecords] = useState([])
  const [searchTerm, setSearchTerm] = useState('')

  useEffect(() => {
    loadRecords()
  }, [])

  const loadRecords = async () => {
    const allRecords = await getAllRecords()
    setRecords(allRecords)
  }

  const handleDelete = async (id, e) => {
    e.stopPropagation()
    if (window.confirm('Are you sure you want to delete this record?')) {
      await deleteRecord(id)
      await loadRecords()
    }
  }

  const handleLoadRecord = async (record) => {
    if (window.confirm('Load this record? Current data will be replaced.')) {
      await loadRecord(record.id)
      navigate('/calculator')
    }
  }

  const handleGeneratePDF = (record, e) => {
    e.stopPropagation()
    const rate = parseFloat(record.ratePerCuft) || 0
    const gst = parseFloat(record.gstPercent) || 0
    const amount = record.totalCuft * rate
    const gstAmount = (amount * gst) / 100
    const netAmount = amount + gstAmount

    PDFExport.generatePDF({
      mode: record.mode,
      woodType: record.woodType,
      partyName: record.partyName,
      date: record.date,
      lorryNo: record.lorryNo,
      rows: record.rows,
      totalNos: record.totalNos,
      totalCuft: record.totalCuft,
      ratePerCuft: rate,
      gstPercent: gst,
      amount,
      netAmount
    })
  }

  const filteredRecords = records.filter(record =>
    record.partyName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.woodType.toLowerCase().includes(searchTerm.toLowerCase()) ||
    record.lorryNo.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 pb-20">
      <div className="max-w-2xl mx-auto px-4 py-4">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm p-4 mb-4 border border-gray-100">
          <h1 className="text-xl font-bold text-gray-900 mb-3">Saved Records</h1>
          
          {/* Search */}
          <div className="relative">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by party name, wood type, or lorry no..."
              className="w-full px-4 py-2.5 pl-10 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm bg-white"
            />
            <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
          </div>
        </div>

        {/* Records List */}
        {filteredRecords.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm p-8 text-center border border-gray-100">
            <div className="text-4xl mb-3">📋</div>
            <p className="text-gray-600 font-medium">
              {searchTerm ? 'No records found' : 'No saved records yet'}
            </p>
            <p className="text-sm text-gray-500 mt-1">
              {searchTerm ? 'Try a different search term' : 'Save records from the Home page'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredRecords.map((record) => (
              <div
                key={record.id}
                onClick={() => handleLoadRecord(record)}
                className="bg-white rounded-xl shadow-sm p-4 border border-gray-100 hover:shadow-md transition-shadow cursor-pointer active:bg-gray-50"
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 text-base mb-1">
                      {record.partyName || 'Untitled'}
                    </h3>
                    <div className="flex flex-wrap gap-2 text-xs text-gray-600">
                      {record.woodType && (
                        <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded">
                          {record.woodType}
                        </span>
                      )}
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded">
                        {record.mode === 'roundLog' ? 'Round Log' : 'Cut Size'}
                      </span>
                      {record.lorryNo && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded">
                          {record.lorryNo}
                        </span>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={(e) => handleDelete(record.id, e)}
                    className="ml-2 p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    🗑️
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-gray-100">
                  <div>
                    <span className="text-xs text-gray-500">Total Cuft</span>
                    <p className="text-lg font-bold text-blue-600">
                      {record.totalCuft.toFixed(3)}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-gray-500">Total Nos</span>
                    <p className="text-lg font-semibold text-gray-900">
                      {record.totalNos}
                    </p>
                  </div>
                </div>

                <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-100">
                  <span className="text-xs text-gray-500">
                    {formatDate(record.createdAt)}
                  </span>
                  <button
                    onClick={(e) => handleGeneratePDF(record, e)}
                    className="px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-lg active:bg-blue-700 transition-colors"
                  >
                    📄 PDF
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default SavedRecordsPage
