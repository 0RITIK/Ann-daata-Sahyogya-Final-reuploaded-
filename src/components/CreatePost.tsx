import React, { useState } from 'react';
import axios from 'axios';

function CreatePost() {
  const [formData, setFormData] = useState({
    cropName: '',
    quantity: '',
    price: '',
    description: '',
    location: '',
    contactNumber: ''
  });
  const [cropPhoto, setCropPhoto] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [slots, setSlots] = useState<string[]>([]);
  const [newSlot, setNewSlot] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCropPhoto(e.target.files[0]);
    }
  };

  const handleAddSlot = () => {
    if (newSlot && !slots.includes(newSlot)) {
      setSlots([...slots, newSlot]);
      setNewSlot('');
    }
  };

  const handleRemoveSlot = (slotToRemove: string) => {
    setSlots(slots.filter(slot => slot !== slotToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const submitData = new FormData();
      if (cropPhoto) {
        submitData.append('cropPhoto', cropPhoto);
      }
      Object.entries(formData).forEach(([key, value]) => {
        submitData.append(key, value);
      });
      submitData.append('availableSlots', JSON.stringify(slots));

      await axios.post('http://localhost:5000/api/create-post', submitData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      alert('Post created successfully!');
      // Reset form
      setFormData({
        cropName: '',
        quantity: '',
        price: '',
        description: '',
        location: '',
        contactNumber: ''
      });
      setCropPhoto(null);
      setSlots([]);
    } catch (error) {
      console.error('Error creating post:', error);
      alert('Error creating post. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h2 className="text-2xl font-bold mb-6">Create a Selling Post</h2>
      
      <form onSubmit={handleSubmit} className="max-w-lg">
        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Crop Name</label>
          <input
            type="text"
            name="cropName"
            value={formData.cropName}
            onChange={handleInputChange}
            className="w-full p-2 border rounded-lg"
            required
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Quantity (in Quintals)</label>
          <input
            type="number"
            name="quantity"
            value={formData.quantity}
            onChange={handleInputChange}
            className="w-full p-2 border rounded-lg"
            required
            min="1"
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Price per Quintal (₹)</label>
          <input
            type="number"
            name="price"
            value={formData.price}
            onChange={handleInputChange}
            className="w-full p-2 border rounded-lg"
            required
            min="1"
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Description</label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            className="w-full p-2 border rounded-lg"
            rows={4}
            required
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Location</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleInputChange}
            className="w-full p-2 border rounded-lg"
            required
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Contact Number</label>
          <input
            type="tel"
            name="contactNumber"
            value={formData.contactNumber}
            onChange={handleInputChange}
            className="w-full p-2 border rounded-lg"
            required
            pattern="[0-9]{10}"
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Available Time Slots</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={newSlot}
              onChange={(e) => setNewSlot(e.target.value)}
              placeholder="e.g., Monday 2-4 PM"
              className="flex-1 p-2 border rounded-lg"
            />
            <button
              type="button"
              onClick={handleAddSlot}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
            >
              Add Slot
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {slots.map((slot) => (
              <div key={slot} className="bg-green-100 text-green-800 px-3 py-1 rounded-lg flex items-center">
                <span>{slot}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveSlot(slot)}
                  className="ml-2 text-green-600 hover:text-green-800"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 mb-2">Crop Photo</label>
          <input
            type="file"
            onChange={handlePhotoChange}
            className="w-full p-2 border rounded-lg"
            accept="image/*"
          />
        </div>

        <button
          type="submit"
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400"
          disabled={loading}
        >
          {loading ? 'Creating Post...' : 'Create Post'}
        </button>
      </form>
    </div>
  );
}

export default CreatePost;
