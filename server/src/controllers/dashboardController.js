import { getDashboardData } from '../services/dashboardService.js';

// GET /api/dashboard — one response with everything the dashboard needs.
const getDashboard = async (req, res) => {
  const data = await getDashboardData(req.user._id);
  res.status(200).json({
    success: true,
    message: 'Dashboard fetched',
    data,
  });
};

export { getDashboard };
