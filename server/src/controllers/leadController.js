import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import Lead from "../models/Lead.js";


export const createLead= asyncHandler(async(req,res)=>{
    const { name, email, phone, message, source, followUpDate } = req.body;
    // Only admins can choose a follow-up date
    const isAdmin = req.role === "admin";

    const lead= await Lead.create({
    name,
    email,
    phone,
    message,
    source: source || "Website",
    status: "new",
    followUpDate: isAdmin ? followUpDate || null : null,
    createdBy: req.account._id,
    createdByRole: req.role,
    })

    res.status(201).json({
    success: true,
    message: "Lead submitted successfully",
    data: lead,
  });
})

// @desc    Create a lead without requiring an account
// @route   POST /api/leads/public
// @access  Public
export const createPublicLead = asyncHandler(async (req, res) => {
  const { name, email, phone, message, source } = req.body;

  const lead = await Lead.create({
    name,
    email,
    phone,
    message,
    source: source || "Website",
    status: "new",
    followUpDate: null,
    createdBy: null,
    createdByRole: null,
  });

  res.status(201).json({
    success: true,
    message: "Admin received your request.",
    data: lead,
  });
});


// @desc    Leads submitted by the logged-in user (no internal notes)
// @route   GET /api/leads/my
// @access  Private (user)
export const getMyLeads = asyncHandler(async (req, res) => {
  const leads = await Lead.find({
    createdBy: req.account._id,
    createdByRole: "user",
  })
    .select("-notes -followUpDate")
    .sort({ createdAt: -1 })
    .limit(100);

  res.status(200).json({
    success: true,
    count: leads.length,
    data: leads,
  });
});

export const getAllLead=asyncHandler(async(req,res)=>{
    const {
    search,
    status,
    source,
    page = 1,
    limit = 10,
    sortBy = "createdAt",
    order = "desc",
  } = req.query;

  const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(
    100,
    Math.max(1, Number(limit) || 10)
  );

    const allowedSortFields = [
    "createdAt",
    "updatedAt",
    "name",
    "email",
  ];

   const safeSortBy = allowedSortFields.includes(sortBy)
    ? sortBy
    : "createdAt";

  const safeOrder = order === "asc" ? 1 : -1;

  const filter = {};
   if (status) {
    if (!["new", "contacted", "converted"].includes(status)) {
      throw new ApiError(400, "Invalid lead status");
    }

    filter.status = status;
  }
  if (source) {
    if (!["Website", "Social Media", "Referral", "Other"].includes(source)) {
      throw new ApiError(400, "Invalid lead source");
    }

    filter.source = source;
  }

  if (search && search.trim()) {
    const escapedSearch = search.trim().replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&"
    );
    filter.$or = [
      { name: { $regex: escapedSearch, $options: "i" } },
      { email: { $regex: escapedSearch, $options: "i" } },
      { phone: { $regex: escapedSearch, $options: "i" } },
    ];
  }

  const skip = (pageNumber - 1) * limitNumber;

  const [leads, totalLeads] = await Promise.all([
    Lead.find(filter)
      .sort({ [safeSortBy]: safeOrder })
      .skip(skip)
      .limit(limitNumber)
      .lean(),

    Lead.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: leads,
    pagination: {
      totalLeads,
      currentPage: pageNumber,
      totalPages: Math.ceil(totalLeads / limitNumber),
      limit: limitNumber,
    },
  });
})

export const getLeadById = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id);

  if (!lead) {
    throw new ApiError(404, "Lead not found");
  }

  res.status(200).json({
    success: true,
    data: lead,
  });
});

export const updateLead = asyncHandler(async (req, res) => {
  const allowedFields = [
    "name",
    "email",
    "phone",
    "message",
    "source",
    "status",
    "followUpDate",
  ];

  const updates = {};

  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      updates[field] = req.body[field];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new ApiError(400, "No valid update fields provided");
  }

  if (
    updates.status &&
    !["new", "contacted", "converted"].includes(updates.status)
  ) {
    throw new ApiError(400, "Invalid lead status");
  }

  if (
    updates.source &&
    !["Website", "Social Media", "Referral", "Other"].includes(updates.source)
  ) {
    throw new ApiError(400, "Invalid lead source");
  }

  const lead = await Lead.findByIdAndUpdate(
    req.params.id,
    { $set: updates },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!lead) {
    throw new ApiError(404, "Lead not found");
  }

  res.status(200).json({
    success: true,
    message: "Lead updated successfully",
    data: lead,
  });
});



export const deleteLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findByIdAndDelete(req.params.id);

  if (!lead) {
    throw new ApiError(404, "Lead not found");
  }

  res.status(200).json({
    success: true,
    message: "Lead deleted successfully",
  });
});


export const getLeadStats = asyncHandler(async (req, res) => {
  // Count all leads
  const total = await Lead.countDocuments();

  // Count leads by status
  const statusStats = await Lead.aggregate([
    {
      $group: {
        _id: "$status",
        count: { $sum: 1 },
      },
    },
  ]);

  // Count leads by source
  const sourceStats = await Lead.aggregate([
    {
      $group: {
        _id: "$source",
        count: { $sum: 1 },
      },
    },
  ]);

  // Convert status aggregation into a convenient object
  const statusCounts = {
    new: 0,
    contacted: 0,
    converted: 0,
  };

  statusStats.forEach((item) => {
    statusCounts[item._id] = item.count;
  });

  // Include every supported source, even when its count is zero
  const sourceCounts = {
    Website: 0,
    "Social Media": 0,
    Referral: 0,
    Other: 0,
  };

  sourceStats.forEach((item) => {
    sourceCounts[item._id] = item.count;
  });

  // Follow-ups whose date has passed and that are not yet converted
  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const overdueFollowUps = await Lead.countDocuments({
    followUpDate: { $lt: startOfToday },
    status: { $ne: "converted" },
  });

  const conversionRate = total
    ? Math.round((statusCounts.converted / total) * 1000) / 10
    : 0;

  res.status(200).json({
    success: true,
    stats: {
      total,
      conversionRate,
      overdueFollowUps,
      new: statusCounts.new,
      contacted: statusCounts.contacted,
      converted: statusCounts.converted,

      statusData: [
        { name: "New", value: statusCounts.new },
        { name: "Contacted", value: statusCounts.contacted },
        { name: "Converted", value: statusCounts.converted },
      ],

      sourceData: Object.entries(sourceCounts).map(
        ([name, leads]) => ({
          name,
          leads,
        })
      ),
    },
  });
});


// @desc    Add a follow-up note to a lead
// @route   POST /api/leads/:id/notes
// @access  Private
export const addLeadNote = asyncHandler(async (req, res) => {
  const lead = await Lead.findByIdAndUpdate(
    req.params.id,
    {
      $push: {
        notes: {
          text: req.body.text,
          createdBy: req.admin?.name || "Admin",
        },
      },
    },
    { new: true, runValidators: true }
  );

  if (!lead) {
    throw new ApiError(404, "Lead not found");
  }

  res.status(201).json({
    success: true,
    message: "Note added successfully",
    data: lead,
  });
});

// @desc    Delete a follow-up note from a lead
// @route   DELETE /api/leads/:id/notes/:noteId
// @access  Private
export const deleteLeadNote = asyncHandler(async (req, res) => {
  const lead = await Lead.findByIdAndUpdate(
    req.params.id,
    { $pull: { notes: { _id: req.params.noteId } } },
    { new: true }
  );

  if (!lead) {
    throw new ApiError(404, "Lead not found");
  }

  res.status(200).json({
    success: true,
    message: "Note deleted successfully",
    data: lead,
  });
});