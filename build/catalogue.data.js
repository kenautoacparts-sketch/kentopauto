/* ==========================================================================
   Catalogue source — brand / model / year / body type
   KenTop static site · used by build/build-catalogue.js

   Fields
     brand  : display name, must match main.js BRANDS_* lists
     group  : commercial | passenger
     code   : 3-letter brand code used in the part reference (EV-TOY-HIACE)
     model  : model name as shown to customers
     body   : body type shown as a chip
     years  : reference production range of the main generations
     ev     : true for battery-electric models (electric compressor)

   Adding a model here + re-running the build regenerates the cards.
   Photos: drop a JPG at assets/img/parts/{part}-{brand-slug}-{model-slug}.jpg
           (e.g. assets/img/parts/evaporator-toyota-hiace.jpg) and rebuild.
   ========================================================================== */
'use strict';

module.exports = [
  /* ---------------------------------------------------------- commercial */
  { brand: 'Toyota', code: 'TOY', group: 'commercial', model: 'Hiace', body: 'Van', years: '2005–2024' },
  { brand: 'Toyota', code: 'TOY', group: 'commercial', model: 'Hilux', body: 'Pickup', years: '2005–2024' },
  { brand: 'Toyota', code: 'TOY', group: 'commercial', model: 'Dyna', body: 'Light truck', years: '2001–2023' },
  { brand: 'Toyota', code: 'TOY', group: 'commercial', model: 'Coaster', body: 'Minibus', years: '2001–2024' },

  { brand: 'Nissan', code: 'NIS', group: 'commercial', model: 'Urvan', body: 'Van', years: '2001–2023' },
  { brand: 'Nissan', code: 'NIS', group: 'commercial', model: 'Cabstar', body: 'Light truck', years: '2006–2013' },
  { brand: 'Nissan', code: 'NIS', group: 'commercial', model: 'Navara', body: 'Pickup', years: '2005–2024' },

  { brand: 'Mitsubishi', code: 'MIT', group: 'commercial', model: 'Fuso Canter', body: 'Light truck', years: '2002–2023' },
  { brand: 'Mitsubishi', code: 'MIT', group: 'commercial', model: 'Fuso Fighter', body: 'Medium truck', years: '2002–2023' },
  { brand: 'Mitsubishi', code: 'MIT', group: 'commercial', model: 'L300', body: 'Van', years: '1994–2023' },

  { brand: 'Isuzu', code: 'ISU', group: 'commercial', model: 'N-Series', body: 'Light truck', years: '2006–2023' },
  { brand: 'Isuzu', code: 'ISU', group: 'commercial', model: 'NPR / NQR', body: 'Light truck', years: '2006–2023' },
  { brand: 'Isuzu', code: 'ISU', group: 'commercial', model: 'F-Series', body: 'Heavy truck', years: '2007–2023' },

  { brand: 'Hyundai', code: 'HYU', group: 'commercial', model: 'H100 / Porter', body: 'Light truck', years: '2004–2023' },
  { brand: 'Hyundai', code: 'HYU', group: 'commercial', model: 'H-1 / Staria', body: 'Van', years: '2007–2024' },
  { brand: 'Hyundai', code: 'HYU', group: 'commercial', model: 'Mighty', body: 'Medium truck', years: '2004–2023' },

  { brand: 'Ford', code: 'FOR', group: 'commercial', model: 'Transit', body: 'Van', years: '2006–2024' },
  { brand: 'Ford', code: 'FOR', group: 'commercial', model: 'Ranger', body: 'Pickup', years: '2011–2024' },
  { brand: 'Ford', code: 'FOR', group: 'commercial', model: 'F-Series', body: 'Pickup', years: '2004–2024' },

  { brand: 'Mercedes-Benz Trucks', code: 'MBT', group: 'commercial', model: 'Actros', body: 'Heavy truck', years: '2003–2024' },
  { brand: 'Mercedes-Benz Trucks', code: 'MBT', group: 'commercial', model: 'Atego', body: 'Medium truck', years: '2004–2024' },

  { brand: 'Volvo Trucks', code: 'VOL', group: 'commercial', model: 'FH', body: 'Heavy truck', years: '2005–2024' },
  { brand: 'Volvo Trucks', code: 'VOL', group: 'commercial', model: 'FM', body: 'Heavy truck', years: '2005–2024' },
  { brand: 'Volvo Trucks', code: 'VOL', group: 'commercial', model: 'FMX', body: 'Heavy truck', years: '2010–2024' },

  { brand: 'MAN', code: 'MAN', group: 'commercial', model: 'TGX', body: 'Heavy truck', years: '2007–2024' },
  { brand: 'MAN', code: 'MAN', group: 'commercial', model: 'TGS', body: 'Heavy truck', years: '2007–2024' },
  { brand: 'MAN', code: 'MAN', group: 'commercial', model: 'TGM', body: 'Medium truck', years: '2005–2024' },

  { brand: 'Scania', code: 'SCA', group: 'commercial', model: 'R Series', body: 'Heavy truck', years: '2004–2024' },
  { brand: 'Scania', code: 'SCA', group: 'commercial', model: 'G Series', body: 'Heavy truck', years: '2007–2024' },
  { brand: 'Scania', code: 'SCA', group: 'commercial', model: 'P Series', body: 'Heavy truck', years: '2004–2024' },

  { brand: 'DAF', code: 'DAF', group: 'commercial', model: 'XF', body: 'Heavy truck', years: '2005–2024' },
  { brand: 'DAF', code: 'DAF', group: 'commercial', model: 'CF', body: 'Heavy truck', years: '2005–2024' },
  { brand: 'DAF', code: 'DAF', group: 'commercial', model: 'LF', body: 'Light truck', years: '2001–2024' },

  { brand: 'Iveco', code: 'IVE', group: 'commercial', model: 'Daily', body: 'Van', years: '2006–2024' },
  { brand: 'Iveco', code: 'IVE', group: 'commercial', model: 'Eurocargo', body: 'Medium truck', years: '2003–2024' },
  { brand: 'Iveco', code: 'IVE', group: 'commercial', model: 'S-Way', body: 'Heavy truck', years: '2019–2024' },

  { brand: 'Tata Motors', code: 'TAT', group: 'commercial', model: 'LPT', body: 'Medium truck', years: '2005–2023' },
  { brand: 'Tata Motors', code: 'TAT', group: 'commercial', model: 'Prima', body: 'Heavy truck', years: '2008–2023' },

  { brand: 'Ashok Leyland', code: 'ASH', group: 'commercial', model: 'Partner', body: 'Light truck', years: '2015–2024' },
  { brand: 'Ashok Leyland', code: 'ASH', group: 'commercial', model: 'Boss', body: 'Medium truck', years: '2015–2024' },
  { brand: 'Ashok Leyland', code: 'ASH', group: 'commercial', model: 'Captain', body: 'Heavy truck', years: '2013–2024' },

  { brand: 'Sinotruk', code: 'SIN', group: 'commercial', model: 'HOWO', body: 'Heavy truck', years: '2004–2024' },
  { brand: 'Sinotruk', code: 'SIN', group: 'commercial', model: 'HOWO A7', body: 'Heavy truck', years: '2009–2024' },

  { brand: 'Foton', code: 'FOT', group: 'commercial', model: 'Auman', body: 'Heavy truck', years: '2005–2024' },
  { brand: 'Foton', code: 'FOT', group: 'commercial', model: 'Aumark', body: 'Light truck', years: '2005–2024' },

  { brand: 'Shacman', code: 'SHAC', group: 'commercial', model: 'DeLong F3000', body: 'Heavy truck', years: '2005–2024' },
  { brand: 'Shacman', code: 'SHAC', group: 'commercial', model: 'DeLong X3000', body: 'Heavy truck', years: '2009–2024' },
  { brand: 'Shacman', code: 'SHAC', group: 'commercial', model: 'DeLong M3000', body: 'Heavy truck', years: '2009–2024' },

  /* ----------------------------------------------------------- passenger */
  { brand: 'Toyota', code: 'TOY', group: 'passenger', model: 'Corolla', body: 'Sedan', years: '2007–2024' },
  { brand: 'Toyota', code: 'TOY', group: 'passenger', model: 'Camry', body: 'Sedan', years: '2006–2024' },
  { brand: 'Toyota', code: 'TOY', group: 'passenger', model: 'Land Cruiser', body: 'SUV', years: '2007–2024' },
  { brand: 'Toyota', code: 'TOY', group: 'passenger', model: 'Prado', body: 'SUV', years: '2009–2024' },
  { brand: 'Toyota', code: 'TOY', group: 'passenger', model: 'Yaris', body: 'Hatchback', years: '2006–2024' },

  { brand: 'Nissan', code: 'NIS', group: 'passenger', model: 'Sunny', body: 'Sedan', years: '2011–2023' },
  { brand: 'Nissan', code: 'NIS', group: 'passenger', model: 'Altima', body: 'Sedan', years: '2007–2024' },
  { brand: 'Nissan', code: 'NIS', group: 'passenger', model: 'Patrol', body: 'SUV', years: '2010–2024' },
  { brand: 'Nissan', code: 'NIS', group: 'passenger', model: 'X-Trail', body: 'SUV', years: '2007–2024' },

  { brand: 'Mitsubishi', code: 'MIT', group: 'passenger', model: 'Attrage', body: 'Sedan', years: '2013–2023' },
  { brand: 'Mitsubishi', code: 'MIT', group: 'passenger', model: 'Lancer', body: 'Sedan', years: '2007–2017' },
  { brand: 'Mitsubishi', code: 'MIT', group: 'passenger', model: 'Pajero', body: 'SUV', years: '2006–2021' },
  { brand: 'Mitsubishi', code: 'MIT', group: 'passenger', model: 'Outlander', body: 'SUV', years: '2012–2024' },

  { brand: 'Honda', code: 'HON', group: 'passenger', model: 'Civic', body: 'Sedan', years: '2006–2024' },
  { brand: 'Honda', code: 'HON', group: 'passenger', model: 'Accord', body: 'Sedan', years: '2008–2024' },
  { brand: 'Honda', code: 'HON', group: 'passenger', model: 'CR-V', body: 'SUV', years: '2007–2024' },

  { brand: 'Hyundai', code: 'HYU', group: 'passenger', model: 'Accent', body: 'Sedan', years: '2011–2023' },
  { brand: 'Hyundai', code: 'HYU', group: 'passenger', model: 'Elantra', body: 'Sedan', years: '2011–2024' },
  { brand: 'Hyundai', code: 'HYU', group: 'passenger', model: 'Sonata', body: 'Sedan', years: '2010–2024' },
  { brand: 'Hyundai', code: 'HYU', group: 'passenger', model: 'Tucson', body: 'SUV', years: '2010–2024' },

  { brand: 'Kia', code: 'KIA', group: 'passenger', model: 'K3', body: 'Sedan', years: '2012–2024' },
  { brand: 'Kia', code: 'KIA', group: 'passenger', model: 'K5', body: 'Sedan', years: '2011–2024' },
  { brand: 'Kia', code: 'KIA', group: 'passenger', model: 'Sportage', body: 'SUV', years: '2010–2024' },
  { brand: 'Kia', code: 'KIA', group: 'passenger', model: 'Sorento', body: 'SUV', years: '2010–2024' },

  { brand: 'Ford', code: 'FOR', group: 'passenger', model: 'Territory', body: 'SUV', years: '2018–2024' },
  { brand: 'Ford', code: 'FOR', group: 'passenger', model: 'Edge', body: 'SUV', years: '2015–2023' },
  { brand: 'Ford', code: 'FOR', group: 'passenger', model: 'Explorer', body: 'SUV', years: '2011–2024' },
  { brand: 'Ford', code: 'FOR', group: 'passenger', model: 'Mustang', body: 'Coupe', years: '2005–2024' },

  { brand: 'Chevrolet', code: 'CHE', group: 'passenger', model: 'Malibu', body: 'Sedan', years: '2010–2023' },
  { brand: 'Chevrolet', code: 'CHE', group: 'passenger', model: 'Captiva', body: 'SUV', years: '2006–2018' },
  { brand: 'Chevrolet', code: 'CHE', group: 'passenger', model: 'Tahoe', body: 'SUV', years: '2007–2024' },

  { brand: 'BMW', code: 'BMW', group: 'passenger', model: '3 Series', body: 'Sedan', years: '2005–2024' },
  { brand: 'BMW', code: 'BMW', group: 'passenger', model: '5 Series', body: 'Sedan', years: '2005–2024' },
  { brand: 'BMW', code: 'BMW', group: 'passenger', model: 'X5', body: 'SUV', years: '2007–2024' },

  { brand: 'Mercedes-Benz', code: 'MBD', group: 'passenger', model: 'C-Class', body: 'Sedan', years: '2008–2024' },
  { brand: 'Mercedes-Benz', code: 'MBD', group: 'passenger', model: 'E-Class', body: 'Sedan', years: '2010–2023' },
  { brand: 'Mercedes-Benz', code: 'MBD', group: 'passenger', model: 'GLE', body: 'SUV', years: '2012–2024' },

  { brand: 'MG', code: 'MG', group: 'passenger', model: 'MG5', body: 'Sedan', years: '2012–2024' },
  { brand: 'MG', code: 'MG', group: 'passenger', model: 'MG GT', body: 'Sedan', years: '2015–2023' },
  { brand: 'MG', code: 'MG', group: 'passenger', model: 'ZS', body: 'SUV', years: '2017–2024' },

  { brand: 'Jetour', code: 'JET', group: 'passenger', model: 'T2', body: 'SUV', years: '2023–2024' },
  { brand: 'Jetour', code: 'JET', group: 'passenger', model: 'X70', body: 'SUV', years: '2018–2024' },
  { brand: 'Jetour', code: 'JET', group: 'passenger', model: 'Dashing', body: 'SUV', years: '2022–2024' },

  { brand: 'Geely', code: 'GEE', group: 'passenger', model: 'Emgrand', body: 'Sedan', years: '2012–2024' },
  { brand: 'Geely', code: 'GEE', group: 'passenger', model: 'Coolray', body: 'SUV', years: '2019–2024' },
  { brand: 'Geely', code: 'GEE', group: 'passenger', model: 'Monjaro', body: 'SUV', years: '2021–2024' },

  { brand: 'BYD', code: 'BYD', group: 'passenger', model: 'Atto 3', body: 'SUV', years: '2022–2024', ev: true },
  { brand: 'BYD', code: 'BYD', group: 'passenger', model: 'Seal', body: 'Sedan', years: '2022–2024', ev: true },
  { brand: 'BYD', code: 'BYD', group: 'passenger', model: 'Han', body: 'Sedan', years: '2020–2024', ev: true }
];
