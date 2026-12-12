const router = require('express').Router();
const { body, param, query } = require('express-validator');
const validate = require('../middleware/validate');
const protect = require('../middleware/auth');
const { STATUSES } = require('../models/Application');
const ctrl = require('../controllers/applicationController');

const idRule = param('id').isMongoId().withMessage('Invalid application id');

// `optional` = true for updates (PUT), where every field may be omitted
const applicationRules = (optional = false) => {
  const req = (chain) => (optional ? chain.optional() : chain);
  return [
    req(body('company').trim().notEmpty().withMessage('Company is required').isLength({ max: 100 })),
    req(body('role').trim().notEmpty().withMessage('Role is required').isLength({ max: 100 })),
    body('status').optional().isIn(STATUSES).withMessage(`Status must be one of: ${STATUSES.join(', ')}`),
    body('location').optional().trim().isLength({ max: 100 }),
    body('jobLink').optional({ values: 'falsy' }).trim().isURL().withMessage('Job link must be a valid URL'),
    body('appliedDate').optional({ values: 'falsy' }).isISO8601().withMessage('Applied date must be a valid date'),
    body('followUpDate').optional({ values: 'falsy' }).isISO8601().withMessage('Follow-up date must be a valid date'),
    body('notes').optional().trim().isLength({ max: 1000 }).withMessage('Notes can be at most 1000 characters'),
  ];
};

const sortableFields = ['appliedDate', '-appliedDate', 'company', '-company', 'createdAt', '-createdAt', 'followUpDate', '-followUpDate'];

router.use(protect); // every route below requires login

router.get(
  '/',
  [
    query('status').optional().isIn(STATUSES).withMessage('Invalid status filter'),
    query('sort').optional().isIn(sortableFields).withMessage('Invalid sort field'),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 50 }),
  ],
  validate,
  ctrl.list
);
router.get('/stats', ctrl.stats);
router.get('/:id', idRule, validate, ctrl.getOne);
router.post('/', applicationRules(), validate, ctrl.create);
router.put('/:id', idRule, applicationRules(true), validate, ctrl.update);
router.delete('/:id', idRule, validate, ctrl.remove);

module.exports = router;
