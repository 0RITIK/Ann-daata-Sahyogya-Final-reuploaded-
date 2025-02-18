const MarketplacePost = ({ postData }) => {
  return (
    <div className="marketplace-post">
      <img 
        src={postData.imageUrl}
        alt={postData.title}
        className="w-full h-64 object-cover rounded-lg"
      />
    </div>
  )
}

export default MarketplacePost; 