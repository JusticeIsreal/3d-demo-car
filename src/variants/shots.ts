export type Shot = { src: string; href: string };

const shot = (src: string, file: string): Shot => ({
  src,
  href: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(file.replace(/ /g, "_"))}`,
});

const thumb = (path: string, file: string): Shot => {
  const base = path.split("/").pop() ?? file;
  return shot(`https://upload.wikimedia.org/wikipedia/commons/thumb/${path}/960px-${base}`, file);
};

// Four real photos per car, from Wikimedia Commons.
const more: Record<string, Shot[]> = {
  "toyota-camry": [
    thumb("e/ef/Toyota_Camry_%28XV70%29_IMG_9081.jpg", "Toyota Camry (XV70) IMG 9081.jpg"),
    thumb("6/69/Toyota_Camry_front_%28October_28%2C_2024%29.jpg", "Toyota Camry front (October 28, 2024).jpg"),
    thumb("e/e5/Toyota_Camry_rear_%28October_28%2C_2024%29.jpg", "Toyota Camry rear (October 28, 2024).jpg"),
    thumb("b/bc/%28USA-Massachusetts%29_Private_Toyota_Camry_NJ-Z22UKZ_rear_2024-06-06.jpg", "(USA-Massachusetts) Private Toyota Camry NJ-Z22UKZ rear 2024-06-06.jpg"),
  ],
  "toyota-rav4": [
    thumb("5/5b/2021_Toyota_RAV4_PHV.jpg", "2021 Toyota RAV4 PHV.jpg"),
    thumb("1/1c/2025_Toyota_RAV4_Hybrid_Z.jpg", "2025 Toyota RAV4 Hybrid Z.jpg"),
    thumb("3/35/%28USA-New_York%29_NYC_Medallion_Cab_Toyota_RAV4_NY-Taxi-Y202490C_2024-06-15.jpg", "(USA-New York) NYC Medallion Cab Toyota RAV4 NY-Taxi-Y202490C 2024-06-15.jpg"),
    thumb("2/2d/2024_Toyota_RAV4_Prime_XSE_Premium_in_Silver_Sky_with_Midnight_Black_roof%2C_front_left.jpg", "2024 Toyota RAV4 Prime XSE Premium in Silver Sky with Midnight Black roof, front left.jpg"),
  ],
  "toyota-land-cruiser": [
    thumb("e/e8/2024_Toyota_Land_Cruiser_250_VX_in_Platinum_White_Pearl_Mica%2C_front_left.jpg", "2024 Toyota Land Cruiser 250 VX in Platinum White Pearl Mica, front left.jpg"),
    thumb("8/82/2025_Toyota_Land_Cruiser_Prado_2.4_Turbo_in_White_Pearl_Mica%2C_rear_left.jpg", "2025 Toyota Land Cruiser Prado 2.4 Turbo in White Pearl Mica, rear left.jpg"),
    thumb("e/e5/2025_Toyota_Land_Cruiser_Prado_250_2.4_Turbo_in_White_Pearl_Mica%2C_front_left.jpg", "2025 Toyota Land Cruiser Prado 250 2.4 Turbo in White Pearl Mica, front left.jpg"),
    thumb("f/f5/J25-Heck.jpg", "J25-Heck.jpg"),
  ],
  "mercedes-c-class": [
    thumb("a/ac/MERCEDES-BENZ_C-CLASS_LWB_%28W206%29_China_%2817%29.jpg", "MERCEDES-BENZ C-CLASS LWB (W206) China (17).jpg"),
    thumb("2/29/Mercedes-AMG_C_43_%28W206%29_1X7A0893.jpg", "Mercedes-AMG C 43 (W206) 1X7A0893.jpg"),
    thumb("e/ed/Mercedes-AMG_C_43_%28W206%29_1X7A0894.jpg", "Mercedes-AMG C 43 (W206) 1X7A0894.jpg"),
    thumb("c/c0/Mercedes-AMG_C_43_%28W206%29_IMG_0249.jpg", "Mercedes-AMG C 43 (W206) IMG 0249.jpg"),
  ],
  "mercedes-e-class": [
    thumb("6/6c/Mercedes-AMG_W214_1X7A2448.jpg", "Mercedes-AMG W214 1X7A2448.jpg"),
    thumb("e/e0/Mercedes-AMG_W214_53_Hybrid_IMG_1292.jpg", "Mercedes-AMG W214 53 Hybrid IMG 1292.jpg"),
    thumb("7/7d/Mercedes-AMG_W214_53_Hybrid_IMG_1305.jpg", "Mercedes-AMG W214 53 Hybrid IMG 1305.jpg"),
    thumb("0/06/Mercedes-Benz_E_400_e_4MATIC_1X7A1726.jpg", "Mercedes-Benz E 400 e 4MATIC 1X7A1726.jpg"),
  ],
  "mercedes-gle": [
    thumb("a/a6/Mercedes-Benz_GLE-Klasse_%28V167%29_GLE_300_d_4MATIC_%282021%29_%2853325763767%29.jpg", "Mercedes-Benz GLE-Klasse (V167) GLE 300 d 4MATIC (2021) (53325763767).jpg"),
    thumb("8/8c/Mercedes-Benz_GLE-Klasse_%28V167%29_GLE_300_d_4MATIC_%282021%29_%2853326074257%29.jpg", "Mercedes-Benz GLE-Klasse (V167) GLE 300 d 4MATIC (2021) (53326074257).jpg"),
    thumb("0/01/Mercedes-Benz_GLE-Klasse_%28V167%29_GLE_300_d_4MATIC_%282021%29_%2853327035420%29.jpg", "Mercedes-Benz GLE-Klasse (V167) GLE 300 d 4MATIC (2021) (53327035420).jpg"),
    thumb("e/ef/Mercedes-Benz_GLE-Klasse_%28V167%29_GLE_350_4MATIC_%282023%29_%2853651855136%29.jpg", "Mercedes-Benz GLE-Klasse (V167) GLE 350 4MATIC (2023) (53651855136).jpg"),
  ],
  "bmw-3-series": [
    thumb("5/5f/BMW_3_SERIES_SEDAN_%28G20%29_China.jpg", "BMW 3 SERIES SEDAN (G20) China.jpg"),
    thumb("8/85/BMW_3_SERIES_SEDAN_%28G20%29_China_%282%29.jpg", "BMW 3 SERIES SEDAN (G20) China (2).jpg"),
    thumb("d/d2/BMW_3_SERIES_SEDAN_%28G20%29_China_%283%29.jpg", "BMW 3 SERIES SEDAN (G20) China (3).jpg"),
    thumb("0/07/BMW_3_SERIES_SEDAN_%28G20%29_China_%284%29.jpg", "BMW 3 SERIES SEDAN (G20) China (4).jpg"),
  ],
  "bmw-5-series": [
    thumb("6/65/BMW_5-series_%28G60%29_Washington_DC_Metro_Area%2C_USA.jpg", "BMW 5-series (G60) Washington DC Metro Area, USA.jpg"),
    thumb("5/51/BMW_5_SERIES_LWB_SEDAN_%28G60%29_China.jpg", "BMW 5 SERIES LWB SEDAN (G60) China.jpg"),
    thumb("7/74/BMW_5_SERIES_LWB_SEDAN_%28G60%29_China_%2810%29.jpg", "BMW 5 SERIES LWB SEDAN (G60) China (10).jpg"),
    thumb("c/c0/BMW_5_SERIES_LWB_SEDAN_%28G60%29_China_%2811%29.jpg", "BMW 5 SERIES LWB SEDAN (G60) China (11).jpg"),
  ],
  "bmw-x5": [
    thumb("9/96/BMW_X5_%28G05%29_China.jpg", "BMW X5 (G05) China.jpg"),
    thumb("f/ff/BMW_X5_%28G05%29_China_%2810%29.jpg", "BMW X5 (G05) China (10).jpg"),
    thumb("e/ef/BMW_X5_%28G05%29_China_%2811%29.jpg", "BMW X5 (G05) China (11).jpg"),
    thumb("d/d4/BMW_X5_%28G05%29_China_%2812%29.jpg", "BMW X5 (G05) China (12).jpg"),
  ],
  "tesla-model-3": [
    thumb("9/97/Tesla_Model_3%2C_EMS_2024%2C_Essen_%28P1032260%29.jpg", "Tesla Model 3, EMS 2024, Essen (P1032260).jpg"),
    thumb("e/ed/Tesla_Model_3_%282023%29_1X7A1678.jpg", "Tesla Model 3 (2023) 1X7A1678.jpg"),
    thumb("a/ab/Tesla_Model_3_%282023%29_Autofr%C3%BChling_Ulm_IMG_9282.jpg", "Tesla Model 3 (2023) Autofrühling Ulm IMG 9282.jpg"),
    thumb("d/dc/Tesla_Model_3_%282023%29_IMG_9488.jpg", "Tesla Model 3 (2023) IMG 9488.jpg"),
  ],
  "tesla-model-y": [
    thumb("5/5c/Tesla_Model_Y_%282025%29_MYLE_Festival_2025_DSC_9565.jpg", "Tesla Model Y (2025) MYLE Festival 2025 DSC 9565.jpg"),
    thumb("9/96/Tesla_Model_Y_%282025%29_MYLE_Festival_2025_DSC_9570.jpg", "Tesla Model Y (2025) MYLE Festival 2025 DSC 9570.jpg"),
    thumb("e/e2/Tesla_Model_Y_2025_at_Santana_Row_dllu_02.jpg", "Tesla Model Y 2025 at Santana Row dllu 02.jpg"),
    thumb("b/bd/Tesla_Model_Y_Standard_front_view_dllu.jpg", "Tesla Model Y Standard front view dllu.jpg"),
  ],
  "tesla-model-s": [
    thumb("b/b6/2021_Tesla_Model_S_P2_Long_Range_front_right_view.jpg", "2021 Tesla Model S P2 Long Range front right view.jpg"),
    thumb("9/99/Tesla_Model_S_%282023%29_Motorworld_Munich_1X7A0025.jpg", "Tesla Model S (2023) Motorworld Munich 1X7A0025.jpg"),
    thumb("a/a7/Tesla_Model_S_Plaid_Autofr%C3%BChling_Ulm_IMG_9278.jpg", "Tesla Model S Plaid Autofrühling Ulm IMG 9278.jpg"),
    thumb("5/51/Tesla_Model_S_Plaid_Autofr%C3%BChling_Ulm_IMG_9321.jpg", "Tesla Model S Plaid Autofrühling Ulm IMG 9321.jpg"),
  ],
  "chevy-malibu": [
    thumb("6/68/2023_Chevrolet_Malibu_RS_Auto.jpg", "2023 Chevrolet Malibu RS Auto.jpg"),
    thumb("c/cf/Chevrolet_Malibu_%282008-2011%29_1X7A7375.jpg", "Chevrolet Malibu (2008-2011) 1X7A7375.jpg"),
    thumb("a/aa/Leimershof_7._US-Car-TreffenChevrolet_Malibu-20230909-RM-165719.jpg", "Leimershof 7. US-Car-TreffenChevrolet Malibu-20230909-RM-165719.jpg"),
    thumb("4/40/Leimershof_7._US-Car-TreffenChevrolet_Malibu-20230909-RM-170027.jpg", "Leimershof 7. US-Car-TreffenChevrolet Malibu-20230909-RM-170027.jpg"),
  ],
  "chevy-equinox": [
    thumb("c/c5/2025_Chevrolet_Equinox_Activ_%28United_States%29_front_view.jpg", "2025 Chevrolet Equinox Activ (United States) front view.jpg"),
    thumb("9/93/CHEVROLET_EQUINOX_PLUS_%28CHEVROLET_EQUINOX_FOURTH_GENERATION%29_China.jpg", "CHEVROLET EQUINOX PLUS (CHEVROLET EQUINOX FOURTH GENERATION) China.jpg"),
    thumb("e/eb/CHEVROLET_EQUINOX_PLUS_%28CHEVROLET_EQUINOX_FOURTH_GENERATION%29_China_%282%29.jpg", "CHEVROLET EQUINOX PLUS (CHEVROLET EQUINOX FOURTH GENERATION) China (2).jpg"),
    thumb("2/26/Chevrolet_Equinox_%28third_generation%29_1X7A6226.jpg", "Chevrolet Equinox (third generation) 1X7A6226.jpg"),
  ],
  "chevy-tahoe": [
    thumb("d/d7/15-20_Chevrolet_Tahoe_LT.jpg", "15-20 Chevrolet Tahoe LT.jpg"),
    thumb("d/db/2024_Chevrolet_Tahoe_5.3_Z71_V8%2C_front_right%2C_06-16-2024.jpg", "2024 Chevrolet Tahoe 5.3 Z71 V8, front right, 06-16-2024.jpg"),
    thumb("f/f2/2024_Chevrolet_Tahoe_5.3_Z71_V8%2C_rear_right%2C_06-16-2024.jpg", "2024 Chevrolet Tahoe 5.3 Z71 V8, rear right, 06-16-2024.jpg"),
    thumb("f/ff/Chevrolet_Tahoe_%28GMTK2XX%29_Washington_DC_Metro_Area%2C_USA.jpg", "Chevrolet Tahoe (GMTK2XX) Washington DC Metro Area, USA.jpg"),
  ],
};

export function shotsFor(id: string): Shot[] {
  return (more[id] ?? []).slice(0, 4);
}
