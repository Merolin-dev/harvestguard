// Sample warehouses across Tamil Nadu districts
const warehouses = [
  // Chennai
  { name: 'Chennai Central Warehouse', district: 'Chennai', address: 'No. 45, Anna Salai, Triplicane, Chennai - 600005', location: { type: 'Point', coordinates: [80.2707, 13.0827] }, totalCapacity: 5000, availableCapacity: 2500, contactNumber: '9876543001', managerName: 'Rajesh Kumar', facilities: ['Cold Storage', 'Pest Control', 'Loading Dock', '24/7 Security'] },
  { name: 'Ambattur Agri Storage', district: 'Chennai', address: 'Industrial Estate, Ambattur, Chennai - 600058', location: { type: 'Point', coordinates: [80.1548, 13.1143] }, totalCapacity: 3000, availableCapacity: 1800, contactNumber: '9876543002', managerName: 'Suresh Babu', facilities: ['Ventilation', 'Weighing', 'Loading Dock'] },

  // Coimbatore
  { name: 'Coimbatore Agri Hub', district: 'Coimbatore', address: 'No. 12, Avinashi Road, Coimbatore - 641018', location: { type: 'Point', coordinates: [76.9558, 11.0168] }, totalCapacity: 4000, availableCapacity: 2000, contactNumber: '9876543003', managerName: 'Karthik Rajan', facilities: ['Cold Storage', 'Pest Control', 'Organic Section'] },
  { name: 'Pollachi Farm Store', district: 'Coimbatore', address: 'Main Road, Pollachi, Coimbatore - 642001', location: { type: 'Point', coordinates: [77.0087, 10.6609] }, totalCapacity: 2500, availableCapacity: 1500, contactNumber: '9876543004', managerName: 'Muthu Krishnan', facilities: ['Ventilation', 'Weighing'] },

  // Madurai
  { name: 'Madurai Harvest Center', district: 'Madurai', address: 'No. 8, Bypass Road, Madurai - 625020', location: { type: 'Point', coordinates: [78.1198, 9.9252] }, totalCapacity: 3500, availableCapacity: 2100, contactNumber: '9876543005', managerName: 'Senthil Kumar', facilities: ['Cold Storage', 'Pest Control', 'Loading Dock'] },
  { name: 'Thiruparankundram Storage', district: 'Madurai', address: 'Near Temple Road, Thiruparankundram, Madurai - 625005', location: { type: 'Point', coordinates: [78.0694, 9.8781] }, totalCapacity: 2000, availableCapacity: 800, contactNumber: '9876543006', managerName: 'Pandian M', facilities: ['Ventilation', 'Weighing'] },

  // Salem
  { name: 'Salem Green Storage', district: 'Salem', address: 'No. 22, Junction Road, Salem - 636007', location: { type: 'Point', coordinates: [78.1460, 11.6643] }, totalCapacity: 3000, availableCapacity: 1200, contactNumber: '9876543007', managerName: 'Ganesan V', facilities: ['Pest Control', 'Loading Dock', 'Weighing'] },

  // Tiruchirappalli
  { name: 'Trichy Central Godown', district: 'Tiruchirappalli', address: 'No. 5, Salai Road, Tiruchirappalli - 620001', location: { type: 'Point', coordinates: [78.7047, 10.7905] }, totalCapacity: 4500, availableCapacity: 3000, contactNumber: '9876543008', managerName: 'Anand R', facilities: ['Cold Storage', 'Pest Control', 'Loading Dock', '24/7 Security'] },
  { name: 'Srirangam Agri Depot', district: 'Tiruchirappalli', address: 'Temple Town, Srirangam, Trichy - 620006', location: { type: 'Point', coordinates: [78.6870, 10.8625] }, totalCapacity: 2000, availableCapacity: 1400, contactNumber: '9876543009', managerName: 'Balaji K', facilities: ['Ventilation', 'Weighing'] },

  // Tirunelveli
  { name: 'Nellai Warehouse Complex', district: 'Tirunelveli', address: 'No. 15, High Ground Road, Tirunelveli - 627001', location: { type: 'Point', coordinates: [77.7567, 8.7139] }, totalCapacity: 3000, availableCapacity: 1800, contactNumber: '9876543010', managerName: 'Murugan S', facilities: ['Cold Storage', 'Pest Control'] },

  // Erode
  { name: 'Erode Farm Hub', district: 'Erode', address: 'No. 33, Bhavani Road, Erode - 638001', location: { type: 'Point', coordinates: [77.7174, 11.3410] }, totalCapacity: 3500, availableCapacity: 2500, contactNumber: '9876543011', managerName: 'Velu K', facilities: ['Ventilation', 'Pest Control', 'Weighing'] },

  // Thanjavur
  { name: 'Thanjavur Rice Godown', district: 'Thanjavur', address: 'No. 7, Cauvery Road, Thanjavur - 613001', location: { type: 'Point', coordinates: [79.1378, 10.7870] }, totalCapacity: 5000, availableCapacity: 3200, contactNumber: '9876543012', managerName: 'Ravi Chandran', facilities: ['Cold Storage', 'Pest Control', 'Loading Dock', '24/7 Security', 'Organic Section'] },
  { name: 'Kumbakonam Storage Point', district: 'Thanjavur', address: 'Mahamaham Road, Kumbakonam, Thanjavur - 612001', location: { type: 'Point', coordinates: [79.3881, 10.9617] }, totalCapacity: 2500, availableCapacity: 1600, contactNumber: '9876543013', managerName: 'Shankar P', facilities: ['Ventilation', 'Weighing'] },

  // Vellore
  { name: 'Vellore Agri Store', district: 'Vellore', address: 'No. 18, Officer Lane, Vellore - 632001', location: { type: 'Point', coordinates: [79.1325, 12.9165] }, totalCapacity: 2500, availableCapacity: 1500, contactNumber: '9876543014', managerName: 'Narayanan T', facilities: ['Pest Control', 'Loading Dock'] },

  // Dharmapuri
  { name: 'Dharmapuri Farm Warehouse', district: 'Dharmapuri', address: 'No. 9, Salem Road, Dharmapuri - 636701', location: { type: 'Point', coordinates: [78.1600, 12.1300] }, totalCapacity: 2000, availableCapacity: 1200, contactNumber: '9876543015', managerName: 'Mohan Raj', facilities: ['Ventilation', 'Weighing'] },

  // Dindigul
  { name: 'Dindigul Crop Center', district: 'Dindigul', address: 'No. 25, Palani Road, Dindigul - 624001', location: { type: 'Point', coordinates: [77.9700, 10.3600] }, totalCapacity: 2800, availableCapacity: 1900, contactNumber: '9876543016', managerName: 'Saravanan K', facilities: ['Cold Storage', 'Pest Control'] },

  // Namakkal
  { name: 'Namakkal Storage Facility', district: 'Namakkal', address: 'No. 14, Tiruchengode Road, Namakkal - 637001', location: { type: 'Point', coordinates: [78.1674, 11.2189] }, totalCapacity: 2200, availableCapacity: 1400, contactNumber: '9876543017', managerName: 'Palani M', facilities: ['Ventilation', 'Weighing', 'Loading Dock'] },

  // Thoothukudi
  { name: 'Thoothukudi Port Warehouse', district: 'Thoothukudi', address: 'No. 3, Harbour Road, Thoothukudi - 628001', location: { type: 'Point', coordinates: [78.1348, 8.7642] }, totalCapacity: 4000, availableCapacity: 2800, contactNumber: '9876543018', managerName: 'Xavier J', facilities: ['Cold Storage', 'Loading Dock', '24/7 Security'] },

  // Kancheepuram
  { name: 'Kancheepuram Agri Depot', district: 'Kancheepuram', address: 'No. 11, GST Road, Kancheepuram - 631501', location: { type: 'Point', coordinates: [79.7036, 12.8342] }, totalCapacity: 2500, availableCapacity: 1600, contactNumber: '9876543019', managerName: 'Prabhu D', facilities: ['Pest Control', 'Weighing'] },

  // Tiruppur
  { name: 'Tiruppur Harvest Store', district: 'Tiruppur', address: 'No. 20, Dharapuram Road, Tiruppur - 641601', location: { type: 'Point', coordinates: [77.3411, 11.1085] }, totalCapacity: 2800, availableCapacity: 2000, contactNumber: '9876543020', managerName: 'Karthikeyan R', facilities: ['Ventilation', 'Pest Control'] },

  // Karur
  { name: 'Karur Central Warehouse', district: 'Karur', address: 'No. 6, Trichy Road, Karur - 639001', location: { type: 'Point', coordinates: [78.0766, 10.9601] }, totalCapacity: 2000, availableCapacity: 1200, contactNumber: '9876543021', managerName: 'Selvam G', facilities: ['Ventilation', 'Weighing'] },

  // Krishnagiri
  { name: 'Krishnagiri Mango Storage', district: 'Krishnagiri', address: 'No. 17, Bangalore Road, Krishnagiri - 635001', location: { type: 'Point', coordinates: [78.2137, 12.5186] }, totalCapacity: 3000, availableCapacity: 2200, contactNumber: '9876543022', managerName: 'Ramesh N', facilities: ['Cold Storage', 'Pest Control', 'Organic Section'] },

  // Cuddalore
  { name: 'Cuddalore Coastal Warehouse', district: 'Cuddalore', address: 'No. 29, Manjakuppam, Cuddalore - 607001', location: { type: 'Point', coordinates: [79.7714, 11.7480] }, totalCapacity: 2500, availableCapacity: 1800, contactNumber: '9876543023', managerName: 'Anbazhagan V', facilities: ['Ventilation', 'Loading Dock'] },

  // Viluppuram
  { name: 'Viluppuram Farm Depot', district: 'Viluppuram', address: 'No. 31, Trichy Road, Viluppuram - 605602', location: { type: 'Point', coordinates: [79.4861, 11.9401] }, totalCapacity: 2200, availableCapacity: 1500, contactNumber: '9876543024', managerName: 'Dhinesh S', facilities: ['Pest Control', 'Weighing'] },

  // Pudukkottai
  { name: 'Pudukkottai Agri Center', district: 'Pudukkottai', address: 'No. 13, Trichy Road, Pudukkottai - 622001', location: { type: 'Point', coordinates: [78.8000, 10.3833] }, totalCapacity: 1800, availableCapacity: 1200, contactNumber: '9876543025', managerName: 'Thangavel K', facilities: ['Ventilation', 'Weighing'] },

  // Nagapattinam
  { name: 'Nagapattinam Rice Store', district: 'Nagapattinam', address: 'No. 8, Beach Road, Nagapattinam - 611001', location: { type: 'Point', coordinates: [79.8449, 10.7672] }, totalCapacity: 2800, availableCapacity: 2000, contactNumber: '9876543026', managerName: 'Kumar R', facilities: ['Pest Control', 'Loading Dock'] },

  // Sivaganga
  { name: 'Sivaganga Crop Warehouse', district: 'Sivaganga', address: 'No. 4, Collectorate Road, Sivaganga - 630561', location: { type: 'Point', coordinates: [78.4800, 10.4200] }, totalCapacity: 1800, availableCapacity: 1100, contactNumber: '9876543027', managerName: 'Jeyaraj M', facilities: ['Ventilation'] },

  // Virudhunagar
  { name: 'Virudhunagar Storage Point', district: 'Virudhunagar', address: 'No. 16, Madurai Road, Virudhunagar - 626001', location: { type: 'Point', coordinates: [77.9526, 9.5850] }, totalCapacity: 2000, availableCapacity: 1400, contactNumber: '9876543028', managerName: 'Arumugam P', facilities: ['Pest Control', 'Weighing'] },

  // Ramanathapuram
  { name: 'Ramanathapuram Farm Store', district: 'Ramanathapuram', address: 'No. 21, Beach Road, Ramanathapuram - 623501', location: { type: 'Point', coordinates: [78.8300, 9.3700] }, totalCapacity: 1500, availableCapacity: 900, contactNumber: '9876543029', managerName: 'Mariappan S', facilities: ['Ventilation'] },

  // Nilgiris
  { name: 'Ooty Hill Warehouse', district: 'Nilgiris', address: 'No. 2, Commercial Road, Ooty - 643001', location: { type: 'Point', coordinates: [76.7337, 11.4916] }, totalCapacity: 1500, availableCapacity: 1000, contactNumber: '9876543030', managerName: 'Thomas J', facilities: ['Cold Storage', 'Organic Section'] },

  // Ariyalur
  { name: 'Ariyalur Agri Godown', district: 'Ariyalur', address: 'No. 10, Trichy Road, Ariyalur - 621713', location: { type: 'Point', coordinates: [79.0800, 11.1400] }, totalCapacity: 1500, availableCapacity: 1000, contactNumber: '9876543031', managerName: 'Sakthivel R', facilities: ['Ventilation', 'Weighing'] },

  // Perambalur
  { name: 'Perambalur Storage Facility', district: 'Perambalur', address: 'No. 7, Main Road, Perambalur - 621212', location: { type: 'Point', coordinates: [78.8806, 11.2320] }, totalCapacity: 1500, availableCapacity: 1100, contactNumber: '9876543032', managerName: 'Velan M', facilities: ['Ventilation'] },

  // Tiruvannamalai
  { name: 'Tiruvannamalai Crop Hub', district: 'Tiruvannamalai', address: 'No. 19, Bangalore Road, Tiruvannamalai - 606601', location: { type: 'Point', coordinates: [79.0747, 12.2253] }, totalCapacity: 2500, availableCapacity: 1800, contactNumber: '9876543033', managerName: 'Annamalai S', facilities: ['Pest Control', 'Loading Dock'] },

  // Theni
  { name: 'Theni Valley Warehouse', district: 'Theni', address: 'No. 24, Madurai Road, Theni - 625531', location: { type: 'Point', coordinates: [77.4768, 10.0104] }, totalCapacity: 2000, availableCapacity: 1400, contactNumber: '9876543034', managerName: 'Manikandan R', facilities: ['Cold Storage', 'Ventilation'] },

  // Kanyakumari
  { name: 'Nagercoil Green Store', district: 'Kanyakumari', address: 'No. 5, Cape Road, Nagercoil - 629001', location: { type: 'Point', coordinates: [77.5385, 8.0883] }, totalCapacity: 2000, availableCapacity: 1500, contactNumber: '9876543035', managerName: 'Vincent P', facilities: ['Ventilation', 'Weighing'] },

  // Tenkasi
  { name: 'Tenkasi Spice Warehouse', district: 'Tenkasi', address: 'No. 11, Court Road, Tenkasi - 627811', location: { type: 'Point', coordinates: [77.3100, 8.9600] }, totalCapacity: 1800, availableCapacity: 1200, contactNumber: '9876543036', managerName: 'Mahesh K', facilities: ['Cold Storage', 'Pest Control'] },

  // Chengalpattu
  { name: 'Chengalpattu Storage Hub', district: 'Chengalpattu', address: 'No. 30, GST Road, Chengalpattu - 603001', location: { type: 'Point', coordinates: [79.9888, 12.6819] }, totalCapacity: 3000, availableCapacity: 2200, contactNumber: '9876543037', managerName: 'Pradeep R', facilities: ['Loading Dock', 'Weighing', '24/7 Security'] },

  // Tiruvallur
  { name: 'Tiruvallur Farm Warehouse', district: 'Tiruvallur', address: 'No. 15, Poonamallee Road, Tiruvallur - 602001', location: { type: 'Point', coordinates: [79.9084, 13.1431] }, totalCapacity: 2500, availableCapacity: 1700, contactNumber: '9876543038', managerName: 'Sundar M', facilities: ['Ventilation', 'Pest Control'] },

  // Ranipet
  { name: 'Ranipet Industrial Storage', district: 'Ranipet', address: 'No. 8, Arcot Road, Ranipet - 632401', location: { type: 'Point', coordinates: [79.3333, 12.9224] }, totalCapacity: 2000, availableCapacity: 1400, contactNumber: '9876543039', managerName: 'Arun Kumar', facilities: ['Loading Dock', 'Weighing'] },

  // Tirupathur
  { name: 'Tirupathur Agri Store', district: 'Tirupathur', address: 'No. 12, Vellore Road, Tirupathur - 635601', location: { type: 'Point', coordinates: [78.5730, 12.4955] }, totalCapacity: 1800, availableCapacity: 1200, contactNumber: '9876543040', managerName: 'Venkatesh P', facilities: ['Ventilation', 'Weighing'] },

  // Kallakurichi
  { name: 'Kallakurichi Farm Depot', district: 'Kallakurichi', address: 'No. 6, Villupuram Road, Kallakurichi - 606202', location: { type: 'Point', coordinates: [78.9600, 11.7400] }, totalCapacity: 1800, availableCapacity: 1300, contactNumber: '9876543041', managerName: 'Deepan S', facilities: ['Pest Control', 'Weighing'] },

  // Mayiladuthurai
  { name: 'Mayiladuthurai Rice Godown', district: 'Mayiladuthurai', address: 'No. 3, Temple Road, Mayiladuthurai - 609001', location: { type: 'Point', coordinates: [79.6491, 11.1018] }, totalCapacity: 2200, availableCapacity: 1600, contactNumber: '9876543042', managerName: 'Sundaram V', facilities: ['Ventilation', 'Loading Dock'] },

  // Tiruvarur
  { name: 'Tiruvarur Paddy Store', district: 'Tiruvarur', address: 'No. 9, Nagapattinam Road, Tiruvarur - 610001', location: { type: 'Point', coordinates: [79.6370, 10.7713] }, totalCapacity: 2500, availableCapacity: 1800, contactNumber: '9876543043', managerName: 'Bala Krishnan', facilities: ['Pest Control', 'Weighing', 'Loading Dock'] },
];

module.exports = warehouses;
