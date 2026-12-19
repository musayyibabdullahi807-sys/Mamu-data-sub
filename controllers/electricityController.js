const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Order = require("../models/Order");
const Transaction = require("../models/Transaction");
const { buyElectricity } = require("../services/gsubzService");
const crypto = require("crypto");
const { isGsubzReversal } = require("../services/gsubzStatus");
const { createFinanceSnapshot } = require("../services/financeSnapshot");
const { isOwnerAccount } = require("../services/ownerAccount");

const generateReference = () => {
  return `MDS-ELEC-${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
};

const purchaseElectricity = async (req, res) => {
  let order = null;
  let transaction = null;
  let walletDeducted = false;

  try {
    const {
      serviceID,
      amount,
      customerID,
      phone,
      plan,
      pin,
    } = req.body;

    if (!serviceID || amount === undefined || !customerID || !phone || !pin) {
      return res.status(400).json({
        success: false,
        message:
          "Service ID, amount, meter/customer ID and phone are required",
      });
    }

    const allowedServices = [
      "abuja-electric",
      "ibadan-electric",
      "ikeja-electric",
      "eko-electric",
      "enugu-electric",
      "kaduna-electric",
      "kano-electric",
      "jos-electric",
      "portharcourt-electric",
      "yola-electric",
      "aba-electric",
      "benin-electric",
    ];

    const service = String(serviceID).toLowerCase().trim();

    if (!allowedServices.includes(service)) {
      return res.status(400).json({
        success: false,
        message: "Unsupported electricity service",
      });
    }

    const electricityAmount = Number(amount);

    if (
      !Number.isFinite(electricityAmount) ||
      electricityAmount < 100
    ) {
      return res.status(400).json({
        success: false,
        message: "Electricity amount must be at least ₦100",
      });
    }

    const cleanPin = String(pin).trim();
    if (!/^\d{4}$/.test(cleanPin)) {
      return res.status(400).json({ success: false, message: "Transaction PIN must contain exactly 4 digits" });
    }

    const cleanCustomerID = String(customerID).trim();
    const cleanPhone = String(phone).trim();

    if (!/^\d{5,30}$/.test(cleanCustomerID)) {
      return res.status(400).json({
        success: false,
        message: "Invalid meter/customer ID",
      });
    }

    if (!/^\d{10,15}$/.test(cleanPhone)) {
      return res.status(400).json({
        success: false,
        message: "Invalid phone number",
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.accountStatus !== "active") {
      return res.status(403).json({
        success: false,
        message: "Your account is not active",
      });
    }

    if (!user.transactionPinHash) {
      return res.status(400).json({ success: false, message: "Transaction PIN has not been created. Please create one in Security settings." });
    }
    if (!(await bcrypt.compare(cleanPin, user.transactionPinHash))) {
      return res.status(401).json({ success: false, message: "Incorrect transaction PIN" });
    }

    const ownerAccount = isOwnerAccount(user._id);
    if (!ownerAccount && user.walletBalance < electricityAmount) {
      return res.status(400).json({
        success: false,
        message: "Insufficient wallet balance",
        walletBalance: user.walletBalance,
        requiredAmount: electricityAmount,
      });
    }

    const reference = generateReference();


    const financeSnapshot = createFinanceSnapshot({ saleAmount: electricityAmount, fallbackProviderCost: ownerAccount ? electricityAmount : undefined, fallbackProviderCostSource: ownerAccount ? "owner_purchase_amount_at_purchase" : undefined });

    // Create order
    order = await Order.create({
      user: user._id,
      serviceType: "electricity",
      network: service.toUpperCase(),
      phone: cleanPhone,
      plan: plan ? String(plan) : undefined,
      amount: electricityAmount,
      reference,
      status: "pending",
    });

    // Create transaction
    transaction = await Transaction.create({
      user: user._id,
      type: "bill_payment",
      amount: electricityAmount,
      status: "pending",
      reference,
      description: `Electricity payment - ${service.toUpperCase()}`,
      metadata: {
        orderId: order._id,
        serviceID: service,
        customerID: cleanCustomerID,
        phone: cleanPhone,
        plan: plan || null,
        finance: financeSnapshot,
      },
    });

    // Atomically deduct wallet
    const updatedUser = ownerAccount ? user : await User.findOneAndUpdate(
      { _id: user._id, accountStatus: "active", walletBalance: { $gte: electricityAmount } },
      { $inc: { walletBalance: -electricityAmount } },
      { new: true }
    );

    if (!updatedUser) {
      await Order.findByIdAndUpdate(order._id, {
        status: "failed",
      });

      await Transaction.findByIdAndUpdate(transaction._id, {
        status: "failed",
      });

      return res.status(400).json({
        success: false,
        message: "Insufficient wallet balance",
      });
    }

    walletDeducted = !ownerAccount;

    // Send request to GSUBZ
    let providerResponse;

    try {
      providerResponse = await buyElectricity({
        serviceID: service,
        amount: electricityAmount,
        customerID: cleanCustomerID,
        phone: cleanPhone,
        requestID: reference,
        plan,
      });
    } catch (providerError) {
      console.error(
        "GSUBZ electricity request error:",
        providerError.response?.data || providerError.message
      );

      await Order.findByIdAndUpdate(order._id, {
        status: "pending",
        providerResponse: {
          error:
            providerError.response?.data ||
            providerError.message,
        },
      });

      await Transaction.findByIdAndUpdate(transaction._id, {
        status: "pending",
      });

      return res.status(202).json({
        success: true,
        message:
          "Electricity transaction is pending because the provider response could not be confirmed",
        reference,
        status: "pending",
        walletBalance: updatedUser.walletBalance,
        walletUnlimited: ownerAccount,
      });
    }

    const providerStatus = String(
      providerResponse?.status ||
        providerResponse?.content?.status ||
        ""
    ).toUpperCase();

    const providerCode = Number(
      providerResponse?.code ||
        providerResponse?.content?.code ||
        0
    );

    const providerTransactionID =
      providerResponse?.content?.transactionID ||
      providerResponse?.transactionID ||
      null;

    console.log("GSUBZ electricity response:", {
      code: providerCode,
      status: providerStatus,
      transactionID: providerTransactionID,
    });

    // Successful transaction
    if (
      providerStatus === "TRANSACTION_SUCCESSFUL" ||
      providerStatus === "SUCCESSFUL"
    ) {
      await Order.findByIdAndUpdate(order._id, {
        status: "successful",
        providerReference:
          providerTransactionID !== null
            ? String(providerTransactionID)
            : undefined,
        providerResponse,
      });

      await Transaction.findByIdAndUpdate(transaction._id, {
        status: "successful",
        metadata: {
          orderId: order._id,
          serviceID: service,
          customerID: cleanCustomerID,
          phone: cleanPhone,
          providerTransactionID,
          providerStatus,
          providerCode,
          finance: createFinanceSnapshot({ saleAmount: electricityAmount, providerResponse, fallbackProviderCost: ownerAccount ? electricityAmount : undefined, fallbackProviderCostSource: ownerAccount ? "owner_purchase_amount_at_purchase" : undefined }),
        },
      });

      const finalUser = await User.findById(user._id).select(
        "walletBalance"
      );

      return res.status(200).json({
        success: true,
        message: "Electricity payment successful",
        reference,
        status: "successful",
        providerReference:
          providerTransactionID !== null
            ? String(providerTransactionID)
            : null,
        walletBalance: finalUser?.walletBalance ?? 0,
        walletUnlimited: ownerAccount,
      });
    }

    // Explicit provider failure
    const failedStatuses = [
      "TRANSACTION_FAILED",
      "TRANSACTION_FAIL",
      "FAILED",
      "DECLINED",
      "TRANSACTION_DECLINED",
    ];

    const isReversed = isGsubzReversal(providerResponse);
    if (
      isReversed ||
      failedStatuses.includes(providerStatus) ||
      providerCode >= 400
    ) {
      const finalStatus = isReversed ? "reversed" : "failed";
      const refundedUser = walletDeducted ? await User.findByIdAndUpdate(
        user._id,
        { $inc: { walletBalance: electricityAmount } },
        { new: true }
      ) : user;

      await Order.findByIdAndUpdate(order._id, {
        status: finalStatus,
        providerReference:
          providerTransactionID !== null
            ? String(providerTransactionID)
            : undefined,
        providerResponse,
      });

      await Transaction.findByIdAndUpdate(transaction._id, {
        status: finalStatus,
        metadata: {
          orderId: order._id,
          serviceID: service,
          customerID: cleanCustomerID,
          phone: cleanPhone,
          providerTransactionID,
          providerStatus,
          providerCode,
          finance: { ...createFinanceSnapshot({ saleAmount: electricityAmount, providerResponse, fallbackProviderCost: ownerAccount ? electricityAmount : undefined, fallbackProviderCostSource: ownerAccount ? "owner_purchase_amount_at_purchase" : undefined }), refundedAmount: walletDeducted ? Number(electricityAmount) : 0 },
        },
      });

      return res.status(400).json({
        success: false,
        message: isReversed ? "Electricity payment reversed and refunded" : "Electricity payment failed",
        reference,
        status: finalStatus,
        refunded: walletDeducted,
        walletBalance: refundedUser?.walletBalance ?? 0,
        walletUnlimited: ownerAccount,
      });
    }

    // Unknown provider response
    await Order.findByIdAndUpdate(order._id, {
      status: "pending",
      providerReference:
        providerTransactionID !== null
          ? String(providerTransactionID)
          : undefined,
      providerResponse,
    });

    await Transaction.findByIdAndUpdate(transaction._id, {
      status: "pending",
      metadata: {
        orderId: order._id,
        serviceID: service,
        customerID: cleanCustomerID,
        phone: cleanPhone,
        providerTransactionID,
        providerStatus,
        providerCode,
        finance: financeSnapshot,
      },
    });

    return res.status(202).json({
      success: true,
      message:
        "Electricity payment is pending provider confirmation",
      reference,
      status: "pending",
      providerReference:
        providerTransactionID !== null
          ? String(providerTransactionID)
          : null,
      walletBalance: updatedUser.walletBalance,
        walletUnlimited: ownerAccount,
    });
  } catch (error) {
    console.error(
      "Purchase electricity error:",
      error.message
    );

    if (walletDeducted && order && transaction) {
      try {
        await User.findByIdAndUpdate(req.user._id, {
          $inc: {
            walletBalance: order.amount,
          },
        });

        await Order.findByIdAndUpdate(order._id, {
          status: "failed",
        });

        await Transaction.findByIdAndUpdate(transaction._id, {
          status: "failed",
        });
      } catch (refundError) {
        console.error(
          "Refund error:",
          refundError.message
        );
      }
    }

    return res.status(500).json({
      success: false,
      message:
        "Server error while processing electricity payment",
    });
  }
};

module.exports = {
  purchaseElectricity,
};
