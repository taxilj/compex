export type RoboticsSource = "Gausium" | "KEENON" | "PUDU Robotics";

export interface RoboticsProduct {
  slug: string;
  name: string;
  source: RoboticsSource;
  category: string;
  description: string;
  highlights: string[];
  imageUrl?: string;
}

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

const gausiumProducts: RoboticsProduct[] = [
  ["Beetle", "Autonomous sweeper", "Heavy-duty autonomous sweeper for indoor and outdoor use."],
  ["Phantas", "Floor cleaning", "Commercial robot floor cleaner for small to midsize spaces."],
  ["Mira", "Floor cleaning", "Commercial robot floor cleaner for mid-sized spaces."],
  ["Marvel", "Floor cleaning", "Commercial robot floor cleaner for large and complex spaces."],
  ["Omnie", "Floor cleaning", "AI-powered robot floor cleaner for high-dynamic environments."],
  ["Scrubber 75", "Floor scrubbing", "Heavy-duty robotic floor scrubber for large-scale environments."],
  ["Vacuum 40", "Vacuum cleaning", "Commercial robotic vacuum cleaner for indoor scenarios."],
].map(([name, category, description]) => ({
  slug: `gausium-${name.toLowerCase().replaceAll(" ", "-")}`,
  name,
  source: "Gausium",
  category,
  description,
  highlights: ["Autonomous navigation", "Remote monitoring and task scheduling"],
  imageUrl: roboticsImageUrls[name],
}));

const keenonProducts: RoboticsProduct[] = [
  ["C55", "Cleaning", "Medium-to-large spaces floor cleaner."],
  ["C40", "Cleaning", "Professional 4-in-1 robot floor cleaner."],
  ["C30", "Cleaning", "3-in-1 dry-cleaning robot for commercial facilities."],
  ["C20", "Cleaning", "Compact robot floor cleaner for small spaces."],
  ["T10", "Catering delivery", "Delivery and marketing robot for hospitality and catering."],
  ["T11", "Catering delivery", "Marketing expert designed for narrow-aisle delivery."],
  ["T8", "Catering delivery", "Compact service robot for commercial delivery workflows."],
  ["T9", "Catering delivery", "High-load capacity delivery robot for service environments."],
  ["T3", "Catering delivery", "Safe and hygienic delivery robot for food-service operations."],
  ["W3", "Hotel service", "Private and multi-floor service robot for hotels and hospitality."],
  ["S300", "Heavy-load delivery", "Heavy-load intelligent delivery robot."],
  ["S100", "Heavy-load delivery", "Heavy-load courier robot for commercial environments."],
  ["XMAN-R1", "Humanoid", "Humanoid robot platform for intelligent service applications."],
  ["XMAN-F1", "Humanoid", "Humanoid robot platform for interactive commercial applications."],
  ["XMAN-L1", "Humanoid", "Humanoid robot platform for flexible service scenarios."],
  ["X101", "Healthcare", "Healthcare service robot for hospital and care workflows."],
  ["M102", "Healthcare", "Healthcare robot platform for assisted facility operations."],
  ["Keenmow K1", "Home robotics", "Home robot platform listed by KEENON."],
].map(([name, category, description]) => ({
  slug: `keenon-${name.toLowerCase().replaceAll(" ", "-")}`,
  name,
  source: "KEENON",
  category,
  description,
  highlights: ["Autonomous navigation", "Designed for commercial deployment"],
  imageUrl: roboticsImageUrls[name],
}));

const puduProducts: RoboticsProduct[] = [
  ["PUDU GT3", "Robotic mower", "Commercial compact robotic mower for autonomous grounds maintenance."],
  ["PUDU GT5", "Robotic mower", "Commercial robotic mower for large-area maintenance."],
  ["PUDU GT7", "Robotic mower", "Precision-cut robotic reel mower for professional turf care."],
  ["PUDU MP2000", "Industrial handling", "AI-native pallet handling robot with fleet orchestration."],
  ["PUDU ET1", "Floor cleaning", "AI-native compact scrubber-dryer robot."],
  ["PUDU CC1 Pro Disc", "Floor scrubbing", "AI-native mid-size disc scrubber-dryer robot."],
  ["PUDU BG1 Pro", "Floor scrubbing", "AI-native large scrubber-dryer robot."],
  ["PUDU BG1", "Floor scrubbing", "Large scrubber-dryer robot for commercial cleaning."],
  ["PUDU D5 Series", "Quadruped robotics", "Industry-grade autonomous quadruped robot."],
  ["PUDU T150", "Industrial delivery", "Light-payload industrial delivery robot."],
  ["PUDU MT1 Max", "Industrial cleaning", "AI-powered 3D-perception robotic sweeper."],
  ["PUDU MT1 Vac", "Industrial cleaning", "AI-powered robotic sweeper and vacuum."],
  ["PUDU T600", "Industrial delivery", "Heavy-payload industrial delivery robot with 600 kg payload capacity."],
  ["PUDU T600 Underride", "Industrial delivery", "Flexible industrial delivery platform for heavy loads."],
  ["PUDU CC1 Pro", "Floor cleaning", "AI-powered autonomous cleaning robot with spot scrubbing."],
  ["FlashBot Arm", "Embodied AI", "Semi-humanoid embodied-AI service robot with dual arms."],
  ["PUDU MT1", "Industrial cleaning", "AI-powered robotic sweeper for changing environments."],
  ["PUDU D9", "Humanoid", "Full-sized bipedal humanoid robot."],
  ["PUDU D7", "Humanoid", "Semi-humanoid intelligent robot for autonomous operations."],
  ["PUDU SH1", "Floor scrubbing", "Smart upright scrubber dryer for stubborn stains."],
  ["PUDU T300", "Industrial delivery", "Industrial delivery robot with 300 kg load capacity."],
  ["FlashBot Max", "Building delivery", "Building delivery robot with elevator and IoT integration."],
  ["BellaBot Pro", "Commercial delivery", "Premium delivery and advertising robot."],
  ["KettyBot Pro", "Commercial delivery", "Flexible multitasker with display and smart tray detection."],
  ["BellaBot", "Commercial delivery", "Premium delivery robot with multimodal interaction."],
  ["PuduBot 2", "Commercial delivery", "Universal delivery robot with marker-less deployment."],
].map(([name, category, description]) => ({
  slug: `pudu-${name.toLowerCase().replaceAll(" ", "-")}`,
  name,
  source: "PUDU Robotics",
  category,
  description,
  highlights: ["Commercial-ready platform", "Flexible deployment and service options"],
  imageUrl: roboticsImageUrls[name],
}));

export const roboticsProducts: RoboticsProduct[] = [...gausiumProducts, ...keenonProducts, ...puduProducts];

export const roboticsCategories = Array.from(new Set(roboticsProducts.map((product) => product.category))).sort();
