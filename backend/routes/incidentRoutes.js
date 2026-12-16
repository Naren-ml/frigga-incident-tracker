import express from 'express';
import Incident from '../models/Incident.js';

const router = express.Router();

// GET /api/incidents (with optional status, environment, search filters)
router.get('/', async (req, res, next) => {
  try {
    const { status, environment, search } = req.query;
    const filter = {};

    if (status && status !== 'all') filter.status = status;
    if (environment && environment !== 'all') filter.environment = environment;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { service: { $regex: search, $options: 'i' } },
        { owner: { $regex: search, $options: 'i' } },
      ];
    }

    const incidents = await Incident.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: incidents.length, data: incidents });
  } catch (error) {
    next(error);
  }
});

// POST /api/incidents
router.post('/', async (req, res, next) => {
  try {
    const incident = await Incident.create(req.body);
    res.status(201).json({ success: true, data: incident });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/incidents/:id
router.patch('/:id', async (req, res, next) => {
  try {
    const incident = await Incident.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!incident) {
      res.status(404);
      throw new Error('Incident not found');
    }

    res.status(200).json({ success: true, data: incident });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/incidents/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const incident = await Incident.findByIdAndDelete(req.params.id);

    if (!incident) {
      res.status(404);
      throw new Error('Incident not found');
    }

    res.status(200).json({ success: true, message: 'Incident deleted' });
  } catch (error) {
    next(error);
  }
});

export default router;
