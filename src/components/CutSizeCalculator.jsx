import { useState } from 'react'

function CutSizeCalculator({ rows, setRows }) {
  // State to track which fields should be copied to next row
  const [copyFields, setCopyFields] = useState({
    itemName: false,
    length: false,
    breadth: false,
    height: false,
    quantity: false
  })

  // State to store values to copy
  const [copyValues, setCopyValues] = useState({
    itemName: '',
    length: '',
    breadth: '',
    height: '',
    quantity: ''
  })

  const addRow = () => {
    const newRow = {
      id: Date.now(),
      itemName: copyFields.itemName ? (copyValues.itemName || '') : '',
      length: copyFields.length ? (copyValues.length || '') : '',
      breadth: copyFields.breadth ? (copyValues.breadth || '') : '',
      height: copyFields.height ? (copyValues.height || '') : '',
      quantity: copyFields.quantity ? (copyValues.quantity || '') : '',
      cuft: 0
    }
    
    // Calculate cuft if all required fields are present
    if (newRow.length && newRow.breadth && newRow.height && newRow.quantity) {
      const length = parseFloat(newRow.length) || 0
      const breadth = parseFloat(newRow.breadth) || 0
      const height = parseFloat(newRow.height) || 0
      const quantity = parseFloat(newRow.quantity) || 0
      if (length > 0 && breadth > 0 && height > 0 && quantity > 0) {
        newRow.cuft = parseFloat((((length * breadth * height * quantity) / 144).toFixed(3)))
      }
    }
    
    setRows([...rows, newRow])
  }

  const removeRow = (id) => {
    setRows(rows.filter(row => row.id !== id))
  }

  const updateRow = (id, field, value) => {
    setRows(rows.map(row => {
      if (row.id === id) {
        const updatedRow = { ...row, [field]: value }
        
        // Update copy value if checkbox is enabled
        if (copyFields[field]) {
          setCopyValues(prev => ({ ...prev, [field]: value }))
        }
        
        // Calculate Cuft: (Length × Breadth × Height × Quantity) / 144
        if (field === 'length' || field === 'breadth' || field === 'height' || field === 'quantity') {
          const length = parseFloat(updatedRow.length) || 0
          const breadth = parseFloat(updatedRow.breadth) || 0
          const height = parseFloat(updatedRow.height) || 0
          const quantity = parseFloat(updatedRow.quantity) || 0
          
          if (length > 0 && breadth > 0 && height > 0 && quantity > 0) {
            updatedRow.cuft = ((length * breadth * height * quantity) / 144)
            updatedRow.cuft = parseFloat(updatedRow.cuft.toFixed(3))
          } else {
            updatedRow.cuft = 0
          }
        }
        
        return updatedRow
      }
      return row
    }))
  }

  const toggleCopyField = (field, currentValue = '') => {
    setCopyFields(prev => {
      const newState = { ...prev, [field]: !prev[field] }
      // If enabling, store current value from the row where checkbox is checked, or from last row
      if (newState[field]) {
        const valueToCopy = currentValue || (rows.length > 0 ? rows[rows.length - 1][field] : '')
        if (valueToCopy) {
          setCopyValues(prevValues => ({ ...prevValues, [field]: valueToCopy }))
        }
      }
      return newState
    })
  }

  return (
    <>
      <div className="bg-white rounded-xl shadow-sm p-4 mb-4 border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Cut Size Calculation</h2>

        {rows.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div className="text-3xl mb-2">📐</div>
            <p className="font-medium">No items added yet.</p>
            <p className="text-sm mt-1">Click "Add Row" below to start</p>
          </div>
        ) : (
          <div className="space-y-3">
            {rows.map((row, index) => (
              <div key={row.id} className="border border-gray-200 rounded-lg p-3 bg-gradient-to-br from-gray-50 to-white hover:shadow-sm transition-shadow">
              <div className="flex justify-between items-center mb-3">
                <span className="text-sm font-semibold text-gray-700">Row {index + 1}</span>
                {rows.length > 1 && (
                  <button
                    onClick={() => removeRow(row.id)}
                    className="text-red-600 text-xs font-medium px-2 py-1 hover:bg-red-50 rounded active:text-red-700 transition-colors"
                  >
                    ✕ Remove
                  </button>
                )}
              </div>

              <div className="space-y-2">
                <div>
                  <label className="block text-xs text-gray-600 mb-1">Item Name</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={copyFields.itemName}
                      onChange={() => toggleCopyField('itemName', row.itemName)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      title="Copy to next row"
                    />
                    <input
                      type="text"
                      value={row.itemName || ''}
                      onChange={(e) => updateRow(row.id, 'itemName', e.target.value)}
                      placeholder="Item name"
                      className="flex-1 px-2 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Length (ft)</label>
                    <div className="flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={copyFields.length}
                        onChange={() => toggleCopyField('length', row.length)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        title="Copy to next row"
                      />
                      <input
                        type="number"
                        value={row.length ?? ''}
                        onChange={(e) => updateRow(row.id, 'length', e.target.value)}
                        placeholder=""
                        min="0"
                        step="0.01"
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base text-center"
                        inputMode="decimal"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Breadth (in)</label>
                    <div className="flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={copyFields.breadth}
                        onChange={() => toggleCopyField('breadth', row.breadth)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        title="Copy to next row"
                      />
                      <input
                        type="number"
                        value={row.breadth ?? ''}
                        onChange={(e) => updateRow(row.id, 'breadth', e.target.value)}
                        placeholder=""
                        min="0"
                        step="0.01"
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base text-center"
                        inputMode="decimal"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Height/Thickness (in)</label>
                    <div className="flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={copyFields.height}
                        onChange={() => toggleCopyField('height', row.height)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        title="Copy to next row"
                      />
                      <input
                        type="number"
                        value={row.height ?? ''}
                        onChange={(e) => updateRow(row.id, 'height', e.target.value)}
                        placeholder=""
                        min="0"
                        step="0.01"
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base text-center"
                        inputMode="decimal"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Quantity</label>
                    <div className="flex items-center gap-1">
                      <input
                        type="checkbox"
                        checked={copyFields.quantity}
                        onChange={() => toggleCopyField('quantity', row.quantity)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                        title="Copy to next row"
                      />
                      <input
                        type="number"
                        value={row.quantity ?? ''}
                        onChange={(e) => updateRow(row.id, 'quantity', e.target.value)}
                        placeholder=""
                        min="0"
                        step="1"
                        className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base text-center"
                        inputMode="numeric"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg px-3 py-2.5">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-gray-700">Cuft:</span>
                    <span className="text-sm font-bold text-blue-600">
                      {row.cuft ? row.cuft.toFixed(3) : '0.000'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        )}
      </div>
      
      {/* Sticky Add Row Button */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-3 safe-area-bottom z-20 shadow-lg">
        <button
          onClick={addRow}
          className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-semibold text-base active:bg-green-700 transition-colors shadow-sm"
        >
          ➕ Add Row
        </button>
      </div>
    </>
  )
}

export default CutSizeCalculator
