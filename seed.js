import mongoose from 'mongoose';
import bcryptjs from 'bcryptjs';
import dotenv from 'dotenv';
import User from './api/models/user.model.js';
import Listing from './api/models/listing.model.js';

dotenv.config();

const mongoUri = process.env.MONGO || 'mongodb://127.0.0.1:27017/mern-estate';

const diverseListings = [
  // 1. MUMBAI ULTRA-LUXURY SEA VIEW PENTHOUSE (Worli Sea Face)
  {
    name: "The Worli Sea Face Sky Penthouse",
    description: "An extraordinary duplex sky residence presiding over the Arabian Sea and Bandra-Worli Sea Link. Features double-height 22-foot floor-to-ceiling soundproof Schuco glass facades, private infinity plunge pool on the sky deck, imported Italian Statuario marble floors, and a dedicated staff suite with separate service elevators. RERA certified luxury residential landmark.",
    address: "Sea Face Enclave, Worli, Mumbai, Maharashtra 400030",
    regularPrice: 420000000, // ₹ 42.00 Cr
    discountPrice: 385000000, // ₹ 38.50 Cr
    bathrooms: 5,
    bedrooms: 4,
    furnished: true,
    parking: true,
    type: "sale",
    offer: true,
    area: 5850,
    possession: "Ready to Move",
    reraId: "P51900008321",
    facing: "West Facing (Direct Arabian Sea View)",
    floor: "42nd of 55 Floors",
    imageUrls: [
      "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85",
    ],
  },

  // 2. GURGAON GOLF COURSE ROAD SIGNATURE RESIDENCE (DLF Phase 5)
  {
    name: "The Camellias Signature Golf Villa Suite",
    description: "Perched high above the lush Arnold Palmer and Gary Player signature golf courses on Golf Course Road. Boasts expansive wraparound balconies, private biometric elevator vestibule, Poggenpohl kitchen with Sub-Zero appliances, climate-controlled walk-in wardrobes, and 24-hour five-star club concierge with indoor heated lap pool and private cigar lounge.",
    address: "Golf Course Road, DLF Phase 5, Sector 42, Gurugram, Haryana 122002",
    regularPrice: 280000000, // ₹ 28.00 Cr
    discountPrice: 265000000, // ₹ 26.50 Cr
    bathrooms: 5,
    bedrooms: 4,
    furnished: true,
    parking: true,
    type: "sale",
    offer: true,
    area: 7400,
    possession: "Ready to Move",
    reraId: "HRERA-PKL-GGM-1025-2019",
    facing: "North-East Facing (Golf Course Greens View)",
    floor: "18th of 32 Floors",
    imageUrls: [
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1600&q=85",
    ],
  },

  // 3. BANGALORE KORAMANGALA DESIGNER DUPLEX PENTHOUSE (Rent)
  {
    name: "The Koramangala 3rd Block Designer Duplex",
    description: "A sun-drenched duplex penthouse set in Bangalore's most prestigious boulevard. Featuring Burma teak wood staircases, double-height green atrium courtyard, private rooftop terrace with hydroponic herb garden, automated Lutron smart lighting, and multi-car automated basement parking. Walk to top culinary hubs and private social clubs.",
    address: "12th Main, 3rd Block, Koramangala, Bengaluru, Karnataka 560034",
    regularPrice: 275000, // ₹ 2,75,000 / month
    discountPrice: 250000, // ₹ 2,50,000 / month
    bathrooms: 3,
    bedrooms: 3,
    furnished: true,
    parking: true,
    type: "rent",
    offer: true,
    area: 3450,
    possession: "Ready to Move (Immediate)",
    reraId: "PRM/KA/RERA/1251/310/PR/180512",
    facing: "East Facing (Vastu Compliant)",
    floor: "4th & 5th Floors (Penthouse)",
    imageUrls: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85",
    ],
  },

  // 4. NEW DELHI LUTYENS BUNGALOW ZONE HERITAGE RESIDENCE (Amrita Shergill Marg)
  {
    name: "Amrita Shergill Marg Lutyens Heritage Estate",
    description: "One of the capital's rarest generational estates situated on wide tree-canopied avenues near Lodhi Gardens. Sits upon 1.25 acres of manicured heritage lawns with century-old banyan and neem trees. Features high colonnaded verandas, colonial Burma teak ceiling beams, dedicated guard outpost, driver quarters, and ambassadorial reception halls.",
    address: "Amrita Shergill Marg, Lutyens Bungalow Zone, New Delhi 110003",
    regularPrice: 850000000, // ₹ 85.00 Cr
    discountPrice: 850000000,
    bathrooms: 6,
    bedrooms: 5,
    furnished: false,
    parking: true,
    type: "sale",
    offer: false,
    area: 12000,
    possession: "Ready to Move",
    reraId: "DL-RERA-REG-00441",
    facing: "North Facing",
    floor: "Ground + 1 Floor Independent Bungalow",
    imageUrls: [
      "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1600&q=85",
    ],
  },

  // 5. HYDERABAD JUBILEE HILLS CANTILEVER MANSION
  {
    name: "Jubilee Hills Modernist Cantilever Villa",
    description: "An architectural marvel constructed on natural granite rock topography overlooking KBR National Park. Boasts dramatic 28-foot cantilevered steel and concrete viewing decks, Italian travertine stone clad facades, private temperature-controlled cellar, home theater with Meyer Sound acoustic tuning, and a 6-car subterranean gallery.",
    address: "Road No. 36, Jubilee Hills, Hyderabad, Telangana 500033",
    regularPrice: 340000000, // ₹ 34.00 Cr
    discountPrice: 315000000, // ₹ 31.50 Cr
    bathrooms: 5,
    bedrooms: 4,
    furnished: true,
    parking: true,
    type: "sale",
    offer: true,
    area: 8200,
    possession: "Ready to Move",
    reraId: "P02400001452",
    facing: "East Facing (Park Facing)",
    floor: "3-Level Independent Hilltop Villa",
    imageUrls: [
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=80",
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1600&q=85",
    ],
  },

  // 6. ALIBAUG COASTAL TEAKWOOD PAVILION (Rent)
  {
    name: "Awas Beach Coastal Teakwood Pavilion",
    description: "A tranquil coastal estate positioned 2 minutes from Awas Beach in Alibaug. Surrounded by 150 mature coconut palms, betel nut groves, and lotus ponds. Hand-crafted with exposed laterite stone masonry, salvaged ship timber beams, wide open-air verandas, and a private 20-meter lap pool with natural stone decking. 15 minutes by speedboat from Gateway of India.",
    address: "Awas Beach Road, Alibaug, Raigad District, Maharashtra 402201",
    regularPrice: 165000, // ₹ 1,65,000 / month
    discountPrice: 145000, // ₹ 1,45,000 / month
    bathrooms: 3,
    bedrooms: 3,
    furnished: true,
    parking: true,
    type: "rent",
    offer: true,
    area: 4200,
    possession: "Ready to Move (Immediate)",
    reraId: "MAHARERA/P52000019283",
    facing: "West Facing (Sea Breeze)",
    floor: "Ground Level Courtyard Villa",
    imageUrls: [
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1600&q=85",
    ],
  },

  // 7. GOA ASSAGAO INDO-PORTUGUESE HERITAGE VILLA
  {
    name: "Assagao Restored Indo-Portuguese Quinta",
    description: "An authentic 1890s heritage Portuguese villa in the fashionably serene village of Assagao. Preserves antique hand-pressed Bharat floor tiles, high oyster-shell windows, sprawling central courtyard with ancient frangipani trees, and a secluded private pool enclosed by restored red laterite walls. Minutes from North Goa's acclaimed culinary dining scene.",
    address: "Badem Junction, Assagao, Bardez, North Goa 403507",
    regularPrice: 185000000, // ₹ 18.50 Cr
    discountPrice: 185000000,
    bathrooms: 4,
    bedrooms: 4,
    furnished: true,
    parking: true,
    type: "sale",
    offer: false,
    area: 4800,
    possession: "Ready to Move",
    reraId: "PRGO08180422",
    facing: "North-East Facing",
    floor: "Colonial Single-Level Courtyard Estate",
    imageUrls: [
      "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1600&q=85",
    ],
  },

  // 8. SCANDINAVIAN PINE FOREST RETREAT (Rent)
  {
    name: "The Nordic Pine Forest Sanctuary",
    description: "An intimate Scandinavian timber cabin nestled deep within old-growth pine woods. Features triple-pane picture windows framing snowy forest vistas, an authentic cast-iron Morsø wood-burning stove, raw birch plywood joinery, and an outdoor wood-fired cedar sauna. Perfect as an off-grid architectural retreat with geothermal underfloor heating.",
    address: "74 Furuveien, Rovaniemi, Lapland, Finland",
    regularPrice: 185000, // ₹ 1,85,000 / month
    discountPrice: 155000, // ₹ 1,55,000 / month
    bathrooms: 2,
    bedrooms: 2,
    furnished: true,
    parking: true,
    type: "rent",
    offer: true,
    area: 1650,
    possession: "Ready to Move",
    reraId: "INT-NORDIC-7701",
    facing: "South Facing (Maximum Daylight)",
    floor: "Independent Forest Lodge",
    imageUrls: [
      "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1518780664697-55e3ad937233?auto=format&fit=crop&w=1600&q=85",
    ],
  },

  // 9. BROOKLYN BRICK FOUNDRY ARTIST LOFT
  {
    name: "DUMBO Historic Foundry Artist Loft",
    description: "Authentic converted 1904 brass foundry loft featuring massive hand-hewn original brick walls, industrial cast-iron factory sash windows, and 12-foot timber ceilings. Custom steel and blackened oak kitchen, polished concrete floors, and a dedicated skylit painting atelier. Overlooks quiet historic Belgian cobblestone streets.",
    address: "55 Water Street, DUMBO, Brooklyn, NY 11201",
    regularPrice: 145000000, // ₹ 14.50 Cr
    discountPrice: 135000000, // ₹ 13.50 Cr
    bathrooms: 2,
    bedrooms: 2,
    furnished: true,
    parking: false,
    type: "sale",
    offer: true,
    area: 2400,
    possession: "Ready to Move",
    reraId: "NYC-DOB-BLD-5501",
    facing: "East Facing (Cobblestone Street View)",
    floor: "3rd Floor",
    imageUrls: [
      "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1502005229762-ee1b2b814a04?auto=format&fit=crop&w=1600&q=85",
    ],
  },

  // 10. PARISIAN HAUSSMANNIAN APARTMENT (Rent)
  {
    name: "Le Marais Classic Haussmannian Flat",
    description: "An elegant second-floor classic Parisian apartment situated on a quiet courtyard. Boasts authentic Hungarian point parquet oak flooring, intricate ceiling rosettes with gold-leaf accents, three functioning carved Carrara marble fireplaces, and tall French double doors opening to wrought-iron Juliette balconies overlooking Paris zinc rooftops.",
    address: "24 Rue de Turenne, 3rd Arrondissement, Paris, France",
    regularPrice: 240000, // ₹ 2,40,000 / month
    discountPrice: 240000,
    bathrooms: 2,
    bedrooms: 2,
    furnished: true,
    parking: false,
    type: "rent",
    offer: false,
    area: 1750,
    possession: "Ready to Move",
    reraId: "PARIS-HABITAT-0304",
    facing: "Courtyard South-Facing",
    floor: "2nd Floor with Elevator",
    imageUrls: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85",
    ],
  },

  // 11. KYOTO SUKIYA-STYLE MACHIYA RESIDENCE
  {
    name: "Kyoto Sukiya-Style Machiya Residence",
    description: "A tranquil contemporary reinterpretation of traditional Japanese sukiya architecture. Features fragrant Hinoki cypress timber framing, hand-woven igusa tatami mat tea rooms, shoji paper screens, and a serene inner tsuboniwa courtyard garden with ancient moss, granite water basin, and black river stones. Complete with deep cedar ofuro soaking tub.",
    address: "18 Gion-Shinbashi, Higashiyama-ku, Kyoto, Japan",
    regularPrice: 182500000, // ₹ 18.25 Cr
    discountPrice: 182500000,
    bathrooms: 2,
    bedrooms: 3,
    furnished: true,
    parking: true,
    type: "sale",
    offer: false,
    area: 2850,
    possession: "Ready to Move",
    reraId: "KYO-HERITAGE-8812",
    facing: "East Facing (Inner Garden View)",
    floor: "Traditional 2-Storey Machiya",
    imageUrls: [
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=85",
    ],
  },

  // 12. TOKYO ROPPONGI HILLS SKY SUITE (Rent)
  {
    name: "Roppongi Hills Tower Sky Suite",
    description: "Perched on the 48th floor with floor-to-ceiling panoramic glass windows framing Tokyo Tower and Mount Fuji at dawn. Features minimalist matte charcoal cabinetry, hidden ambient LED architectural illumination, smart acoustic isolation, motorized silk privacy shades, and 24-hour bilingual luxury concierge amenities.",
    address: "6-10-1 Roppongi, Minato City, Tokyo 106-0032, Japan",
    regularPrice: 380000, // ₹ 3,80,000 / month
    discountPrice: 340000, // ₹ 3,40,000 / month
    bathrooms: 2,
    bedrooms: 1,
    furnished: true,
    parking: true,
    type: "rent",
    offer: true,
    area: 1250,
    possession: "Ready to Move",
    reraId: "TYO-MORI-TOWER-48",
    facing: "South-West Facing (Mount Fuji View)",
    floor: "48th of 54 Floors",
    imageUrls: [
      "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1560185007-cde436f6a4d0?auto=format&fit=crop&w=1600&q=85",
    ],
  },

  // 13. TUSCAN STONE PODERE IN VAL D'ORCIA
  {
    name: "Val d'Orcia Restored Stone Podere",
    description: "A 17th-century rustic stone farmhouse perched among undulating hills of Val d'Orcia, crowned by sentinel cypress trees and 200 productive olive trees. Hand-restored terracotta tile floors, exposed chestnut wood ceiling beams, an authentic open Tuscan stone hearth, and a sun-drenched wisteria-draped dining pergola with breathtaking sunset vistas.",
    address: "Località Podere Belvedere, 53027 San Quirico d'Orcia, Siena, Italy",
    regularPrice: 240000000, // ₹ 24.00 Cr
    discountPrice: 225000000, // ₹ 22.50 Cr
    bathrooms: 4,
    bedrooms: 4,
    furnished: true,
    parking: true,
    type: "sale",
    offer: true,
    area: 5200,
    possession: "Ready to Move",
    reraId: "IT-SIENA-CATASTO-502",
    facing: "Panoramic Hillside Facing",
    floor: "2-Storey Country Podere",
    imageUrls: [
      "https://images.unsplash.com/photo-1528728329032-2972f65dfb3f?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1600&q=85",
    ],
  },

  // 14. COTSWOLDS ENGLISH HONEY-STONE COTTAGE
  {
    name: "Castle Combe Thatched Heritage Cottage",
    description: "A picture-postcard Grade-II listed 16th-century cottage constructed from golden oolite Cotswold limestone with a traditional thatched reed roof. Features low beamed ceilings, mullioned leaded glass windows, flagstone hearth with bread oven, and an idyllic English cottage garden blooming with David Austin roses, lavender, and sweet pea.",
    address: "The Street, Castle Combe, Chippenham, Wiltshire, SN14 7HQ, UK",
    regularPrice: 75000000, // ₹ 7.50 Cr
    discountPrice: 75000000,
    bathrooms: 2,
    bedrooms: 3,
    furnished: false,
    parking: true,
    type: "sale",
    offer: false,
    area: 2100,
    possession: "Ready to Move",
    reraId: "UK-LISTED-GRD2-4410",
    facing: "Village Green Facing",
    floor: "Historical Cottage",
    imageUrls: [
      "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85",
    ],
  },

  // 15. ICONIC BEL-AIR GLASS PAVILION
  {
    name: "The Bel-Air Glass Pavilion",
    description: "An architectural landmark showcasing 14-foot floor-to-ceiling motorized Fleetwood glass pocket walls, blending indoor gallery spaces with peaceful canyon views. Features custom walnut cabinetry, bookmatched Calacatta marble slab islands, reflection water gardens, 500-bottle wine cellar, and private wellness spa.",
    address: "10771 Bellagio Road, Bel Air, Los Angeles, CA 90077",
    regularPrice: 1450000000, // ₹ 145.00 Cr
    discountPrice: 1350000000, // ₹ 135.00 Cr
    bathrooms: 6,
    bedrooms: 5,
    furnished: true,
    parking: true,
    type: "sale",
    offer: true,
    area: 11400,
    possession: "Ready to Move",
    reraId: "LA-CAD-PARCEL-90077",
    facing: "Canyon Facing",
    floor: "Multi-Level Architectural Compound",
    imageUrls: [
      "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1600&q=85",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=85",
    ],
  }
];

async function seed() {
  try {
    console.log(`Connecting to MongoDB at: ${mongoUri}...`);
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected successfully!');

    let user = await User.findOne({ email: 'curator@estatevista.com' });
    if (!user) {
      const hashedPassword = bcryptjs.hashSync('estatevista2026', 10);
      user = new User({
        username: 'Alexander Vance',
        email: 'curator@estatevista.com',
        password: hashedPassword,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
      });
      await user.save();
    }

    const userId = user._id.toString();

    // Clean existing
    await Listing.deleteMany({});
    console.log('Cleared previous database entries.');

    // Inscribe new diverse listings with Indian Rupee figures and 99acres property features
    const preparedListings = diverseListings.map(item => ({
      ...item,
      userRef: userId,
    }));

    const inserted = await Listing.insertMany(preparedListings);
    console.log(`\nSuccessfully inscribed ${inserted.length} diverse architectural residences in Indian Rupees (₹)!\n`);

    inserted.forEach((l, idx) => {
      const priceStr = l.type === 'rent'
        ? `₹${l.regularPrice.toLocaleString('en-IN')}/mo`
        : `₹${l.regularPrice.toLocaleString('en-IN')}`;
      console.log(`${idx + 1}. [${l.type.toUpperCase()}] ${l.name} (${priceStr}) - ${l.address}`);
    });

    process.exit(0);
  } catch (err) {
    console.error('Seed Error:', err);
    process.exit(1);
  }
}

seed();
