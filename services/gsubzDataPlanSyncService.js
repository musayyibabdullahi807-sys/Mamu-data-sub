const DataPlan = require("../models/DataPlan");
const { getDataPlans } = require("./gsubzService");

const MTN_SME_PRICE_OVERRIDES = [
  { sizeGb: 0.5, days: 7, price: 350 },
  { sizeGb: 1.5, days: 2, price: 650 },
  { sizeGb: 3, days: 30, price: 1500 },
  { sizeGb: 5, days: 30, price: 2450 },
  { sizeGb: 15, days: 7, price: 4500 },
  { sizeGb: 11, days: 7, price: 3700 },
  { sizeGb: 12.5, days: 14, price: 5000 },
];

const AIRTEL_SME_PRICE_OVERRIDES = new Map([
  ["300mb - 2 days", 150],
  ["600mb - 2 days", 250],
  ["1.5gb - 1day", 450],
  ["3gb- 2days", 1100],
  ["10gb - 30days", 3500],
]);

const AIRTEL_CG_PRICE_OVERRIDES = new Map([
  ["265", 300],
  ["266", 350],
  ["267", 500],
  ["273", 5000],
  ["268", 1100],
  ["269", 2800],
  ["275", 8500],
  ["274", 7000],
]);

function getSellingPrice(serviceId, providerPlanId, planName, providerPrice, listedPrice) {
  if (serviceId === "airtel_cg") {
    return AIRTEL_CG_PRICE_OVERRIDES.get(String(providerPlanId)) ?? listedPrice;
  }

  if (serviceId === "airtel_sme") {
    const normalizedName = String(planName || "")
      .toLowerCase()
      .replace(/\s+/g, " ")
      .trim();
    return AIRTEL_SME_PRICE_OVERRIDES.get(normalizedName) ?? listedPrice;
  }

  if (serviceId === "mtn_gifting" && String(providerPlanId) === "357") {
    return 2450;
  }

  if (serviceId !== "mtn_sme") return listedPrice;
  const text = String(planName || "").toLowerCase().replace(/,/g, "");
  const sizeMatch = text.match(/(\d+(?:\.\d+)?)\s*(gb|g)\b/) || (() => {
    const mb = text.match(/(\d+(?:\.\d+)?)\s*mb\b/);
    return mb ? [mb[0], String(Number(mb[1]) / 1000), "gb"] : null;
  })();
  const daysMatch = text.match(/(\d+)\s*(?:days?|d)\b/);
  if (!sizeMatch || !daysMatch) return listedPrice;
  const sizeGb = Number(sizeMatch[1]);
  const days = Number(daysMatch[1]);
  const override = MTN_SME_PRICE_OVERRIDES.find((item) => item.sizeGb === sizeGb && item.days === days);
  return override ? override.price : listedPrice;
}

const GSUBZ_SERVICES = [
  { id: "mtn_sme", network: 1, networkName: "MTN" },
  { id: "mtn_gifting", network: 1, networkName: "MTN" },
  { id: "mtn_fibrex", network: 1, networkName: "MTN" },
  { id: "airtel_gifting", network: 4, networkName: "AIRTEL" },
  { id: "airtel_sme", network: 4, networkName: "AIRTEL" },
  { id: "airtel_cg", network: 4, networkName: "AIRTEL" },
  { id: "glo_data", network: 2, networkName: "GLO" },
  { id: "glo_sme", network: 2, networkName: "GLO" },
  { id: "etisalat_data", network: 3, networkName: "9MOBILE" },
];

const syncGSUBZDataPlans = async (serviceFilter = null) => {
  const selectedServices = Array.isArray(serviceFilter)
    ? GSUBZ_SERVICES.filter((service) => serviceFilter.includes(service.id))
    : GSUBZ_SERVICES;
  if (Array.isArray(serviceFilter) && selectedServices.length !== new Set(serviceFilter).size) {
    throw new Error("Unknown GSUBZ service in targeted sync");
  }
  let total = 0;
  let created = 0;
  let updated = 0;
  let skipped = 0;

  for (const service of selectedServices) {
    try {
      const data = await getDataPlans(service.id);

      if (!data || !Array.isArray(data.plans)) {
        console.log(
          `⚠️ ${service.id}: no plans array returned`
        );
        continue;
      }

      for (const item of data.plans) {
        const providerPlanId = String(item.value || "").trim();
        const providerPlanName = String(item.displayName || "").trim();
        const planName = service.id === "mtn_sme"
          ? providerPlanName.replace(/\s*\(Promo:\s*N359\/GB\)/i, "").trim()
          : service.id === "airtel_cg" && providerPlanId === "265"
            ? "300.0 MB-7days"
            : providerPlanName;

        const providerPrice = Number(item.api_price);
        const listedPrice = Number(item.price);
        const sellingPrice = getSellingPrice(service.id, providerPlanId, providerPlanName, providerPrice, listedPrice);

        if (
          !providerPlanId ||
          !planName ||
          !Number.isFinite(providerPrice) ||
          !Number.isFinite(sellingPrice)
        ) {
          skipped++;
          continue;
        }

        const profit = Math.max(
          0,
          sellingPrice - providerPrice
        );

        const filter = {
          providerPlanId,
          planType: service.id,
        };

        const existingPlan = await DataPlan.findOne(filter);

        const update = {
          providerPlanId,
          network: service.network,
          networkName: service.networkName,
          planType: service.id,
          plan: planName,
          validity: planName,
          providerPrice,
          sellingPrice,
          profit,
          isActive: true,
        };

        if (existingPlan) {
          await DataPlan.updateOne(
            { _id: existingPlan._id },
            { $set: update }
          );

          updated++;
        } else {
          await DataPlan.create(update);

          created++;
        }

        total++;
      }

      console.log(
        `✅ ${service.id}: ${data.plans.length} plans processed`
      );
    } catch (error) {
      console.error(
        `❌ ${service.id}:`,
        error.response?.data || error.message
      );
    }
  }

  if (!Array.isArray(serviceFilter)) {
    const currentServiceIds = GSUBZ_SERVICES.map((service) => service.id);
    await DataPlan.updateMany(
      { planType: { $nin: currentServiceIds }, isActive: true },
      { $set: { isActive: false } }
    );
  }

  return {
    total,
    created,
    updated,
    skipped,
  };
};

module.exports = {
  syncGSUBZDataPlans,
};
