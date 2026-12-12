const Application = require('../models/Application');
const { STATUSES } = require('../models/Application');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const EDITABLE_FIELDS = ['company', 'role', 'status', 'location', 'jobLink', 'appliedDate', 'followUpDate', 'notes'];

const pick = (obj, keys) =>
  keys.reduce((acc, k) => (obj[k] !== undefined ? { ...acc, [k]: obj[k] } : acc), {});

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Finds an application that belongs to the logged-in user, or throws 404.
async function findOwned(id, userId) {
  const app = await Application.findOne({ _id: id, user: userId });
  if (!app) throw new AppError('Application not found', 404);
  return app;
}

// GET /api/applications?status=Interview&search=google&sort=-appliedDate&page=1&limit=10
exports.list = asyncHandler(async (req, res) => {
  const { status, search, sort = '-appliedDate' } = req.query;
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

  const filter = { user: req.user._id };
  if (status) filter.status = status;
  if (search) {
    const rx = new RegExp(escapeRegex(search), 'i');
    filter.$or = [{ company: rx }, { role: rx }, { location: rx }];
  }

  const [items, total] = await Promise.all([
    Application.find(filter).sort(sort).skip((page - 1) * limit).limit(limit),
    Application.countDocuments(filter),
  ]);

  res.json({ success: true, data: items, pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 } });
});

// GET /api/applications/stats  -> counts per status + upcoming follow-ups
exports.stats = asyncHandler(async (req, res) => {
  const grouped = await Application.aggregate([
    { $match: { user: req.user._id } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const byStatus = Object.fromEntries(STATUSES.map((s) => [s, 0]));
  grouped.forEach((g) => { byStatus[g._id] = g.count; });
  const total = Object.values(byStatus).reduce((a, b) => a + b, 0);

  const now = new Date();
  const weekAhead = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
  const upcomingFollowUps = await Application.find({
    user: req.user._id,
    followUpDate: { $gte: now, $lte: weekAhead },
    status: { $nin: ['Offer', 'Rejected'] },
  }).sort('followUpDate').select('company role followUpDate status');

  res.json({ success: true, data: { total, byStatus, upcomingFollowUps } });
});

// GET /api/applications/:id
exports.getOne = asyncHandler(async (req, res) => {
  const app = await findOwned(req.params.id, req.user._id);
  res.json({ success: true, data: app });
});

// POST /api/applications
exports.create = asyncHandler(async (req, res) => {
  const app = await Application.create({ ...pick(req.body, EDITABLE_FIELDS), user: req.user._id });
  res.status(201).json({ success: true, data: app });
});

// PUT /api/applications/:id
exports.update = asyncHandler(async (req, res) => {
  const app = await findOwned(req.params.id, req.user._id);
  Object.assign(app, pick(req.body, EDITABLE_FIELDS));
  await app.save(); // runs schema validators
  res.json({ success: true, data: app });
});

// DELETE /api/applications/:id
exports.remove = asyncHandler(async (req, res) => {
  const app = await findOwned(req.params.id, req.user._id);
  await app.deleteOne();
  res.json({ success: true, message: 'Application deleted' });
});
