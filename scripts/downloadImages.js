import fetch from 'node-fetch';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const cropImages = {
  'wheat': 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b',
  'rice': 'https://images.unsplash.com/photo-1536304993881-ff6e9eefa2a6',
  'maize': 'https://cdn.britannica.com/36/167236-050-BF90337E/Ears-corn.jpg',
  'sugarcane': 'https://www.mosaiccoindia.com/wp-content/uploads/2024/05/Trace-Elements-and-Sugarcane-Farming.jpg',
  'cotton': 'https://www.longancraft.com/cdn/shop/articles/how-is-cotton-made-into-fabric-870x570.jpg?v=1723519238&width=800',
  'soybean': 'https://cropwatch.unl.edu/sites/unl.edu.ianr.extension.cropwatch/files/media/image/soybean-hero.jpg',
  'groundnut': 'https://miro.medium.com/v2/resize:fit:600/1*fLlNQsdcHMg93zxtLTgaNg.jpeg',
  'mustard': 'https://m.economictimes.com/thumb/msid-109033871,width-1600,height-900,resizemode-4,imgsize-157832/nagaon-a-farmer-inspects-mustard-seeds-after-winnowing-in-nagaon-district-pt-.jpg',
  'chickpea': 'https://cdn.shopify.com/s/files/1/0897/6158/files/chickpeas-information-faqs-5.jpg',
  'cardamom': 'https://www.diasporaco.com/cdn/shop/articles/01_44_20_-_full_bleed_cardi_590b22f8-392f-444c-b51d-6da06c711f8f.jpg?v=1709475393',
  'redchilli': 'https://images.unsplash.com/photo-1583119022894-919a68a3d0e3',
  'coconut': 'https://i.unu.edu/media/ourworld.unu.edu-en/article/4538/Videobriefs-19.jpg',
  'coffee': 'https://images.unsplash.com/photo-1447933601403-0c6688de566e',
  'potato': 'https://images.unsplash.com/photo-1518977676601-b53f82aba655',
  'mango': 'https://images.unsplash.com/photo-1553279768-865429fa0078',
  'pineapple': 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba',
  'cashew': 'https://www.greendna.in/cdn/shop/products/cashew_nuts1_560x.jpeg?v=1561044993',
  'tea': 'https://rukminim2.flixcart.com/image/850/1000/l1qrjbk0/tea/u/u/n/500-black-tea-black-tea-leaves-100-natural-tea-no-added-flavors-original-imagd8tdzgh8emwn.jpeg?q=90&crop=false',
  'tomato': 'https://images.unsplash.com/photo-1518977822534-7049a61ee0c2',
  'turmeric': 'https://i.herbalreality.com/wp-content/uploads/2023/11/22183558/Fresh-turmeric-root-Curcuma-longa-1200x800.jpg',
  'jute': 'https://tiimg.tistatic.com/fp/1/007/614/100-percent-pure-raw-brown-jute-fiber-usage-for-making-twine-ecofriendly-and-durable-610.jpg'
};

const downloadImage = async (url, filename) => {
  try {
    const response = await fetch(url);
    const buffer = await response.arrayBuffer();
    const filepath = path.join(__dirname, '../public/images', filename);
    fs.writeFileSync(filepath, Buffer.from(buffer));
    console.log(`Downloaded: ${filename}`);
  } catch (error) {
    console.error(`Error downloading ${filename}:`, error);
  }
};

const downloadAllImages = async () => {
  for (const [crop, url] of Object.entries(cropImages)) {
    await downloadImage(url, `${crop}.jpg`);
  }
};

downloadAllImages().then(() => {
  console.log('All images downloaded successfully!');
}).catch(error => {
  console.error('Error downloading images:', error);
});
