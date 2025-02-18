const Marketplace = () => {
  return (
    <div className="container mx-auto">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-4">
        {Object.entries(cropImagePaths).map(([crop, imagePath]) => (
          <div 
            key={crop}
            className="rounded-lg overflow-hidden shadow-lg"
          >
            <img
              src={imagePath}
              alt={`${crop} crop`}
              className="w-full h-64 object-cover"
              loading="lazy"
            />
            <div className="p-4">
              <h3 className="text-lg font-semibold capitalize">{crop}</h3>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default Marketplace 