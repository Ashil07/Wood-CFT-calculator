function BillingSection({ totalCuft, ratePerCuft, setRatePerCuft, gstPercent, setGstPercent }) {
  const rate = parseFloat(ratePerCuft) || 0
  const gst = parseFloat(gstPercent) || 0
  const amount = totalCuft * rate
  const gstAmount = (amount * gst) / 100
  const netAmount = amount + gstAmount

  const formatCurrency = (num) => {
    return num.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  }

  if (totalCuft === 0) {
    return null
  }

  return (
    <div className="bg-white rounded-xl shadow-sm p-4 mb-4 border border-gray-100">
      <h2 className="text-lg font-semibold mb-4 text-gray-900">Billing Details</h2>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">
            Rate per Cuft (₹)
          </label>
          <input
            type="number"
            value={ratePerCuft}
            onChange={(e) => setRatePerCuft(e.target.value)}
            placeholder="0.00"
            min="0"
            step="0.01"
            className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base bg-white"
            inputMode="decimal"
          />
        </div>

        {rate > 0 && (
          <>
            <div className="border-t border-gray-200 pt-3 space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-700">Total Cuft:</span>
                <span className="text-sm font-medium text-gray-900">
                  {totalCuft.toFixed(3)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-700">Rate per Cuft:</span>
                <span className="text-sm font-medium text-gray-900">
                  ₹{formatCurrency(rate)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-700">Amount:</span>
                <span className="text-sm font-semibold text-gray-900">
                  ₹{formatCurrency(amount)}
                </span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                GST (%)
              </label>
              <input
                type="number"
                value={gstPercent}
                onChange={(e) => setGstPercent(e.target.value)}
                placeholder="0"
                min="0"
                step="0.01"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-base bg-white"
                inputMode="decimal"
              />
            </div>

            {gst > 0 && (
              <div className="border-t border-gray-200 pt-3 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-700">GST Amount:</span>
                  <span className="text-sm font-medium text-gray-900">
                    ₹{formatCurrency(gstAmount)}
                  </span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-gray-300">
                  <span className="text-base font-semibold text-gray-900">Net Amount:</span>
                  <span className="text-lg font-bold text-blue-600">
                    ₹{formatCurrency(netAmount)}
                  </span>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

export default BillingSection
