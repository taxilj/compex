export type RoboticsSource = "Gausium" | "KEENON" | "PUDU Robotics";

export interface RoboticsProduct {
  slug: string;
  name: string;
  source: RoboticsSource;
  category: string;
  description: string;
  highlights: string[];
  sourceUrl: string;
}

export const roboticsSources: Record<RoboticsSource, { shortName: string; url: string; description: string }> = {
  Gausium: {
    shortName: "Gausium",
    url: "https://gausium.com/",
    description: "Autonomous floor-cleaning robots for commercial and industrial spaces.",
  },
  KEENON: {
    shortName: "KEENON",
    url: "https://www.keenon.com/en/landing/142",
    description: "Service, cleaning, delivery, healthcare and humanoid robot platforms.",
  },
  "PUDU Robotics": {
    shortName: "PUDU Robotics",
    url: "https://www.pudurobotics.com/en/products",
    description: "Commercial cleaning, delivery, industrial, embodied-AI and lawn robots.",
  },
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
  sourceUrl: roboticsSources.Gausium.url,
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
  sourceUrl: roboticsSources.KEENON.url,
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
  sourceUrl: roboticsSources["PUDU Robotics"].url,
}));

export const roboticsProducts: RoboticsProduct[] = [...gausiumProducts, ...keenonProducts, ...puduProducts];

export const roboticsCategories = Array.from(new Set(roboticsProducts.map((product) => product.category))).sort();
