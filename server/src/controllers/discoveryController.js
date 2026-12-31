import { discoverUsers } from '../services/discoveryService.js';

// GET /api/discovery?search=...&skill=...&level=...&availability=...&complementary=true
const exploreUsers = async (req, res) => {
  const data = await discoverUsers(req.user._id, req.query);
  res.status(200).json({
    success: true,
    message: 'Users fetched',
    data,
  });
};

export { exploreUsers };
