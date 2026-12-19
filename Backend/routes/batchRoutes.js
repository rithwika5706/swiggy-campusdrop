
import express from 'express';

const router = express.Router();

// Temporary storage (will move to MongoDB later)
let batches = [];

// Get all batches
router.get('/', (req, res) => {
    res.json({
        success: true,
        batches
    });
});

// Create a new batch
router.post('/', (req, res) => {
    const {
        campus,
        restaurant,
        deliveryTime,
        maxParticipants,
        creatorId
    } = req.body;

    if (!campus || !restaurant || !deliveryTime ||
        !Number.isInteger(maxParticipants) || maxParticipants < 2) {
        return res.status(400).json({
            success: false,
            message: 'Please provide valid batch details.'
        });
    }
    if (!creatorId || typeof creatorId !== 'string') {
    return res.status(400).json({
        success: false,
        message: 'Valid creator ID is required.'
    });
}
    const newBatch = {
        id: Date.now().toString(),
        campus,
        restaurant,
        deliveryTime,
        creatorId,
        maxParticipants,
        participants: [],
        status: 'open'
    };

    batches.push(newBatch);

    res.status(201).json({
        success: true,
        message: 'Batch created successfully.',
        batch: newBatch
    });
});

// Join an existing batch
router.post('/:id/join', (req, res) => {
    const batch = batches.find(b => b.id === req.params.id);

    if (!batch) {
        return res.status(404).json({
            success: false,
            message: 'Batch not found.'
        });
    }

    if (batch.status !== 'open') {
        return res.status(400).json({
            success: false,
            message: 'This batch is closed.'
        });
    }

    if (batch.participants.length >= batch.maxParticipants) {
        return res.status(400).json({
            success: false,
            message: 'This batch is full.'
        });
    }

    const { studentId } = req.body;

    if (!studentId || typeof studentId !== 'string') {
        return res.status(400).json({
            success: false,
            message: 'Valid student ID is required.'
        });
    }

    if (batch.participants.includes(studentId)) {
        return res.status(409).json({
            success: false,
            message: 'You have already joined this batch.'
        });
    }

    batch.participants.push(studentId);
    if (batch.participants.length >= batch.maxParticipants) {
    batch.status = 'full';
}
    res.json({
        success: true,
        message: 'Joined batch successfully.',
        batch
    });
});

// Get details of a specific batch
router.get('/:id', (req, res) => {
    const batch = batches.find(b => b.id === req.params.id);

    if (!batch) {
        return res.status(404).json({
            success: false,
            message: 'Batch not found.'
        });
    }

    res.json({
        success: true,
        batch
    });
});

router.post('/:id/leave', (req, res) => {
    const batch = batches.find(b => b.id === req.params.id);

    if (!batch) {
        return res.status(404).json({
            success: false,
            message: 'Batch not found.'
        });
    }

    if (batch.status !== 'open') {
        return res.status(400).json({
            success: false,
            message: 'You cannot leave this batch now.'
        });
    }

    const { studentId } = req.body;

    const index = batch.participants.indexOf(studentId);

    if (index === -1) {
        return res.status(404).json({
            success: false,
            message: 'Student is not part of this batch.'
        });
    }

    batch.participants.splice(index, 1);

    res.json({
        success: true,
        message: 'Left batch successfully.',
        batch
    });
});

// Cancel a batch
router.delete('/:id', (req, res) => {
    const batch = batches.find(b => b.id === req.params.id);

    if (!batch) {
        return res.status(404).json({
            success: false,
            message: 'Batch not found.'
        });
    }

    const { creatorId } = req.body;

    if (creatorId !== batch.creatorId) {
        return res.status(403).json({
            success: false,
            message: 'Only the creator can cancel this batch.'
        });
    }

    if (batch.status === 'cancelled') {
        return res.status(400).json({
            success: false,
            message: 'Batch is already cancelled.'
        });
    }

    batch.status = 'cancelled';

    res.json({
        success: true,
        message: 'Batch cancelled successfully.',
        batch
    });
});

export default router;
