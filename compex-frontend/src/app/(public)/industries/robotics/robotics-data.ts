export type RoboticsSource = "Gausium" | "KEENON" | "PUDU Robotics";

export interface RoboticsProduct {
  slug: string;
  name: string;
  source: RoboticsSource;
  category: string;
  description: string;
  capacity: string;
  bestFor: string;
  specifications: string[];
  highlights: string[];
  imageUrl?: string;
}

type RoboticsProductDetails = Pick<RoboticsProduct, "capacity" | "bestFor" | "specifications">;

export const roboticsSources: Record<RoboticsSource, { shortName: string; description: string }> = {
  Gausium: {
    shortName: "Gausium",
    description: "Autonomous floor-cleaning robots for commercial and industrial spaces.",
  },
  KEENON: {
    shortName: "KEENON",
    description: "Service, cleaning, delivery, healthcare and humanoid robot platforms.",
  },
  "PUDU Robotics": {
    shortName: "PUDU Robotics",
    description: "Commercial cleaning, delivery, industrial, embodied-AI and lawn robots.",
  },
};

const roboticsImageUrls: Record<string, string> = {
  Beetle: "https://gausium.com/wp-content/uploads/2024/11/Beetle-2.0-card-1-560x365.png",
  Phantas: "https://gausium.com/wp-content/uploads/2022/04/phantas-v1.3-card-560x365.png",
  Mira: "https://gausium.com/wp-content/uploads/2026/04/mira-card-560x365.webp",
  Marvel: "https://gausium.com/wp-content/uploads/2026/04/marvel-2-560x365.webp",
  Omnie: "https://gausium.com/wp-content/uploads/2024/12/omnie-roller-card-560x365.png",
  "Scrubber 75": "https://gausium.com/wp-content/uploads/2022/04/SC75-V4.2-card-1-560x365.png",
  "Vacuum 40": "https://gausium.com/wp-content/uploads/2022/04/40-v1.6-card-1-560x365.png",
  C55: "/robotics/keenon/c55.jpg",
  C40: "/robotics/keenon/c40.jpg",
  C30: "/robotics/keenon/c30.png",
  C20: "/robotics/keenon/c20.png",
  T10: "/robotics/keenon/t10.webp",
  T11: "/robotics/keenon/t11.png",
  T8: "/robotics/keenon/t8.webp",
  T9: "/robotics/keenon/t9.webp",
  T3: "/robotics/keenon/t3.webp",
  W3: "/robotics/keenon/w3.webp",
  S300: "/robotics/keenon/s300.png",
  S100: "/robotics/keenon/s100.webp",
  "XMAN-R1": "/robotics/keenon/xman-r1.jpg",
  "XMAN-F1": "/robotics/keenon/xman-f1.jpg",
  "XMAN-L1": "/robotics/keenon/xman-l1.jpg",
  X101: "/robotics/keenon/x101.jpg",
  M102: "/robotics/keenon/m102.jpg",
  "Keenmow K1": "/robotics/keenon/keenmow-k1.png",
  "PUDU GT3": "https://cdn.pudutech.com/nav_product_GT_3_40172b6e41.png",
  "PUDU GT5": "https://cdn.pudutech.com/nav_product_GT_5_e79d4bbe68.png",
  "PUDU GT7": "https://cdn.pudutech.com/nav_product_GT_7_92ade305c7.png",
  "PUDU MP2000": "https://cdn.pudutech.com/nav_product_PUDU_MP_2000_a38b87e9ee.png",
  "PUDU ET1": "https://cdn.pudutech.com/nav_product_ET_1_f076d0b893.png",
  "PUDU CC1 Pro Disc": "https://cdn.pudutech.com/nav_product_CC_1_Pro_Disc_cv_e30ac678dd.png",
  "PUDU BG1 Pro": "https://cdn.pudutech.com/nav_product_BG_1_Pro_1_b196fdb002.png",
  "PUDU BG1": "https://cdn.pudutech.com/nav_product_BG_1_1_940b41c677.png",
  "PUDU D5 Series": "https://cdn.pudutech.com/nav_00c28dafe0.png",
  "PUDU T150": "https://cdn.pudutech.com/nav_product_T150_b09ac8e95b.png",
  "PUDU MT1 Max": "https://cdn.pudutech.com/nav_MT_1_Max_c1c3a6b01b.png",
  "PUDU MT1 Vac": "https://cdn.pudutech.com/nav_MT_1_Vac_ad6172aa60.png",
  "PUDU T600": "https://cdn.pudutech.com/nav_product_T600_536ed98413.png",
  "PUDU T600 Underride": "https://cdn.pudutech.com/nav_T600_09c8d0b9bb.png",
  "PUDU CC1 Pro": "https://cdn.pudutech.com/nav_product_cc1_Pro_7de75f36ae.png",
  "FlashBot Arm": "https://cdn.pudutech.com/nav_product_flashbot_arm_58961abf05.png",
  "PUDU MT1": "https://cdn.pudutech.com/nav_product_mt_9d40c8e237.webp",
  "PUDU D9": "https://cdn.pudutech.com/pudu_d9_product_portrait_2026_11_31013b3c2e.png",
  "PUDU D7": "https://cdn.pudutech.com/PUDU_D7_712b72b688.webp",
  "PUDU SH1": "https://cdn.pudutech.com/nav_product_BG_1_Pro_1_b196fdb002.png",
  "PUDU T300": "https://cdn.pudutech.com/official-website/pudut300/parameters_robot.png",
  "FlashBot Max": "https://cdn.pudutech.com/nav_flashbot_new_e3c621b5fd.png",
  "BellaBot Pro": "https://cdn.pudutech.com/nav_product_bella_pro_816bfa936e.png",
  "KettyBot Pro": "https://cdn.pudutech.com/nav_product_kettybotpro_64d5202d1a.png",
  BellaBot: "https://cdn.pudutech.com/nav_product_bellabot_f807eb57b5.png",
  "PuduBot 2": "https://cdn.pudutech.com/nav_product_pudubot2_478d35cdae.png",
};

/**
 * Sourcing-oriented product profiles. Exact payload, coverage and runtime vary
 * by configuration, site conditions and deployment package, so these labels
 * give buyers useful direction without pretending to replace a datasheet.
 */
const roboticsProductDetails: Record<string, RoboticsProductDetails> = {
  Beetle: { capacity: "Large-area sweeping; hopper and runtime vary by configuration.", bestFor: "Warehouses, parking decks and industrial campuses", specifications: ["Outdoor-ready autonomous sweeping", "Heavy-duty debris collection", "Repeatable route planning"] },
  Phantas: { capacity: "Compact-to-mid-size floor-cleaning coverage for daily commercial routes.", bestFor: "Retail, offices and small-to-mid facilities", specifications: ["Compact cleaning footprint", "Autonomous floor-care navigation", "Remote task scheduling"] },
  Mira: { capacity: "Mid-size floor-care coverage with repeatable autonomous cleaning passes.", bestFor: "Corporate facilities, malls and education campuses", specifications: ["Commercial floor-cleaning platform", "Autonomous route planning", "Remote fleet visibility"] },
  Marvel: { capacity: "Large-facility cleaning profile for long routes and complex floor plans.", bestFor: "Airports, malls and high-traffic public spaces", specifications: ["Large-area autonomous cleaning", "Obstacle-aware navigation", "Shift-based route scheduling"] },
  Omnie: { capacity: "High-dynamic indoor floor-cleaning capacity for changing traffic conditions.", bestFor: "Retail, hospitality and public-facing facilities", specifications: ["AI-powered floor cleaning", "Dynamic obstacle handling", "Remote monitoring"] },
  "Scrubber 75": { capacity: "Heavy-duty scrubbing profile for large-scale wet-cleaning programmes.", bestFor: "Industrial floors, logistics sites and large facilities", specifications: ["Robotic scrubber-dryer workflow", "Large-area wet cleaning", "Autonomous repeat routes"] },
  "Vacuum 40": { capacity: "Indoor vacuum-cleaning coverage for repeatable commercial maintenance routes.", bestFor: "Hotels, offices and retail interiors", specifications: ["Autonomous vacuum workflow", "Indoor obstacle-aware navigation", "Scheduled cleaning operations"] },
  C55: { capacity: "4-in-1 commercial floor-care workflow; coverage depends on configuration.", bestFor: "Large commercial interiors and facility operations", specifications: ["C55 multi-function cleaning", "Commercial floor-care automation", "Autonomous route memory"] },
  C40: { capacity: "Professional 4-in-1 cleaning capacity for medium-to-large floor zones.", bestFor: "Malls, supermarkets and commercial buildings", specifications: ["C40 4-in-1 workflow", "Multi-surface floor care", "Autonomous route planning"] },
  C30: { capacity: "3-in-1 dry-cleaning profile for repeatable commercial facility coverage.", bestFor: "Offices, retail stores and public interiors", specifications: ["C30 dry-cleaning workflow", "Compact commercial footprint", "Obstacle-aware operation"] },
  C20: { capacity: "Compact floor-cleaning capacity for smaller spaces and focused daily routes.", bestFor: "Boutiques, clinics and small offices", specifications: ["C20 compact platform", "Small-space manoeuvrability", "Autonomous daily routes"] },
  T10: { capacity: "Multi-stop catering delivery; tray payload varies by deployment configuration.", bestFor: "Restaurants, hotels and food-service operations", specifications: ["T10 service-delivery platform", "Multi-tray workflow", "Autonomous point-to-point navigation"] },
  T11: { capacity: "Narrow-aisle delivery capacity for space-constrained service routes.", bestFor: "Restaurants, cafes and narrow hotel corridors", specifications: ["T11 narrow-aisle design", "Catering delivery workflow", "Service and advertising display"] },
  T8: { capacity: "Compact multi-stop delivery profile for busy hospitality routes.", bestFor: "Cafes, restaurants and reception areas", specifications: ["T8 compact service platform", "Multi-table delivery", "Indoor autonomous navigation"] },
  T9: { capacity: "High-load service-delivery profile; final rating depends on tray configuration.", bestFor: "Large restaurants, hotels and catering venues", specifications: ["T9 high-load workflow", "Multi-stop scheduling", "Commercial indoor navigation"] },
  T3: { capacity: "Hygienic food-service delivery for repeatable table-to-table workflows.", bestFor: "Restaurants, hospitals and institutional dining", specifications: ["T3 hygienic delivery", "Contact-light service", "Autonomous indoor routing"] },
  W3: { capacity: "Multi-floor hospitality service capacity with building-delivery support.", bestFor: "Hotels, serviced apartments and hospitals", specifications: ["W3 hotel-service platform", "Elevator and multi-floor workflow", "Guest-facing delivery interaction"] },
  S300: { capacity: "Heavy-load delivery profile; confirm payload by selected configuration.", bestFor: "Factories, warehouses and back-of-house logistics", specifications: ["S300 heavy-load platform", "Industrial route scheduling", "Autonomous material movement"] },
  S100: { capacity: "Heavy-load courier workflow for internal facility movement.", bestFor: "Hospitals, campuses and industrial facilities", specifications: ["S100 courier platform", "Internal delivery task management", "Autonomous shared-space navigation"] },
  "XMAN-R1": { capacity: "Human-scale interaction platform; task capacity depends on end-effector setup.", bestFor: "Research, exhibitions and embodied-AI pilots", specifications: ["XMAN-R1 humanoid platform", "Human-robot interaction", "Embodied-AI deployment profile"] },
  "XMAN-F1": { capacity: "Interactive humanoid service profile for customer-facing workflows.", bestFor: "Retail, exhibitions and branded experiences", specifications: ["XMAN-F1 humanoid interaction", "Customer-facing service", "Embodied-AI pilot platform"] },
  "XMAN-L1": { capacity: "Flexible humanoid platform; payload depends on the configured application.", bestFor: "Hospitality, education and service demonstrations", specifications: ["XMAN-L1 flexible platform", "Human-scale interaction", "Configurable embodied-AI workflow"] },
  X101: { capacity: "Healthcare service workflow for guidance, delivery and routine facility support.", bestFor: "Hospitals, clinics and assisted-care environments", specifications: ["X101 healthcare platform", "Patient-facing interaction", "Autonomous indoor delivery"] },
  M102: { capacity: "Healthcare facility support profile for repeatable delivery and assisted operations.", bestFor: "Hospitals, care homes and medical campuses", specifications: ["M102 healthcare workflow", "Indoor logistics support", "Care-environment interaction"] },
  "Keenmow K1": { capacity: "Home and grounds-care automation; coverage depends on mapping and site setup.", bestFor: "Residential and small-property maintenance", specifications: ["Keenmow K1 home platform", "Autonomous grounds care", "Boundary-aware route planning"] },
  "PUDU GT3": { capacity: "Compact autonomous mowing profile for maintained lawns and defined grounds routes.", bestFor: "Hotels, campuses and landscaped commercial sites", specifications: ["GT3 robotic mower", "Autonomous turf maintenance", "Scheduled grounds coverage"] },
  "PUDU GT5": { capacity: "Large-area robotic mowing profile for wider commercial grounds.", bestFor: "Resorts, sports grounds and large campuses", specifications: ["GT5 commercial mower", "Large-area grounds maintenance", "Autonomous route scheduling"] },
  "PUDU GT7": { capacity: "Precision turf-care profile for professional grounds and consistent mowing routes.", bestFor: "Golf, sports and premium landscaped sites", specifications: ["GT7 precision mowing", "Professional turf care", "Repeatable autonomous coverage"] },
  "PUDU MP2000": { capacity: "Pallet and industrial handling profile for high-throughput material movement.", bestFor: "Warehouses, factories and distribution centres", specifications: ["MP2000 pallet handling", "Fleet orchestration ready", "Autonomous industrial navigation"] },
  "PUDU ET1": { capacity: "Compact scrubber-dryer capacity for focused commercial floor routes.", bestFor: "Retail, offices and hospitality interiors", specifications: ["ET1 compact scrubber-dryer", "Wet-cleaning workflow", "Autonomous indoor navigation"] },
  "PUDU CC1 Pro Disc": { capacity: "Mid-size disc-scrubbing profile for commercial floor-care programmes.", bestFor: "Malls, supermarkets and public facilities", specifications: ["CC1 Pro disc scrubbing", "Commercial scrubber-dryer", "Obstacle-aware route planning"] },
  "PUDU BG1 Pro": { capacity: "Large-area scrubber-dryer profile for demanding commercial and industrial floors.", bestFor: "Airports, logistics sites and large facilities", specifications: ["BG1 Pro large scrubber", "High-coverage floor scrubbing", "Autonomous repeat-route cleaning"] },
  "PUDU BG1": { capacity: "Large commercial cleaning capacity for long recurring floor-care shifts.", bestFor: "Malls, warehouses and high-traffic facilities", specifications: ["BG1 commercial scrubber", "Large-area wet cleaning", "Scheduled autonomous operation"] },
  "PUDU D5 Series": { capacity: "All-terrain inspection and mobility profile for industrial autonomy pilots.", bestFor: "Inspection, security and industrial research", specifications: ["D5 Series quadruped", "Uneven-terrain mobility", "Autonomous inspection workflows"] },
  "PUDU T150": { capacity: "Light-payload industrial delivery profile for line-side facility logistics.", bestFor: "Factories, warehouses and campuses", specifications: ["T150 industrial delivery", "Line-side material movement", "Indoor/outdoor route planning"] },
  "PUDU MT1 Max": { capacity: "Large-area industrial sweeping profile with 3D-perception support.", bestFor: "Warehouses, factories and outdoor industrial yards", specifications: ["MT1 Max 3D perception", "Large-area debris management", "Industrial route coverage"] },
  "PUDU MT1 Vac": { capacity: "Sweeping and vacuuming profile for mixed industrial floor conditions.", bestFor: "Factories, logistics centres and parking facilities", specifications: ["MT1 Vac sweeper and vacuum", "Mixed-surface cleaning", "Autonomous route operation"] },
  "PUDU T600": { capacity: "Up to 600 kg payload capacity for heavy industrial delivery workflows.", bestFor: "Factories, warehouses and pallet logistics", specifications: ["T600 heavy-payload platform", "Industrial delivery and towing", "Fleet-ready autonomous navigation"] },
  "PUDU T600 Underride": { capacity: "Heavy-load underride transport profile for compatible carts and pallets.", bestFor: "Warehouses, factories and back-of-house logistics", specifications: ["T600 Underride workflow", "Underride load engagement", "Autonomous heavy-load routing"] },
  "PUDU CC1 Pro": { capacity: "Autonomous spot-scrubbing and floor-cleaning profile for mixed commercial spaces.", bestFor: "Retail, offices and hospitality facilities", specifications: ["CC1 Pro cleaning platform", "Spot scrubbing and wet cleaning", "Autonomous indoor route planning"] },
  "FlashBot Arm": { capacity: "Dual-arm manipulation profile; payload and reach depend on end-effector setup.", bestFor: "Service automation pilots and embodied-AI research", specifications: ["FlashBot Arm dual-arm workflow", "Manipulation and interaction", "Configurable embodied-AI platform"] },
  "PUDU MT1": { capacity: "Adaptive industrial sweeping profile for changing debris loads and site conditions.", bestFor: "Factories, yards and logistics operations", specifications: ["MT1 autonomous sweeper", "Adaptive debris management", "Industrial route scheduling"] },
  "PUDU D9": { capacity: "Full-size bipedal humanoid profile for human-scale navigation research.", bestFor: "Embodied-AI, research and advanced service pilots", specifications: ["D9 bipedal humanoid", "Human-scale mobility", "Embodied-AI interaction workflows"] },
  "PUDU D7": { capacity: "Semi-humanoid service profile for guided interaction and autonomy pilots.", bestFor: "Exhibitions, research and commercial demonstrations", specifications: ["D7 semi-humanoid platform", "Interactive service scenarios", "Autonomous operation research"] },
  "PUDU SH1": { capacity: "Upright scrubber profile for focused stain removal and operator-like routes.", bestFor: "Retail, hospitality and facility maintenance", specifications: ["SH1 upright scrubber", "Spot-cleaning and stain focus", "Compact commercial manoeuvrability"] },
  "PUDU T300": { capacity: "Up to 300 kg payload capacity for industrial delivery and internal logistics.", bestFor: "Factories, warehouses and production lines", specifications: ["T300 industrial delivery", "300 kg-class payload workflow", "Autonomous facility logistics"] },
  "FlashBot Max": { capacity: "Multi-floor building delivery; payload and route setup depend on site integration.", bestFor: "Hotels, hospitals and office towers", specifications: ["FlashBot Max building delivery", "Elevator and IoT integration", "Multi-floor autonomous service"] },
  "BellaBot Pro": { capacity: "Premium multi-tray service-delivery profile for high-volume hospitality.", bestFor: "Restaurants, hotels and food courts", specifications: ["BellaBot Pro service workflow", "Multi-tray delivery support", "Customer-facing display"] },
  "KettyBot Pro": { capacity: "Flexible multitask profile combining delivery, advertising and interaction.", bestFor: "Restaurants, retail and branded venues", specifications: ["KettyBot Pro multitask platform", "Smart tray detection", "Digital signage interaction"] },
  BellaBot: { capacity: "Multi-table delivery profile for repeatable restaurant and hospitality routes.", bestFor: "Restaurants, cafes and food courts", specifications: ["BellaBot delivery workflow", "Multimodal human interaction", "Autonomous indoor navigation"] },
  "PuduBot 2": { capacity: "Universal indoor delivery profile for flexible marker-less deployment.", bestFor: "Restaurants, hotels and service businesses", specifications: ["PuduBot 2 marker-less deployment", "Multi-stop delivery workflow", "Commercial indoor navigation"] },
};

function enrichProduct(product: Omit<RoboticsProduct, "capacity" | "bestFor" | "specifications">): RoboticsProduct {
  const details = roboticsProductDetails[product.name];
  if (!details) throw new Error(`Missing robotics product details for ${product.name}`);
  return { ...product, ...details };
}

const gausiumProducts = [
  ["Beetle", "Autonomous sweeper", "Beetle is a heavy-duty Gausium autonomous sweeper for indoor and outdoor debris collection."],
  ["Phantas", "Floor cleaning", "Phantas is a compact Gausium floor-cleaning robot for precise daily commercial maintenance."],
  ["Mira", "Floor cleaning", "Mira is a Gausium commercial floor-cleaning robot built for repeatable mid-size facility routes."],
  ["Marvel", "Floor cleaning", "Marvel is a Gausium large-facility floor cleaner for complex layouts and high-traffic spaces."],
  ["Omnie", "Floor cleaning", "Omnie is a Gausium AI-powered floor-cleaning robot designed for high-dynamic environments."],
  ["Scrubber 75", "Floor scrubbing", "Scrubber 75 is a Gausium heavy-duty robotic scrubber-dryer for large-scale wet cleaning."],
  ["Vacuum 40", "Vacuum cleaning", "Vacuum 40 is a Gausium autonomous vacuum robot for indoor commercial maintenance routes."],
].map(([name, category, description]) => enrichProduct({
  slug: `gausium-${name.toLowerCase().replaceAll(" ", "-")}`,
  name,
  source: "Gausium",
  category,
  description,
  highlights: ["Autonomous navigation", "Remote monitoring and task scheduling"],
  imageUrl: roboticsImageUrls[name],
}));

const keenonProducts = [
  ["C55", "Cleaning", "C55 is a KEENON 4-in-1 floor-care robot for medium-to-large commercial cleaning programmes."],
  ["C40", "Cleaning", "C40 is a KEENON professional 4-in-1 floor-cleaning robot for high-traffic commercial interiors."],
  ["C30", "Cleaning", "C30 is a KEENON 3-in-1 dry-cleaning robot for repeatable commercial facility coverage."],
  ["C20", "Cleaning", "C20 is a KEENON compact floor-cleaning robot for focused routes in smaller spaces."],
  ["T10", "Catering delivery", "T10 is a KEENON catering delivery and marketing robot for multi-stop hospitality service."],
  ["T11", "Catering delivery", "T11 is a KEENON narrow-aisle delivery robot for space-constrained restaurant workflows."],
  ["T8", "Catering delivery", "T8 is a KEENON compact service robot for multi-table delivery and hospitality tasks."],
  ["T9", "Catering delivery", "T9 is a KEENON high-load capacity delivery robot for larger service environments."],
  ["T3", "Catering delivery", "T3 is a KEENON hygienic food-service delivery robot for contact-light operations."],
  ["W3", "Hotel service", "W3 is a KEENON multi-floor hotel service robot for guest delivery and hospitality support."],
  ["S300", "Heavy-load delivery", "S300 is a KEENON heavy-load intelligent delivery robot for internal commercial logistics."],
  ["S100", "Heavy-load delivery", "S100 is a KEENON heavy-load courier robot for repeatable facility-to-facility movement."],
  ["XMAN-R1", "Humanoid", "XMAN-R1 is a KEENON humanoid robot platform for embodied-AI service applications."],
  ["XMAN-F1", "Humanoid", "XMAN-F1 is a KEENON interactive humanoid platform for customer-facing commercial scenarios."],
  ["XMAN-L1", "Humanoid", "XMAN-L1 is a KEENON flexible humanoid platform for assisted service workflows."],
  ["X101", "Healthcare", "X101 is a KEENON healthcare service robot for hospital guidance and routine care workflows."],
  ["M102", "Healthcare", "M102 is a KEENON healthcare robot platform for assisted facility operations and indoor logistics."],
  ["Keenmow K1", "Home robotics", "Keenmow K1 is a KEENON home robotics platform for autonomous grounds-care tasks."],
].map(([name, category, description]) => enrichProduct({
  slug: `keenon-${name.toLowerCase().replaceAll(" ", "-")}`,
  name,
  source: "KEENON",
  category,
  description,
  highlights: ["Autonomous navigation", "Designed for commercial deployment"],
  imageUrl: roboticsImageUrls[name],
}));

const puduProducts = [
  ["PUDU GT3", "Robotic mower", "PUDU GT3 is a compact autonomous robotic mower for defined commercial grounds routes."],
  ["PUDU GT5", "Robotic mower", "PUDU GT5 is a large-area commercial robotic mower for resorts, campuses and sports grounds."],
  ["PUDU GT7", "Robotic mower", "PUDU GT7 is a precision-cut robotic mower for professional turf-care operations."],
  ["PUDU MP2000", "Industrial handling", "PUDU MP2000 is an AI-native pallet-handling robot with fleet orchestration for industrial logistics."],
  ["PUDU ET1", "Floor cleaning", "PUDU ET1 is a compact AI-native scrubber-dryer robot for focused commercial floor routes."],
  ["PUDU CC1 Pro Disc", "Floor scrubbing", "PUDU CC1 Pro Disc is a mid-size disc scrubber-dryer for repeatable commercial floor care."],
  ["PUDU BG1 Pro", "Floor scrubbing", "PUDU BG1 Pro is a large scrubber-dryer robot for demanding commercial and industrial floors."],
  ["PUDU BG1", "Floor scrubbing", "PUDU BG1 is a large scrubber-dryer platform for recurring commercial cleaning shifts."],
  ["PUDU D5 Series", "Quadruped robotics", "PUDU D5 Series is an industry-grade autonomous quadruped robot for inspection and mobility."],
  ["PUDU T150", "Industrial delivery", "PUDU T150 is a light-payload industrial delivery robot for line-side facility logistics."],
  ["PUDU MT1 Max", "Industrial cleaning", "PUDU MT1 Max is an AI-powered 3D-perception robotic sweeper for large industrial sites."],
  ["PUDU MT1 Vac", "Industrial cleaning", "PUDU MT1 Vac is an AI-powered robotic sweeper and vacuum for mixed industrial floors."],
  ["PUDU T600", "Industrial delivery", "PUDU T600 is a heavy-payload industrial delivery robot with up to 600 kg payload capacity."],
  ["PUDU T600 Underride", "Industrial delivery", "PUDU T600 Underride is an autonomous underride transport platform for heavy-load logistics."],
  ["PUDU CC1 Pro", "Floor cleaning", "PUDU CC1 Pro is an AI-powered autonomous cleaning robot with spot-scrubbing capability."],
  ["FlashBot Arm", "Embodied AI", "FlashBot Arm is a semi-humanoid embodied-AI service robot with a dual-arm manipulation workflow."],
  ["PUDU MT1", "Industrial cleaning", "PUDU MT1 is an AI-powered robotic sweeper designed for changing industrial environments."],
  ["PUDU D9", "Humanoid", "PUDU D9 is a full-sized bipedal humanoid robot for human-scale mobility research."],
  ["PUDU D7", "Humanoid", "PUDU D7 is a semi-humanoid intelligent robot for interactive autonomous-operation pilots."],
  ["PUDU SH1", "Floor scrubbing", "PUDU SH1 is a smart upright scrubber-dryer robot for focused stain removal."],
  ["PUDU T300", "Industrial delivery", "PUDU T300 is an industrial delivery robot with up to 300 kg payload capacity."],
  ["FlashBot Max", "Building delivery", "FlashBot Max is a building delivery robot with elevator and IoT integration."],
  ["BellaBot Pro", "Commercial delivery", "BellaBot Pro is a premium multi-tray delivery and advertising robot for hospitality."],
  ["KettyBot Pro", "Commercial delivery", "KettyBot Pro is a flexible multitasker with display and smart tray detection."],
  ["BellaBot", "Commercial delivery", "BellaBot is a premium delivery robot with multimodal interaction for hospitality venues."],
  ["PuduBot 2", "Commercial delivery", "PuduBot 2 is a universal delivery robot with marker-less deployment for service businesses."],
].map(([name, category, description]) => enrichProduct({
  slug: `pudu-${name.toLowerCase().replaceAll(" ", "-")}`,
  name,
  source: "PUDU Robotics",
  category,
  description,
  highlights: ["Commercial-ready platform", "Flexible deployment and service options"],
  imageUrl: roboticsImageUrls[name],
}));

// Keep the PUDU catalogue prepared for a future launch, but only expose the
// currently approved manufacturers on the public Robotics page.
export const roboticsProducts: RoboticsProduct[] = [...gausiumProducts, ...keenonProducts];

export const roboticsCategories = Array.from(new Set(roboticsProducts.map((product) => product.category))).sort();
