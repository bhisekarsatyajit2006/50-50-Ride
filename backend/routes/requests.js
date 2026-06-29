const express = require('express');
const router = express.Router();
const {
  createRequest,
  getMyRequests,
  getRideRequests,
  updateRequestStatus,
  cancelRequest,
  getRequest
} = require('../controllers/requestController');
const { protect, authorize } = require('../middleware/auth');

// All routes are protected
router.use(protect);

router.route('/')
  .post(authorize('traveler'), createRequest);

router.route('/traveler/myrequests')
  .get(authorize('traveler'), getMyRequests);

router.route('/driver/riderequests')
  .get(authorize('driver'), getRideRequests);

router.route('/:id')
  .get(getRequest);

router.route('/:id/status')
  .put(authorize('driver'), updateRequestStatus);

router.route('/:id/cancel')
  .put(authorize('traveler'), cancelRequest);

module.exports = router;