const ShoppingCart = () => {
  return (
    <div className="fixed top-20 right-4">
      <div className="bg-white p-4 rounded-lg shadow-lg">
        {/* Cart Items */}
        <div className="space-y-4">
          {/* Your cart items */}
        </div>
        
        <div className="mt-4 pt-4 border-t">
          <div className="flex justify-between">
            <span>Total:</span>
            <span>₹10500.00</span>
          </div>
        </div>
        
        <button className="w-full mt-4 bg-green-600 text-white py-2 px-4 rounded">
          Proceed to Checkout
        </button>
      </div>
    </div>
  )
}

export default ShoppingCart 